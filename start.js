(async()=>{
'use strict';
const script=document.currentScript, page=script.dataset.page, end=script.dataset.pack;
const root=new URL('./',script.src), tokenName='aguu.full.link.v1', enc=new TextEncoder(),dec=new TextDecoder();
const b=id=>document.getElementById(id),show=(text='')=>{b('opening').hidden=true;b('access').hidden=false;b('message').textContent=text;b('open').disabled=false};
function extract(text){return text.trim().match(/(?:^|#)read=([A-Za-z0-9_-]{43})(?:$|&)/)?.[1]||text.trim().match(/^[A-Za-z0-9_-]{43}$/)?.[0]}
const tag=location.hash;
const fresh=extract(tag);
if(tag.startsWith('#read='))history.replaceState(null,'',location.pathname);
if(!window.crypto?.subtle)return show('请用手机系统浏览器打开 HTTPS 链接。');
const saved=()=>{try{return localStorage.getItem(tokenName)}catch{return ''}};
const hex=arr=>Array.from(new Uint8Array(arr),v=>v.toString(16).padStart(2,'0')).join('');
async function open(token){
 if(!token||token.length!==43)return show('请从班内分享的完整链接打开。');
 b('open').disabled=true;b('message').textContent='正在打开…';
 try{
  const bits=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0));
  if(hex(await crypto.subtle.digest('SHA-256',bits))!=='b1840aeb3df299f79b73dc71d26f73068cf70987e75eae25d0170aecd3c23d9f')return show('链接无效，请向 Aguu 获取完整的班内链接。');
  const key=await crypto.subtle.importKey('raw',bits,'AES-GCM',false,['decrypt']);
  const r=await fetch(new URL(end,root),{cache:'no-cache',referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error();
  const bin=new Uint8Array(await r.arrayBuffer());
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bin.slice(0,12),additionalData:enc.encode('aguu.full.v1|'+page)},key,bin.slice(12));
  const n=new DataView(raw).getUint32(0);
  const {html,images}=JSON.parse(dec.decode(new Uint8Array(raw,4,n)));let pos=4+n;
  let markup=html;
  images.forEach(([id,len,mime])=>{
   const href=URL.createObjectURL(new Blob([new Uint8Array(raw,pos,len)],{type:mime}));pos+=len;
   markup=markup.replaceAll('##FIGURE_'+id+'##',href)
  });
  if(pos!==raw.byteLength||!markup.startsWith('<!doctype html>'))throw Error();
  try{localStorage.setItem(tokenName,token);if(localStorage.getItem(tokenName)!==token)throw Error()}catch{return show('请允许本网站保存本机数据后重试。')}
  document.open();document.write(markup);document.close();
 }catch{show('资料未能载入。请检查网络后重试，或重新打开班内完整链接。')}
}
b('form').onsubmit=e=>{e.preventDefault();const v=b('entry').value;open(extract(v)||(!v.trim()?saved():''))};
const token=fresh||saved();
if(token)await open(token);else show()
})();
