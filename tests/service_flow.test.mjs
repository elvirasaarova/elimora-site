import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=n=>fs.readFileSync(new URL('../'+n,import.meta.url),'utf8');
test('services expose three destinations without a mixed catalogue or registration cart',()=>{
 const s=read('services.html');for(const u of ['maps','websites','visual'])assert(s.includes('href="'+u+'"'));
 assert(!s.includes('id="catalogue"'));assert(!s.includes('id="cart-account"'));
});
test('maps show one price panel at a time and switch with keyboard or mouse',()=>{
 const tabs=['once','management','support'].map(k=>({dataset:{offerTab:k},listeners:{},setAttribute(n,v){this[n]=v},addEventListener(n,f){this.listeners[n]=f},focus(){this.focused=true}}));
 const panels=tabs.map(t=>({dataset:{offerPanel:t.dataset.offerTab},hidden:false}));
 const document={querySelectorAll:s=>s==='[data-offer-tab]'?tabs:s==='[data-offer-panel]'?panels:[],querySelector:()=>null,getElementById:()=>null};
 vm.runInNewContext(read('service-pages.js'),{document,URLSearchParams,location:{search:''}});
 assert.deepEqual(panels.map(p=>p.hidden),[false,true,true]);tabs[1].listeners.click();assert.deepEqual(panels.map(p=>p.hidden),[true,false,true]);
 tabs[1].listeners.keydown({key:'ArrowRight',preventDefault(){}});assert.deepEqual(panels.map(p=>p.hidden),[true,true,false]);assert(tabs[2].focused);
});
test('website price scopes agree with the catalogue and platform costs stay separate',()=>{
 const custom=read('individualnye-sayty.html'),tilda=read('sayty-na-tilde.html');
 for(const n of ['20 000','45 000','70 000'])assert(custom.includes(n));for(const n of ['15 000','45 000','60 000'])assert(tilda.includes(n));
 assert(!custom.includes('id="booking-demo"'));assert(custom.includes('GitHub — место хранения кода'));
 assert(tilda.includes('6 000 ₽ / год'));assert(tilda.includes('12 000 ₽ / год'));assert(!read('websites.html').includes('90 000'));
});
test('public pages offer either a self-created project or direct messenger contact',()=>{
 for(const n of ['maps','websites','visual','individualnye-sayty','sayty-na-tilde','services']){
  const s=read(n+'.html');assert.equal((s.match(/id="request"/g)||[]).length,1,n);assert(s.includes('account?start=project'),n);assert(s.includes('data-consult="whatsapp"'),n);assert(s.includes('service-refresh.css'),n);
 }
 assert(!read('app.js').includes('Продолжить в кабинете'));assert(read('site.js').includes('messengerIcons'));assert(!read('site.js').includes('form.prepend(box)'));
});
