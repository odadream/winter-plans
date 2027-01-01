// Map locations are area/venue reference points, not surveyed entrance coordinates.
const mapAreas=[
 [/вднх|просп\. мира, 119/i,'ВДНХ',55.83,37.63],
 [/манежная|кремл[её]вский дворец/i,'Кремль · Манежная',55.75,37.62],
 [/зарядье/i,'Зарядье',55.75,37.63],
 [/вавилова, 57|дарвиновский музей/i,'Дарвиновский музей',55.69,37.57],
 [/блинная гора|лавра|сергиев посад/i,'Сергиев Посад',56.31,38.13],
 [/дворца царя алексея/i,'Коломенское · дворец',55.66,37.67],
 [/коломенское|андропова, 39/i,'Коломенское',55.67,37.67],
 [/главное здание мгу|ленинские горы, 1/i,'МГУ',55.70,37.53],
 [/севастопольский просп/i,'Севастопольский проспект',55.68,37.59],
 [/корол[её]в|пионерская, 34/i,'Королёв',55.92,37.82],
 [/соборная площадь, владимир/i,'Владимир',56.13,40.41],
 [/дмитрия донского/i,'Северное Бутово',55.57,37.58],
 [/ходынский|авиапарк/i,'Ходынское поле',55.79,37.53],
 [/краснопресненская наб/i,'Краснопресненская набережная',55.75,37.54],
 [/зубовский/i,'Музей Москвы',55.74,37.59],
 [/остров мечты/i,'Остров Мечты',55.69,37.67],
 [/волгоградский проспект, вл. 168/i,'Усадьба Деда Мороза',55.69,37.81],
 [/кузьминки-люблино|кузьминки/i,'Кузьминки',55.69,37.79],
 [/50-летия октября/i,'Парк 50-летия Октября',55.68,37.50],
 [/лужники/i,'Лужники',55.72,37.55],
 [/дом музыки/i,'Дом музыки',55.73,37.65],
 [/новорязанская/i,'Новорязанская улица',55.77,37.67],
 [/крымский вал, 10/i,'Новая Третьяковка',55.735,37.606],
 [/переславль|переславский/i,'Переславль-Залесский',56.74,38.85],
 [/крылатская ул/i,'Крылатское',55.78,37.43],
 [/тверская, 21/i,'Тверская улица',55.77,37.60],
 [/сцена мира|просп\. мира, 21(?:[, ]|$)/i,'Сцена Мира',55.77868,37.632116]
];
const mapColors=['#2563eb','#d97706','#7c3aed','#07876d','#a64f25','#0f7895','#be185d','#4d7c0f'];
let mapOnlyPlan=false,mapZoom=10,mapCenter=[55.75,37.62],mapRows=[],mapSelected=[],mapDefault=true,mapTiles=new Map(),mapPinNodes=new Map(),mapGroups=[],mapObserver=null,mapFrame=0;
const winterKinds={rink:{label:'Большие катки',color:'#2274c9',symbol:'rink'},slope:{label:'Склоны',color:'#1c9364',symbol:'slope'},bath:{label:'Бани и сауны',color:'#bf641d',symbol:'bath'}};
let mapMode='events',winterKindsShown=Object.keys(winterKinds),winterNearbyOnly=false;
const winterRow=p=>({...p,i:'w-'+p.id,rawPlace:p.address,place:esc(p.address),locationSource:p.coordSource,latitude:p.lat,longitude:p.lon,winter:true});
function distanceKm(a,b){const r=Math.PI/180,dl=(b.lon-a.lon)*r,dp=(b.lat-a.lat)*r,t=Math.sin(dp/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dl/2)**2;return 6371*2*Math.atan2(Math.sqrt(t),Math.sqrt(1-t))}
function nearWinter(p){return winterPlaces.filter(q=>q.id!==p.id&&q.kind!==p.kind&&distanceKm(p,q)<=2.5).sort((a,b)=>distanceKm(p,a)-distanceKm(p,b))}
function winterRows(){return winterPlaces.filter(p=>winterKindsShown.includes(p.kind)&&(!winterNearbyOnly||nearWinter(p).length)).map(winterRow)}
function setMapMode(m){mapMode=m;mapSelected=[];mapOnlyPlan=false;mapCenter=m==='winter'?[55.95,37.60]:[55.75,37.62];mapZoom=m==='winter'?8:10;mapDefault=true;render()}
function focusWinter(id){const p=winterPlaces.find(x=>x.id===id);if(!p)return;if(!winterKindsShown.includes(p.kind))winterKindsShown.push(p.kind);mapDefault=false;mapCenter=[p.lat,p.lon];mapZoom=13;mapSelected=['w-'+id];render();$('map-canvas')?.scrollIntoView({block:'nearest'});}
function winterRowHtml(x){const k=winterKinds[x.kind],near=nearWinter(x);const link=safeLink(x.url),route='https://yandex.ru/maps/?rtt=mt&rtext=~'+encodeURIComponent(x.address);return `<article class="map-event winter-place"><div class="map-event-top"><span class="map-dot" style="background:${k.color}"></span><small>${k.label} · ${esc(x.status)}</small></div><h3>${esc(x.name)}</h3><div class="muted">${esc(x.address)} · ${esc(x.price||'Цена уточняется')}</div><p>${esc(x.info||'')}</p><p><b>Без машины:</b> ${esc(x.transit||'Последний участок уточнить')}</p>${near.length?'<div class="winter-near"><b>Рядом по прямой (до 2,5 км)</b>'+near.map(q=>'<button type="button" class="winter-neighbor" onclick="focusWinter(\''+esc(q.id)+'\')">'+icon(winterKinds[q.kind].symbol)+' '+esc(q.name)+' · '+(distanceKm(x,q)<0.1?'на одной площадке':distanceKm(x,q).toFixed(1)+' км')+'</button>').join('')+'<small>Пешеходный маршрут и проходимость проверяйте отдельно.</small></div>':''}<div class="map-event-actions">${btn('На карте',"focusWinter('"+esc(x.id)+"')")}${link?'<a class="route-link" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">Сайт / расписание</a>':''}<a class="route-link" href="${esc(route)}" target="_blank" rel="noopener noreferrer">Маршрут</a>${x.coordSource?'<a class="route-link" href="'+esc(safeLink(x.coordSource))+'" target="_blank" rel="noopener noreferrer">Точка</a>':''}</div></article>`}
function winterPairs(){const pairs=[];for(const p of winterPlaces)for(const q of nearWinter(p))if(p.id<q.id)pairs.push({p,q,km:distanceKm(p,q)});return pairs.sort((a,b)=>a.km-b.km)}
function winterPairList(){const pairs=winterPairs().filter(({p,q})=>winterKindsShown.includes(p.kind)&&winterKindsShown.includes(q.kind));return pairs.length?'<div class="winter-pairs"><h3>Сочетания рядом</h3><small>Разные активности в пределах 2,5 км по прямой. Это не гарантия пешего маршрута.</small><div class="winter-pair-list">'+pairs.map(({p,q,km})=>'<button type="button" class="winter-pair" onclick="focusWinterPair(\''+esc(p.id)+'\',\''+esc(q.id)+'\')"><b>'+icon(winterKinds[p.kind].symbol)+' '+esc(p.name)+' + '+icon(winterKinds[q.kind].symbol)+' '+esc(q.name)+'</b><small>'+(km<0.1?'Одна площадка / территория':km.toFixed(1)+' км по прямой')+'</small></button>').join('')+'</div></div>':''}
function focusWinterPair(a,b){const p=winterPlaces.find(x=>x.id===a),q=winterPlaces.find(x=>x.id===b);if(!p||!q)return;for(const x of [p,q])if(!winterKindsShown.includes(x.kind))winterKindsShown.push(x.kind);mapDefault=false;mapCenter=[(p.lat+q.lat)/2,(p.lon+q.lon)/2];mapZoom=distanceKm(p,q)<0.2?13:12;mapSelected=['w-'+a,'w-'+b];render();$('map-canvas')?.scrollIntoView({block:'nearest'})}
function locate(x){if(Number.isFinite(x.latitude)&&Number.isFinite(x.longitude)&&x.locationSource)return [null,x.rawPlace,x.latitude,x.longitude];return mapAreas.find(([pattern])=>pattern.test(x.rawPlace||x.place))||null}
function yandexRoute(x){let loc=locate(x),address=x.rawPlace||x.place;if(loc&&/владимир|переславль|сергиев посад|корол[её]в/i.test(loc[1])){if(!address.toLowerCase().includes(loc[1].toLowerCase()))address=loc[1]+', '+address}else if(loc&&!/москва/i.test(address))address='Москва, '+address;return 'https://yandex.ru/maps/?rtt=mt&rtext=~'+encodeURIComponent(address)}
function mapRouteLink(x){return /уточнить|неизвестно/i.test(x.place)?'<small>Адрес нужно уточнить</small>':'<a class="route-link" href="'+yandexRoute(x)+'" target="_blank" rel="noopener noreferrer">Маршрут на транспорте</a>'}
function projection(lat,lon,z){const scale=256*2**z,s=Math.sin(Math.max(-85,Math.min(85,lat))*Math.PI/180);return [(lon+180)/360*scale,(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*scale]}
function unproject(x,y,z){const s=256*2**z;return [180/Math.PI*Math.atan(Math.sinh(Math.PI*(1-2*y/s))),x/s*360-180]}
function mapFit(region=false){mapDefault=false;mapCenter=region?(mapMode==='winter'?[55.95,37.60]:[56.1,38.65]):[55.75,37.62];mapZoom=region?(mapMode==='winter'?8:7):10;drawMap()}
function fitAllPoints(draw=true){
 const box=$('map-canvas'),points=mapRows.map(locate).filter(Boolean);
 if(!box||!points.length)return;
 let z=16,bounds;
 for(;z>=6;z--){const p=points.map(x=>projection(x[2],x[3],z));bounds=[Math.min(...p.map(x=>x[0])),Math.min(...p.map(x=>x[1])),Math.max(...p.map(x=>x[0])),Math.max(...p.map(x=>x[1]))];if(bounds[2]-bounds[0]<=Math.max(20,box.clientWidth-80)&&bounds[3]-bounds[1]<=Math.max(20,box.clientHeight-80))break}
 mapZoom=Math.max(6,z);mapCenter=unproject((bounds[0]+bounds[2])/2,(bounds[1]+bounds[3])/2,mapZoom);if(draw){mapDefault=false;drawMap()}
}
function mapZoomBy(n){mapDefault=false;mapZoom=Math.max(6,Math.min(16,mapZoom+n));drawMap()}
function mapSelection(ids){mapSelected=ids;renderMapResults();drawMap()}
function openMapCluster(ids){
 const points=mapRows.filter(x=>ids.includes(x.i)).map(locate).filter(Boolean);
 if(points.length>1&&mapZoom<16&&points.some(p=>Math.abs(p[2]-points[0][2])>0.0003||Math.abs(p[3]-points[0][3])>0.0003)){
   const mean=points.reduce((sum,p)=>[sum[0]+p[2]/points.length,sum[1]+p[3]/points.length],[0,0]);mapCenter=mean;mapZoom=Math.min(16,mapZoom+2);mapDefault=false;
 }
 mapSelection(ids);
}
function renderMapResults(){let el=$('map-results');if(!el)return;if(mapMode==='winter'){let selected=mapRows.filter(x=>mapSelected.includes(x.i));const rows=selected.length?selected:mapRows;el.innerHTML=(selected.length?'<div class="line"><h3>Выбранные места · '+selected.length+'</h3>'+btn('Все места','mapSelection([])')+'</div>':winterPairList()+'<h3>Зимние места · '+rows.length+'</h3><small>Проверено 23.12.2026. Сначала места, рядом с которыми есть другие виды отдыха. Остатки билетов, тарифы и открытие склонов могут меняться.</small>')+rows.slice().sort((a,b)=>nearWinter(b).length-nearWinter(a).length).map(winterRowHtml).join('')+(!rows.length?'<div class="empty">Нет мест при этих фильтрах.</div>':'');return;}let selected=mapRows.filter(x=>mapSelected.includes(x.i)),other=mapRows.filter(x=>!locate(x));el.innerHTML=(selected.length?'<div class="line"><h3>В этой группе · '+selected.length+'</h3>'+btn('Все места','mapSelection([])')+'</div>'+groupEvents(selected).map(eventGroup).join(''):'<h3>Места на карте</h3><small>Нажмите на группу, чтобы приблизить карту и увидеть события.</small>'+groupEvents(mapRows.filter(locate)).map(eventGroup).join(''))+(other.length?'<h3>Адрес или точка требуют уточнения · '+other.length+'</h3>'+groupEvents(other).map(eventGroup).join(''):'')+(!mapRows.length?'<div class="empty">Нет подходящих событий. Измените фильтры.</div>':'')}
function queueMapDraw(){if(mapFrame)return;mapFrame=requestAnimationFrame(()=>{mapFrame=0;drawMap()})}
function drawMap(){
 const box=$('map-canvas'),tiles=$('map-tiles'),pins=$('map-pins');if(!box||!tiles||!pins)return;
 const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;
 const [cx,cy]=projection(...mapCenter,mapZoom),left=cx-w/2,top=cy-h/2,scale=2**mapZoom;
 const needed=new Set();
 for(let tx=Math.floor(left/256);tx<=Math.floor((left+w)/256);tx++)for(let ty=Math.floor(top/256);ty<=Math.floor((top+h)/256);ty++){
   if(ty<0||ty>=scale)continue;const key=mapZoom+'/'+tx+'/'+ty;needed.add(key);
   let im=mapTiles.get(key);if(!im){im=document.createElement('img');im.alt='';im.draggable=false;im.src='https://tile.openstreetmap.org/'+mapZoom+'/'+((tx%scale+scale)%scale)+'/'+ty+'.png';im.onerror=()=>{im.dataset.failed='1';if($('map-fallback'))$('map-fallback').hidden=false;im.style.visibility='hidden'};im.onload=()=>{delete im.dataset.failed;if($('map-fallback'))$('map-fallback').hidden=![...mapTiles.values()].some(t=>t.dataset.failed)};mapTiles.set(key,im);tiles.append(im)}
   im.style.left=(tx*256-left)+'px';im.style.top=(ty*256-top)+'px';
 }
 for(const [k,im] of mapTiles)if(!needed.has(k)){im.remove();mapTiles.delete(k)}
 if($('map-fallback'))$('map-fallback').hidden=![...mapTiles.values()].some(t=>t.dataset.failed);
 let groups=[];
 for(const x of mapRows){const loc=locate(x);if(!loc)continue;const [px,py]=projection(loc[2],loc[3],mapZoom),sx=px-left,sy=py-top;if(sx<-25||sy<-25||sx>w+25||sy>h+25)continue;
 let g=groups.find(g=>Math.hypot(g.x-sx,g.y-sy)<57);
 if(g){g.x=(g.x*g.items.length+sx)/(g.items.length+1);g.y=(g.y*g.items.length+sy)/(g.items.length+1);g.items.push(x)}else groups.push({x:sx,y:sy,items:[x]});
 }
 mapGroups=groups;
 // Keep photo nodes stable while panning so the browser does not reload them.
 const visibleKeys=new Set();
 for(const g of groups){
   const ids=g.items.map(x=>x.i).sort((a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true})),key=ids.join(',');
   visibleKeys.add(key);
   const winter=mapMode==='winter',cs=[...new Set(g.items.map(x=>winter?winterKinds[x.kind].color:mapColors[x.c]))],color=cs.length===1?cs[0]:'#334155',chosen=g.items.some(x=>st.plan.includes(x.i)),active=g.items.some(x=>mapSelected.includes(x.i)),label=[...new Set(g.items.map(x=>locate(x)[1]))].join(' · ');
   let pin=mapPinNodes.get(key);
   if(!pin){
     pin=document.createElement('button');pin.type='button';pin.className='map-pin';
     pin.innerHTML='<span class="pin-photo">'+(winter?'<span class="winter-pin-symbol">'+(cs.length===1?icon(winterKinds[g.items[0].kind].symbol):icon(10))+'</span>':icon(10)+'<img alt="" decoding="async" draggable="false">')+'</span>'+(ids.length>1?'<span class="pin-count">'+ids.length+'</span>':'')+'<span class="pin-check" hidden>'+icon('check')+'</span>';
     pin.onclick=()=>openMapCluster(ids);
     const img=pin.querySelector('img'), candidates=ids.filter(id=>safeLink(data[id]?.photo_url)).slice(0,4);let attempt=0;
     if(img&&!candidates.length)img.hidden=true;
     if(img&&candidates.length){img.onload=()=>{img.classList.add('ready')};
     img.onerror=()=>{img.classList.remove('ready');attempt++;if(attempt<candidates.length)img.src=photoURL(candidates[attempt]);else img.hidden=true};
     img.src=photoURL(candidates[0]);img.referrerPolicy='no-referrer';}
     mapPinNodes.set(key,pin);pins.append(pin);
   }
   pin.style.left=g.x+'px';pin.style.top=g.y+'px';pin.style.setProperty('--pin-color',color);
   pin.classList.toggle('active',active);pin.querySelector('.pin-check').hidden=!chosen;
   pin.title=label+' · '+g.items.length+(winter?' мест':' событий');pin.setAttribute('aria-label',pin.title);
 }
 for(const [key,pin] of mapPinNodes)if(!visibleKeys.has(key)){pin.remove();mapPinNodes.delete(key)}

 $('map-visible').textContent=groups.reduce((n,g)=>n+g.items.length,0)+' на экране · '+mapRows.filter(locate).length+' с ориентиром';
}
function mountMap(a){
 if(mapObserver){mapObserver.disconnect();mapObserver=null}
 mapRows=mapMode==='winter'?winterRows():a.filter(x=>!mapOnlyPlan||st.plan.includes(x.i));mapSelected=mapSelected.filter(i=>mapRows.some(x=>x.i===i));mapTiles.clear();mapPinNodes.clear();
 $('view').insertAdjacentHTML('beforeend','<section class="map-panel"><div class="map-mode row wrap">'+btn('Афиша','setMapMode(\'events\')',mapMode==='events')+btn('Катки · склоны · бани','setMapMode(\'winter\')',mapMode==='winter')+'</div>'+(mapMode==='winter'?'<div class="map-mode row wrap">'+Object.keys(winterKinds).map(k=>btn(icon(winterKinds[k].symbol)+' '+winterKinds[k].label,'toggle(winterKindsShown,\''+k+'\');render()',winterKindsShown.includes(k))).join('')+btn('Есть соседние места','winterNearbyOnly=!winterNearbyOnly;render()',winterNearbyOnly)+'</div>':'')+'<div class="map-toolbar row wrap">'+btn('Все точки','fitAllPoints()')+btn('Москва','mapFit(false)')+(mapMode==='events'?btn(icon(4)+'Только мой план','mapOnlyPlan=!mapOnlyPlan;render()',mapOnlyPlan):'')+'</div><details class="map-legend"><summary>Обозначения'+icon('down')+'</summary><div class="map-key">'+(mapMode==='winter'?Object.values(winterKinds).map(k=>'<span><b style="background:'+k.color+'"></b>'+k.label+'</span>').join(''):cats.map((c,i)=>'<span><b style="background:'+mapColors[i]+'"></b>'+c+'</span>').join(''))+'<span><b style="background:#334155"></b>Группа · число объектов</span><span>'+icon('check')+'В плане</span></div></details><div id="map-canvas" tabindex="0" role="region" aria-label="Карта событий. Стрелки перемещают карту, плюс и минус меняют масштаб."><div id="map-tiles"></div><div id="map-pins"></div><div class="map-zoom">'+btn(icon('plus'),'mapZoomBy(1)').replace('<button ','<button aria-label="Приблизить" ')+btn(icon('minus'),'mapZoomBy(-1)').replace('<button ','<button aria-label="Отдалить" ')+'</div><span class="map-credit">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span><div id="map-fallback" hidden>Подложка карты недоступна. Метки и список остаются доступны.</div></div><div class="line map-status wrap"><small id="map-visible"></small><small>Ориентиры площадок, не точные входы. Перетаскивайте или масштабируйте двумя пальцами.</small></div><div id="map-results"></div></section>');
 const box=$('map-canvas');const pointers=new Map();let drag=null,pinch=null;
 function beginGesture(){
   const points=[...pointers.values()];
   if(points.length>=2){const [a,b]=points,rect=box.getBoundingClientRect(),mx=(a.x+b.x)/2-rect.left-box.clientWidth/2,my=(a.y+b.y)/2-rect.top-box.clientHeight/2,p=projection(...mapCenter,mapZoom);pinch={distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),zoom:mapZoom,anchor:unproject(p[0]+mx,p[1]+my,mapZoom)};drag=null}
   else if(points.length===1){const p=points[0];drag={x:p.x,y:p.y,center:projection(...mapCenter,mapZoom)};pinch=null}
   else {drag=null;pinch=null}
 }
 box.addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});box.setPointerCapture(e.pointerId);beginGesture()});
 box.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});mapDefault=false;
   if(pinch&&pointers.size>=2){const [a,b]=pointers.values(),dist=Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),rect=box.getBoundingClientRect(),mx=(a.x+b.x)/2-rect.left-box.clientWidth/2,my=(a.y+b.y)/2-rect.top-box.clientHeight/2;mapZoom=Math.max(6,Math.min(16,Math.round(pinch.zoom+Math.log2(dist/pinch.distance))));const p=projection(...pinch.anchor,mapZoom);mapCenter=unproject(p[0]-mx,p[1]-my,mapZoom)}
   else if(drag){mapCenter=unproject(drag.center[0]-(e.clientX-drag.x),drag.center[1]-(e.clientY-drag.y),mapZoom)}queueMapDraw()
 });
 const end=e=>{if(pointers.delete(e.pointerId))beginGesture()};box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);box.addEventListener('lostpointercapture',end);
 box.addEventListener('keydown',e=>{let v={ArrowUp:[0,-80],ArrowDown:[0,80],ArrowLeft:[-80,0],ArrowRight:[80,0]}[e.key];if(v){e.preventDefault();let p=projection(...mapCenter,mapZoom);mapCenter=unproject(p[0]+v[0],p[1]+v[1],mapZoom);drawMap()}else if(e.key==='+'||e.key==='-'){e.preventDefault();mapZoomBy(e.key==='+'?1:-1)}});
 if(mapDefault&&mapRows.length)fitAllPoints(false);
 renderMapResults();drawMap();if(typeof ResizeObserver!=='undefined'){mapObserver=new ResizeObserver(()=>drawMap());mapObserver.observe(box)}
}
