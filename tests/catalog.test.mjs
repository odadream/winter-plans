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
