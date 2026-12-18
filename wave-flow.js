// A transparent, continuously changing ribbon. Only animate while it is visible.
document.querySelectorAll('.flow-divider canvas,.ambient-wave canvas').forEach(canvas=>{
 const quiet=canvas.dataset.waveStyle==='quiet';
 const ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let width=0,height=0,phase=quiet ? 0.45:2.55,last=0,frame=0,visible=false;
 function draw(){
  if(!width||!height)return;
  ctx.clearRect(0,0,width,height);
  const steps=Math.ceil(width/(width<700?4:9));
  const strands=width<700?48:68;
  const samples=[];
  for(let i=0;i<=steps;i++){
   const u=i/steps, angle=u*Math.PI*2.15-phase;
   const twist=angle*1.14+.52+.26*Math.sin(phase*.75+u*4);
   samples.push({x:u*width,mid:.5+.165*Math.sin(angle),spread:.275*(.57+.43*Math.sin(Math.PI*u)),
     tilt:Math.sin(twist),depth:Math.cos(twist),curl:.032*Math.sin(u*12-phase*1.3)});
  }
  // Project a curved cross-section. The near rim widens and catches the light.
  for(let line=0;line<strands;line++){
   const t=2*line/(strands-1)-1;
   const lime=Math.abs(t)<.16, rim=Math.abs(t)>.97;
   const shade=ctx.createLinearGradient(0,0,width,0);
   ctx.beginPath();
   for(let i=0;i<=steps;i++){
    const {x,mid,spread,tilt,depth,curl}=samples[i];
    const z=depth*t;
    const y=height*(mid+spread*(t*tilt+.32*(1-t*t)*depth)*(1+.2*z)+curl*(1-t*t));
    if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    if(i%12===0||i===steps){
     const light=(1+z)/2;
     const alpha=.17+.32*light;
     shade.addColorStop(i/steps,lime?'rgba(153,189,33,.65)':rim&&z>.25?'rgba(255,255,255,.92)':'rgba(119,57,178,'+alpha+')');
    }
   }
   ctx.strokeStyle=shade;ctx.lineWidth=rim?1.35:lime?1.2:.88;
   ctx.globalAlpha=quiet ? 0.92:1;ctx.stroke();
  }
 }
 function tick(time){
  frame=0;if(!visible||document.hidden||motion.matches)return;
  if(time-last>=1000/30-1){
   phase+=Math.min(time-last,65)*(quiet ? 0.00036:.00044);
   last=time;draw();
  }
  frame=requestAnimationFrame(tick);
 }
 function sync(){cancelAnimationFrame(frame);frame=0;if(visible&&!document.hidden&&!motion.matches){last=performance.now();frame=requestAnimationFrame(tick)}}
 function resize(){const scale=Math.min(devicePixelRatio||1,1.5);width=canvas.clientWidth;height=canvas.clientHeight;canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);ctx.setTransform(scale,0,0,scale,0,0);if(width)draw()}
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{rootMargin:'80px'}).observe(canvas);
 document.addEventListener('visibilitychange',sync);motion.addEventListener('change',()=>{draw();sync()});resize();
});

