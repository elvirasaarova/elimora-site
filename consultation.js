// Keep the conversation in the client's own messenger. A prepared draft is not sent automatically.
(()=>{
 const section=document.querySelector('.contact-choice');
 if(!section)return;
 const topic=section.querySelector('[data-consult-topic]');
 const links=Object.fromEntries([...section.querySelectorAll('[data-consult]')].map(a=>[a.dataset.consult,a]));
 const defaults={maps:'Разовое оформление Яндекс Карт',management:'Ведение профиля на картах',support:'Сопровождение профиля',websites:'Разработка сайта',visual:'Креативы и визуал',logos:'Логотип и фирменный стиль'};
 const initial=defaults[section.dataset.source];
 if(initial)topic.value=initial;
 const plans={start:'ведение профиля — пакет «Основа»',content:'ведение профиля — пакет «Контент»',annual:'ведение профиля — пакет «На год»',support:'сопровождение — пакет «Поддержка»','support-annual':'сопровождение — пакет «Поддержка на год»',intensive:'сопровождение — пакет «Интенсивное»'};
 let selectedPlan='';
 const message=()=>topic.value
  ?`Здравствуйте, Эльвира! Меня интересует ${selectedPlan||topic.value.toLocaleLowerCase('ru-RU')}. Подскажите, какой вариант подойдёт для моей задачи и как начать работу?`
  :'Здравствуйте, Эльвира! Я посмотрел(а) услуги на сайте ELIMORA и хочу обсудить свою задачу. Помогите, пожалуйста, выбрать подходящий вариант.';
 const update=()=>{
  links.telegram.href='https://t.me/Elimorastudio?text='+encodeURIComponent(message());
  links.whatsapp.href='https://wa.me/79377799350?text='+encodeURIComponent(message());
 };
 topic.addEventListener('change',()=>{selectedPlan='';update()});update();
 document.querySelectorAll('[data-plan]').forEach(a=>a.addEventListener('click',()=>{
  selectedPlan=plans[a.dataset.plan]||'';
  if(section.dataset.source==='management')topic.value='Ведение профиля на картах';
  if(section.dataset.source==='support')topic.value='Сопровождение профиля';
  update();
 }));
 fetch('/cabinet/api.php?action=contact-links',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
  if(!data?.max || !/^https:\/\/(?:www\.)?max\.ru\//i.test(data.max))return;
  const note=section.querySelector('.contact-max');
  const a=document.createElement('a');a.href=data.max;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Открыть мой MAX ↗';
  const copy=document.createElement('button');copy.type='button';copy.textContent='Скопировать текст обращения';
  const result=document.createElement('span');result.setAttribute('role','status');
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(message());result.textContent=' Скопировано. Вставьте текст в чат MAX и отправьте.'}catch{result.textContent=' Скопируйте сообщение из Telegram или WhatsApp вручную.'}};
  note.replaceChildren(a,copy,result);
 }).catch(()=>{});
})();
