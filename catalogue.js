import {openProjectCabinet} from './conversion-goals.mjs?v=1';
import {loadAvailability,withPreferredStart} from './availability.js?v=3';
let availabilityLoaded=false;
let products=JSON.parse(document.getElementById('catalogue-data').textContent||'[]'),cart=[];try{const s=JSON.parse(sessionStorage.getItem('elimora-cart')||'[]');if(Array.isArray(s))cart=s.filter(x=>typeof x==='string')}catch{}const money=n=>n.toLocaleString('ru-RU')+' ₽';function render(){document.getElementById('catalogue').innerHTML=products.map(p=>'<article class="catalogue-item"><header class="catalogue-item-heading"><h2>'+(p[4]?.title||p[1])+'</h2><p class="catalogue-item-subtitle">'+(p[4]?.subtitle||'')+'</p></header><div class="price">'+(p[2]===null?'По запросу':money(p[2]))+'</div><p>'+p[3]+'</p><button class="'+(cart.includes(p[0])?'secondary':'primary')+'" data-add="'+p[0]+'">'+(cart.includes(p[0])?'Добавлено ✓':'Добавить в запрос +')+'</button></article>').join('');const selected=products.filter(p=>cart.includes(p[0]));document.getElementById('cart-items').innerHTML=selected.length?selected.map(p=>'<div class="cart-row"><strong>'+p[1]+'</strong><span>'+(p[2]===null?'Расчёт':money(p[2]))+'</span><button data-remove="'+p[0]+'" aria-label="Убрать '+p[1]+'">Убрать ×</button></div>').join(''):'<p>Пока пусто. Добавьте подходящие услуги выше.</p>';document.getElementById('cart-count').textContent=selected.length;document.getElementById('cart-total').textContent=selected.length?'Предварительно: '+money(selected.reduce((sum,p)=>sum+(p[2]||0),0))+(selected.some(p=>p[2]===null)?' + услуги по расчёту':'')+'. Итог после проверки состава.':'';document.getElementById('cart-discuss').disabled=!selected.length;document.getElementById('cart-account').disabled=!selected.length;const calendar=document.getElementById('availability-card');calendar.hidden=!selected.length;if(selected.length&&!availabilityLoaded){availabilityLoaded=true;loadAvailability(calendar);}document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{if(!cart.includes(b.dataset.add)){if(['basic','extended','max'].includes(b.dataset.add))cart=cart.filter(id=>!['basic','extended','max'].includes(id));if(b.dataset.add.startsWith('profile-')||b.dataset.add==='support')cart=cart.filter(id=>!id.startsWith('profile-')&&id!=='support');cart.push(b.dataset.add)};render()});document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{cart=cart.filter(x=>x!==b.dataset.remove);render()});try{sessionStorage.setItem('elimora-cart',JSON.stringify(cart))}catch{}}const dialog=document.getElementById('cart-dialog');document.getElementById('cart-discuss').onclick=()=>{document.getElementById('cart-text').value=['Здравствуйте, Эльвира! Хочу обсудить услуги:',...products.filter(p=>cart.includes(p[0])).map(p=>p[1]+' — '+(p[2]===null?'нужен расчёт':money(p[2]))),'Пожалуйста, проверьте состав и согласуйте итоговую стоимость.'].join('\n');dialog.showModal()};dialog.querySelector('.viewer-close').onclick=()=>dialog.close();document.getElementById('copy-cart').onclick=async()=>{const t=document.getElementById('cart-text');try{await navigator.clipboard.writeText(t.value);document.getElementById('cart-status').textContent='Скопировано. Вставьте список в чат Telegram.'}catch{t.select();document.getElementById('cart-status').textContent='Скопируйте выделенный текст: Ctrl+C.'}};

function catalogueDraft(){
 const selected=products.filter(p=>cart.includes(p[0]));
 if(!selected.length)return null;
 return {
  source:'catalogue',
  title:selected.length===1?selected[0][1]:'Проект: '+selected.map(p=>p[1]).join(', ').slice(0,185),
  brief:['Выбранные услуги:',...selected.map(p=>p[1]+' — '+(p[2]===null?'нужен расчёт':money(p[2]))+'\n'+p[3]),'','Предварительно: '+money(selected.reduce((sum,p)=>sum+(p[2]||0),0))+(selected.some(p=>p[2]===null)?' + услуги по расчёту':''),'Состав, итоговую стоимость и сроки согласуем до оплаты. Тарифы Яндекса и других сервисов оплачиваются отдельно.'].join('\n'),
  answers:{source:'catalogue',tasks:[...new Set(selected.map(p=>(['basic','extended','max','support'].includes(p[0])||(p[0].startsWith('map-')||p[0].startsWith('profile-')))?'maps':p[0]==='website'?'web':'visual'))],services:selected.map(p=>({id:p[0],name:p[1],price:p[2]}))}
 };
}
document.getElementById('cart-account').onclick=()=>{
 const selectedDraft=catalogueDraft();if(!selectedDraft)return;const d=withPreferredStart(selectedDraft);
 try{sessionStorage.setItem('elimora-order-draft',JSON.stringify(d))}
 catch{document.getElementById('cart-account-status').textContent='Не удалось сохранить выбор. Разрешите хранение данных сайта в браузере или скопируйте список через «Обсудить до заявки».';return}
 openProjectCabinet();
};


cart=cart.filter(id=>products.some(p=>p[0]===id));
render();



