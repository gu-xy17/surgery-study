(()=>{
'use strict';
const AUTH='https://surgery-study-room.xwksys2026.chatgpt.site/enter';
const $=s=>document.querySelector(s), el=(tag,cls='',content='')=>{const t=document.createElement(tag);t.className=cls;t.textContent=content;return t};
const channel=document.body.dataset.roomPage;
const actions={note:'写笔记',report:'报错',copy:'复制',photos:'查看配图',read:'登录',notebook:'我的笔记'};
const symbols={
  note:'M14 6l4 4M4 20l5-1 12-12-4-4L5 15Z',
  copy:'M9 8h10a1 1 0 0 1 1 1v11H9zM15 8V4H4v12h5',
  report:'M6 21V4q3-3 7 0t7 0v10q-3 3-7 0t-7 0',
  photos:'M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4M16 8h.2'
};
const draft=(page,at,act)=>AUTH+'#'+new URLSearchParams({page,at,act}).toString();
function anchor(){
 if(channel==='clinic'&&$('#detail:not([hidden])'))return location.hash.slice(1);
 const chapter=[...document.querySelectorAll('.unit')].filter(n=>n.offsetHeight>0);
 if(chapter.length)return (chapter.filter(n=>n.getBoundingClientRect().top<185).at(-1)||chapter[0]).id;
 const h=location.hash.slice(1);
 return /^(?:[a-z0-9_-]{1,90})$/i.test(h)?h:'';
}
function link(act,at,page=channel){
 const a=el('a','g-btn');a.href=draft(page,at,act);
 a.title='登录后'+actions[act];a.setAttribute('aria-label','登录后'+actions[act]);
 a.innerHTML='<svg class="g-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbols[act]+'"/></svg>'+actions[act];
 a.dataset.use=act;return a;
}
function tools(at,note=true){
 const n=el('div','g-actions');if(note)n.append(link('note',at));n.append(link('copy',at),link('report',at));return n;
}
const modal=el('dialog','g-pop');modal.id='login-request';
modal.setAttribute('aria-labelledby','g-pop-label');
modal.innerHTML='<span class="g-tag">外科速查　·　Aguu</span><h2 id="g-pop-label">登录后复制</h2><p>阅读无需登录。使用受邀邮箱登录研习室后，可选择文字、复制整节、记笔记或发送纠错邮件。</p><div class="g-actions"><button type="button" class="g-btn">继续阅读</button><a class="g-go" href="#">登录研习室</a></div>';
document.body.append(modal);modal.querySelector('button').onclick=()=>modal.close();
function prompt(){
 const a=modal.querySelector('a');a.href=draft(channel,anchor(),'copy');
 if(!modal.open&&modal.showModal)modal.showModal();
}
document.addEventListener('copy',e=>{if(e.target.closest?.('input,textarea,[contenteditable=true]'))return;e.preventDefault();prompt()},true);
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='c'&&!e.target.closest('input,textarea,[contenteditable=true]')){e.preventDefault();prompt()}
},true);
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a)return;
 if(a.dataset.auto==='read')a.href=draft(channel,anchor(),'read');
 if(a.getAttribute('href')==='#notebook'&&channel!=='library'){a.href=draft(channel,'notebook','notebook')}
},true);
for(const u of document.querySelectorAll('.unit')){
 const h=u.querySelector('.unit-head');if(!h)continue;
 const t=tools(u.id);
 if(u.hasAttribute('data-figures'))t.prepend(link('photos',u.id));
 h.append(t);
}
if(channel==='clinic'){
 const detail=$('#detail'),list=$('#list');
 function augment(){
  if(detail.hidden||detail.querySelector('.g-tools')||!detail.querySelector('.scope'))return;
  const row=el('div','g-tools');
  row.append(el('span','g-tag','研习室'),tools(location.hash.slice(1)));
  detail.querySelector('.scope').after(row);
 }
 function meds(){
  for(const d of list.querySelectorAll('.drug')){
   if(d.querySelector('.g-article'))continue;
   const t=el('div','g-article'),name=d.querySelector('.drugtitle').firstChild.textContent;
   t.append(link('copy','drug='+name),link('report','drug='+name));d.append(t);
  }
 }
 new MutationObserver(augment).observe(detail,{childList:true});augment();
 new MutationObserver(meds).observe(list,{childList:true});meds();
 document.addEventListener('keydown',e=>{if(modal.open)e.stopImmediatePropagation()},true);
}
})();
