const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),catalog=JSON.parse(fs.readFileSync(path.join(root,'data/catalog.json'),'utf8')),expected=catalog.events.length;
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://local'),prefix='/winter-plans/';if(!u.pathname.startsWith(prefix)){res.writeHead(404);return res.end()}const file=path.resolve(root,decodeURIComponent(u.pathname.slice(prefix.length)||'index.html'));if(!file.startsWith(root+'/')||!fs.existsSync(file)){res.writeHead(404);return res.end()}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(fs.readFileSync(file))});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/winter-plans/';let browser;
 try{
  browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const width of [320,390,428,1280]){
   const ctx=await browser.newContext({viewport:{width,height:844},acceptDownloads:true,isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'});
   const outside=[],errors=[];
   await ctx.route('**/*',route=>{const req=route.request();if(req.url().startsWith(url))return route.continue();outside.push({method:req.method(),body:req.postData()});return route.abort()});
   const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));
   await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});
   await page.goto(url);await page.waitForFunction(n=>document.querySelector('#sync')?.textContent.includes(n+' событий'),expected);
   const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow '+width);
   const day=d=>page.locator('[data-day="'+d+'"]');
   const entry=i=>page.locator('.entry').filter({has:page.locator('button[onclick="detail('+i+')"]')});
   const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('winter-plans:local:v1')||'{}'));
   await fit();assert.equal(await page.evaluate(()=>window.WINTER_CONFIG.version),'1.2.2');
   assert.equal(await page.locator('nav button').count(),4);
   assert.equal(await page.locator('.ribbon button').count(),21);assert.equal(await day(32).getAttribute('aria-current'),'date');
   const axes=await page.evaluate(()=>{
     const cx=s=>{const r=document.querySelector(s).getBoundingClientRect();return r.x+r.width/2};
     const inset=(s,p)=>document.querySelector(p).getBoundingClientRect().right-cx(s);
     const r=document.querySelector('.dates').getBoundingClientRect();
     return {filter:inset('#filter-label svg','#options'),refresh:inset('#refresh-events svg','.syncbar'),card:inset('.entry .actions button svg','.entry'),week:cx('#week-title'),center:r.x+r.width/2,footer:inset('footer summary svg','footer details'),arrow:inset('#week-next svg','.dates')};
   });
   assert.ok(Math.max(axes.filter,axes.refresh,axes.card,axes.footer,axes.arrow)-Math.min(axes.filter,axes.refresh,axes.card,axes.footer,axes.arrow)<=2,'right control axis '+JSON.stringify(axes));
   assert.ok(Math.abs(axes.week-axes.center)<=1,'week title center '+JSON.stringify(axes));
   assert.match(await page.locator('#refresh-events').innerText(),/Обновить/);
   assert.equal(await page.locator('#refresh-events').getAttribute('aria-busy'),null);
   if(process.env.SCREENSHOT_DIR){fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,width+'-alignment.png')})}
   // Every catalogue event, including the reported Smart City sheet, must wrap
   // notices as one rectangular block and keep the form inside the viewport.
   const detailAudit=await page.evaluate(()=>{
     const failures=[];let warnings=0,alternatives=0;
     const check=(el,box,label,id)=>{const r=el.getBoundingClientRect();if(r.width&& (r.left<box.left-1||r.right>box.right+1||el.scrollWidth>el.clientWidth+2))failures.push({id,label,w:r.width,scroll:el.scrollWidth,client:el.clientWidth})};
     for(const item of data.filter(Boolean)){
       detail(item.id);const m=$('modal'),box=m.getBoundingClientRect();
       for(const w of m.querySelectorAll('.warn')){warnings++;if(getComputedStyle(w).display!=='block'||w.getClientRects().length!==1)failures.push({id:item.id,label:'fragmented warning'});check(w,box,'warning',item.id)}
       for(const d of m.querySelectorAll('.detail-disclosure'))d.open=true;
       for(const e of m.querySelectorAll('.modal-head h2,.modal-close,.detail-prices>div,.detail-disclosure,.source-link,.visit-fields label,.visit-fields input,.visit-fields select,.detail-actions button'))check(e,box,e.className||e.tagName,item.id);
       if(m.querySelector('.overlap-list'))alternatives++;
       if(m.scrollWidth>m.clientWidth+2)failures.push({id:item.id,label:'modal scroll',scroll:m.scrollWidth,client:m.clientWidth});
       m.close();
     }
     // Missing source and deliberately long words are defensive cases not in the catalogue.
     const record=data[76],previous={...record};Object.assign(record,{source:'',age:'уточнить',registration:'Уточнить '+ 'длинныйтекст'.repeat(30)});
     detail(76);const m=$('modal');for(const e of m.querySelectorAll('.warn,.detail-facts'))check(e,m.getBoundingClientRect(),'missing source/long text',76);m.close();Object.assign(record,previous);
     return {failures,warnings,alternatives,events:data.filter(Boolean).length};
   });
   assert.deepEqual(detailAudit.failures,[],'card detail audit '+JSON.stringify(detailAudit.failures));assert.equal(detailAudit.events,expected);assert.ok(detailAudit.warnings>0);
   await page.evaluate(()=>{selectDay(33);detail(76)});
   assert.match(await page.locator('#modal').innerText(),/Умный город/);
   assert.equal(await page.locator('.detail-facts .warn').innerText(),'Возраст: уточнить перед визитом');
   assert.equal(await page.locator('.detail-prices .price-single').count(),1);
   const duplicateAlternatives=await page.locator('.detail-disclosure').last().evaluate(e=>{e.open=true;const labels=[...e.querySelectorAll('li')].map(x=>x.textContent);e.open=false;return labels.length-new Set(labels).size});
   assert.equal(duplicateAlternatives,0);
   if(process.env.SCREENSHOT_DIR){await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,width+'-detail.png')});await page.locator('.detail-facts').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,width+'-warning.png')})}
   await page.locator('#modal button[aria-label="Закрыть"]').click();await day(32).click();
   console.log('DETAIL AUDIT',width,JSON.stringify(detailAudit));
   const rail=page.locator('#date-rail');
   await page.getByRole('button',{name:'Следующая неделя'}).click();
   await page.waitForFunction(()=>Math.round(document.querySelector('#date-rail').scrollLeft/document.querySelector('#date-rail').clientWidth)===2);
   await day(39).click();assert.equal(await day(39).getAttribute('aria-pressed'),'true');
   await page.getByRole('button',{name:'Предыдущая неделя'}).click();
   await page.waitForFunction(()=>Math.round(document.querySelector('#date-rail').scrollLeft/document.querySelector('#date-rail').clientWidth)===1);
   await day(32).click();assert.equal(await day(32).getAttribute('aria-pressed'),'true');
   await rail.evaluate(e=>e.scrollLeft=0);await page.waitForFunction(()=>document.querySelector('#week-prev').disabled);
   await rail.evaluate(e=>e.scrollLeft=e.clientWidth*2);await page.waitForFunction(()=>document.querySelector('#week-next').disabled);
   await day(35).click();await fit();
   // Public recurring date vs one locally saved visit.
   const recurring=catalog.events.find(x=>x.id===18);assert.ok(recurring?.range_end);
   await entry(18).locator('button[onclick="plan(18)"]').click();assert.deepEqual((await state()).plan,[18]);assert.equal((await state()).edit[18].d,35);
   await day(36).click();await entry(18).waitFor();assert.match(await entry(18).innerText(),/В плане: 4 янв/);
   assert.match(await day(35).getAttribute('aria-label'),/в плане 1/);assert.match(await day(36).getAttribute('aria-label'),/в плане 0/);
   await entry(18).locator('button[onclick="plan(18)"]').click();await page.locator('#modal').waitFor();assert.deepEqual((await state()).plan,[18]);assert.equal(await page.locator('#visit-form select[name=d]').inputValue(),'35');
   await page.locator('#modal button[aria-label="Закрыть"]').click();
   await page.locator('#options summary').click();await page.getByRole('button',{name:'Технологии',exact:true}).click();await fit();await page.getByRole('button',{name:'Сбросить',exact:true}).click();
   await page.locator('#options summary').click();
   // All dates, venue group, compact component and comparison.
   await page.getByRole('button',{name:'Весь период',exact:true}).click();
   const listAudit=await page.evaluate(()=>{
     const failures=[];let cards=0;
     for(const g of document.querySelectorAll('.event-group'))g.open=true;
     for(const el of document.querySelectorAll('.entry,.event-group,.session-row')){
       cards++;const r=el.getBoundingClientRect();
       for(const child of el.querySelectorAll('.open-event,.copy strong,.actions button,.event-chevron,.session-open,.session-actions button')){
         const c=child.getBoundingClientRect();if(c.width&&(c.right>r.right+1||c.left<r.left-1))failures.push({label:child.className||child.tagName,overflow:c.right-r.right});
       }
     }
     for(const g of document.querySelectorAll('.event-group'))g.open=false;
     return {cards,failures};
   });
   assert.ok(listAudit.cards>=expected);assert.deepEqual(listAudit.failures,[],'list audit '+JSON.stringify(listAudit));
   const repeated=page.locator('.event-group').filter({hasText:'Реактивный снеговик'});assert.equal(await repeated.count(),1);await repeated.locator('summary').click();assert.equal(await repeated.locator('.session-row').count(),2);assert.equal(await repeated.locator('button[onclick="detail(27)"]').count(),1);assert.equal(await repeated.locator('button[onclick="detail(28)"]').count(),1);await fit();
   if(process.env.SCREENSHOT_DIR){fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,width+'-grouped.png')})}
   await page.getByRole('button',{name:'По местам',exact:true}).click();
   const venue=page.locator('details.venue-group').filter({hasText:'Новорязанская'}).first();await venue.waitFor();
   if(!await venue.evaluate(e=>e.open))await venue.locator(':scope > summary').click();
   assert.ok(await venue.locator('.entry,.event-group').count()>1);await fit();
   await page.getByRole('button',{name:'По времени',exact:true}).click();
   await entry(44).locator('button[onclick="pick(44)"]').click();await entry(53).locator('button[onclick="pick(53)"]').click();
   await page.locator('#comp').click();assert.match(await page.locator('#modal').innerText(),/Учёная семейка/);assert.match(await page.locator('#modal').innerText(),/Светящийся город/);await fit();
   await page.locator('#modal button[aria-label="Закрыть"]').click();
   await entry(53).locator('.open-event').click();await page.locator('#modal button').filter({hasText:'В мой план'}).first().click();
   await page.locator('#visit-form input[name=registered]').check();
   await page.locator('#visit-form button[type=submit]').click();
   assert.deepEqual((await state()).plan,[18,53]);assert.deepEqual((await state()).done,[53]);await fit();
   assert.equal(await page.locator('nav button[aria-pressed=true]').getAttribute('aria-label'),'Мой план 2');
   await page.locator('.family-sync summary').click();
   const dw=page.waitForEvent('download');await page.getByRole('button',{name:'Скачать план',exact:true}).click();const dl=await dw;
   assert.equal(dl.suggestedFilename(),'winter-plans-backup.json');const backup=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));assert.deepEqual(backup.plan,[18,53]);
   const fixture={plan:[44],done:[],edit:{44:{d:26,a:'11:30',b:'12:30'}},n:4};
   const importFixture=async accept=>{page.once('dialog',d=>accept?d.accept():d.dismiss());await page.locator('#plan-file').setInputFiles({name:'plan.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});};
   await importFixture(false);await page.waitForFunction(()=>!document.querySelector('#plan-file').value);assert.deepEqual((await state()).plan,[18,53]);
   await importFixture(true);await page.waitForFunction(()=>JSON.parse(localStorage.getItem('winter-plans:local:v1')).plan[0]===44);
   await page.locator('nav').getByRole('button',{name:'Афиша',exact:true}).click();await day(35).click();await page.getByRole('button',{name:'Карта',exact:true}).click();await page.locator('#map-canvas').waitFor();await page.waitForFunction(()=>document.querySelectorAll('.map-pin').length>0);assert.equal(await page.evaluate(()=>mapRows.length),expected);assert.equal(await page.evaluate(()=>mapGroups.flatMap(g=>g.items).length),await page.evaluate(()=>mapRows.filter(locate).length));await fit();
   if(process.env.SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,width+'-map.png')});
   await page.getByRole('button',{name:'Катки · склоны · бани'}).click();await page.waitForFunction(()=>document.querySelectorAll('.map-pin').length>0);await fit();
   await page.getByRole('button',{name:'Заранее',exact:true}).click();await fit();
   await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:20000});
   await ctx.setOffline(true);await page.reload();await page.waitForFunction(n=>document.querySelector('#sync')?.textContent.includes(n+' событий'),expected);
   await page.getByRole('button',{name:/Мой план/}).click();assert.match(await page.locator('#view').innerText(),/Учёная семейка/);assert.deepEqual((await state()).plan,[44]);await fit();
   if(process.env.SCREENSHOT_DIR){fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,width+'-plan-offline.png')})}
   assert.deepEqual(errors,[]);assert.ok(outside.every(r=>r.method==='GET'&&!r.body),'no private plan writes outside the device');await ctx.close();
   console.log('PASS',width,'agenda/week/group/scope/visit/compare/import-export/map/offline/privacy');
  }
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
