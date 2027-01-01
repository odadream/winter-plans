const sections = [
  [0,2,'Афиша'], [4,10,'Карта'], [2,3,'Заранее'], [3,4,'Мой план']
];
const initialDay = moscowToday();
day = days.some(([d])=>d===initialDay) ? initialDay : 0;

let byVenue = false;
let week = Math.max(0, Math.min(Math.ceil(days.length/7)-1,Math.floor((day-21)/7)));
const lastWeek=Math.ceil(days.length/7)-1;
let browse = {day,fil,cat};

function switchTab(next) {
  if (next===tab) return window.scrollTo(0,0);
  const browsing = t=>t===0 || t===4;
  if (tab===0) browse={day,fil,cat};
  if(tab===4) browse={...browse,fil,cat};
  ({day,fil,cat}=browsing(next)?{...browse,day:next===4?0:browse.day}:{day:0,fil:[],cat:-1});
  tab=next;
  $('options').open=false;
  render();
  window.scrollTo(0,0);
}

function selectDay(d) {
  if(![0,-1,...days.map(v=>v[0])].includes(d))return;
  day=d;
  if(d>0)week=Math.floor((d-21)/7);
  render();
}
function weekLabel(n){const v=days.slice(n*7,n*7+7);return v[0][1].split(',')[0]+' – '+v.at(-1)[1].split(',')[0]}
function refreshWeekControls(){
 const title=$('week-title'),prev=$('week-prev'),next=$('week-next');
 if(title)title.textContent=weekLabel(week);
 if(prev)prev.disabled=week===0;
 if(next)next.disabled=week===lastWeek;
}
function moveWeek(n){
 const rail=$('date-rail');if(!rail)return;
 week=Math.max(0,Math.min(lastWeek,week+n));refreshWeekControls();
 rail.scrollTo({left:rail.clientWidth*week,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function dateStrip(rows) {
 const today=moscowToday();
 const pages=Array.from({length:lastWeek+1},(_,n)=>'<div class="ribbon">'+days.slice(n*7,n*7+7).map(([d,label])=>{
   const matching=rows.filter(x=>matchesDay(x,d)),count=groupEvents(matching).length;
   const planned=st.plan.filter(i=>data[i]&&get(i,true).d===d).length,level=count===0?0:count===1?1:count<=3?2:3;
   return `<button data-day="${d}" class="density-${level}" aria-pressed="${d===day}" aria-current="${d===today?'date':'false'}" aria-label="${label}, вариантов ${count}, в плане ${planned}${d===today?', сегодня':''}" onclick="selectDay(${d})"><span class="weekday">${label.split(', ')[1]}</span><strong>${d>31?d-31:d}</strong><i>${planned?icon('check'):''}${count}</i></button>`;
 }).join('')+'</div>').join('');
 return `<div class="dates" aria-label="Календарь">
  <div class="weekbar"><button id="week-prev" aria-label="Предыдущая неделя" onclick="moveWeek(-1)" ${week===0?'disabled':''}>${icon('left')}</button><b id="week-title">${weekLabel(week)}</b><button id="week-next" aria-label="Следующая неделя" onclick="moveWeek(1)" ${week===lastWeek?'disabled':''}>${icon('right')}</button></div>
  <div id="date-rail" class="date-rail" tabindex="0" aria-label="Недели: прокрутите влево или вправо">${pages}</div>
  <div class="date-scope">${days.some(([d])=>d===today)?btn('Сегодня','selectDay('+today+')',today===day):''}${btn('Весь период','selectDay(0)',day===0)}${btn('Без даты','selectDay(-1)',day===-1)}</div>
 </div>`;
}
function mountDateRail(){
 const rail=$('date-rail');if(!rail)return;
 rail.scrollLeft=rail.clientWidth*week;
 rail.addEventListener('scroll',()=>{if(!rail.clientWidth)return;week=Math.max(0,Math.min(lastWeek,Math.round(rail.scrollLeft/rail.clientWidth)));refreshWeekControls()},{passive:true});
}
function renderFilters(rows) {
  $('options').hidden=tab===4&&mapMode==='winter';
  const n=fil.length+Number(cat>=0);
  $('filter-label').innerHTML='<span>Фильтры'+(n?' · '+n:'')+'</span>'+icon('down');
  $('filters').innerHTML=`<select aria-label="Категория" onchange="cat=+this.value;render()">${opts([[-1,'Все категории'],...cats.map((s,i)=>[i,s])],cat)}</select>`+['Вход до '+st.budget.toLocaleString('ru-RU')+' ₽','Технологии','Всей семьёй','Без машины','Уточнить'+(loaded?' · '+rows.filter(incomplete).length:'')].map((s,i)=>btn((i<4?icon(6+i):'')+s,'toggle(fil,'+i+');render()',fil.includes(i))).join('')+`<select aria-label="Лимит бюджета" onchange="st.budget=+this.value;save()">${opts([[1000,'Лимит 1 000 ₽'],[2000,'Лимит 2 000 ₽'],[3000,'Лимит 3 000 ₽'],[5000,'Лимит 5 000 ₽'],[10000,'Лимит 10 000 ₽']],st.budget)}</select><select aria-label="Группа посетителей" onchange="st.n=+this.value;save()">${opts([[3,'3 человека'],[4,'4 человека']],st.n)}</select>`+(fil.length||cat>=0?btn('Сбросить','fil=[];cat=-1;render()'):'')
}

function matchesFilters(x) {
  if (cat>=0 && cat!==x.c) return false;
  const flags=[x.price!==null&&x.price<=st.budget,x.t,x.f,x.hasTransit,incomplete(x)];
  return fil.every(j=>flags[j]);
}

function compactRow(x) {
  const id=x.i, saved=st.plan.includes(id), compared=cmp.includes(id);
  const alert=ticketBlocked(x)||x.ageCaution;
  const visit=saved&&tab!==3&&get(id,true).d!==x.d?'В плане: '+date(get(id,true).d):'';
  const age=x.age.length<=18?x.age:x.ageCaution?'Возраст уточнить':'Возраст в деталях';
  const label=x.personal?'Мой визит':x.kind==='opening_hours'?'Часы работы':x.fixed?'':'Уточнить';
  const when=[day>0?'':(tab===3?date(x.d):publicPeriod(x)),x.a&&x.b?x.a+'–'+x.b:x.a?'с '+x.a:x.b?'до '+x.b:'Время уточнить',label].filter(Boolean).join(' · ');
  return `<article class="entry">
    <button class="open-event" onclick="detail(${id})">
      <span class="thumb"><span class="photo-empty">${icon(2)}</span><img src="${esc(photoURL(id))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="retryPhoto(this,${id})"></span>
      <span class="copy"><span class="when">${when}</span><strong>${x.name}</strong>
        <span class="where">${x.place}</span>
        <span class="facts"><b>${cost(x)}</b> <span class="${alert?'caution':''}">${[age,regLabel(x)].filter(Boolean).join(' · ')}</span></span>
        ${visit?'<span class="planned-date">'+visit+'</span>':''}
        ${clash(x).length?'<span class="caution">'+(clash(x).some(y=>hardClash(x,y))?'Пересечение в плане':'Возможное совпадение')+'</span>':''}
      </span>
    </button>
    <div class="actions">
      <button aria-label="${saved?(visit?'Изменить визит':'Убрать из плана'):'В мой план'} · ${x.name}" aria-pressed="${saved}" onclick="plan(${id})">${icon(saved?'check':4)}</button>
      <button aria-label="Сравнить · ${x.name}" aria-pressed="${compared}" onclick="pick(${id})">${icon(5)}</button>
    </div>
    ${tab===2&&x.reg?doneBtn(id):''}
  </article>`;
}

const openEvents=new Map();
function eventGroup(xs){
 if(xs.length===1)return compactRow(xs[0]);
 const first=xs[0],key=venueIdentity(first).key+'|'+eventIdentity(first);
 const saved=xs.filter(x=>st.plan.includes(x.i)).length;
 const dates=[...new Set(xs.map(publicPeriod))];
 const name=first.name.replace(/\s*\(повтор\)$/i,'');
 return `<details class="event-group" data-event-group="${esc(key)}" ontoggle="openEvents.set(this.dataset.eventGroup,this.open)" ${openEvents.get(key)?'open':''}>
 <summary><span class="thumb"><span class="photo-empty">${icon(2)}</span><img src="${esc(photoURL(first.i))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="retryPhoto(this,${first.i})"></span>
 <span class="copy"><span class="when">${dates.length<=3?dates.join(', '):dates[0]+' – '+dates.at(-1)}</span><strong>${name}</strong><span class="where">${first.place}</span><span class="facts"><b>${xs.every(x=>cost(x)===cost(first))?cost(first):'Цены по сеансам'}</b><span>${xs.length} ${xs.length%10>=2&&xs.length%10<=4&&!(xs.length%100>=12&&xs.length%100<=14)?'сеанса':'сеансов'}${saved?' · в плане: '+saved:''}</span></span></span><span class="event-chevron">${icon('down')}</span></summary>
 <div class="sessions">${xs.map(x=>`<div class="session-row"><button class="session-open" onclick="detail(${x.i})"><span>${publicPeriod(x)}</span><b>${timeLabel(x.a,x.b)}</b><small>${cost(x)} · ${regLabel(x)}</small></button><div class="session-actions"><button aria-label="${st.plan.includes(x.i)?'Убрать из плана':'В мой план'}: ${x.name}, ${slot(x)}" aria-pressed="${st.plan.includes(x.i)}" onclick="plan(${x.i})">${icon(st.plan.includes(x.i)?'check':4)}</button><button aria-label="Сравнить: ${x.name}, ${slot(x)}" aria-pressed="${cmp.includes(x.i)}" onclick="pick(${x.i})">${icon(5)}</button></div></div>`).join('')}</div>
 </details>`;
}
function render() {
  if(mapObserver){mapObserver.disconnect();mapObserver=null}
  const focus=document.activeElement;
  const key=focus?.dataset.day;
  const action=focus?.getAttribute('onclick');
  const field=focus?.getAttribute('aria-label');
  const rows=all(tab===3);
  document.querySelector('nav').innerHTML=sections.map(([id,glyph,name])=>
    btn(icon(glyph)+name+(id===3&&st.plan.length?'<span class="nav-count" aria-hidden="true">'+st.plan.length+'</span>':''),'switchTab('+id+')',tab===id).replace('<button ', '<button aria-label="'+name+(id===3&&st.plan.length?' '+st.plan.length:'')+'" ')).join('');
  $('comp').innerHTML=icon(5)+'Сравнить '+cmp.length;
  renderFilters(rows);
  const filtered=rows.filter(matchesFilters);
  $('dates').innerHTML=tab===0?dateStrip(filtered):'';mountDateRail();
  let a=filtered.filter(x=>(tab===3?st.plan.includes(x.i)&&(!day||day===-1&&!x.d||x.d===day):matchesDay(x,day)&&(tab!==2||x.reg))).sort(byDate);
  const title=sections.find(([id])=>id===tab)[2];
  let html='';
  if(tab===2){a.sort((x,y)=>st.done.includes(x.i)-st.done.includes(y.i)||regPriority(x)-regPriority(y)||byDate(x,y)) }
  if(tab===3&&a.length)html='<section>За вход по известным ценам <b>'+a.reduce((s,x)=>s+(x.price??0),0).toLocaleString('ru-RU')+' ₽</b> · без цены '+a.filter(x=>x.price===null).length+' · без даты '+a.filter(x=>!x.d).length+' · осталось оформить '+a.filter(x=>x.reg&&!st.done.includes(x.i)).length+'</section>'

  const picker=`<select aria-label="Дата" onchange="selectDay(+this.value)">${opts([[0,'Все даты'],[-1,'Без даты'],...days],day)}</select>`;
  if(tab===4){a=all(mapOnlyPlan).filter(matchesFilters).filter(x=>!mapOnlyPlan||st.plan.includes(x.i)).sort(byDate);$('view').innerHTML='<div class="line wrap"><h2>'+ (mapMode==='winter'?'Зимние места':title)+' <span class="count">'+(mapMode==='winter'?winterRows().length:a.length)+'</span></h2>'+(mapMode==='events'?'<small>Весь период</small>':'')+'</div>';mountMap(a);return}
  const empty=!loaded?'Загружаем афишу…':tab===3&&!st.plan.length?'Добавьте событие закладкой в афише.':'Нет событий. Выберите другую дату или измените фильтры.';
  const group=tab===0&&byVenue;
  const eventGroups=groupEvents(a);
  const content=group?agendaCards(a):tab===0?eventGroups.map(eventGroup).join(''):a.map(compactRow).join('');
  $('view').innerHTML=`<div class="line wrap result-head"><h2 aria-live="polite">${title}${tab===0&&day>0?' <small class="scope-label">'+date(day).split(',')[0]+'</small>':''} <span class="count">${tab===0?eventGroups.length:a.length}</span></h2>
    ${tab===0?btn(group?'По времени':'По местам','byVenue=!byVenue;render()',group):''}${tab===0?'':picker}</div>
    ${html}${a.length?'<div class="'+(group?'entries grouped-entries':'entries')+'">'+content+'</div>':'<div class="empty">'+empty+'</div>'}${tab===3?localPanel():''}`;
  decorateSummaries($('view'));
  const controls=[...document.querySelectorAll('button,select')];
  controls.find(el=>key?el.dataset.day===key:action?el.getAttribute('onclick')===action:field&&el.getAttribute('aria-label')===field)?.focus({preventScroll:true});
}
function decorateSummaries(root){for(const el of root.querySelectorAll?.('summary')||[]){if(el.closest('.event-group,.venue-group')||el.querySelector('svg'))continue;el.insertAdjacentHTML('beforeend','<span class="summary-chevron">'+icon('down')+'</span>')}}
function show(title,html){let m=$('modal');m.setAttribute('aria-labelledby','modal-title');m.innerHTML='<div class="modal-head line"><h2 id="modal-title">'+title+'</h2><button class="modal-close" aria-label="Закрыть" onclick="this.closest(\'dialog\').close()">'+icon(11)+'</button></div>'+html;decorateSummaries(m);if(!m.open)m.showModal();m.scrollTop=0}
function detail(i){
 const x=get(i,false),visit=get(i,true),saved=st.plan.includes(i);
 const candidates=all(false).filter(y=>hit(x,y)),uncertain=all(false).filter(y=>sameDay(x,y)&&!hit(x,y)&&(x.unknownTime||y.unknownTime));
 const planned=st.plan.filter(j=>data[j]).map(j=>get(j,true)).filter(y=>hit(saved?visit:x,y));
 const groups=groupEvents(candidates);
 const source=x.url?'<a class="source-link" target="_blank" rel="noopener noreferrer" href="'+esc(x.url)+'">Афиша / билеты</a>':'<div class="warn">Ссылка на источник не указана</div>';
 const price3=priceLabel(x.price3,x.min3),price4=priceLabel(x.price4,x.min4);
 const prices=price3===price4?'<div class="price-single"><small>На троих или четверых</small><b>'+price3+'</b></div>':'<div><small>На троих</small><b>'+price3+'</b></div><div><small>На четверых</small><b>'+price4+'</b></div>';
 const ageUnknown=/^уточнить[.!]?$/i.test(x.age);
 const age=ageUnknown?'Возраст: уточнить перед визитом': 'Возраст: '+x.age;
 const overlaps=groups.length||uncertain.length?'<details class="detail-disclosure"><summary>'+(groups.length?'Другие события в это время ('+groups.length+')':'Другие события: время уточнить')+'</summary><div class="disclosure-body">'+(groups.length?'<p class="muted">Время может совпадать. Это варианты афиши, а не обязательно конфликт вашего плана.</p><ul class="overlap-list">'+groups.map(xs=>'<li>'+xs[0].name.replace(/\s*\(повтор\)$/i,'')+(xs.length>1?' <small>('+xs.length+' сеанса)</small>':'')+'</li>').join('')+'</ul>'+btn('Сравнить варианты','cmp=['+[i,...candidates.map(y=>y.i)]+'];render();compare()'):'')+(uncertain.length?'<p class="muted">Ещё '+uncertain.length+' вариантов на эту дату с неполным временем.</p>':'')+'</div></details>':'';
 show(x.name,`<div class="event-detail">
 <div class="detail-timing"><p class="date">${slot(x)}</p><small>${scheduleLabel(x)}</small>${saved&&visit.personal?'<p class="planned-date">Мой визит: '+slot(visit)+'</p>':''}</div>
 <div class="detail-actions">${btn(saved?'Изменить визит':'В мой план',"document.getElementById('visit-form').scrollIntoView({block:'start'})",true)}${saved?btn('Убрать из плана','removeVisit('+i+')'):''}</div>
 <div class="detail-description">${x.desc?'<p>'+x.desc+'</p>':''}<small>${cats[x.c]} · ${x.crowdUnknown?'Наплыв неизвестен':x.h?'Возможен высокий наплыв':'Ожидается умеренный наплыв'}</small></div>
 <div class="detail-location"><p><b>Где:</b> ${x.place}</p><p><b>Транспорт:</b> ${x.route||'Уточнить'}</p>${mapRouteLink(x)}</div>
 <div class="detail-prices">${prices}</div>
 <div class="detail-facts">${x.ageCaution?'<div class="warn">'+age+(ageUnknown?'':'<br>Проверьте условия перед бронированием.')+'</div>':'<p><b>Возраст:</b> '+x.age+'</p>'}<p><b>Запись:</b> ${x.reg||'Уточнить условия записи'}</p></div>
 ${source}
 ${planned.length?'<div class="warn"><b>'+ (planned.some(y=>hardClash(saved?visit:x,y))?'Пересечение в моём плане':'Возможное совпадение в моём плане')+'</b><ul class="overlap-list">'+groupEvents(planned).map(xs=>'<li>'+xs[0].name+'</li>').join('')+'</ul></div>':''}
 ${x.notes?'<details class="detail-disclosure"><summary>Уточнения из афиши</summary><div class="disclosure-body"><p>'+linkify(x.rawNotes)+'</p></div></details>':''}
 ${overlaps}
 <form id="visit-form" onsubmit="saveVisit(event,${i})"><h3>Мой визит</h3><small>Данные визита хранятся только на этом устройстве.</small><div class="visit-fields"><label class="visit-day">Дата<select name="d" aria-label="День">${opts([[0,'Без даты'],...days],visit.d)}</select></label><label>Начало<input name="a" aria-label="Начало" type="time" value="${visit.a}"></label><label>Окончание<input name="b" aria-label="Окончание" type="time" value="${visit.b}"></label><label class="visit-full">Вход на ${st.n} чел., ₽ <input name="r" type="number" min="0" max="1000000" placeholder="${cost(x)}" value="${safePrice(st.edit[i]?.['r'+st.n])??''}"></label><label class="visit-full">Участники <select name="party">${opts([[3,"2 взрослых + ребёнок"],[4,"3 взрослых + ребёнок"]],st.edit[i]?.party??st.n)}</select></label></div><label class="visit-check"><input name="registered" type="checkbox" ${st.done.includes(i)?"checked":""}> Регистрация / билеты оформлены</label><div class="detail-actions"><button type="submit" class="visit-submit">Сохранить в план</button>${btn('Сбросить уточнения','resetEdit('+i+')')}</div></form>
 </div>`)
}
function removeVisit(i){if(st.plan.includes(i))toggle(st.plan,i);const stored=save();$('modal').close();if(stored)showPlanNotice('Убрано из моего плана')}
function resetEdit(i){delete st.edit[i];save();detail(i)}
function saveVisit(e,i){e.preventDefault();const f=new FormData(e.target),o={...st.edit[i]},x=get(i),d=+f.get('d'),a=f.get('a')||'',b=f.get('b')||'';
 if(a&&b&&a>=b)return alert('Окончание должно быть позднее начала');
 if(d===x.sourceDay&&a===x.sourceA&&b===x.sourceB){delete o.d;delete o.a;delete o.b}else{Object.assign(o,{d,a,b})}
 if(f.get('r')!==''){const r=safePrice(+f.get('r'));if(r===null||r>1000000)return alert('Проверьте цену');o['r'+st.n]=r}else delete o['r'+st.n];
 o.party=+f.get('party')===3?3:4;st.edit[i]=o;if(!st.plan.includes(i))st.plan.push(i);if(f.get('registered')!==null){if(!st.done.includes(i))st.done.push(i)}else if(st.done.includes(i))toggle(st.done,i);
 const stored=save();$('modal').close();switchTab(3);showPlanNotice(stored?'Сохранено в мой план · '+x.name:'Добавлено в текущий план, но браузер не сохранил данные.');
}
function comparePlan(i){if(st.plan.includes(i)){toggle(st.plan,i);save()}else plan(i);compare()}
function compare(){let l=cmp.filter(i=>data[i]).map(i=>get(i,false));show('Сравнение',l.length<2?'<p>Нажмите «Сравнить» ещё на '+(2-l.length)+' карточках в афише.</p>':'<div class="scroll"><table>'+[x=>'<b>'+x.name+'</b>',slot,x=>l.some(y=>hardClash(x,y))?'Пересекается':l.some(y=>hit(x,y))?'Возможное совпадение':l.some(y=>sameDay(x,y)&&(x.unknownTime||y.unknownTime))?'Время уточнить':'Нет известных пересечений',cost,x=>x.age,x=>x.place+' · '+x.route,x=>x.reg||'Уточнить запись',x=>x.crowdUnknown?'Наплыв неизвестен':x.h?'Многолюдно':'Умеренный наплыв',x=>btn(st.plan.includes(x.i)?'Убрать из плана':'В мой план','comparePlan('+x.i+')',st.plan.includes(x.i))].map(fn=>'<tr>'+l.map(x=>'<td>'+fn(x)+'</td>').join('')+'</tr>').join('')+'</table></div><p>Дорога между площадками не учтена.</p>'+btn('Очистить сравнение',"cmp=[];render();$('modal').close()"))}
render();decorateSummaries(document.querySelector('footer'));refreshEvents();document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshEvents()});
