(() => {
 const tabs=[...document.querySelectorAll('[data-offer-tab]')];
 const show=(key,focus=false)=>{tabs.forEach(t=>{const active=t.dataset.offerTab===key;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;if(active&&focus)t.focus()});document.querySelectorAll('[data-offer-panel]').forEach(p=>{p.hidden=p.dataset.offerPanel!==key});};
 if(tabs.length){const requested=new URLSearchParams(location.search).get('format');show(tabs.some(t=>t.dataset.offerTab===requested)?requested:tabs[0].dataset.offerTab);tabs.forEach((t,i)=>{t.addEventListener('click',()=>show(t.dataset.offerTab));t.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;show(tabs[n].dataset.offerTab,true)}})});}
 const form=document.querySelector('[data-public-lead]');
 document.querySelectorAll('[data-request-choice],[data-request-service]').forEach(a=>a.addEventListener('click',()=>{
  if(!form)return;const service=form.querySelector('[name="service"]');if(service&&a.dataset.requestService)service.value=a.dataset.requestService;
  let choice=form.querySelector('[name="choice"]');if(!choice){choice=document.createElement('input');choice.type='hidden';choice.name='choice';form.append(choice)}const labels={start:'Ведение «Основа» — 24 900 ₽ / 3 месяца',content:'Ведение «Контент» — 39 900 ₽ / 6 месяцев',annual:'Ведение «На год» — 69 900 ₽ / 12 месяцев',support:'Сопровождение «Поддержка» — 29 900 ₽ / 6 месяцев','support-annual':'Сопровождение на год — 49 900 ₽ / 12 месяцев',intensive:'Интенсивное сопровождение — 35 900 ₽ / 3 месяца'};choice.value=labels[a.dataset.requestChoice]||a.dataset.requestChoice||a.closest('article')?.querySelector('h2,h3')?.textContent||'';
  const context=form.querySelector('[data-request-context]');if(context&&choice.value){context.hidden=false;context.textContent='Вы выбрали: '+choice.value;}
 }));
 let slot='10:00';document.querySelectorAll('[data-demo-slot]').forEach(b=>b.addEventListener('click',()=>{slot=b.dataset.demoSlot;document.querySelectorAll('[data-demo-slot]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.getElementById('demo-result').textContent='Выбрано '+slot;}));
 document.getElementById('demo-book')?.addEventListener('click',()=>{document.getElementById('demo-result').textContent='Так может выглядеть подтверждение: «Вы выбрали '+slot+'. Пришлём напоминание перед встречей». Это демо — запись не создана.';});
})();
