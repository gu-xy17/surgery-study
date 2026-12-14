// IndexedDB holds only the hash-checked public edition. Sessions, notes
// and the encrypted member archive use separate storage.
const publicStore=(()=>{
 const store='reader',id='aguu-full-encrypted-v1',delim='|';
 function openDB(){
  return new Promise((ok,bad)=>{
   const req=indexedDB.open(id,1);req.onupgradeneeded=()=>req.result.createObjectStore(store);
   req.onsuccess=()=>ok(req.result);req.onerror=()=>bad(req.error);req.onblocked=()=>bad(Error('blocked'));
  })
 }
 async function run(mode,job){
  const db=await openDB();
  try{
   return await new Promise((ok,bad)=>{
    const tx=db.transaction(store,mode);tx.onabort=()=>bad(tx.error||Error('closed'));
    const req=job(tx.objectStore(store));tx.oncomplete=()=>ok(req.result);
   })
  } finally{db.close()}
 }
 const range=name=>IDBKeyRange.bound(name+delim,name+delim+'\uffff');
 return {
  async keys(){return [...new Set((await run('readonly',s=>s.getAllKeys())).map(k=>k.split(delim)[0]))]},
  async has(name){return (await run('readonly',s=>s.count(range(name))))>0},
  async delete(name){await run('readwrite',s=>s.delete(range(name)))},
  async open(name){
   const key=url=>name+delim+String(url);
   return {
    async put(url,r){const body=await r.arrayBuffer(),kind=r.headers.get('X-Type')||'',mime=r.headers.get('content-type')||'text/plain';await run('readwrite',s=>s.put({body,mime,kind},key(url)))},
    async match(url){const v=await run('readonly',s=>s.get(key(url)));if(v)return new Response(v.body,{headers:{'Content-Type':v.mime,...(v.kind?{'X-Type':v.kind}:{}),'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}})}
   }
  }
 }
})();

'use strict';
const ROOT=new URL('./',self.location.href);
const NAME='aguu-private-v1-5d1842f237022a9e';
const KEY=new URL('__surgery_complete__',ROOT).href;
const PATHS=new Set(["icon192.png","icon512.png","index.html","manifest.webmanifest","start.js","study/cardio/index.html","study/foundations/index.html","study/general/index.html","study/index.html","study/neuro/index.html","study/orthopaedics/index.html","study/thorax/index.html","study/urology/index.html","touch.png","vault/cardio.bin","vault/clinic.bin","vault/foundations.bin","vault/general.bin","vault/library.bin","vault/neuro.bin","vault/orthopaedics.bin","vault/thorax.bin","vault/urology.bin"].map(s=>new URL(s,ROOT).pathname));
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==ROOT.origin||u.search||req.headers.has('Range'))return;
 u.hash='';if(u.pathname===ROOT.pathname)u.pathname+='index.html';
 if(!PATHS.has(u.pathname))return;
 event.respondWith((async()=>{
   try{return await fetch(req)}
   catch(error){
    if(!(await publicStore.has(NAME)))throw error;
    const c=await publicStore.open(NAME);
    if(!await c.match(KEY))throw error;
    const saved=await c.match(u.href,{ignoreVary:true});
    if(!saved)throw error;
    return saved;
   }
 })());
});
