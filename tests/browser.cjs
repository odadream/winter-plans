const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const expected=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../data/catalog.json'),'utf8')).events.length;
const root=path.resolve(__dirname,'..'),types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://local'),prefix='/winter-plans/';if(!u.pathname.startsWith(prefix)){res.writeHead(404);res.end();return}const file=path.resolve(root,decodeURIComponent(u.pathname.slice(prefix.length)||'index.html'));if(!file.startsWith(root+'/')||!fs.existsSync(file)){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(fs.readFileSync(file))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/winter-plans/';let browser;
 try{browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox']});
 for(const viewport of [{width:390,height:844},{width:1280,height:900}]){
  const ctx=await browser.newContext({viewport,acceptDownloads:true,isMobile:viewport.width<500,hasTouch:viewport.width<500});await ctx.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(url);await page.waitForFunction(n=>document.querySelector('#sync')?.textContent.includes(n+' событий'),expected);
  assert.equal(await page.evaluate(()=>data.filter(Boolean).length),expected);
  assert.equal(await page.evaluate(()=>window.WINTER_CONFIG.version),'1.0.0');
  // Venue groups rather than duplicated cards; open museum group.
  const venue=page.locator('details.venue-group').filter({hasText:'Новорязанская'}).first();await venue.waitFor();await venue.locator('summary').click();
  assert.ok(await venue.locator('.session-list').count()>0);assert.ok((await venue.innerText()).includes('Маршрут по истории'));
  // Calendar uses official date ranges and individual published sessions.
  await page.getByRole('button',{name:'Календарь',exact:true}).click();
  const day=page.locator('.cal button').filter({hasText:'26'}).first();await day.click();assert.ok((await page.locator('#view').innerText()).includes('26 дек'));
  assert.ok(await page.locator('#view').getByText(/Светящийся город/).count()>0);
  // Add a published session via detail form and choose local visit date/date/time.
  await page.evaluate(()=>detail(53));
  await page.locator('#visit-form input[name=registered]').check();await page.locator('#visit-form').getByRole('button',{name:'Сохранить в мой план'}).click();
  await page.getByText('Мой план на устройстве').waitFor();
  assert.ok((await page.locator('#view').innerText()).includes('Светящийся город'));assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('winter-plans:local:v1')).plan),[53]);
  const downloadWait=page.waitForEvent('download');await page.getByRole('button',{name:'Скачать план',exact:true}).click();const download=await downloadWait;assert.equal(download.suggestedFilename(),'winter-plans-backup.json');
  const backup=JSON.parse(fs.readFileSync(await download.path(),'utf8'));assert.deepEqual(backup.plan,[53]);assert.deepEqual(backup.done,[53]);
  // Explicit local import using older compatible JSON.
  page.once('dialog',d=>d.accept());
  await page.locator('#plan-file').setInputFiles({name:'plan.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({plan:[44],done:[],edit:{44:{d:26,a:'11:30',b:'12:30'}},n:4}))});
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('winter-plans:local:v1')).plan[0]===44);
  await page.getByRole('button',{name:'Карта',exact:true}).click();await page.locator('#map-canvas').waitFor();await page.waitForFunction(()=>document.querySelectorAll('.map-pin').length>0);
  await page.getByRole('button',{name:'Катки · склоны · бани'}).click();await page.waitForFunction(()=>document.querySelectorAll('.map-pin').length>0);
  assert.ok(await page.evaluate(()=>winterPlaces.length)>0);
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{timeout:15000});
  await ctx.setOffline(true);await page.reload();await page.waitForFunction(n=>document.querySelector('#sync')?.textContent.includes(n+' событий'),expected);
  await page.getByRole('button',{name:/Мой план/}).click();assert.ok((await page.locator('#view').innerText()).includes('Учёная семейка'));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow');
  if(process.env.SCREENSHOT&&viewport.width===390)await page.screenshot({path:process.env.SCREENSHOT,fullPage:false});
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS',viewport.width,'venue/calendar/save/export/import/map/offline')
 }
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
