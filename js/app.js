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
  let controller=service.controller;
  let registration,changed=false,reloading=false;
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
    applyUpdate();
  });
  document.addEventListener('farm-menu',checkUpdate);
  document.querySelector('dialog').addEventListener('close',applyUpdate);
  function checkUpdate(){
    if(document.hidden)return;
    applyUpdate();
    if(!reloading&&!changed&&navigator.onLine&&registration&&!registration.installing&&!registration.waiting){
      registration.update().catch(()=>{}); // Keep the installed version when offline.
    }
  }
  document.addEventListener('visibilitychange',checkUpdate);
  window.addEventListener('online',checkUpdate);
  function watch(worker){
    if(!worker)return;
    worker.addEventListener('statechange',()=>{
      if(worker.state==='installed')applyUpdate();
      if(worker.state==='redundant'&&!registration.active)failed();
    });
  }
  service.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
    registration=reg;
    reg.addEventListener('updatefound',()=>watch(reg.installing));
    watch(reg.installing);
    applyUpdate();
    return service.ready;
  }).then(()=>{status.textContent='Galima žaisti be interneto.'}).catch(failed);
})();
