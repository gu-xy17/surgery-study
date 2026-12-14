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
const ROOT=new URL('./',self.location.href), NAME='aguu-private-v1-ff26edaace21150f';
const KEY=new URL('__surgery_complete__',ROOT).href;
const PATHS=new Set(["icon192.png","icon512.png","index.html","inflate.js","manifest.webmanifest","start.js","study/cardio/index.html","study/foundations/index.html","study/general/index.html","study/index.html","study/neuro/index.html","study/orthopaedics/index.html","study/thorax/index.html","study/urology/index.html","touch.png","vault/cardio-302fb914bfb78589e5dc4ff18149.bin","vault/clinic-1fefda1b4cea8fdef50ccc474f47.bin","vault/fig/004c861f9f997d9f42a37c7a8407.bin","vault/fig/00a0e855c37499ac751941be4be4.bin","vault/fig/0176e4e29e56b3008fcde751c630.bin","vault/fig/03ba12724c82e27336f75217b883.bin","vault/fig/052e0b18d8a0871a559a9bde7cdc.bin","vault/fig/0beae49bbacb6bf3f65fd722130b.bin","vault/fig/0c9ef0ae78f03f5692c427543fd8.bin","vault/fig/0eadace7f531ea1cb953d390e3f2.bin","vault/fig/0fb9f9fd984fe9ca1c49337f0118.bin","vault/fig/10e7ff711bdd8511224384c2ba70.bin","vault/fig/11ad7c66961978d500dc1ca1c657.bin","vault/fig/131dcb32856f5289e81d0c5ef51d.bin","vault/fig/132ec503bc3142e2a53cd0fa4211.bin","vault/fig/134c8ca3ebfc831c3b2efc956570.bin","vault/fig/136dd086b26f1909703a83f2a310.bin","vault/fig/145407a6a826e7e25b766a6cf46a.bin","vault/fig/1795785ae3b06c4d3e2af1966bb2.bin","vault/fig/17cd97bb9624ff2cb2d2fad2067c.bin","vault/fig/184dbf9f75db80c3e0fed8a319c7.bin","vault/fig/1b2dca79e910360576fe9261eab0.bin","vault/fig/1b5b66fccc8f02ec1b67150c00b7.bin","vault/fig/1fc57fe8a3b762842985812ba8d6.bin","vault/fig/2006e30b588fd09a572eafe49ac9.bin","vault/fig/203f2b3e929c4eeb35d4ce96f2c9.bin","vault/fig/20da20ef3a679ad0334d959e4f9c.bin","vault/fig/21bea1902fcc90c135ae5fe54833.bin","vault/fig/28b67ef9f50af02c6a0167b2c38e.bin","vault/fig/29c21b30d44c92d951632034fd4e.bin","vault/fig/29d3cd98d05a56f7da4e21c3f9d6.bin","vault/fig/2ada439982d2cf13f78490905ae3.bin","vault/fig/2b06bb62b9dfc94efa83ddaef56b.bin","vault/fig/2c878b9393502134695238c0edfe.bin","vault/fig/2c9e192a741099544acae6532681.bin","vault/fig/2dff0167799c96bae84df299af2f.bin","vault/fig/2eab39e858ae40a2fafb890127da.bin","vault/fig/2f2e74c9a80f43160aed40258faf.bin","vault/fig/2f8c2655f0fff2f90da1b36edc1f.bin","vault/fig/2f953f8ac2690ffbbec3f1cf0ca5.bin","vault/fig/3112eb64edc5d402ea0d3b609606.bin","vault/fig/3b1fc277a313092da60ce3ba9d88.bin","vault/fig/3e169e9f9893a0c50c44fbe4902c.bin","vault/fig/411fdf1655e2a1277f27e90d7261.bin","vault/fig/4127591e082c99c50d140b5cebda.bin","vault/fig/43eb440b40128a44de24d50c70a4.bin","vault/fig/448784004319a56f9a09204f72ff.bin","vault/fig/4696b89a2d2797f230539198b121.bin","vault/fig/46e65f99d794b55e40d2a7c2298c.bin","vault/fig/485e80bb440904922f66a41bd2ff.bin","vault/fig/49ad2fa8feda0b8c735417bf7efe.bin","vault/fig/4a847167ad5caf281d3b1219327d.bin","vault/fig/4b433fc7ad4c87f70fde19ed5c47.bin","vault/fig/4ef3be775214907e1e94f458f20b.bin","vault/fig/50b6c9d893b43fa8d099c61ca682.bin","vault/fig/50f55bfc0efb2667f12a29bed066.bin","vault/fig/520a68af6fdc4db8e0d6622cb23a.bin","vault/fig/522c0b5c58ba4df15e7f36ac37cb.bin","vault/fig/549ad4f73d5ec103fd676bc71f39.bin","vault/fig/54bedcead364e68c468926007ad3.bin","vault/fig/56f5b8edbffb1e6ac383c4856448.bin","vault/fig/58635457108d40ed68c1101a4c3f.bin","vault/fig/58fd71c225625e03f5dfd28966df.bin","vault/fig/59124e02d20f46978cd59f5fbb67.bin","vault/fig/595fdf84b6fecb43cef239b7d1d1.bin","vault/fig/5a6bf10c3fdd2d33633f8e620e8c.bin","vault/fig/5c502cfc2818be8c6168990281e2.bin","vault/fig/5eaf6c554c94783d698d17056e03.bin","vault/fig/5ef5159ef24a1c5bea5dbb9a3a1f.bin","vault/fig/5f78cad79db3ff9f4c060263b060.bin","vault/fig/5fa2e5a4d20b3f6fe5c617e982cd.bin","vault/fig/61775ae515c90526d6b098b822cf.bin","vault/fig/62b2e72880072e26df6e7514dca7.bin","vault/fig/62b3ae270b64b76e6435739c6cdd.bin","vault/fig/64b353f17e595be9424905f60d9c.bin","vault/fig/65464d19aaf04b77a27c4d6e1268.bin","vault/fig/665056574c2249132bd9ccca2944.bin","vault/fig/6797db5aa96bb6634de5dcc6c83e.bin","vault/fig/6820c9287af6378ba874594cb3f1.bin","vault/fig/683b14f737c0a2c88b8d7621fc02.bin","vault/fig/6a26a5354c19d41a492208debcc3.bin","vault/fig/6a7296c5a5371563e01da6d34841.bin","vault/fig/6a7d6407e816caa57ab950f8c34e.bin","vault/fig/6aa7170e0dea6ad27fbe792cf8b9.bin","vault/fig/6b7fb29fcf881f5ee2f5fb29c72f.bin","vault/fig/6db381860832aa637c84a0dc91c0.bin","vault/fig/7157f7151c4cba31f5d674755981.bin","vault/fig/71d58ee48dee9684c5b59e005439.bin","vault/fig/7270d0030b1e4774c03327ded948.bin","vault/fig/732253f54af47762d38769886bbc.bin","vault/fig/780d4e8f15a995a67b4f421cf64a.bin","vault/fig/7833f0cdda6ba692c672ce732996.bin","vault/fig/783729b34c930b72fb38c9b4bdd8.bin","vault/fig/7a5464b3bb47b41eedebdf8cba80.bin","vault/fig/7a865514afa2e9920b4eec4e33bd.bin","vault/fig/7bfb6318733c9eb15a35414dc92d.bin","vault/fig/7c4be83b132fb91d9246f04a98b3.bin","vault/fig/7d13c66ae08b5541f6bb837bf437.bin","vault/fig/7f17c06ec9ab3564ab88965ec548.bin","vault/fig/7f290673ab68fb644f8ac54b1328.bin","vault/fig/7f98c9cad58c5deac342af37a9c9.bin","vault/fig/80262d22b22884639b8923c0f418.bin","vault/fig/822e68efa9b7008de5a1a1b67ee4.bin","vault/fig/85bb3b30f3f1e1edd573ee9868ce.bin","vault/fig/85c907e39c587559fd4205c0ae2e.bin","vault/fig/8616c3643306de2f2fed32e37b4f.bin","vault/fig/875ce6bd67c276724a9be647a6ce.bin","vault/fig/87a94219a4442cc177059554e66c.bin","vault/fig/87d7f76980054ab3a9c0519ea0d4.bin","vault/fig/8800c7dc2d82ec5cd08b064b2b29.bin","vault/fig/896536c0498350048b3208ff360d.bin","vault/fig/8aebe7326102c4d09395f759aba4.bin","vault/fig/8c11fbcd92d7f6c7bdc670302212.bin","vault/fig/8cd26bb3a8e114319e2f30c4d763.bin","vault/fig/8db29aac51eebb544ac86f4fb25b.bin","vault/fig/8fc4ddc198d1704041c63cbfd7d7.bin","vault/fig/9320c1bcf44d3c5236cd636ce68f.bin","vault/fig/94645dfb858148b8ac9256aa0b2a.bin","vault/fig/94691be3e7002905f2802c1e9b78.bin","vault/fig/9552f1fb78fda484c39a5e6bdd0d.bin","vault/fig/96e121148d9f7964cb45740a11dd.bin","vault/fig/972793256384f7dfb71e76e450f9.bin","vault/fig/97cf64cd7048188d9ef0ed6ce54f.bin","vault/fig/9b2acfde1942a044c4f14f19fdb9.bin","vault/fig/9d49651c5b972f95e7cf01bceee4.bin","vault/fig/9ee3037d54743fc130519561de1c.bin","vault/fig/a3f34fdd16a70d4831aa388a7b5e.bin","vault/fig/a42dd06c76e0c8e11bb0e43228cd.bin","vault/fig/a4ff66464a5d09f422853c155915.bin","vault/fig/a65069ea8ac981408a9ce6e1530e.bin","vault/fig/a6da2bda04d44fe0f9b982098c68.bin","vault/fig/a7028cb5068c38657e88947f729f.bin","vault/fig/a903e784e640412ca33d32ee5442.bin","vault/fig/a91e0656c3f3e203c53d2e818d21.bin","vault/fig/a95cc442bc0a720530e5f979f77e.bin","vault/fig/aa009028bd4512653ee56979e39c.bin","vault/fig/abd56ccc14081f05d4cc2c67bc91.bin","vault/fig/ac450fbed87e989d71216c423679.bin","vault/fig/ae29d94489e801355db7d05c600c.bin","vault/fig/af2758a7ac7ee46cc9136b33aff7.bin","vault/fig/b08fdcf6ee70ca22c2b401e1c293.bin","vault/fig/b12cffc144d3036ee1eb399ccb51.bin","vault/fig/b2bec650365850b7c8bb0816d818.bin","vault/fig/b2c71c18c82b7673fddb79721120.bin","vault/fig/b2f8dab506dcdff125c041c7becb.bin","vault/fig/b385076a01cb34857f819fb7cac0.bin","vault/fig/b4051e14b8462eb35309fa7ffb2c.bin","vault/fig/b4519de81b7eb8a755402e57ff52.bin","vault/fig/b4716ad45e131b348c362516e7c7.bin","vault/fig/b5b62062237945dd75c9493353c1.bin","vault/fig/b660a356c070e6a455692e802ee8.bin","vault/fig/b7fdb39ec48ddf83f322ce7f4a50.bin","vault/fig/b921d7bb836d23b46d835084b5b4.bin","vault/fig/ba88a6cd612b1f264e5c585c6e27.bin","vault/fig/baa55c1ab854678e8e6f5eefb73d.bin","vault/fig/c39d641935e7d16320945f6836f2.bin","vault/fig/c4120cd2200e1a673c1d7a818169.bin","vault/fig/c5e43833de6b18578412d15c6efe.bin","vault/fig/c733744470267e66e179e6dfa69b.bin","vault/fig/cbecb5a5ceac8bd54f63a1f4c95a.bin","vault/fig/cca69a5e2903376d97bd053e0060.bin","vault/fig/cea0816eea070a1aa137459ee0fb.bin","vault/fig/d32f56be9e7b8b6a332312528879.bin","vault/fig/d3eb72adef1da19e1e0c2f7a6c82.bin","vault/fig/d5d0871f3d8da30dc5cec478454a.bin","vault/fig/d76456bff80654c097d1a7da19d9.bin","vault/fig/d84f22de641d4c3076edc1258edb.bin","vault/fig/dbc60a9e2557bad610654095d1cb.bin","vault/fig/dca9ad773c8c39d3848308984f37.bin","vault/fig/dd8742c865d000df37f4d2dbc990.bin","vault/fig/dddf0e1b959dc0edce0ec7139f31.bin","vault/fig/de6574372f100ada787acd35c950.bin","vault/fig/e0b8dbd536a3991309acf7b9f69b.bin","vault/fig/e0bee881d35c8b049a512830fa98.bin","vault/fig/e2ce1d931a41551083a559b04d21.bin","vault/fig/e464078f6ff53d19964eb2d3ddfb.bin","vault/fig/e884a0ad5b9005e1b0b6384ccf55.bin","vault/fig/eb18155b2c6da81e8f805c2e2d8c.bin","vault/fig/ec3e6fc4ac21cad31af0a28bb56a.bin","vault/fig/eca4cc1e002e982492c6b86f6d73.bin","vault/fig/ecb0c9c17f6ec8e4ee155c9f296c.bin","vault/fig/edf2a010876e30829213ea925c57.bin","vault/fig/ef782d558d8c927e76594b33cbef.bin","vault/fig/f05b346de7ba352bf33fcb3715a1.bin","vault/fig/f08d0ad645a9a5d96e9d235c41d8.bin","vault/fig/f15f32f459dd56f58b4dab23b925.bin","vault/fig/f56dec6cbea9b3b9a477d0ca76f6.bin","vault/fig/f5ee3d013cd5490aba87b5afdd0a.bin","vault/fig/f677ebdedf9b0c9abcb796e929b9.bin","vault/fig/f833632dd8a091f9aa742d9571f9.bin","vault/fig/f858674e258140156a34368caca6.bin","vault/fig/fa9d0a3df43dd591e58da635c87b.bin","vault/fig/fd9c68a6556903035daad946f717.bin","vault/fig/fdcf4c36cef102d80aefc3ea7a43.bin","vault/fig/fdfbeea172f70142d537067e3339.bin","vault/fig/fe9e1bf8645916cc2b2885a57aaf.bin","vault/foundations-161f1390ab58f2bada9e2ed6d0fc.bin","vault/general-576e21006e22cd04d8e9585b2e4e.bin","vault/library-8178ee6cebfe45a5904ccf4ff2f1.bin","vault/neuro-5b6843ecf847a2c38e54191699f4.bin","vault/orthopaedics-0342b0dd793e843474bf903dd6b9.bin","vault/search-4dd958cefbb7ae42e5d720ade3ea.bin","vault/thorax-48c695f2d39341cce09512b50686.bin","vault/urology-7540d116fb49b9f8d3b92489a686.bin"].map(s=>new URL(s,ROOT).pathname));
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function saved(name,u){
 const c=await publicStore.open(name);
 if(!await c.match(KEY))return null;
 return await c.match(u.href)
}
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==ROOT.origin||req.headers.has('Range'))return;
 if(u.search&&!/^\?update=\d+$/.test(u.search))return;
 const fresh=!!u.search;
 u.search='';u.hash='';
 if(u.pathname===ROOT.pathname)u.pathname+='index.html';
 const bin=u.pathname.startsWith(ROOT.pathname+'vault/');
 if(!PATHS.has(u.pathname)&&!bin)return;
 event.respondWith((async()=>{
  if(!fresh&&req.cache!=='reload'&&req.cache!=='no-store'){
   const hit=await saved(NAME,u).catch(()=>null);
   if(hit)return hit
  }
  try{
   const response=await fetch(req);
   if(response.ok||req.cache==='no-store')return response;
   const copy=await saved(NAME,u).catch(()=>null);
   if(copy)return copy;
   return response
  }catch(error){
   const keys=await publicStore.keys().catch(()=>[]);
   for(const v of [NAME,...keys.filter(k=>k!==NAME&&k.startsWith('aguu-private-v1-'))]){
    const hit=await saved(v,u).catch(()=>null);
    if(hit)return hit
   }
   throw error
  }
 })());
});
