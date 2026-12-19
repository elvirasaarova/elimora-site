const fitArt=()=>document.documentElement.style.setProperty('--viewport-width',document.documentElement.clientWidth+'px');fitArt();addEventListener('resize',fitArt,{passive:true});
// Draw arrows ourselves: iOS otherwise substitutes coloured emoji glyphs.
const svgNS='http://www.w3.org/2000/svg';
function arrowIcon(direction='→'){
 const svg=document.createElementNS(svgNS,'svg');svg.classList.add('ui-arrow');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 const group=document.createElementNS(svgNS,'g'),angle={'↗':-45,'↘':45,'←':180,'↓':90,'↑':-90}[direction]||0;
 group.setAttribute('transform',`rotate(${angle} 12 12)`);
 const path=document.createElementNS(svgNS,'path');path.setAttribute('d','M4 12h16m-7-7 7 7-7 7');group.append(path);svg.append(group);return svg;
}
function drawArrows(root){
 if(root.nodeType!==1&&root.nodeType!==3)return;
 const nodes=[],walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);if(root.nodeType===3)nodes.push(root);while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){
  if(!/[↗↘→←↓↑]/u.test(node.data)||!node.parentElement?.closest('a,button,.route-orbit,.availability-arrow')||node.parentElement.closest('svg,textarea,script,style,[contenteditable]'))continue;
  const parts=node.data.split(/([↗↘→←↓↑])\uFE0F?/u),fragment=document.createDocumentFragment();
  for(const part of parts)fragment.append(/^[↗↘→←↓↑]$/u.test(part)?arrowIcon(part):document.createTextNode(part));node.replaceWith(fragment);
 }
}
const header=document.querySelector('.site-header');
if(header){
 const nav=header.querySelector('nav');nav.id='main-navigation';
 const account=nav.querySelector('a[href="account"]');
 if(account){
  account.className='header-account';account.title='Личный кабинет';account.setAttribute('aria-label','Личный кабинет');
  account.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20c0-4 3-6 7.5-6s7.5 2 7.5 6"/></svg>';
  header.insertBefore(account,header.querySelector('.header-action'));
  if(location.pathname.endsWith('/account'))account.setAttribute('aria-current','page');
 }
 const menu=document.createElement('button');menu.className='menu-toggle';menu.type='button';menu.setAttribute('aria-label','Открыть меню');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-controls',nav.id);menu.innerHTML='<i></i><i></i>';header.append(menu);
 const backdrop=document.createElement('button');backdrop.type='button';backdrop.className='menu-backdrop';backdrop.tabIndex=-1;backdrop.setAttribute('aria-label','Закрыть меню');header.after(backdrop);
 const setMenu=(open,returnFocus=false)=>{header.classList.toggle('menu-open',open);backdrop.classList.toggle('is-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');if(returnFocus)menu.focus()};
 menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');backdrop.onclick=()=>setMenu(false,true);
 nav.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false)});
 document.addEventListener('keydown',event=>{
  if(menu.getAttribute('aria-expanded')!=='true')return;
  if(event.key==='Escape'){event.preventDefault();setMenu(false,true)}
  if(event.key==='Tab'){
   const focusable=[...header.querySelectorAll('a,button')].filter(el=>el.getClientRects().length),first=focusable[0],last=focusable.at(-1);
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  }
 });
 matchMedia('(min-width:701px)').addEventListener('change',event=>{if(event.matches)setMenu(false)});
}
const wordArt=document.querySelector('.letter-world');
if(wordArt){
 const mobile=document.createElementNS(svgNS,'svg');mobile.classList.add('letter-world','letter-world-mobile');mobile.setAttribute('viewBox','0 20 780 695');mobile.setAttribute('role','img');mobile.setAttribute('aria-label','ELIMORA');
 const defs=wordArt.querySelector('defs').cloneNode(true);defs.querySelectorAll('[id]').forEach(el=>el.id='mobile-'+el.id);mobile.append(defs);
 const outlines=[...wordArt.querySelector('g[aria-hidden]').children],positions=[[0,-25],[-10,10],[-20,-35],[-30,-5],[-656,305],[-619,275],[-582,315]];
 wordArt.querySelectorAll('.hero-letter').forEach((letter,index)=>{
  const group=document.createElementNS(svgNS,'g');group.setAttribute('transform',`translate(${positions[index].join(' ')})`);
  const art=letter.cloneNode(true);art.removeAttribute('class');art.removeAttribute('style');art.setAttribute('clip-path',`url(#mobile-letter${index})`);
  group.append(art,outlines[index].cloneNode(true));mobile.append(group);
 });wordArt.after(mobile);
 const note=document.querySelector('.hero-baseline p br');note?.before(document.createTextNode(' '));
}
// Visible dots are shared by the large home gallery and profile format rows.
const strips=new Map(),reducedMotion=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function addScrollCues(strip){
 if(strips.has(strip)||strip.children.length<2)return;
 const slides=[...strip.children],cues=document.createElement('div');cues.className='scroll-cues';
 const dots=document.createElement('div');dots.className='scroll-dots';dots.setAttribute('role','group');dots.setAttribute('aria-label','Перелистывание изображений');
 const buttons=slides.map((slide,index)=>{const button=document.createElement('button');button.type='button';button.className='scroll-dot';button.setAttribute('aria-label',`Показать изображение ${index+1} из ${slides.length}`);button.onclick=()=>strip.scrollTo({left:slide.offsetLeft-slides[0].offsetLeft,behavior:reducedMotion()?'instant':'smooth'});dots.append(button);return button});
 const hint=document.createElement('span');hint.className='scroll-hint';hint.append('Листайте',arrowIcon());cues.append(dots,hint);strip.after(cues);
 const update=()=>{
  const overflow=strip.scrollWidth>strip.clientWidth+2;cues.classList.toggle('has-overflow',overflow);
  let active=0,distance=Infinity;slides.forEach((slide,index)=>{const delta=Math.abs(slide.offsetLeft-slides[0].offsetLeft-strip.scrollLeft);if(delta<distance){distance=delta;active=index}});
  buttons.forEach((button,index)=>{if(index===active)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current')});
 };
 let pending=false;strip.addEventListener('scroll',()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{update();pending=false})},{passive:true});
 strips.set(strip,{update,cues});requestAnimationFrame(update);
}
function enhanceMobile(root){
 drawArrows(root);
 if(root.nodeType!==1)return;
 if(root.matches('.art-grid,.preview-images'))addScrollCues(root);
 root.querySelectorAll('.art-grid,.preview-images').forEach(addScrollCues);
}
enhanceMobile(document.body);
new MutationObserver(records=>{
 records.forEach(record=>record.addedNodes.forEach(enhanceMobile));
 for(const [strip,state] of strips)if(!strip.isConnected){state.cues.remove();strips.delete(strip)}
}).observe(document.body,{childList:true,subtree:true});
addEventListener('resize',()=>strips.forEach(state=>state.update()),{passive:true});
function syncNav(){
 const key=location.pathname+location.hash;
 document.querySelectorAll('.site-header nav a,.project-tabs a').forEach(a=>{
  const active=a.hash ? a.pathname+a.hash===key : a.pathname===location.pathname && !['#smu','#murom','#welcome','#works'].includes(location.hash);
  if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
 document.querySelectorAll('.nav-projects').forEach(g=>g.classList.toggle('is-current',!!g.querySelector('[aria-current]')));
}
syncNav();addEventListener('hashchange',syncNav);
document.querySelectorAll('.nav-projects').forEach(group=>{
 const toggle=group.querySelector('.nav-projects-toggle'),panel=group.querySelector('.project-submenu');
 if(panel.querySelector('[aria-current=page]'))group.classList.add('is-current');
 const close=()=>{toggle.setAttribute('aria-expanded','false');panel.hidden=true};
 toggle.addEventListener('click',()=>{const opening=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(opening));panel.hidden=!opening});
 document.addEventListener('click',e=>{if(!group.contains(e.target))close()});
 group.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();toggle.focus()}});
 group.addEventListener('focusout',e=>{if(!group.contains(e.relatedTarget))close()});
});
// Direct conversations stay in the header and the messenger widget.
const messengerIcons={Telegram:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 3 10c-1 .4-1 1 .1 1.3l4.6 1.4L18 6.5 9.7 14.4l-.3 4.7 3-3 4.8 3.6c.8.5 1.4.2 1.6-.8L22 4.2c.2-1-.3-1.6-1-1.2Z"/></svg>',WhatsApp:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M20.5 11.6a8.6 8.6 0 0 1-12.8 7.5L3 20.5l1.4-4.6a8.6 8.6 0 1 1 16.1-4.3Z"/><path d="m8 6.5 2 3-1.2 1.2c1 1.8 2 2.8 3.8 3.7l1.2-1.2 3 2c-1.2 3-4 1.2-6.3-.5C8 13 5 9 8 6.5Z"/></svg>',MAX:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M20 11.5a8 8 0 0 1-8 8H5v-6a8 8 0 1 1 15-2Z"/><path d="M7 14V8h2l3 3 3-3h2v6h-2v-3l-3 3-3-3v3Z"/></svg>'};
const messenger=document.createElement('details');messenger.className='messenger-widget';
const messengerTitle=document.createElement('summary');messengerTitle.setAttribute('aria-label','Написать в мессенджер');messengerTitle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M20.5 11a8.5 8.5 0 0 1-8.5 8.5H4l1-5A8.5 8.5 0 1 1 20.5 11Z"/><circle cx="8" cy="11" r="1"/><circle cx="12" cy="11" r="1"/><circle cx="16" cy="11" r="1"/></svg>';messenger.append(messengerTitle);
const messengerPanel=document.createElement('nav');messengerPanel.setAttribute('aria-label','Связаться со студией');messenger.append(messengerPanel);document.body.append(messenger);
const contactList=document.createElement('div');
contactList.className='contact-icons';contactList.setAttribute('role','group');
contactList.setAttribute('aria-label','Связаться со студией');
header?.querySelector('nav')?.append(contactList);
function addMessenger(title,url,label=title){
 const a=document.createElement('a');
 a.href=url;
 if(title!=='MAX'){a.target='_blank';a.rel='noopener noreferrer'}
 a.innerHTML=messengerIcons[title]+'<span>'+label+'</span>';
 messengerPanel.append(a);
 const icon=a.cloneNode(true);
 icon.title=label;icon.setAttribute('aria-label',label);
 contactList.append(icon);
}
addMessenger('Telegram','https://t.me/Elimorastudio');
addMessenger('WhatsApp','https://wa.me/79377799350');
const preferred=document.querySelector('#request [name="contact_method"]');
addMessenger('MAX',document.getElementById('consult-max')?'#consult-max':'./#consult-max','MAX: посмотреть способ связи');
function chooseMax(){
 if(!preferred)return;
 preferred.value='max';
 preferred.dispatchEvent(new Event('change',{bubbles:true}));
 const input=preferred.form.elements.contact;
 input.focus({preventScroll:true});
 input.scrollIntoView({block:'center',behavior:reducedMotion()?'instant':'smooth'});
}
if(preferred){
 for(const link of [contactList.lastElementChild,messengerPanel.lastElementChild]){
  link.addEventListener('click',event=>{event.preventDefault();messenger.open=false;chooseMax()});
 }
 if(new URLSearchParams(location.search).get('reply')==='max')addEventListener('load',()=>requestAnimationFrame(chooseMax),{once:true});
}
fetch('/cabinet/api.php?action=contact-links',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
 if(!data?.max || !/^https:\/\/(?:www\.)?max\.ru\//i.test(data.max))return;
 for(const a of [contactList.lastElementChild,messengerPanel.lastElementChild]){
  a.href=data.max;a.target='_blank';a.rel='noopener noreferrer';
  a.title='Написать в MAX';a.setAttribute('aria-label','Написать в MAX');
 }
}).catch(()=>{});
document.addEventListener('click',event=>{if(!messenger.contains(event.target))messenger.open=false});
messenger.addEventListener('keydown',event=>{if(event.key==='Escape'){messenger.open=false;messengerTitle.focus()}});
