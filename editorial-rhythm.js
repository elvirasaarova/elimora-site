(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const timing={duration:630,easing:'cubic-bezier(.16,1,.3,1)'};
 const scenes=[];
 const letters=document.querySelectorAll(".hero .letter-world image");
 const bind=(selector,draw)=>{
  const el=document.querySelector(selector);
  if(el)scenes.push({el,draw});
 };
 // The photographs pan inside the letter masks without moving the wordmark.
 bind('.hero', (el,p)=>{
  letters.forEach((img,i)=>{
   img.style.transform=reduce.matches?'':`translateY(${(i%2?1:-1)*p*6}%) scale(${1+p*.18})`;
  });
 });
 bind('.site-stack',(el,p)=>{
  const [rear,middle,front]=el.children;
  if(!front)return;
  rear.style.transform=reduce.matches?'':`translate3d(-5%,${-8-p*22}%,-75px) rotate(${-2-p*10}deg)`;
  middle.style.transform=reduce.matches?'':`translate3d(12%,${8+p*20}%,-52px) rotate(${3+p*9}deg)`;
  front.style.transform=reduce.matches?'':`rotateY(${-14+p*14}deg) rotateZ(${4-p*4}deg)`;
 });
 bind('.profile-gallery',(el,p)=>{
  const samples=el.querySelectorAll('.profile-sample');
  samples.forEach((card,i)=>{
   const offset=(samples.length-1)/2-i;
   card.style.translate=reduce.matches||innerWidth<901?'':`${offset*(1-p)*65}% 0`;
  });
 });
 if(scenes.length){
  let pending=false;
  function refresh(){
   if(pending)return;
   pending=true;
   requestAnimationFrame(()=>{
    pending=false;
    const rects=scenes.map(({el})=>el.getBoundingClientRect());
    scenes.forEach((scene,i)=>{
     const {el,draw}=scene;
     const {top,height}=rects[i];
     const position=el.matches('.hero') ? -top/height : (innerHeight-top)/(innerHeight*.8);
     const progress=Math.max(0,Math.min(1,position));
     if(scene.last===progress && scene.width===innerWidth && scene.reduced===reduce.matches)return;
     Object.assign(scene,{last:progress,width:innerWidth,reduced:reduce.matches});
     draw(el,progress);
    });
   });
  }
  addEventListener('scroll',refresh,{passive:true});addEventListener('resize',refresh);
  reduce.addEventListener('change',refresh);refresh();
 }
 // Keep both states visible during a handoff, but never duplicate live controls.
 const controls=document.querySelector('.capability-controls');
 controls?.addEventListener('click',event=>{
  const button=event.target.closest('button[data-capability]');
  if(!button||reduce.matches||button.matches('[aria-pressed=true]'))return;
  const tabs=[...controls.querySelectorAll('button')];
  const sign=tabs.indexOf(button)>tabs.indexOf(controls.querySelector('[aria-pressed=true]'))?1:-1;
  const deck=document.querySelector('.capability-deck');
  deck.querySelectorAll('[inert]').forEach(card=>card.remove());
  const current=deck.querySelector('[data-capability-panel]:not([hidden])');
  if(!current)return;
  const leaving=current.cloneNode(true);
  leaving.inert=true;leaving.setAttribute('aria-hidden','true');
  leaving.removeAttribute('data-capability-panel');
  leaving.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  leaving.style.cssText='position:absolute;inset:0 0 auto;pointer-events:none';
  deck.style.position='relative';deck.append(leaving);
  leaving.animate([{transform:'none',opacity:1},{transform:`translate3d(${-sign*24}%,0,-250px) rotateY(${sign*35}deg)`,opacity:0}],{...timing,duration:350,fill:'forwards'}).finished.then(()=>leaving.remove(),()=>leaving.remove());
  requestAnimationFrame(()=>{
   const incoming=deck.querySelector('[data-capability-panel]:not([hidden])');
   incoming?.animate([{transform:`translate3d(${sign*22}%,0,-160px) rotateY(${-sign*24}deg)`,opacity:.25},{transform:'none',opacity:1}],timing);
  });
 },true);
})();
