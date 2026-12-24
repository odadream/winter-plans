import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
export const allowedFields=new Set(['id','name','category','date','start','end','place','description','age','price3','price4','min_price3','min_price4','latitude','longitude','location_source','location_precision','technology','family','registration','crowd','transit','source','photo_url','photo_source','photo_kind','verification_status','checked_at','confirmed','schedule_type','notes','updated_at','range_start','range_end']);
const category=new Set(['Музеи','Городские события','Мультимедиа','Мастерские','Золотое кольцо','Вузы','ЦМИТ','Кванториумы']);
const textFields=['name','description','age','notes','registration','place','transit'];
const date=x=>x==null||/^(2026-12-(2[1-9]|3[01])|2027-01-0[1-9]|2027-01-10)$/.test(x);
const time=x=>x==null||x===''||/^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const safeURL=x=>{if(x==null||x==='')return true;try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
export function validate(data){
 if(data?.schema!==1||!Array.isArray(data.events)||!Number.isFinite(Date.parse(data.updated_at)))throw new Error('Invalid snapshot envelope');
 const ids=new Set();
 for(const x of data.events){
  if(Object.keys(x).some(k=>!allowedFields.has(k)))throw new Error('Unexpected public-field key at '+x.id);
  if(!Number.isSafeInteger(x.id)||x.id<0||x.id>=100000||ids.has(x.id)||!x.name||!category.has(x.category))throw new Error('Invalid event ID/name/category '+x.id);
  ids.add(x.id);
  for(const k of textFields)if(x[k]!=null&&(typeof x[k]!=='string'||x[k].length>5000))throw new Error('Invalid text '+k);
  // Defense-in-depth: not a substitute for human review of public facts.
  const text=textFields.map(k=>x[k]||'').join(' ');
  if(/семья\s+планирует|(?:семейный|мой|наш|личный)\s+(?:план|бюджет|выбор|визит)|наш[аиу]?\s+билет|(?:личн[а-я]+|домашн[а-я]+|мой|наш)\s+адрес|адрес\s+дома|(?:мы|я)\s+(?:ид[её]м|ид[уё]|купил[аи]?|оплатил[аи]?|забронировал[аи]?|зарегистрировал[аи]?)|предложенн[а-я]+\s+(визит|день|время)|реб[её]нк[а-я]*\s+5\s+лет|пятилетн[а-я]+|(?:паспорт|бронирование)\s*[:№]\s*\d+/i.test(text))throw new Error('Possible private or suggested itinerary text at event '+x.id+' — rewrite from public source');
  for(const k of ['date','range_start','range_end'])if(!date(x[k]))throw new Error('Invalid date '+x.id);
  if((x.range_start&&!x.range_end)||(!x.range_start&&x.range_end)||x.range_start>x.range_end)throw new Error('Invalid range '+x.id);
  for(const k of ['start','end'])if(!time(x[k]))throw new Error('Invalid time '+x.id);
  for(const k of ['price3','price4','min_price3','min_price4'])if(x[k]!=null&&(!Number.isFinite(x[k])||x[k]<0||x[k]>1000000))throw new Error('Invalid public price estimate '+x.id);
  for(const k of ['source','location_source','photo_url','photo_source'])if(!safeURL(x[k]))throw new Error('Invalid public source '+x.id);
  if(!x.source)throw new Error('Missing source '+x.id);
  if(x.latitude!=null&&(!Number.isFinite(x.latitude)||x.latitude<54||x.latitude>58))throw new Error('Unexpected public location '+x.id);
  if(x.longitude!=null&&(!Number.isFinite(x.longitude)||x.longitude<35||x.longitude>42))throw new Error('Unexpected public location '+x.id);
 }
 return data;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){const data=validate(JSON.parse(fs.readFileSync(process.argv[2]||'data/catalog.json','utf8')));console.log('Public catalog:',data.events.length,'valid rows');}
