(() => {
'use strict';
const one=(sel,root=document)=>root.querySelector(sel);
const all=(sel,root=document)=>Array.from(root.querySelectorAll(sel));
const make=(tag,cls='',txt='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=txt;return e};
const by=id=>document.getElementById(id);
const tidy=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·,，、。–—\-／\/]/g,'');
const screens=all('[data-screen]'), units=all('.unit'), items=new Map();
const findTitle=unit=>one('h2',unit).textContent;
const topic=unit=>unit.closest('[data-screen]');
for(const w of all('.table-wrap')){
  const cols=all('thead th',w).map(h=>h.textContent);
  for(const row of all('tbody tr',w)) Array.from(row.cells).forEach((x,j)=>{if(j)x.dataset.label=cols[j]});
  w.classList.add('mobile-table');
}
for(const u of units){
  const title=findTitle(u),group=one('h1',topic(u)).textContent;
  const terms=[...all('mark, .focusline strong',u)].map(x=>x.textContent).join(' ');
  const exam=u.dataset.exam+' '+terms;
  const body=all('.basics dt, .basics dd, .unit>p, .unit>figure h3, .unit>figure figcaption>p, .unit>figure li, .practice p, .practice summary, .selector button, caption, th, td, .quiz summary span:nth-child(2), .answer',u).map(n=>n.textContent).join('　');
  const desc=one('.focusline strong',u)?.textContent || one('.basics dd',u).textContent;
  items.set(u.id,{u,title,group,desc,body,focus:!!u.dataset.focus,titleKey:tidy(title),examKey:tidy(title+exam+u.dataset.alias),bodyKey:tidy(title+' '+group+' '+body+' '+exam+' '+u.dataset.alias)});
}
const lookup=by('lookup'), only=by('catalog-focus'), grid=by('chapter-cards'), found=by('found'), number=by('results-count');
let category='';
const cats=all('.categories button');
for(const btn of cats)btn.addEventListener('click',()=>{category=btn.dataset.cat;search()});
function search(){
  for(const btn of cats)btn.setAttribute('aria-pressed',String(btn.dataset.cat===category));
  for(const entry of all('.entry',grid))entry.hidden=!!category&&entry.dataset.cat!==category;
  const plain=lookup.value.trim(),query=tidy(plain),active=!!query||only.checked;
  grid.hidden=active;found.hidden=number.hidden=!active;found.replaceChildren();
  if(!active)return;
  const fields=query?plain.split(/\s+/).map(tidy).filter(Boolean):[];
  const hits=[...items.values()].filter(b=>{
    if(only.checked&&!b.focus)return false;if(category&&all('.entry',grid).find(a=>a.hash==='#'+topic(b.u).id)?.dataset.cat!==category)return false;
    const text=b.bodyKey;
    return fields.every(t=>text.includes(t));
  });
  function score(b){return b.titleKey===query?0:b.titleKey.includes(query)?1:b.examKey.includes(query)?2:3}
  if(query)hits.sort((a,b)=>score(a)-score(b));
  number.textContent=(only.checked?'规培考点 · ':'')+hits.length+' 个相关小节';
  for(const b of hits){
    const a=make('a','result');a.href='#'+b.u.id;
    a.append(make('small','',b.group),make('strong','',b.title));
    if(b.focus)a.append(make('span','tag','规培掌握'));
    const p=make('p'),pos=plain?b.body.toLowerCase().indexOf(plain.toLowerCase()):-1;
    if(pos<0)p.textContent=b.desc.slice(0,96)+(b.desc.length>96?'…':'');
    else {
      const start=Math.max(0,pos-23),end=Math.min(b.body.length,pos+plain.length+48);
      p.append((start?'…':'')+b.body.slice(start,pos),make('mark','',b.body.slice(pos,pos+plain.length)),b.body.slice(pos+plain.length,end)+(end<b.body.length?'…':''));
    }
    a.append(p);found.append(a);
  }
  if(!hits.length)found.append(make('p','empty',only.checked?'未找到相应考点。可取消勾选，检索全部知识点。':'未找到相关内容。可以缩短关键词，换用同义词或切换至全部分类。'));
}
lookup.addEventListener('input',search);only.addEventListener('change',search);
function filterBox(input){
  for(const u of all('.unit,.toc li',topic(input)))u.hidden=input.checked&&!u.dataset.focus;
}
all('.filter').forEach(f=>f.addEventListener('change',()=>filterBox(f)));
let active=by('home'),lastUnit=null,ticking=false;
function markScroll(){
  ticking=false;
  const visible=all('.unit:not([hidden]),.exam-block',active);
  if(!visible.length)return;
  let current=visible[0];
  for(const u of visible){if(u.getBoundingClientRect().top>Math.min(178,window.innerHeight*.28))break;current=u}
  if(current===lastUnit)return;
  lastUnit=current;
  for(const anchor of all('.toc a, .exam-rail a',active)){
    const same=anchor.hash==='#'+current.id;
    anchor.classList.toggle('active',same);
    if(same)anchor.setAttribute('aria-current','location');else anchor.removeAttribute('aria-current');
  }
  const rail=one('.rail .sticky,.exam-rail .sticky',active),a=one('.rail .active,.exam-rail .active',active);
  if(rail&&a&&rail.clientHeight){
    const b=rail.getBoundingClientRect(),s=a.getBoundingClientRect();
    if(s.bottom>b.bottom-10)rail.scrollTop+=s.bottom-b.bottom+10;
    if(s.top<b.top+10)rail.scrollTop-=b.top-s.top+10;
  }
}
window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(markScroll)}},{passive:true});
function route(){
  let el=by(location.hash.slice(1));
  if(!el || (!el.closest('[data-screen]')&&el.id!=='main'))el=by('home');
  if(el.id==='main'&&screens.some(p=>p.hidden)){by('main').focus();window.scrollTo(0,0);return}
  if(el.id==='main')el=by('home');
  
  const page=topic(el),u=el.closest('.unit');
  if(by('viewer').open)by('viewer').close();
  if(page.classList.contains('reader'))for(const img of all('img',page))img.loading='eager';
  if(u&&u.hidden){const f=one('.filter',page);if(f){f.checked=false;filterBox(f)}}
  for(const p of screens)p.hidden=p!==page;
  if(page!==active)lastUnit=null;
  active=page;
  
  if(page.id==='home')search();
  const key=['exam','notebook'].includes(page.id)?page.id:'catalog';
  for(const a of all('.bar nav a')){
    if(a.hash==='#'+key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  document.title=(u?findTitle(u):one('h1',page).textContent)+' · 外科总论笔记';
  const mobile=one('.mobile-toc',page);if(mobile)mobile.open=false;
  {
    if(el===page)window.scrollTo(0,0);else el.scrollIntoView({block:'start'});
    const dest=one('h2',el===page?one('article',page)||page:el);
    const heading=el===page?one('h1',page):dest;
    if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
  }
  markScroll();
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',route);
document.addEventListener('click',ev=>{
  const a=ev.target.closest('a[href^="#"]');
  if(!a||ev.metaKey||ev.ctrlKey||ev.altKey||ev.shiftKey||ev.button)return;
  if(a.hash==='#home'){lookup.value='';only.checked=false;category='';search()}
  if(a.hash===location.hash){ev.preventDefault();route()}
});
const viewer=by('viewer'),big=one('img',viewer),stage=one('.image-scroll',viewer),scale=by('scale');
function zoom(toggle){
  stage.classList.toggle('enlarged',toggle);scale.textContent=toggle?'适应窗口':'放大';
  stage.scrollLeft=stage.scrollTop=0;
}
for(const a of all('.zoom'))a.addEventListener('click',e=>{
  if(!viewer.showModal||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();const src=one('img',a);big.src=src.src;big.alt=src.alt;
  by('viewer-title').textContent=one('h3',a.parentElement).textContent;zoom(false);viewer.showModal();
});
big.onclick=scale.onclick=()=>zoom(!stage.classList.contains('enlarged'));
by('close-viewer').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
let opened=[];
window.addEventListener('beforeprint',()=>{
  opened=all('.quiz:not([open]),.review:not([open]),.step:not([open])',active);for(const q of opened)q.open=true;
  for(const img of all('img',active))img.loading='eager';
});
window.addEventListener('afterprint',()=>{for(const q of opened)q.open=false;opened=[]});
for(const b of all('.print'))b.onclick=async()=>{
  await Promise.allSettled(all('img',active).map(i=>{i.loading='eager';return i.decode()}));
  window.print();
};
document.documentElement.classList.add('js');
for(const f of all('.filter'))filterBox(f);
route();
})();

(() => {
for (const box of document.querySelectorAll('.practice')){
  const buttons=[...box.querySelectorAll('[data-slide]')],pages=[...box.querySelectorAll('.pane')];
  const set=(i)=>{buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));pages[j].hidden=i!==j;});};
  buttons.forEach((b,i)=>b.addEventListener('click',()=>set(i)));set(0);
}
})();
