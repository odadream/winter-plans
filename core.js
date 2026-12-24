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
'M5 5L19 19M5 19L19 5']
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[n]+'"/></svg>'
$('brand').innerHTML=icon(0)+'Зимние планы'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
$('hero').innerHTML=`<svg viewBox="0 0 660 220" xmlns="http://www.w3.org/2000/svg"><defs><g id="tree"><path fill="#174a86" d="M0 0L-14 40H-8L-23 74H-13L-31 110H31L13 74H23L8 40H14Z"/><path fill="#fff" d="M0 0L-14 40L0 29L14 40ZM-8 40L-23 74L0 60L23 74L8 40L12 57L0 50L-13 57Z"/></g></defs><circle cx="441" cy="82" r="56" fill="#ffcf83"/>${seq(18,i=>'<rect fill="#b9d6f6" x="'+(110+i*34)+'" y="'+(80+i*47%70)+'" width="40" height="115"/>')}
<path fill="#fff" d="M0 220Q160 146 360 164T660 138V220Z"/>
<g transform="translate(294 15)"><path fill="#c74a3b" d="M-25 155V67H25V155Z"/><path fill="#175282" d="M-25 67L0 8L25 67Z"/><path fill="#e94932" d="M0 0L6 15L-9 5H9L-6 15Z"/><circle cy="90" r="18" fill="#193c64" stroke="#ffd076" stroke-width="3"/><path stroke="white" stroke-width="2" d="M0 78V90L9 94"/></g>
${[395,478,435].map((x,i)=>'<g transform="translate('+x+' '+[100,92,57][i]+')"><rect x="-20" width="40" height="100" fill="#fff"/><path d="M-21 77V0H21V77M0 77V0" fill="none" stroke="#cf4335" stroke-width="9"/><path d="M-17 0Q-40 -26 0 -49Q40 -26 17 0Z" fill="'+['#1977ab','#eb5736','#164687'][i]+'"/><path d="M-15 -4Q5 -10 3 -44M0 -3Q22 -18 13 -33" stroke="white" fill="none" stroke-width="5"/><circle cy="-49" r="4" fill="#ee9928"/></g>').join('')}
<path fill="#92b9e8" d="M54 220Q248 128 440 165T660 138V220Z"/>
${[ [210,75,1],[142,122,.8],[534,79,1],[605,16,1.8],[656,95,1.1],[95,166,.55]].map(([x,y,s])=>'<use href="#tree" transform="translate('+x+' '+y+') scale('+s+')"/>').join('')}
<path fill="white" d="M0 220Q125 176 274 192T660 179V220Z"/>
<g transform="translate(320 142) rotate(-3)"><path d="M45 0L70 -21L95 0" fill="none" stroke="#183d65" stroke-width="3"/><rect width="146" height="54" rx="12" fill="#ed4939"/><rect width="146" height="6" rx="3" fill="white"/>${seq(7,i=>'<rect x="'+(6+20*i)+'" y="10" width="15" height="22" rx="3" fill="#ffe5a0"/>')}<path stroke="white" stroke-width="4" d="M0 39H146"/><circle cx="23" cy="54" r="6" fill="#183d65"/><circle cx="122" cy="54" r="6" fill="#183d65"/></g>${seq(80,i=>'<circle fill="white" cx="'+(55+i*163%605)+'" cy="'+(i*67%215)+'" r="'+(1+i%3*.65)+'"/>')}</svg><div><b class="row">${icon(10)} Москва и окрестности</b><h1>Семейные каникулы</h1><span class="row">${icon(2)} 21 декабря 2026 — 10 января 2027</span></div>`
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
function setRecords(rows){if(!Array.isArray(rows)||!rows.every(x=>x&&Number.isSafeInteger(x.id)&&x.id>=0&&x.id<100000&&typeof x.name==='string'&&cats.includes(x.category)))throw Error('Некорректная афиша');if(new Set(rows.map(x=>x.id)).size!==rows.length)throw Error('Дубли ID');data.length=0;for(const x of rows)data[x.id]=x;loaded=true}
try{if(snapshot?.rows){setRecords(snapshot.rows);lastSync=Number(snapshot.time)||0}}catch{snapshot=null}
const stamp=t=>new Date(t).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
async function refreshEvents(){
 if(isRefreshing)return;isRefreshing=true;let msg=$('sync'),button=$('refresh-events');if(button)button.disabled=true;msg.textContent='Обновляем афишу…';
 try{
  const endpoint=window.WINTER_CONFIG?.catalogEndpoint;
  const fetchCatalog=async(url,remote)=>{const res=await fetch(url,{cache:remote?'no-store':'no-cache',signal:AbortSignal.timeout(6000),credentials:'omit',referrerPolicy:'no-referrer'});if(!res.ok)throw Error('HTTP '+res.status);const obj=await res.json();if(obj.schema!==1||!Array.isArray(obj.events)||!obj.events.length||!Number.isFinite(Date.parse(obj.updated_at)))throw Error('Некорректный каталог');return {result:obj,remote}};
  const candidates=await Promise.allSettled([fetchCatalog('./data/catalog.json',false),...(endpoint&&safeLink(endpoint)?[fetchCatalog(endpoint,true)]:[])]);const valid=candidates.filter(x=>x.status==='fulfilled').map(x=>x.value).sort((a,b)=>Date.parse(b.result.updated_at)-Date.parse(a.result.updated_at)||Number(b.remote)-Number(a.remote));
  if(!valid.length)throw Error('Нет доступного каталога');const {result,remote}=valid[0];
  if(result.schema!==1)throw Error('Версия каталога не поддерживается');const incomingStamp=Date.parse(result.updated_at);if(!Number.isFinite(incomingStamp))throw Error('Нет даты каталога');if(loaded&&incomingStamp<lastSync){msg.textContent='Сохранена более свежая афиша · '+data.filter(Boolean).length+' событий · данные '+stamp(lastSync)+' МСК';return}const rows=result.events,changed=!loaded||JSON.stringify(rows)!==JSON.stringify(data.filter(Boolean));setRecords(rows);lastSync=incomingStamp;
  try{localStorage.setItem(snapshotKey,JSON.stringify({time:lastSync,rows}))}catch{}
  msg.textContent=(navigator.onLine?(remote?'Афиша D1':'Афиша'):'Офлайн · сохранённая афиша')+' · '+rows.length+' событий · данные '+stamp(lastSync)+' МСК';if(changed)render();
 }catch(e){msg.textContent=loaded?'Нет связи · сохранённая афиша от '+stamp(lastSync)+' МСК':'Не удалось загрузить афишу. Нажмите «Обновить».';render()}finally{isRefreshing=false;if(button)button.disabled=false}
}
function showPlanNotice(message){const el=$('plan-status');if(el){el.textContent=message;el.hidden=false}}
const save=()=>{let stored=true;try{localStorage.setItem(planKey,JSON.stringify(st))}catch{stored=false;showPlanNotice('Не удалось сохранить выбор в браузере. Сохраните файл резервной копии.')}render();return stored};
const toggle=(a,i)=>a.includes(i)?a.splice(a.indexOf(i),1):a.push(i),date=d=>d?(d>31?d-31+' янв':d+' дек')+', '+['пн','вт','ср','чт','пт','сб','вс'][(d-21)%7]:'Нет даты';
const scheduleType=r=>{
 if(['session','opening_hours','flexible','unknown'].includes(r.schedule_type))return r.schedule_type;
 const note=r.notes||'';
 if(/часы (?:музея|работы|выставки|ярмарки|павильона|фестиваля|площадки)|работа фестиваля|музей открыт с|павильон открыт|не световой сеанс|последний вход|кассы до/i.test(note))return 'opening_hours';
 if(/предложенный (?:визит|день)|прогулка|пеший маршрут/i.test(note))return 'flexible';
 return r.confirmed?'session':r.start?'flexible':'unknown'
};
function get(i){const r=data[i],e=st.edit[i]&&typeof st.edit[i]==='object'?st.edit[i]:{},rangeStart=fromISO(r.range_start),rangeEnd=fromISO(r.range_end),sourceDay=fromISO(r.date),sourceA=validTime(r.start)?r.start:'',sourceB=validTime(r.end)?r.end:'',personal=Number.isInteger(e.d)&&e.d>=0&&e.d<=41&&(e.d===0||e.d>=21),shownDay=day>0&&rangeStart&&day>=rangeStart&&day<=rangeEnd?day:sourceDay,d=personal?e.d:shownDay,a=personal?(validTime(e.a)?e.a:''):sourceA,b=personal?(validTime(e.b)?e.b:''):sourceB,kind=scheduleType(r);
 const price3=safePrice(e.r3)??safePrice(r.price3),price4=safePrice(e.r4)??safePrice(r.price4);
 return {i,name:esc(r.name),c:cats.indexOf(r.category),d,a,b,sourceDay,sourceA,sourceB,rangeStart,rangeEnd,personal,kind,fixed:!!r.confirmed&&kind==='session',confirmed:!!r.confirmed,place:esc(r.place),rawPlace:r.place,desc:esc(r.description),age:esc(r.age||'Уточнить'),price:st.n===3?price3:price4,price3,price4,min3:safePrice(r.min_price3),min4:safePrice(r.min_price4),latitude:r.latitude,longitude:r.longitude,locationSource:safeLink(r.location_source),locationPrecision:r.location_precision,photoKind:r.photo_kind,photoSource:safeLink(r.photo_source),sourcePrice3:safePrice(r.price3),sourcePrice4:safePrice(r.price4),ageCaution:/уточнить|зависит от|(?:[6-9]|1[0-8])\+|школьники|от [6-9] лет/i.test(r.age||''),t:!!r.technology,f:!!r.family,reg:esc(r.registration),h:r.crowd==='high',route:esc(r.transit),url:safeLink(r.source),notes:esc(r.notes),rawNotes:r.notes||'',unknownTime:!a||!b,crowdUnknown:r.crowd==='unknown',hasTransit:!!r.transit&&!/^(уточнить|неизвестно|нет данных)/i.test(r.transit),priceOverride:safePrice(e['r'+st.n])!==null,updatedAt:r.updated_at}
}
const all=()=>data.filter(Boolean).map(r=>get(r.id));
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
const clash=x=>st.plan.filter(i=>data[i]).map(get).filter(y=>hit(x,y));
const regPriority=x=>!x.reg?2:/свободный|без записи|по живой очереди|не нужен|не требуется/i.test(x.reg)?2:/заранее|предварительн|обязательн|забронировать|записаться|билет онлайн|регистраци/i.test(x.reg)?0:1;
// Availability is independently verified on the ticket source, not inferred from the programme date.
const ticketLabel=x=>{const r=String(x.reg||'');if(/^ОТМЕНЕНО/i.test(r))return 'Отменено';if(/^РАСПРОДАНО/i.test(r))return 'Распродано';if(/^БИЛЕТЫ НЕДОСТУПНЫ/i.test(r))return 'Билеты недоступны';const m=r.match(/^ОСТАЛОСЬ\s+(\d+)\s+БИЛЕТ/i);if(m)return 'Осталось '+m[1]+' билетов';if(/^БИЛЕТЫ ЕСТЬ/i.test(r))return 'Билеты есть · остаток неизвестен';if(/^НАЛИЧИЕ НЕ ПОДТВЕРЖДЕНО/i.test(r))return 'Наличие не подтверждено';return ''};
const ticketBlocked=x=>/^(Отменено|Распродано|Билеты недоступны)$/.test(ticketLabel(x));
const regLabel=x=>ticketLabel(x)?(st.done.includes(x.i)?'✓ Оформлено · ':'')+ticketLabel(x):st.done.includes(x.i)?'✓ Оформлено':!x.reg?'Без записи':regPriority(x)===0?'Проверить заранее':regPriority(x)===2?'Условия входа':'Проверить запись';
const btn=(s,fn,on=false,cls='')=>`<button type="button" class="${cls} ${on?'on':''}" aria-pressed="${on}" onclick="${fn}">${s}</button>`;
const opts=(a,v)=>a.map(([k,s])=>`<option value="${k}" ${k==v?'selected':''}>${s}</option>`).join('');
const days=Array.from({length:21},(_,i)=>[21+i,date(21+i)]);
const byDate=(x,y)=>(x.d||99)-(y.d||99)||(x.a||'99:99').localeCompare(y.a||'99:99')||x.name.localeCompare(y.name,'ru');
function linkify(v){const text=String(v??'');return text.split(/(https:\/\/[^\s<>]+)/g).map((part,i)=>{if(i%2===0)return esc(part);const address=part.replace(/[.,;)]+$/,'');const url=safeLink(address);return url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(address)+'</a>'+esc(part.slice(address.length)):esc(part)}).join('')}
function plan(i){if(!st.plan.includes(i)&&day>0&&get(i).rangeStart){const x=get(i);st.edit[i]={...st.edit[i],d:day,a:x.a,b:x.b}}toggle(st.plan,i);const stored=save();if($('modal').open)$('modal').close();if(stored)showPlanNotice(st.plan.includes(i)?'Добавлено в мой план':'Убрано из моего плана')}
function pick(i){toggle(cmp,i);render()}
function photoURL(id){return safeLink(data[id]?.photo_url)||'./assets/placeholder.svg'}
function retryPhoto(img,id){if(!img.src.endsWith('/assets/placeholder.svg')){img.src='./assets/placeholder.svg';return}img.hidden=true;img.parentElement.querySelector('.photo-empty').textContent='Фото недоступно'}
function card(x){let {i,p,reg,h}=x,sel=st.plan.includes(i)
return `<article class="card"><div class="pic"><span class="photo-empty">Фото площадки</span><img src="${esc(photoURL(i))}" alt="Фото мероприятия или площадки" loading="lazy" decoding="async" width="300" height="180" referrerpolicy="no-referrer" onload="this.classList.add('loaded')" onerror="retryPhoto(this,${i})"><span class="tag">${cats[x.c]}</span></div><button aria-label="${sel?'Убрать из программы':'В программу'}" aria-pressed="${sel}" class="save ${sel?'on':''}" onclick="plan(${i})">${icon(4)}</button><div class="info"><div class="date">${slot(x)}</div><small>${scheduleLabel(x)}</small><h3>${x.name}</h3><small class="mobile-category">${cats[x.c]}</small><div class="row muted">${icon(10)}${x.place}</div><p>${x.desc}</p><div class="meta"><span class="${x.ageCaution?'hot':''}">${x.age}</span><span class="${h?'hot':''}">${x.crowdUnknown?'Наплыв неизвестен':h?'Многолюдно':'Умеренный наплыв'}</span><span class="${ticketBlocked(x)?'hot':''}">${regLabel(x)}</span>${sel&&st.edit[i]?.party?'<span class="plan-party">'+(st.edit[i].party-1)+' взрослых + 1 ребёнок</span>':''}</div>${clash(x).length?'<div class="warn">'+(clash(x).some(y=>hardClash(x,y))?'Пересечение в плане':'Возможное совпадение')+' · '+clash(x).map(y=>y.name).join(', ')+'</div>':''}<div class="line bottom"><b>${cost(x)}</b>${btn(icon(5)+(cmp.includes(i)?'Снять':'Сравнить'),'pick('+i+')',cmp.includes(i))}${btn('Детали','detail('+i+')')}</div>${tab===2&&reg?doneBtn(i):''}</div></article>`}
function doneBtn(i){return btn(st.done.includes(i)?'✓ Оформлено · отменить':'Отметить оформление','toggle(st.done,'+i+');save();if($(\'modal\').open)detail('+i+')',st.done.includes(i))}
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
function groupAgenda(rows){
 const venues=new Map();
 for(const x of rows){
  const {key,label}=venueIdentity(x);
  if(!venues.has(key))venues.set(key,{key,label,events:new Map(),sessions:[]});
  const v=venues.get(key),rawName=String(data[x.i]?.name||x.name).replace(/\s*\(повтор\)\s*$/i,'').replace(/\s*·\s*(?:утро|день|вечер)\s*$/i,''),k=foldGroup(rawName)+'|'+x.c;
  const named=l=>/^(?:музей|дарвиновский музей|театр)(?:\s|[+,]|$)/i.test(l)?1:0;
  if(named(label)>named(v.label))v.label=label;
  if(!v.events.has(k))v.events.set(k,[]);
  v.events.get(k).push(x);v.sessions.push(x);
 }
 return [...venues.values()].map(v=>({ ...v,events:[...v.events.values()].map(xs=>xs.sort(byDate)) }));
}
const venueOpen=new Map();
function setVenueOpen(el){venueOpen.set(el.dataset.venue,el.open)}
function sessionRow(x){const i=x.i,selected=st.plan.includes(i);return `<div class="session-row"><div class="session-time"><b>${slot(x)}</b><small class="${ticketBlocked(x)?'session-warning':''}">${cost(x)} · ${regLabel(x)}</small>${clash(x).length?'<small class="session-warning">Пересечение в плане</small>':''}</div><div class="session-actions">${btn(icon(4), 'plan('+i+')',selected,'session-save').replace('<button ', '<button aria-label="'+(selected?'Убрать из плана':'В мой план')+' · '+esc(slot(x))+'" ')}${btn(icon(5), 'pick('+i+')',cmp.includes(i),'session-compare').replace('<button ', '<button aria-label="'+(cmp.includes(i)?'Убрать из сравнения':'Сравнить')+' · '+esc(slot(x))+'" ')}${btn('Детали','detail('+i+')')}${tab===2&&x.reg?doneBtn(i):''}</div></div>`}
function groupedEvent(xs){if(xs.length===1)return card(xs[0]);const x=xs[0];return `<article class="card session-group"><div class="pic"><span class="photo-empty">Фото площадки</span><img src="${esc(photoURL(x.i))}" alt="Фото мероприятия или площадки" loading="lazy" decoding="async" referrerpolicy="no-referrer" onload="this.classList.add('loaded')" onerror="retryPhoto(this,${x.i})"><span class="tag">${cats[x.c]}</span></div><div class="info"><h3>${x.name}</h3><small class="mobile-category">${cats[x.c]}</small><div class="row muted">${icon(10)}${x.place}</div><p>${x.desc}</p><div class="meta"><span>${x.age}</span><span>Вариантов: ${xs.length}</span></div><div class="session-list">${xs.map(sessionRow).join('')}</div></div></article>`}
function agendaCards(rows){return groupAgenda(rows).map(v=>{
 if(v.sessions.length===1)return card(v.sessions[0]);
 const selected=v.sessions.filter(x=>st.plan.includes(x.i)).length, dates=[...new Set(v.sessions.map(x=>x.d).filter(Boolean))].sort((a,b)=>a-b), span=dates.length===0?'Дата уточняется':dates.length===1?date(dates[0]):date(dates[0])+' — '+date(dates.at(-1));
 const names=v.events.slice(0,3).map(xs=>xs[0].name).join(' · ') + (v.events.length>3?' и ещё '+(v.events.length-3):'');
 const open=venueOpen.has(v.key)?venueOpen.get(v.key):!!day;
 return `<details class="venue-group" data-venue="${esc(v.key)}" ontoggle="setVenueOpen(this)" ${open?'open':''}><summary><div class="venue-heading"><span class="venue-name">${icon(10)} <b>${esc(v.label)}</b></span><small>${span} · мероприятий: ${v.events.length} · вариантов: ${v.sessions.length}${selected?' · в плане: '+selected:''}</small><span class="venue-preview">${names}</span></div><span class="venue-chevron" aria-hidden="true">⌄</span></summary><div class="venue-events grid">${v.events.map(groupedEvent).join('')}</div></details>`;
 }).join('')}
