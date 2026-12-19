(function(){
'use strict';
const menuButton=document.querySelector('.menu-toggle');
if(menuButton){menuButton.addEventListener('click',()=>{const menu=document.querySelector('.nav-links');const open=menu.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});}

/* Four-corner observer model (orthogonal hat + clothing geometry). Each lab marked [data-pov-lab] is initialised independently, so the same component can appear on more than one page without ID conflicts. */
const observerMap={
1:{state:'c1',title:'Corner 1 · front-left · Black + Blue',pair:[['c-black','Black'],['c-blue','Blue']],copy:'From the front-left corner, this schematic shows the black half of the hat and the blue front of the clothing as dominant. This is the Corner 1 vantage-point analogy.',angle:218},
2:{state:'c2',title:'Corner 2 · front-right · White + Blue',pair:[['c-white','White'],['c-blue','Blue']],copy:'From the front-right corner, this schematic shows the white half of the same hat and the blue front of the clothing as dominant.',angle:322},
3:{state:'c3',title:'Corner 3 · rear-right · White + Orange',pair:[['c-white','White'],['c-orange','Orange']],copy:'From the rear-right corner, this schematic shows the white half of the same hat and the orange back of the clothing as dominant.',angle:38},
4:{state:'c4',title:'Corner 4 · rear-left · Black + Orange',pair:[['c-black','Black'],['c-orange','Orange']],copy:'From the rear-left corner, this schematic shows the black half of the same hat and the orange back of the clothing as dominant.',angle:142},
5:{state:'combined',title:'Combined view · teaching extension · all four colors',pair:[['c-black','Black'],['c-white','White'],['c-blue','Blue'],['c-orange','Orange']],copy:'Placing the four reports side by side reveals all four colors and both mutually perpendicular divisions: the hat seam running front to back (black/white) and the clothing divide separating front from back (blue/orange). This is an explanatory teaching extension, not a fifth omniscient observer.',angle:270}
};
function renderPair(el,pair){if(!el)return;el.textContent='';pair.forEach(([cls,name],k)=>{if(k>0){const plus=document.createElement('span');plus.setAttribute('aria-hidden','true');plus.textContent='+';el.appendChild(plus);}const sw=document.createElement('span');sw.className='swatch '+cls;sw.setAttribute('aria-hidden','true');el.appendChild(sw);el.appendChild(document.createTextNode(name));});}
function initPovLab(lab){
function pick(i){const data=observerMap[i];if(!data)return;lab.querySelectorAll('[data-observer]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.observer)===i)));const scene=lab.querySelector('.intersection');if(scene)scene.dataset.state=data.state;const out=lab.querySelector('.pov-output');if(out)out.dataset.state=data.state;const title=lab.querySelector('[data-pov-title]');if(title)title.textContent=data.title;const copy=lab.querySelector('[data-pov-copy]');if(copy)copy.textContent=data.copy;renderPair(lab.querySelector('[data-pov-pair]'),data.pair);const sight=lab.querySelector('.sightline');if(sight){sight.classList.toggle('show',i!==5);sight.style.transform='rotate('+data.angle+'deg)';}}
lab.querySelectorAll('[data-observer]').forEach(b=>b.addEventListener('click',()=>pick(Number(b.dataset.observer))));
pick(1);
}
document.querySelectorAll('[data-pov-lab]').forEach(initPovLab);

const vInputs=[...document.querySelectorAll('[data-velocity]')];
function fmt(n){return `${n>0?'+':''}${n.toFixed(0)}`;}
function calculateMotion(){const v=vInputs.map(x=>Number(x.value));if(!v.length)return;vInputs.forEach((input,i)=>{document.querySelector('#v'+i).textContent=fmt(v[i])+' km/h';});const totals=[v[0],v[0]+v[1],v[0]+v[1]+v[2],v[0]+v[1]+v[2]+v[3]];totals.forEach((t,i)=>document.querySelector('#total'+i).textContent=fmt(t));const single=document.querySelector('.fly');single.style.setProperty('--fly-pos',Math.max(-10,Math.min(10,v[0]))+'px');document.querySelector('#motion-summary').textContent=totals[3]===0?'The calculated shore-relative velocity is zero in this model. That does not imply zero velocity relative to the Sun or galaxy.':`The fly's shore-relative velocity is ${fmt(totals[3])} km/h along the model’s shared axis.`;}
if(vInputs.length){vInputs.forEach(x=>x.addEventListener('input',calculateMotion));document.querySelector('#reset-motion').addEventListener('click',()=>{vInputs.forEach(x=>x.value=0);calculateMotion();});document.querySelector('#example-motion').addEventListener('click',()=>{[3,30,80,40].forEach((v,i)=>vInputs[i].value=v);calculateMotion();});calculateMotion();}

document.querySelectorAll('.brand-graphic').forEach(img=>{const fallback=()=>{img.removeAttribute('src');img.style.opacity='0';};img.addEventListener('error',fallback);if(img.complete&&!img.naturalWidth)fallback();});
})();
