const $=id=>document.getElementById(id),paths=[
'M12 1V23M2 6L22 18M2 18L22 6M9 3L12 6L15 3M9 21L12 18L15 21M2 10L6 8L5 4M19 20L18 16L22 14M2 14L6 16L5 20M19 4L18 8L22 10',
'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
'M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21',
'M3 5H21V10Q17 12 21 14V19H3V14Q7 12 3 10ZM15 6V9M15 11V13M15 15V18',
'M5 4Q5 3 7 3H17Q19 3 19 4V22L12 17L5 22Z',
'M3 5H10V21H3ZM14 3H21V19H14Z',
'M3 6L18 3V7M3 7H21V20H3ZM21 12H15V16H21',
'M9 3H15M10 3V10L4 20Q4 21 6 21H18Q20 21 20 20L14 10V3M8 14H16',
'M10 11A4 4 0 1 0 9.9 11M2 21Q2 14 10 14T18 21M16 4Q23 8 16 11M18 14Q22 15 22 20',
'M5 18V6Q5 3 12 3T19 6V18ZM5 12H19M9 15H9.2M15 15H15.2M8 18L5 22M16 18L19 22',
'M12 22Q-3 6 12 2Q27 6 12 22ZM12 12A3 3 0 1 0 11.99 12',
'M5 5L19 19M5 19L19 5',
'M5 12l4 4L19 6','M15 5l-7 7 7 7','M9 5l7 7-7 7','M5 9l7 7 7-7','M12 5v14M5 12h14','M5 12h14','M3 11a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 13a9 9 0 0 1-15 6.7L3 16M3 21v-5h5','M3 15h8l2-8 5 1 2 5-3 3H3zM3 20H20','M3 20l17-4M10 4l4 4-3 5 7 3M14 8l5-3M9 4h.1','M6 21h12M8 17c-3-4 3-5 0-9M12 17c-3-4 3-5 0-13M16 17c-3-4 3-5 0-9']
const glyph={check:12,left:13,right:14,down:15,plus:16,minus:17,refresh:18,rink:19,slope:20,bath:21};
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[typeof n==='string'?glyph[n]:n]+'"/></svg>'
$('brand').innerHTML=icon(0)+'Зимние планы';$('refresh-events').innerHTML='<span>Обновить</span>'+icon('refresh')
const cats=['Музеи','Городские события','Мультимедиа','Мастерские','Золотое кольцо','Вузы','ЦМИТ','Кванториумы']
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validTime=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
function fromISO(d){if(typeof d!=='string'||d<'2026-12-21'||d>'2027-01-10'||!/^202[67]-\d\d-\d\d$/.test(d))return 0;return Number(d.slice(8,10))+(d.startsWith('2027-01')?31:0)}
function safePrice(x){return typeof x==='number'&&Number.isFinite(x)&&x>=0?x:null}
function safeLink(v){try{let u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
function readStorage(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
const planKey='winter-plans:local:v1';
function cleanPlan(value){
 const x=value&&typeof value==='object'?value:{},ids=v=>Array.isArray(v)?[...new Set(v.filter(i=>Number.isSafeInteger(i)&&i>=0&&i<100000))].slice(0,2000):[],plan=ids(x.plan),done=ids(x.done),edit={};
 if(x.edit&&typeof x.edit==='object'&&!Array.isArray(x.edit))for(const [k,v] of Object.entries(x.edit)){if(!/^\d+$/.test(k)||+k>=100000||!v||typeof v!=='object')continue;const item={};if(Number.isInteger(v.d)&&(v.d===0||v.d>=21&&v.d<=41))item.d=v.d;for(const key of ['a','b'])if(v[key]===''||validTime(v[key]))item[key]=v[key];if(item.a&&item.b&&item.a>=item.b){delete item.a;delete item.b}for(const key of ['r3','r4'])if(safePrice(v[key])!==null&&v[key]<=1000000)item[key]=v[key];if(v.party===3||v.party===4)item.party=v.party;edit[k]=item;}
 return {plan,done,edit,n:x.n===4?4:3,budget:Number.isFinite(x.budget)&&x.budget>=0&&x.budget<=1000000?x.budget:2000};
}
function loadState(){return cleanPlan(readStorage(planKey,{}))}
let st=loadState(),tab=0,cmp=[],fil=[],cat=-1,day=0;
const data=[],snapshotKey='winter-plans:catalog:v1';let snapshot=readStorage(snapshotKey,null),lastSync=0,isRefreshing=false,loaded=false;
function validateRows(rows){if(!Array.isArray(rows)||!rows.every(x=>x&&Number.isSafeInteger(x.id)&&x.id>=0&&x.id<100000&&typeof x.name==='string'&&cats.includes(x.category)))throw Error('Некорректная афиша');if(new Set(rows.map(x=>x.id)).size!==rows.length)throw Error('Дубли ID');return rows}
function setRecords(rows){validateRows(rows);data.length=0;for(const x of rows)data[x.id]=x;loaded=true}
try{if(snapshot?.rows){setRecords(snapshot.rows);lastSync=Number(snapshot.time)||0}}catch{snapshot=null}
const stamp=t=>new Date(t).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
async function refreshEvents(){
 if(isRefreshing)return;isRefreshing=true;let msg=$('sync'),button=$('refresh-events');if(button){button.disabled=true;button.setAttribute('aria-busy','true')}msg.textContent='Обновляем афишу…';
 try{
  const endpoint=window.WINTER_CONFIG?.catalogEndpoint;
  const fetchCatalog=async(url,remote)=>{const res=await fetch(url,{cache:remote?'no-store':'no-cache',signal:AbortSignal.timeout(6000),credentials:'omit',referrerPolicy:'no-referrer'});if(!res.ok)throw Error('HTTP '+res.status);const obj=await res.json();if(obj.schema!==1||!Array.isArray(obj.events)||!obj.events.length||!Number.isFinite(Date.parse(obj.updated_at)))throw Error('Некорректный каталог');validateRows(obj.events);return {result:obj,remote}};
  const candidates=await Promise.allSettled([fetchCatalog('./data/catalog.json',false),...(endpoint&&safeLink(endpoint)?[fetchCatalog(endpoint,true)]:[])]);const valid=candidates.filter(x=>x.status==='fulfilled').map(x=>x.value).sort((a,b)=>Date.parse(b.result.updated_at)-Date.parse(a.result.updated_at)||Number(b.remote)-Number(a.remote));
  if(!valid.length)throw Error('Нет доступного каталога');const {result,remote}=valid[0];
  if(result.schema!==1)throw Error('Версия каталога не поддерживается');const incomingStamp=Date.parse(result.updated_at);if(!Number.isFinite(incomingStamp))throw Error('Нет даты каталога');if(loaded&&incomingStamp<lastSync){msg.textContent='Сохранена более свежая афиша · '+data.filter(Boolean).length+' событий · данные '+stamp(lastSync)+' МСК';return}const rows=result.events,changed=!loaded||JSON.stringify(rows)!==JSON.stringify(data.filter(Boolean));setRecords(rows);lastSync=incomingStamp;
  try{localStorage.setItem(snapshotKey,JSON.stringify({time:lastSync,rows}))}catch{}
  msg.textContent=(navigator.onLine?(remote?'Афиша D1':'Афиша'):'Офлайн · сохранённая афиша')+' · '+rows.length+' событий · данные '+stamp(lastSync)+' МСК';if(changed)render();
 }catch(e){msg.textContent=loaded?'Нет связи · сохранённая афиша от '+stamp(lastSync)+' МСК':'Не удалось загрузить афишу. Нажмите «Обновить».';render()}finally{isRefreshing=false;if(button){button.disabled=false;button.removeAttribute('aria-busy')}}
}
let noticeTimer;
function showPlanNotice(message){const el=$('plan-status');if(el){clearTimeout(noticeTimer);el.textContent=message;el.hidden=false;if(!/не удалось|не сохранил|не сохран/i.test(message))noticeTimer=setTimeout(()=>el.hidden=true,3200)}}
const save=()=>{let stored=true;try{localStorage.setItem(planKey,JSON.stringify(st))}catch{stored=false;showPlanNotice('Не удалось сохранить выбор в браузере. Сохраните файл резервной копии.')}render();return stored};
const toggle=(a,i)=>a.includes(i)?a.splice(a.indexOf(i),1):a.push(i),date=d=>d?(d>31?d-31+' янв':d+' дек')+', '+['пн','вт','ср','чт','пт','сб','вс'][(d-21)%7]:'Нет даты';
const scheduleType=r=>{
 if(['session','opening_hours','flexible','unknown'].includes(r.schedule_type))return r.schedule_type;
 const note=r.notes||'';
 if(/часы (?:музея|работы|выставки|ярмарки|павильона|фестиваля|площадки)|работа фестиваля|музей открыт с|павильон открыт|не световой сеанс|последний вход|кассы до/i.test(note))return 'opening_hours';
 if(/предложенный (?:визит|день)|прогулка|пеший маршрут/i.test(note))return 'flexible';
 return r.confirmed?'session':r.start?'flexible':'unknown'
};
function get(i,usePersonal=tab===3||tab===2||tab===4&&mapOnlyPlan){const r=data[i],e=st.edit[i]&&typeof st.edit[i]==='object'?st.edit[i]:{},rangeStart=fromISO(r.range_start),rangeEnd=fromISO(r.range_end),sourceDay=fromISO(r.date),sourceA=validTime(r.start)?r.start:'',sourceB=validTime(r.end)?r.end:'',personal=usePersonal&&Number.isInteger(e.d)&&e.d>=0&&e.d<=41&&(e.d===0||e.d>=21),shownDay=(!usePersonal||!st.plan.includes(i))&&day>0&&rangeStart&&day>=rangeStart&&day<=rangeEnd?day:sourceDay,d=personal?e.d:shownDay,a=personal?(validTime(e.a)?e.a:''):sourceA,b=personal?(validTime(e.b)?e.b:''):sourceB,kind=scheduleType(r);
 const price3=safePrice(e.r3)??safePrice(r.price3),price4=safePrice(e.r4)??safePrice(r.price4);
 return {i,name:esc(r.name),c:cats.indexOf(r.category),d,a,b,sourceDay,sourceA,sourceB,rangeStart,rangeEnd,personal,kind,fixed:!!r.confirmed&&kind==='session',confirmed:!!r.confirmed,place:esc(r.place),rawPlace:r.place,desc:esc(r.description),age:esc(r.age||'Уточнить'),price:st.n===3?price3:price4,price3,price4,min3:safePrice(r.min_price3),min4:safePrice(r.min_price4),latitude:r.latitude,longitude:r.longitude,locationSource:safeLink(r.location_source),locationPrecision:r.location_precision,photoKind:r.photo_kind,photoSource:safeLink(r.photo_source),sourcePrice3:safePrice(r.price3),sourcePrice4:safePrice(r.price4),ageCaution:/уточнить|зависит от|(?:[6-9]|1[0-8])\+|школьники|от [6-9] лет/i.test(r.age||''),t:!!r.technology,f:!!r.family,reg:esc(r.registration),h:r.crowd==='high',route:esc(r.transit),url:safeLink(r.source),notes:esc(r.notes),rawNotes:r.notes||'',unknownTime:!a||!b,crowdUnknown:r.crowd==='unknown',hasTransit:!!r.transit&&!/^(уточнить|неизвестно|нет данных)/i.test(r.transit),priceOverride:safePrice(e['r'+st.n])!==null,updatedAt:r.updated_at}
}
const all=(usePersonal)=>data.filter(Boolean).map(r=>get(r.id,usePersonal));
const moneyLabel=p=>p===null?'Уточнить цену':p===0?'Бесплатно':p.toLocaleString('ru-RU')+' ₽';
const priceLabel=(p,m)=>p===null&&m!==null&&m!==undefined?'От '+moneyLabel(m)+' · уточнить':moneyLabel(p);
const cost=x=>x.price===0&&x.c===4?'Вход бесплатно':priceLabel(x.price,st.n===3?x.min3:x.min4);
const timeLabel=(a,b)=>a&&b?a+'–'+b:a?'с '+a+' · конец уточнить':b?'до '+b+' · начало уточнить':'время уточнить';
const slot=x=>date(x.d)+(x.d?' · '+timeLabel(x.a,x.b):'');
const sourceSlot=x=>date(x.sourceDay)+(x.sourceDay?' · '+timeLabel(x.sourceA,x.sourceB):'');
const scheduleLabel=x=>x.personal?'Мой план':!x.d?'Уточнить дату':x.kind==='opening_hours'?'Часы работы · не сеанс':x.kind==='flexible'?'Гибкий визит · уточнить':x.fixed?'Сеанс по афише':'Предварительно';
const incomplete=x=>!x.confirmed||!x.sourceDay||!x.sourceA||!x.sourceB||x.sourcePrice3===null||x.sourcePrice4===null||x.ageCaution||!x.hasTransit||!x.url;
const matchesDay=(x,d)=>!d||d===-1?!d||(!x.d&&!x.rangeStart):x.personal?x.d===d:x.d===d||!!x.rangeStart&&d>=x.rangeStart&&d<=x.rangeEnd;
const sameDay=(x,y)=>x.d&&x.i!==y.i&&x.d===y.d;
const hit=(x,y)=>sameDay(x,y)&&!!x.a&&!!x.b&&!!y.a&&!!y.b&&x.a<y.b&&x.b>y.a;
const hardClash=(x,y)=>hit(x,y)&&(x.personal||x.fixed)&&(y.personal||y.fixed);
const clash=x=>st.plan.filter(i=>data[i]).map(i=>get(i,true)).filter(y=>hit(x,y));
const regPriority=x=>!x.reg?2:/свободный|без записи|по живой очереди|не нужен|не требуется/i.test(x.reg)?2:/заранее|предварительн|обязательн|забронировать|записаться|билет онлайн|регистраци/i.test(x.reg)?0:1;
// Availability is independently verified on the ticket source, not inferred from the programme date.
const ticketLabel=x=>{const r=String(x.reg||'');if(/^ОТМЕНЕНО/i.test(r))return 'Отменено';if(/^РАСПРОДАНО/i.test(r))return 'Распродано';if(/^БИЛЕТЫ НЕДОСТУПНЫ/i.test(r))return 'Билеты недоступны';const m=r.match(/^ОСТАЛОСЬ\s+(\d+)\s+БИЛЕТ/i);if(m)return 'Осталось '+m[1]+' билетов';if(/^БИЛЕТЫ ЕСТЬ/i.test(r))return 'Билеты есть · остаток неизвестен';if(/^НАЛИЧИЕ НЕ ПОДТВЕРЖДЕНО/i.test(r))return 'Наличие не подтверждено';return ''};
const ticketBlocked=x=>/^(Отменено|Распродано|Билеты недоступны)$/.test(ticketLabel(x));
const regLabel=x=>ticketLabel(x)?(st.done.includes(x.i)?'Оформлено · ':'')+ticketLabel(x):st.done.includes(x.i)?'Оформлено':!x.reg?'Запись: уточнить':regPriority(x)===0?'Проверить заранее':regPriority(x)===2?'Условия входа':'Проверить запись';
const btn=(s,fn,on=false,cls='')=>`<button type="button" class="${cls} ${on?'on':''}" aria-pressed="${on}" onclick="${fn}">${s}</button>`;
const opts=(a,v)=>a.map(([k,s])=>`<option value="${k}" ${k==v?'selected':''}>${s}</option>`).join('');
const days=Array.from({length:21},(_,i)=>[21+i,date(21+i)]);
const byDate=(x,y)=>(x.d||99)-(y.d||99)||(x.a||'99:99').localeCompare(y.a||'99:99')||x.name.localeCompare(y.name,'ru');
function linkify(v){const text=String(v??'');return text.split(/(https:\/\/[^\s<>]+)/g).map((part,i)=>{if(i%2===0)return esc(part);const address=part.replace(/[.,;)]+$/,'');const url=safeLink(address);return url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(address)+'</a>'+esc(part.slice(address.length)):esc(part)}).join('')}
function plan(i){const x=get(i,false),saved=st.plan.includes(i);
 if(saved&&tab!==3&&day>0&&x.rangeStart&&get(i,true).d!==day){detail(i);return}
 if(!saved&&day<=0&&x.rangeStart&&x.rangeEnd>x.rangeStart){detail(i);return}
 if(!saved&&day>0&&x.rangeStart&&matchesDay(x,day)){st.edit[i]={...st.edit[i],d:day,a:x.a,b:x.b}}
 toggle(st.plan,i);const stored=save();if($('modal').open)$('modal').close();if(stored)showPlanNotice(st.plan.includes(i)?'Добавлено в мой план':'Убрано из моего плана')}
function pick(i){toggle(cmp,i);render()}
function photoURL(id){return safeLink(data[id]?.photo_url)||'./assets/placeholder.svg'}
function retryPhoto(img,id){if(!img.src.endsWith('/assets/placeholder.svg')){img.src='./assets/placeholder.svg';return}img.hidden=true;img.parentElement.querySelector('.photo-empty').textContent='Фото недоступно'}
function doneBtn(i){return btn(st.done.includes(i)?icon('check')+'Оформлено · отменить':'Отметить оформление','toggle(st.done,'+i+');save();if($(\'modal\').open)detail('+i+')',st.done.includes(i))}
function moscowToday(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('ru-RU',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Europe/Moscow'}).formatToParts(now).map(x=>[x.type,x.value]));
 const y=+parts.year,m=+parts.month,d=+parts.day;
 return y===2026&&m===12?d:y===2027&&m===1?31+d:-1;
}

// Presentation hierarchy only. All concrete sessions keep their original IDs for
// plan, comparison, registration and MCP. A venue's room (after ·) is not a new venue.
const foldGroup=v=>String(v??'').normalize('NFKC').toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/\s+/g,' ').replace(/\s*,\s*/g,',').trim();
function venueIdentity(x){
 const label=String(x.rawPlace||'').split('·')[0].replace(/,\s*этаж\s*[−–-]?\d+.*$/i,'').trim();
 const exact=x.locationPrecision==='venue'&&x.locationSource&&Number.isFinite(x.latitude)&&Number.isFinite(x.longitude);
 const key=exact?'venue:'+x.locationSource+'|'+x.latitude+'|'+x.longitude:foldGroup(label)||'event:'+x.i;
 return {key,label:label||'Площадка уточняется'};
}
function eventIdentity(x){
 const rawName=String(data[x.i]?.name||x.name).replace(/\s*\(повтор\)\s*$/i,'').replace(/\s*·\s*(?:утро|день|вечер)\s*$/i,'');
 return foldGroup(rawName)+'|'+x.c;
}
function groupEvents(rows){
 const groups=new Map();
 for(const x of rows){const k=venueIdentity(x).key+'|'+eventIdentity(x);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x)}
 return [...groups.values()].map(xs=>xs.sort(byDate)).sort((a,b)=>byDate(a[0],b[0]));
}
function publicPeriod(x){
 if(x.rangeStart&&x.rangeEnd&&x.rangeStart!==x.rangeEnd)return date(x.rangeStart).split(',')[0]+' – '+date(x.rangeEnd).split(',')[0];
 return date(x.d).split(',')[0];
}
function groupAgenda(rows){
 const venues=new Map();
 for(const x of rows){
  const {key,label}=venueIdentity(x);
  if(!venues.has(key))venues.set(key,{key,label,events:new Map(),sessions:[]});
  const v=venues.get(key),k=eventIdentity(x);
  const named=l=>/^(?:музей|дарвиновский музей|театр)(?:\s|[+,]|$)/i.test(l)?1:0;
  if(named(label)>named(v.label))v.label=label;
  if(!v.events.has(k))v.events.set(k,[]);
  v.events.get(k).push(x);v.sessions.push(x);
 }
 return [...venues.values()].map(v=>({ ...v,events:[...v.events.values()].map(xs=>xs.sort(byDate)) }));
}
const venueOpen=new Map();
function setVenueOpen(el){venueOpen.set(el.dataset.venue,el.open)}
function agendaCards(rows){return groupAgenda(rows).map(v=>{
 if(v.sessions.length===1)return compactRow(v.sessions[0]);
 const selected=v.sessions.filter(x=>st.plan.includes(x.i)).length, dates=[...new Set(v.sessions.map(x=>x.d).filter(Boolean))].sort((a,b)=>a-b), span=dates.length===0?'Дата уточняется':dates.length===1?date(dates[0]):date(dates[0])+' — '+date(dates.at(-1));
 const names=v.events.slice(0,3).map(xs=>xs[0].name).join(' · ') + (v.events.length>3?' и ещё '+(v.events.length-3):'');
 const open=venueOpen.has(v.key)?venueOpen.get(v.key):day>0;
 return `<details class="venue-group" data-venue="${esc(v.key)}" ontoggle="setVenueOpen(this)" ${open?'open':''}><summary><div class="venue-heading"><span class="venue-name">${icon(10)} <b>${esc(v.label)}</b></span><small>${span} · мероприятий: ${v.events.length} · вариантов: ${v.sessions.length}${selected?' · в плане: '+selected:''}</small><span class="venue-preview">${names}</span></div><span class="venue-chevron" aria-hidden="true">${icon('down')}</span></summary><div class="venue-events entries">${v.events.map(eventGroup).join('')}</div></details>`;
 }).join('')}
