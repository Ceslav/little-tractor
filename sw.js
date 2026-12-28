// The release script fingerprints the complete offline bundle.
importScripts('./offline-files.js?v=42b1f28c9e756b71');
const prefix=`little-tractor:${self.registration.scope}:`;
const current=prefix+self.bundle.version;
self.addEventListener('message',event=>{
  if(event.data==='bundle-version')event.ports[0]?.postMessage(self.bundle.version);
  if(event.data==='activate-update')event.waitUntil(self.skipWaiting());
});
async function installBundle(){
  const cache=await caches.open(current);
  const previous=(await caches.keys()).filter(key=>key.startsWith(prefix));
  const missing=[];
  for(const [path,hash] of Object.entries(self.bundle.files)){
    const request=new Request(`${path}?v=${hash}`,{cache:'reload'});
    let response;
    for(const cacheName of previous){
      response=await caches.match(request,{cacheName});
      if(response){
        if(cacheName!==current)await cache.put(request,response);
        break;
      }
    }
    if(!response)missing.push(request);
  }
  await cache.addAll(missing);
}
self.addEventListener('install',event=>event.waitUntil(installBundle()));
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix)&&key!==current)await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
async function serve(request,url){
  const requestedVersion=url.searchParams.get('v');
  url.search='';
  if(url.href===self.registration.scope)url=new URL('index.html',url);
  const hash=self.bundle.files[url.href.slice(self.registration.scope.length)];
  if(!hash)return fetch(request);
  if(request.mode==='navigate'&&url.pathname.endsWith('/index.html')){
    // Bypass stale HTML at the CDN, but bound the delay on a poor connection.
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),3000);
    try{
      const live=await fetch(`${url.href}?open=${Date.now()}`,{cache:'no-store',signal:controller.signal});
      if(live.ok&&live.headers.get('content-type')?.includes('text/html'))return live;
    }catch{}finally{clearTimeout(timeout)}
  }else if(requestedVersion&&requestedVersion!==hash){
    // A freshly opened page may already reference the next bundle.
    return fetch(request);
  }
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
    event.respondWith(serve(event.request,url));
  }
});
