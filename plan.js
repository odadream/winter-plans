function localPanel(){
 return '<details class="family-sync"><summary>Мой план на устройстве</summary><p class="muted">Выбранные события, билетные отметки, свои даты и цены доступны только в этом браузере. Для другого устройства используйте резервную копию.</p><div class="row wrap">'+btn('Скачать план','exportPlan()')+btn('Импортировать план',"document.getElementById('plan-file').click()")+'</div><input id="plan-file" type="file" accept=".json,application/json" onchange="importPlan(this)" hidden><small>План не отправляется в интернет. Можно импортировать файл старого формата с полями plan, done, edit, n.</small></details>';
}
function exportPlan(){
 const obj={schema:1,format:'winter-plans-local',exportedAt:new Date().toISOString(),...cleanPlan(st)};
 const file=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}),url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='winter-plans-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 showPlanNotice('Резервная копия подготовлена. Храните её у себя.');
}
async function importPlan(input){
 const f=input.files?.[0];if(!f)return;
 try{
  if(f.size>1000000)throw Error('Файл слишком большой.');
  const raw=JSON.parse(await f.text());
  if(!raw||typeof raw!=='object'||!Array.isArray(raw.plan)||!Array.isArray(raw.done)||!raw.edit||typeof raw.edit!=='object'||Array.isArray(raw.edit))throw Error('Это не файл плана.');
  if(raw.format&&raw.format!=='winter-plans-local'||raw.schema&&raw.schema!==1)throw Error('Формат плана не поддерживается.');
  const incoming=cleanPlan(raw),unknown=incoming.plan.filter(i=>!data[i]).length;
  if((st.plan.length||st.done.length||Object.keys(st.edit).length)&&!confirm('Заменить текущий локальный план содержимым файла? Отмена сохранит текущие данные.'))return;
  st=incoming;const stored=save();switchTab(3);
  showPlanNotice('Импортировано '+incoming.plan.length+' записей'+(unknown?' · '+unknown+' ID пока отсутствуют в текущей афише':'')+(stored?'':' · браузер не сохранил данные, скачайте резервную копию')+'.');
 }catch(e){showPlanNotice('Не удалось импортировать план. '+e.message)}finally{input.value=''}
}
