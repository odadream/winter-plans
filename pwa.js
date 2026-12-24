let installPrompt;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;const b=$('install');if(b)b.textContent='Установить на устройство'});
window.addEventListener('appinstalled',()=>{installPrompt=null;const b=$('install');if(b)b.hidden=true});
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)$('install').hidden=true;
async function installApp(){
 if(installPrompt){const p=installPrompt;installPrompt=null;p.prompt();await p.userChoice;return}
 show('Установка приложения','<p>Android: откройте меню браузера Chrome и выберите «Установить приложение» или «Добавить на главный экран».</p><p>iPhone / iPad: Safari → «Поделиться» → «На экран Домой».</p><p>На компьютере откройте меню браузера или кнопку установки в адресной строке. После первого открытия афиша сохраняется для использования без сети. Ссылки на билеты, фото и картографическая подложка требуют интернета.</p>');
}
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}))}
window.addEventListener('online',()=>refreshEvents());
window.addEventListener('offline',()=>{const el=$('sync');if(el&&loaded)el.textContent='Офлайн · сохранённая афиша · '+data.filter(Boolean).length+' событий';});
