import fs from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validate} from '../scripts/validate-catalog.mjs';
import worker from '../d1/worker.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../data/catalog.json',import.meta.url)));
test('nonempty public snapshot has unique stable IDs and sources',()=>{
 assert.ok(validate(data).events.length>0);
 assert.equal(new Set(data.events.map(x=>x.id)).size,data.events.length);
 for(const x of data.events)assert.ok(x.source);
});
test('private fields, dates, and unsafe URL fail validation',()=>{
 for(const patch of [{plan:[1]},{notes:'Семья планирует идти'},{source:'javascript:alert(1)'},{date:'2027-01-31'}]){
  const copy=structuredClone(data);Object.assign(copy.events[0],patch);assert.throws(()=>validate(copy));
 }
});
test('worker read-only public GET and method guard',async()=>{
 const env={CATALOG:{prepare:s=>({all:async()=>({success:true,results:[{payload:JSON.stringify(data.events[0]),id:data.events[0].id,updated_at:data.updated_at}]})})}};
 let r=await worker.fetch(new Request('https://catalog.example/catalog'),env);assert.equal(r.status,200);assert.equal((await r.json()).events[0].id,0);assert.equal(r.headers.get('Access-Control-Allow-Origin'),'*');
 r=await worker.fetch(new Request('https://catalog.example/catalog',{method:'POST'}),env);assert.equal(r.status,405);
 r=await worker.fetch(new Request('https://catalog.example/plan'),env);assert.equal(r.status,404);
});
import {DatabaseSync} from 'node:sqlite';
import {ingest,validate as validateIngest} from '../d1/worker.mjs';
const rawUrl='https://raw.githubusercontent.com/odadream/winter-plans/refs/heads/main/data/catalog.json';
function fixtureDB(){const db=new DatabaseSync(':memory:');const wrap=(sql,args=[])=>({sql,args,bind(...x){return wrap(sql,x)},all:async()=>({success:true,results:db.prepare(sql).all(...args)})});return {db,env:{CATALOG:{prepare:sql=>wrap(sql),batch:async xs=>{db.exec('BEGIN');try{for(const x of xs)db.prepare(x.sql).run(...x.args);db.exec('COMMIT');return xs.map(()=>({success:true}))}catch(e){db.exec('ROLLBACK');throw e}}}}}}
function publicFetcher(body,url=rawUrl){return async (requested,options)=>{assert.equal(requested,rawUrl);assert.equal(options.redirect,'error');const r=new Response(JSON.stringify(body));Object.defineProperty(r,'url',{value:url});return r}}
test('scheduled ingestion validates, stages atomically and is idempotent',async()=>{const {db,env}=fixtureDB();assert.equal(validateIngest(data).events.length,data.events.length);const a=await ingest(env,publicFetcher(data));assert.equal(a.rows,data.events.length);const b=await ingest(env,publicFetcher(data));assert.equal(a.revision,b.revision);assert.equal(db.prepare('SELECT COUNT(*) c FROM event_versions').get().c,data.events.length);const res=await worker.fetch(new Request('https://catalog.example/catalog'),env);assert.equal(res.status,200);assert.deepEqual((await res.json()).events,[...data.events].sort((a,b)=>a.id-b.id));for(const patch of [{plan:[1]},{confirmed:'true'},{notes:'Семья планирует идти'},{source:'http://example.test/'}]){const bad=structuredClone(data);Object.assign(bad.events[0],patch);await assert.rejects(ingest(env,publicFetcher(bad)));}await assert.rejects(ingest(env,publicFetcher(data,'https://evil.example/')));assert.equal(db.prepare('SELECT revision FROM catalog_meta').get().revision,a.revision);db.close()});

test('season ends January 10 in Moscow',async()=>{let invoked=false;await worker.scheduled({scheduledTime:Date.parse('2027-01-10T21:00:00Z')},{},{waitUntil(){invoked=true}});assert.equal(invoked,false)});
