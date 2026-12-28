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
  navigator.serviceWorker.register('./sw.js').then(registration=>{
    const worker=registration.installing;
    worker?.addEventListener('statechange',()=>{
      if(worker.state==='redundant'&&!registration.active)failed();
    });
    return navigator.serviceWorker.ready;
  }).then(()=>{status.textContent='Galima žaisti be interneto.'}).catch(failed);
})();
