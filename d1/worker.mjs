export default {
 async fetch(request,env){
  const u=new URL(request.url),headers={'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Cache-Control':'public,max-age=60','X-Content-Type-Options':'nosniff'};
  if(u.pathname!=='/catalog')return new Response(JSON.stringify({error:'Not found'}),{status:404,headers});
  if(request.method!=='GET')return new Response(JSON.stringify({error:'Read-only'}),{status:405,headers:{...headers,Allow:'GET'}});
  try {
   // Single read selects the published revision and its full ordered rows. No write route exists.
   const result=await env.CATALOG.prepare('SELECT m.updated_at,e.id,e.payload FROM catalog_meta m JOIN event_versions e ON e.revision=m.revision WHERE m.id=1 ORDER BY e.id').all();
   if(!result.success||!result.results?.length)throw Error();
   const body={schema:1,source:'Публичные афиши зимних каникул · Москва и область',updated_at:result.results[0].updated_at,events:result.results.map(r=>JSON.parse(r.payload))};
   return Response.json(body,{headers});
  }catch{return Response.json({error:'Catalog unavailable'},{status:503,headers:{...headers,'Cache-Control':'no-store'}});}
 }
};
