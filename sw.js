'use strict';
const ROOT=new URL('./',self.location.href);
const NAME='aguu-public-'+ROOT.pathname+'-598331330ceee580';
const KEY=new URL('__surgery_complete__',ROOT).href;
const PATHS=new Set(["icon192.png","icon512.png","manifest.webmanifest","public.css","public.js","study/cardio/assets/aortamap.svg","study/cardio/assets/cover.svg","study/cardio/assets/murmur.svg","study/cardio/assets/notes.css","study/cardio/assets/notes.js","study/cardio/index.html","study/foundations/assets/capno.svg","study/foundations/assets/notes.css","study/foundations/assets/notes.js","study/foundations/index.html","study/general/assets/biliary.svg","study/general/assets/notes.css","study/general/assets/notes.js","study/general/index.html","study/index.html","study/library/library.css","study/library/library.js","study/neuro/assets/cord.svg","study/neuro/assets/cover.svg","study/neuro/assets/notes.css","study/neuro/assets/notes.js","study/neuro/assets/reserve.svg","study/neuro/index.html","study/orthopaedics/assets/fracture.png","study/orthopaedics/assets/hip-cover.png","study/orthopaedics/assets/hip.png","study/orthopaedics/assets/joint-layers.svg","study/orthopaedics/assets/joint.png","study/orthopaedics/assets/long-bone.svg","study/orthopaedics/assets/notes.css","study/orthopaedics/assets/notes.js","study/orthopaedics/assets/root.png","study/orthopaedics/assets/spine.png","study/orthopaedics/assets/tumor.png","study/orthopaedics/assets/wrist.png","study/orthopaedics/index.html","study/thorax/assets/cover.svg","study/thorax/assets/notes.css","study/thorax/assets/notes.js","study/thorax/assets/pleural.svg","study/thorax/assets/swallow.svg","study/thorax/index.html","study/urology/assets/cover.svg","study/urology/assets/invasion.svg","study/urology/assets/level.svg","study/urology/assets/notes.css","study/urology/assets/notes.js","study/urology/index.html","touch.png","index.html"].map(s=>new URL(s,ROOT).pathname));
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==ROOT.origin||u.search||req.headers.has('Range'))return;
 if(u.pathname===ROOT.pathname)u.pathname+='index.html';
 if(!PATHS.has(u.pathname))return;
 event.respondWith((async()=>{
   try{return await fetch(req)}
   catch(error){
    if(!(await caches.has(NAME)))throw error;
    const c=await caches.open(NAME);
    if(!await c.match(KEY))throw error;
    const saved=await c.match(u.href,{ignoreVary:true});
    if(!saved)throw error;
    return saved;
   }
 })());
});
