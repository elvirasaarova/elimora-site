import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {PACKAGES} from '../recommendation.mjs';

const root = new URL('../', import.meta.url);
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = value => value.toLocaleString('ru-RU') + ' ₽';
const products = JSON.parse(fs.readFileSync(new URL('catalogue.json', root), 'utf8'));
const packages = Object.values(PACKAGES).map(p => '<article class="package"><h2>'+escape(p.name)+'</h2><div class="price">'+money(p.price)+'</div><ul>'+p.items.map(i=>'<li>'+escape(i)+'</li>').join('')+'</ul><p class="small">'+escape(p.days)+' после получения материалов · 1 круг правок</p><a class="primary" href="services">Собрать запрос ↗</a></article>').join('');
const catalogue = products.map(p => '<article class="catalogue-item"><header class="catalogue-item-heading"><h2>'+escape(p[4]?.title||p[1])+'</h2><p class="catalogue-item-subtitle">'+escape(p[4]?.subtitle||'')+'</p></header><div class="price">'+(p[2]===null?'По запросу':money(p[2]))+'</div><p>'+escape(p[3])+'</p><button class="primary" data-add="'+escape(p[0])+'" disabled>Добавить в запрос +</button></article>').join('');
const embedded = '<script type="application/json" id="catalogue-data">'+JSON.stringify(products).replace(/</g,'\\u003c')+'</script>';
const path = new URL('maps.html', root);
const before = fs.readFileSync(path, 'utf8');
const opening='<div id="packages" class="package-grid">';
const start=before.indexOf(opening);if(start<0)throw Error('Missing maps package container');
let depth=0,end=-1;const tags=/<\/?div\b[^>]*>/g;tags.lastIndex=start;let tag;
while((tag=tags.exec(before))){depth+=tag[0].startsWith('</')?-1:1;if(depth===0){end=tags.lastIndex;break;}}
if(end<0)throw Error('Unclosed maps packages');
const updated=packages.replaceAll('href="services"','href="#request" data-request-service="maps"').replaceAll('Собрать запрос ↗','Выбрать пакет ↗');
const after=before.slice(0,start)+opening+updated+'</div>'+before.slice(end);
if(process.argv.includes('--check')){if(before!==after)throw Error('Run node scripts/render-public-prices.mjs');}else fs.writeFileSync(path,after);
const services=fs.readFileSync(new URL('services.html',root),'utf8');
for(const route of ['maps','websites','visual'])if(!services.includes('href="'+route+'"'))throw Error('Missing service direction '+route);
console.log('Verified crawlable maps prices and three service directions.');
