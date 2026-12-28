// The release script fingerprints the complete offline bundle.
importScripts('./offline-files.js?v=9f09578a285905b7');
const prefix=`little-tractor:${self.registration.scope}:`;
const current=prefix+self.bundle.version;
self.addEventListener('message',event=>{
  if(event.data==='activate-update')event.waitUntil(self.skipWaiting());
});
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(current).then(cache=>cache.addAll(
    Object.entries(self.bundle.files).map(([path,hash])=>new Request(`${path}?v=${hash}`,{cache:'reload'}))
  )));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix)&&key!==current)await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
async function serve(request,url){
  if(url.href===self.registration.scope)url=new URL('index.html',url);
  const hash=self.bundle.files[url.href.slice(self.registration.scope.length)];
  if(!hash)return fetch(request);
  url.search=`?v=${hash}`;
  const cached=await (await caches.open(current)).match(url.href);
  if(!cached)return fetch(request);
  const range=request.headers.get('range');
  if(!range)return cached;
  // Mobile media players request partial audio, even for small local clips.
  const match=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!match)return cached;
  const data=await cached.blob();
  const size=data.size;
  const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
  const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});
  return new Response(data.slice(start,end+1,data.type),{status:206,headers:{
    'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1
  }});
}
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method==='GET'&&url.href.startsWith(self.registration.scope)){
    url.search='';
    event.respondWith(serve(event.request,url));
  }
});
