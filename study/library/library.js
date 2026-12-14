(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const all = query => [...document.querySelectorAll(query)];
  const books = JSON.parse(by('library-index').textContent);
  const lookup = by('lookup'), scope = by('scope'), only = by('only');
  const buttons = all('[data-pick]'), links = all('.bar nav a');
  const norm = s => s.normalize('NFKC').toLowerCase().replace(/[\s·,，、。–—\-／\/]/g,'');
  const data = books.flatMap((v,i) => v.units.map(item => {
    const title = norm(item.title);
    const topic = norm(item.topic);
    const alias = norm(item.terms+' '+item.lead);
    const key = norm([v.name,item.category,item.topic,item.title,item.terms,item.lead,item.body].join(' '));
    return {item,title,topic,alias,key,volume:String(i),book:v.name,url:v.url+'#'+item.id};
  }));
  const names = {home:'首页',catalog:'知识目录',exam:'规培考点',notebook:'我的笔记'};
  let page = '', matches = [], limit = 0, query = '';
  const create = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  function remember(){
    try {
      history.replaceState({view:page,q:lookup.value,scope:scope.value,exam:only.checked,limit},'');
    } catch {}
  }
  function snippet(u){
    const p = create('p');
    const term = query.trim().split(/\s+/).find(word=>u.body.toLowerCase().includes(word.toLowerCase()));
    const pos = term ? u.body.toLowerCase().indexOf(term.toLowerCase()) : -1;
    if (pos < 0) {
      const desc = u.lead || u.body;
      p.textContent = desc.slice(0,100) + (desc.length > 100 ? '…' : '');
    } else {
      const start = Math.max(0,pos-23), end = Math.min(u.body.length,pos+term.length+62);
      p.append((start?'…':'') + u.body.slice(start,pos),create('mark','',u.body.slice(pos,pos+term.length)),u.body.slice(pos+term.length,end)+(end<u.body.length?'…':''));
    }
    return p;
  }
  function showMore(count=30){
    const frag = document.createDocumentFragment();
    const next = Math.min(limit + count, matches.length);
    for (;limit < next;limit++) {
      const hit = matches[limit], u=hit.item;
      const link = create('a','hit');
      link.href=hit.url;
      const title = create('strong','',u.title);
      if (u.focus) title.append(create('span','','规培重点'));
      link.append(create('span','label',hit.book+' / '+u.topic),title,snippet(u));
      frag.append(link);
    }
    by('hits').append(frag);
    by('more').hidden = limit>=matches.length;
    by('more').textContent='显示更多结果（还有 '+(matches.length-limit)+' 个）';
  }
  const clinic=by('clinic-portal');
  const cases=clinic ? JSON.parse(by('clinical-index').textContent).map(([id,book,kind,title,tags,body,rx])=>({
    id,book,kind,title,rx,key:norm([book,kind,title,tags,body].join(' ')),tags:norm(title+tags)
  })) : [];
  if(clinic)lookup.placeholder='搜索疾病、药名、操作或缩写';
  let quick=0;
  function clinicalHits(fields,chosen,exam){
    quick=0;
    if(!clinic)return;
    const box=by('clinical-hits'), link=by('clinic-link');
    box.replaceChildren();
    box.hidden=true;
    const base=link.getAttribute('href').split('#')[0];
    const book=chosen===''?'':books[Number(chosen)].name;
    const dest=base+'#find='+encodeURIComponent(query)+'&dept='+encodeURIComponent(book);
    link.href=fields.length||book?dest:base;
    link.querySelector('span').textContent=cases.length+' 个情境 · 用药、医嘱与操作核对';
    clinic.hidden=exam || page==='notebook' || (!fields.length&&page!=='home');
    if(clinic.hidden||!fields.length)return;
    const exact=cases.flatMap(c=>c.rx).find(n=>!['-','抗菌药','晶体液'].includes(n)&&fields.includes(norm(n)));
    const list=cases.filter(c=>(!book||book===c.book)&&(!exact||c.rx.includes(exact)||norm(c.title).includes(norm(exact)))&&fields.every(w=>c.key.includes(w)));
    const score=c=>fields.reduce((s,w)=>s+(norm(c.title).includes(w)?3:c.tags.includes(w)?2:0),0);
    list.sort((a,b)=>score(b)-score(a));
    quick=list.length;
    clinic.hidden=!quick;
    if(!quick)return;
    link.querySelector('span').textContent='查看全部 '+quick+' 个相关情境';
    for(const c of list.slice(0,4)){
      const a=create('a','');
      a.href=base+'#'+c.id;
      a.append(create('small','',c.book+' · '+c.kind),create('b','',c.title));
      box.append(a);
    }
    box.hidden=false;
  }
  function search(count=30){
    query=lookup.value.trim();
    const fields=query.split(/\s+/).map(norm).filter(Boolean), keyword=norm(query);
    const active=(fields.length>0 || only.checked) && page!=='notebook';
    const exam=page==='exam' || only.checked;
    const chosen=scope.value;
    clinicalHits(fields,chosen,exam);
    by('home').hidden=page!=='home';
    by('finder').hidden=page==='notebook';
    only.parentElement.hidden=page==='exam';
    by('clear').hidden=!lookup.value;
    by('hint').hidden=!!lookup.value;
    by('volumes').hidden=active || page!=='home';
    by('volumes').classList.toggle('single',chosen!=='');
    all('.book').forEach((card,i)=>{card.hidden=chosen!=='' && String(i)!==chosen});
    by('results').hidden=!active;
    by('catalog').hidden=active || (page!=='home' && page!=='catalog');
    by('exam').hidden=active || page!=='exam';
    by('notebook').hidden=page!=='notebook';
    for (const group of all('.volume-list'))group.hidden=chosen!=='' && group.dataset.volume!==chosen;
    for (const button of buttons) button.setAttribute('aria-pressed',String(chosen===button.dataset.pick));
    const selection=chosen===''?books:[books[Number(chosen)]];
    const total=(selector)=>selection.reduce((sum,v)=>sum+v[selector],0);
    by('catalog-total').textContent=total('topics')+' 个主题';
    by('exam-total').textContent=total('groups')+' 组考点 · '+total('focus')+' 个重点小节';
    by('hits').replaceChildren();
    limit=0;
    if (!active) return;
    matches=data.filter(hit=>(!exam || hit.item.focus) && (chosen==='' || hit.volume===chosen) && fields.every(t=>hit.key.includes(t)));
    if (keyword) {
      const score=h=>fields.reduce((sum,word)=>sum+(
        norm(h.book)===word || h.title===word ? 0 :
        h.title.includes(word) ? 1 : h.topic.includes(word) ? 2 :
        h.alias.includes(word) ? 3 : 5),0);
      matches.sort((a,b)=>score(a)-score(b));
    }
    const n=new Set(matches.map(m=>m.volume)).size;
    by('found').textContent=(n>0?n+' 个分册 · ':'') + matches.length+(exam?' 个规培重点小节':' 个相关小节');
    showMore(count);
    if (quick && !matches.length)by('hits').append(create('p','empty','知识库中未找到相关小节，可查看上方临床速查。'));
    else if (!matches.length) by('hits').append(create('p','empty','未找到相关小节。请尝试更短的关键词，或重置筛选。'));
  }
  function reset(){
    lookup.value='';
    scope.value='';
    only.checked=false;
  }
  function route(restore){
    if(location.hash==='#main')return;
    const key=location.hash.slice(1);
    page=Object.hasOwn(names,key)?key:'home';
    document.title='外科图表笔记 · '+(page==='home'?'总首页':names[page]);
    for(const link of links){
      if(link.hash==='#'+page) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    reset();
    const state=restore && history.state?.view===page ? history.state : null;
    if(state){
      lookup.value=state.q || '';
      scope.value=state.scope || '';
      if (scope.selectedIndex===-1)scope.value='';
      only.checked=page!=='exam' && !!state.exam;
    }
    search(state?.limit || 30);
    if(!state)window.scrollTo(0,0);
  }
  const edit=()=>{search();remember()};
  lookup.addEventListener('input',edit);
  scope.addEventListener('change',edit);
  only.addEventListener('change',edit);
  by('clear').onclick=()=>{lookup.value='';edit();lookup.focus()};
  by('reset').onclick=()=>{reset();edit();lookup.focus()};
  by('more').onclick=()=>{
    const index=limit;
    showMore();remember();
    by('hits').children[index]?.focus({preventScroll:true});
  };
  buttons.forEach(btn=>btn.onclick=()=>{
    const before=btn.getBoundingClientRect().top;
    scope.value=btn.dataset.pick;edit();
    const diff=btn.getBoundingClientRect().top-before;
    if(diff)window.scrollBy(0,diff);
  });
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.key==='/' && !by('finder').hidden && !e.target.closest('input,select,textarea,[contenteditable]')){
      e.preventDefault();lookup.focus();lookup.select();
    }
    if(e.key==='Enter' && e.target===lookup && quick===1 && !matches.length)by('clinical-hits').firstElementChild.click();
    if(e.key==='Escape' && !by('results').hidden){e.preventDefault();reset();edit();lookup.focus()}
    if(e.key==='Enter' && e.target===lookup && !quick && matches.length===1 && !by('results').hidden)by('hits').firstElementChild.click();
  });
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button!==0)return;
    if(!a.getAttribute('href').startsWith('#') || !Object.hasOwn(names,a.hash.slice(1)))return;
    e.preventDefault();
    try {
      if(a.hash===location.hash)history.replaceState(null,'',a.hash);
      else history.pushState(null,'',a.hash);
    } catch { location.hash=a.hash; }
    route(false);
    by('main').focus({preventScroll:true});
  });
  window.addEventListener('popstate',()=>route(true));
  window.addEventListener('hashchange',()=>route(true));
  window.addEventListener('pageshow',e=>{if(e.persisted)route(true)});
  route(true);
  document.documentElement.classList.add('js');
})();
