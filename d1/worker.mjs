const SOURCE='https://raw.githubusercontent.com/odadream/winter-plans/refs/heads/main/data/catalog.json';
const MAX=320000, MAX_ROWS=250;
const TEXT=['name','description','age','notes','registration','place','transit'], DATES=['date','range_start','range_end'], TIMES=['start','end'], PRICES=['price3','price4','min_price3','min_price4'], URLS=['source','location_source','photo_url','photo_source'];
const ENUMS={category:['Музеи','Городские события','Мультимедиа','Мастерские','Золотое кольцо','Вузы','ЦМИТ','Кванториумы'],location_precision:['venue','area'],photo_kind:['event','venue','source_page'],verification_status:['verified','partial','unverified'],schedule_type:['session','opening_hours','flexible','unknown'],crowd:['high','moderate','unknown','low']};
const BOOLEAN=['confirmed','technology','family'], STAMP=['checked_at','updated_at'];
const FIELDS=new Set(['id','latitude','longitude',...TEXT,...DATES,...TIMES,...PRICES,...URLS,...BOOLEAN,...STAMP,...Object.keys(ENUMS)]);
const PRIVATE=/семья\s+планирует|(?:семейный|мой|наш|личный)\s+(?:план|бюджет|выбор|визит)|наш[аиу]?\s+билет|(?:личн[а-я]+|домашн[а-я]+|мой|наш)\s+адрес|адрес\s+дома|(?:мы|я)\s+(?:ид[её]м|ид[уё]|купил[аи]?|оплатил[аи]?|забронировал[аи]?|зарегистрировал[аи]?)|предложенн[а-я]+\s+(визит|день|время)|реб[её]нк[а-я]*\s+5\s+лет|пятилетн[а-я]+|(?:паспорт|бронирование)\s*[:№]\s*\d+/i;
const stamp=x=>typeof x==='string'&&x.length<40&&Number.isFinite(Date.parse(x));
const isoDate=x=>typeof x==='string'&&/^(2026-12-(2[1-9]|3[01])|2027-01-0[1-9]|2027-01-10)$/.test(x);
const hhmm=x=>typeof x==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const safeURL=x=>{try{const u=new URL(x);return typeof x==='string'&&x.length<=2048&&u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
export function validate(data){
 if(!data||Object.keys(data).some(k=>!['schema','source','updated_at','events'].includes(k))||data.schema!==1||typeof data.source!=='string'||data.source.length>180||PRIVATE.test(data.source)||!stamp(data.updated_at)||!Array.isArray(data.events)||!data.events.length||data.events.length>MAX_ROWS)throw Error('Invalid public envelope');
 const ids=new Set();for(const e of data.events){
  if(!e||Object.keys(e).some(k=>!FIELDS.has(k))||!Number.isSafeInteger(e.id)||e.id<0||e.id>=100000||ids.has(e.id)||typeof e.name!=='string'||!e.name||!ENUMS.category.includes(e.category)||!safeURL(e.source))throw Error('Invalid public event');ids.add(e.id);
  for(const k of TEXT)if(e[k]!=null&&(typeof e[k]!=='string'||e[k].length>5000||PRIVATE.test(e[k])))throw Error('Invalid public text');
  for(const k of DATES)if(e[k]!=null&&!isoDate(e[k]))throw Error('Invalid date');if(!!e.range_start!==!!e.range_end||e.range_start>e.range_end)throw Error('Invalid range');
  for(const k of TIMES)if(e[k]!=null&&e[k]!==''&&!hhmm(e[k]))throw Error('Invalid time');
  for(const k of PRICES)if(e[k]!=null&&(!Number.isFinite(e[k])||e[k]<0||e[k]>1000000))throw Error('Invalid price');
  for(const k of URLS)if(e[k]!=null&&e[k]!==''&&!safeURL(e[k]))throw Error('Invalid URL');
  for(const k of BOOLEAN)if(e[k]!=null&&typeof e[k]!=='boolean')throw Error('Invalid flag');
  for(const k of STAMP)if(e[k]!=null&&!stamp(e[k]))throw Error('Invalid timestamp');
  for(const [k,v]of Object.entries(ENUMS))if(e[k]!=null&&!v.includes(e[k]))throw Error('Invalid category/enum');
  if(e.latitude!=null&&(!Number.isFinite(e.latitude)||e.latitude<54||e.latitude>58)||e.longitude!=null&&(!Number.isFinite(e.longitude)||e.longitude<35||e.longitude>42))throw Error('Invalid venue coordinates');
 }return data;
}
async function snapshot(fetcher){
 const r=await fetcher(SOURCE,{redirect:'error',cache:'no-store',headers:{Accept:'application/json'}});if(!r.ok||r.url!==SOURCE||!r.body)throw Error('Public snapshot unavailable');
 const reader=r.body.getReader(),items=[];let total=0;try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX)throw Error('Snapshot too large');items.push(value)}}finally{await reader.cancel().catch(()=>{})}
 const bytes=new Uint8Array(total);let n=0;for(const value of items){bytes.set(value,n);n+=value.byteLength}return validate(JSON.parse(new TextDecoder().decode(bytes)));
}
export async function ingest(env,fetcher=fetch){
 const data=await snapshot(fetcher), rows=[...data.events].sort((a,b)=>a.id-b.id), bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(rows))),rev=[...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,'0')).join('');
 const db=env.CATALOG, stmt=(sql,...args)=>db.prepare(sql).bind(...args),commands=[db.prepare("CREATE TABLE IF NOT EXISTS event_versions (revision TEXT NOT NULL,id INTEGER NOT NULL,payload TEXT NOT NULL CHECK(json_valid(payload) AND json_extract(payload,'$.id')=id),PRIMARY KEY(revision,id))"),db.prepare('CREATE TABLE IF NOT EXISTS catalog_meta (id INTEGER PRIMARY KEY CHECK(id=1),revision TEXT NOT NULL,updated_at TEXT NOT NULL)')];
 const tuples=[];let chunk=[];for(const row of rows){const next=JSON.stringify([...chunk,row]);if(new TextEncoder().encode(next).length>30000&&chunk.length){tuples.push(JSON.stringify(chunk));chunk=[]}chunk.push(row)}if(chunk.length)tuples.push(JSON.stringify(chunk));
 for(const body of tuples)commands.push(stmt("INSERT OR IGNORE INTO event_versions(revision,id,payload) SELECT ?,json_extract(value,'$.id'),value FROM json_each(?)",rev,body));
 commands.push(stmt("INSERT INTO catalog_meta(id,revision,updated_at) SELECT 1,?,? WHERE (SELECT COUNT(*) FROM event_versions WHERE revision=?)=? ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,updated_at=excluded.updated_at WHERE excluded.updated_at >= catalog_meta.updated_at",rev,data.updated_at,rev,rows.length));
 const result=await db.batch(commands);if(!result.every(x=>x.success))throw Error('Catalog revision not committed');return {revision:rev,rows:rows.length};
}
export default {
 async scheduled(controller,env,ctx){if((controller.scheduledTime??Date.now())>=Date.parse('2027-01-10T21:00:00Z'))return;ctx.waitUntil(ingest(env));},
 async fetch(request,env){
  const u=new URL(request.url),headers={'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Cache-Control':'public,max-age=60','X-Content-Type-Options':'nosniff'};
  if(u.pathname!=='/catalog')return new Response(JSON.stringify({error:'Not found'}),{status:404,headers});
  if(request.method!=='GET')return new Response(JSON.stringify({error:'Read-only'}),{status:405,headers:{...headers,Allow:'GET'}});
  try {const result=await env.CATALOG.prepare('SELECT m.updated_at,e.id,e.payload FROM catalog_meta m JOIN event_versions e ON e.revision=m.revision WHERE m.id=1 ORDER BY e.id').all();if(!result.success||!result.results?.length)throw Error();const body={schema:1,source:'Публичные афиши зимних каникул · Москва и область',updated_at:result.results[0].updated_at,events:result.results.map(r=>JSON.parse(r.payload))};return Response.json(body,{headers});}
  catch{return Response.json({error:'Catalog unavailable'},{status:503,headers:{...headers,'Cache-Control':'no-store'}});}
 }
};
