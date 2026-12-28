(()=>{
  const full=document.querySelector('#fullscreen');
  const install=document.querySelector('#install');
  const status=document.querySelector('#offline');
  full.hidden=!document.fullscreenEnabled;
  document.addEventListener('fullscreenchange',()=>{
    full.textContent=document.fullscreenElement?'Išeiti iš viso ekrano':'Visas ekranas';
  });
  full.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{full.textContent='Visas ekranas nepasiekiamas'}
  };
  if(location.protocol==='file:'){
    status.textContent='Vietinė versija. Žaidimas veikia be interneto.';
    return;
  }
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();
    install.hidden=false;
    install.onclick=async()=>{
      install.hidden=true;
      try{await event.prompt()}catch{status.textContent='Diegimą pasirinkite naršyklės meniu.'}
    };
  });
  const manifest=document.createElement('link');
  manifest.rel='manifest';
  manifest.href='manifest.webmanifest';
  document.head.append(manifest);
  if(!('serviceWorker' in navigator)){
    status.textContent='Šioje naršyklėje reikalingas internetas.';
    return;
  }
  status.textContent='Ruošiama žaisti be interneto…';
  const failed=()=>{status.textContent='Nepavyko paruošti žaidimo be interneto. Atnaujinkite puslapį.'};
  const service=navigator.serviceWorker;
  const checkButton=document.querySelector('#checkUpdate');
  const updateStatus=document.querySelector('#updateStatus');
  checkButton.hidden=false;
  let controller=service.controller;
  let registration,changed=false,reloading=false,checking=false;
  const pending=()=>{updateStatus.textContent='Naujinimas paruoštas. Jis įsijungs uždarius nustatymus meniu arba žemėlapyje.'};
  const unavailable=()=>{updateStatus.textContent='Nepavyko patikrinti naujinimų. Patikrinkite interneto ryšį ir bandykite dar kartą.'};
  function applyUpdate(){
    if(reloading||document.hidden||document.querySelector('dialog').open)return;
    if(!document.body.hasAttribute('data-menu'))return;
    if(changed){
      reloading=true;
      location.reload();
    }else if(registration?.waiting){
      registration.waiting.postMessage('activate-update');
    }
  }
  service.addEventListener('controllerchange',()=>{
    const previous=controller;
    controller=service.controller;
    if(!previous||!controller||controller===previous)return;
    changed=true;
    pending();
    applyUpdate();
  });
  document.addEventListener('farm-menu',checkUpdate);
  document.querySelector('dialog').addEventListener('close',applyUpdate);
  // The browser can update an existing worker without changing its script URL.
  function installedVersion(worker){
    if(!worker)return null;
    return new Promise(resolve=>{
      const {port1,port2}=new MessageChannel();
      const finish=value=>{clearTimeout(timer);port1.close();resolve(value)};
      const timer=setTimeout(()=>finish(null),1500);
      port1.onmessage=event=>finish(event.data);
      worker.postMessage('bundle-version',[port2]);
    });
  }
  async function checkUpdate(){
    if(document.hidden||checking||reloading)return;
    applyUpdate();
    if(changed||registration?.waiting)return pending();
    if(registration?.installing)return;
    if(!navigator.onLine)return unavailable();
    checking=true;
    checkButton.disabled=true;
    updateStatus.textContent='Tikrinami naujinimai…';
    const abort=new AbortController();
    const timeout=setTimeout(()=>abort.abort(),8000);
    try{
      const response=await fetch(`./release.json?t=${Date.now()}`,{cache:'no-store',signal:abort.signal});
      if(!response.ok)throw Error();
      const {version}=await response.json();
      if(!/^[a-f0-9]{16}$/.test(version))throw Error();
      const script=new URL(`./sw.js?v=${version}`,location.href);
      const latest=await installedVersion(registration?.active)===version;
      if(!latest&&!registration?.waiting&&!registration?.installing){
        if(registration?.active?.scriptURL===script.href)await registration.update();
        else bind(await service.register(script.href,{updateViaCache:'none'}));
      }
      if(changed||registration.waiting)pending();
      else if(registration.installing)updateStatus.textContent='Siunčiami žaidimo failai…';
      else if(latest||await installedVersion(registration.active)===version)updateStatus.textContent='Įdiegta naujausia versija.';
      else unavailable();
      applyUpdate();
    }catch{
      unavailable();
      if(!registration)failed();
    }finally{
      clearTimeout(timeout);
      checking=false;
      checkButton.disabled=false;
    }
  }
  checkButton.onclick=checkUpdate;
  document.addEventListener('visibilitychange',checkUpdate);
  window.addEventListener('online',checkUpdate);
  const watched=new WeakSet();
  function watch(worker){
    if(!worker||watched.has(worker))return;
    watched.add(worker);
    updateStatus.textContent='Siunčiami žaidimo failai…';
    worker.addEventListener('statechange',()=>{
      if(worker.state==='installed'&&registration.active){pending();applyUpdate()}
      if(worker.state==='activated'&&!changed)updateStatus.textContent='Žaidimo failai paruošti.';
      if(worker.state==='redundant'){
        unavailable();
        if(!registration.active)failed();
      }
    });
  }
  function bind(reg){
    if(!reg)return;
    if(reg!==registration)reg.addEventListener('updatefound',()=>watch(reg.installing));
    registration=reg;
    watch(reg.installing);
    applyUpdate();
  }
  service.ready.then(()=>{status.textContent='Galima žaisti be interneto.'}).catch(failed);
  service.getRegistration('./').then(reg=>{
    if(reg?.scope===new URL('./',location.href).href)bind(reg);
    checkUpdate();
  }).catch(failed);
})();
