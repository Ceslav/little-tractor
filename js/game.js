(() => {
  const {at,use,dot,rect,many,landscape,background,bucket,smoke,hand,splash}=window.Farm;
  const $=s=>document.querySelector(s), world=$('#world'), dialog=$('dialog');
  $('#farm').innerHTML=landscape();
  const maximum=10;
  const config={limit:maximum,auto:true,level:3,streak:0,correct:0,attempts:0,model:0,sound:true,quiz:true,wins:0};
  const defaults={musicVolume:32,voiceVolume:100,effectVolume:100,natureVolume:25};
  const volumes=Object.keys(defaults);
  const integer=(value,min=0,max=Number.MAX_SAFE_INTEGER,fallback=0)=>
    Number.isSafeInteger(value)&&value>=min&&value<=max?value:fallback;
  let saved={};
  try { saved=JSON.parse(localStorage.tractorFarm)||{}; } catch {}
  for(const key of ['sound','quiz','auto','music','weatherEnabled'])config[key]=saved[key]!==false;
  for(const key of ['limit','level'])config[key]=integer(saved[key],1,maximum,config[key]);
  // Before 1.1 there were no per-number statistics.
  if(saved.limit===5&&config.auto&&(!saved.digits||saved.digits.length===5))config.limit=maximum;
  for(const key of ['attempts','wins'])config[key]=integer(saved[key]);
  config.correct=integer(saved.correct,0,config.attempts);
  config.streak=integer(saved.streak,0,1);
  config.model=integer(saved.model,0,Math.min(2,config.wins));
  for(const key of volumes)config[key]=integer(saved[key],0,100,defaults[key]);
  config.completed=saved.completed?Object.fromEntries(Object.entries(saved.completed)
    .filter(([key])=>/^[a-z]+$/.test(key)).map(([key,n])=>[key,integer(n)])):{farm:config.wins};
  const garage=saved.garage||{};
  config.garage={color:integer(garage.color,0,6),wheels:integer(garage.wheels,0,4),flag:garage.flag===true,
    tool:integer(garage.tool,0,3),trailer:garage.trailer===true};
  config.digits=Array.from({length:maximum},(_,i)=>{
    const row=saved.digits?.[i],attempts=integer(row?.attempts);
    return {attempts,correct:integer(row?.correct,0,attempts)};
  });
  function save(){try {localStorage.tractorFarm=JSON.stringify(config)} catch {}}
  const voice=new Audio();
  const music=$('#menuMusic');
  const menuSource=music.src;
  let reuseMenuPlayer=false;
  const loops={menu:music};
  const themes=['meadow','tractor','build','garden','garage','winter'];
  for(const name of [...themes,'birds','cows','hens','wind','rain','night']){
    const player=new Audio();
    player.preload='none';
    player.loop=true;
    player.src=`assets/soundscape/${name}.mp3`;
    loops[name]=player;
  }
  const mix=new Map([[music,music.volume]]);
  let activeMelody=music,waitingMelody=null;
  for(const name of ['menu',...themes]){
    const player=loops[name];
    player.addEventListener('playing',()=>{
      if(player!==waitingMelody||player.paused)return;
      activeMelody=player;
      syncMusic();
    });
  }
  let fadeFrame,ducked=false;
  function soundtrack(){
    if(stage==='start')return ['menu'];
    if(stage==='album')return ['meadow'];
    const nature=adventures.ambience();
    if(adventures.pages[stage])return ['meadow',nature];
    switch(adventures.mission){
      case 'garage':case 'repair':return ['garage'];
      case 'build':case 'road':case 'bridge':return ['build',nature];
      case 'fruit':case 'garden':case 'memory':return ['garden',nature];
      case 'eggs':case 'animals':return ['garden','hens'];
      case 'snow':return config.weatherEnabled?['winter',nature]:['winter'];
      case 'farm':return ['tractor',stage==='feed'||stage==='win'?'cows':nature];
      default:return ['tractor',nature];
    }
  }
  let welcome=false, welcomed=false;
  function musicFailed(error){
    if(error.name==='NotAllowedError'&&!welcomed&&!welcome&&stage==='start'&&
       music.paused&&config.sound&&config.music!==false&&!document.hidden){
      welcome=true;
      render();
    }
    updateMusicIcon();
  }
  function syncMusic(duration=950){
    cancelAnimationFrame(fadeFrame);
    const [theme,nature]=soundtrack();
    const muted=document.hidden||!config.sound||welcome;
    const duckingFactor=ducked?.4:1;
    const targets=new Map();
    const melody=reuseMenuPlayer?music:loops[theme];
    const pending=waitingMelody;
    waitingMelody=null;
    if(!muted&&config.music&&config.musicVolume){
      // Reuse the already activated element on browsers that reject a second player.
      const source=theme==='menu'?menuSource:loops[theme].src;
      if(melody.src!==source){
        melody.pause();
        melody.src=source;
        mix.set(melody,0);
      }
      const volume=duckingFactor*config.musicVolume/100;
      // Keep the previous loop audible until the requested track actually plays.
      if(melody!==activeMelody&&(melody===pending||melody.paused||melody.readyState<3)){
        waitingMelody=melody;
        if(!activeMelody.paused)targets.set(activeMelody,volume);
        targets.set(melody,0);
      }else{
        activeMelody=melody;
        targets.set(melody,volume);
      }
    }
    if(!muted&&nature&&config.natureVolume)targets.set(loops[nature],duckingFactor*config.natureVolume/100);
    for(const player of targets.keys()){
      if(!mix.has(player))mix.set(player,0);
      setVolume(player,mix.get(player));
      if(player.paused)player.play().catch(error=>{
        if(error.name==='AbortError'||document.hidden||soundtrack()[0]!==theme)return;
        if(player===music){
          if(theme==='menu')musicFailed(error);
        }else if(error.name==='NotAllowedError'&&player===melody&&!reuseMenuPlayer&&config.sound&&config.music){
          reuseMenuPlayer=true;
          syncMusic(200);
        }
      });
    }
    const initial=new Map(mix),start=performance.now();
    function fade(now){
      const progress=muted||!duration?1:Math.min(1,Math.max(0,(now-start)/duration));
      for(const [player,from] of initial){
        const to=targets.get(player)||0;
        const value=progress===1?to:from+(to-from)*progress;
        setVolume(player,value);
        if(!targets.has(player)&&progress===1){player.pause();mix.delete(player)}
        else mix.set(player,value);
      }
      if(progress<1)fadeFrame=requestAnimationFrame(fade);
    }
    fade(start);
    updateMusicIcon();
  }
  function duck(active){
    if(ducked===active)return;
    ducked=active;
    syncMusic(active?190:680);
  }
  function updateMusicIcon(){
    const control=$('[data-do=music]');
    if(!control)return;
    control.setAttribute('aria-pressed',String(!music.paused));
    control.setAttribute('aria-label',music.paused?'Paleisti muziką':'Sustabdyti muziką');
    $('#musicPlay').style.display=music.paused?'':'none';
  }
  music.addEventListener('playing',updateMusicIcon);
  const effects={};
  for(const name of ['engine','spray','bolt']){
    effects[name]=new Audio(`assets/${name}.mp3`);
  }
  effects.engine.loop=true;
  let audio;
  const gains=new Map();
  // Some mobile browsers leave media volume fixed at 1. Route same-origin
  // clips through Web Audio after a user gesture on those platforms.
  function enableMixer(){
    if(location.protocol==='file:'||!window.AudioContext||gains.size)return;
    const probe=new Audio();
    probe.volume=.5;
    if(probe.volume===.5)return;
    audio ||= new AudioContext();
    audio.resume();
    for(const player of [...Object.values(loops),voice,...Object.values(effects)]){
      const gain=audio.createGain();
      audio.createMediaElementSource(player).connect(gain).connect(audio.destination);
      gains.set(player,gain);
    }
    applyVolumes();
  }
  function setVolume(player,value){
    if(gains.has(player))gains.get(player).gain.value=value;
    else player.volume=value;
  }
  function applyVolumes(){
    for(const [player,value] of mix)setVolume(player,value);
    setVolume(voice,config.voiceVolume/100);
    for(const [name,sound] of Object.entries(effects)){
      setVolume(sound,(name==='engine'?.32:.48)*config.effectVolume/100);
    }
  }
  applyVolumes();
  function effect(name){
    if(name==='stop')return effects.engine.pause();
    if(!config.sound||!config.effectVolume||document.hidden)return;
    const sound=effects[name];
    sound.currentTime=0;
    sound.play().catch(()=>{});
  }
  function tractor(...args){
    const paint=['green','red','glass'][config.model];
    let art=window.Farm.tractor(...args).replaceAll('url(#green)',`url(#${paint})`);
    if(config.model===1)art+=at(510,236,.76,`<path d="M0 0L45 22L37 91L104 100L80 15H48Z" fill="#ffb628" stroke="#26445b" stroke-width="10"/>`);
    if(config.model===2&&!['load','hose','fuel','wash','brush','rinse','start','win'].includes(stage))art+=at(477,232,.76,bucket());
    return art;
  }
  const pendingSpeech=[];
  let speakingNumber=false, spokenCount=0, afterSpeech, clipTimer;
  function stopVoice(){
    clearTimeout(clipTimer);
    pendingSpeech.length=0;
    speakingNumber=false;
    spokenCount=0;
    voice.onended=voice.onerror=null;
    voice.pause();
    duck(false);
    const done=afterSpeech;
    afterSpeech=null;
    done?.();
  }
  function say(i,quantity=0){
    if(!config.sound || !config.voiceVolume || dialog.open || document.hidden)return;
    const number=quantity>0;
    if(speakingNumber&&(number||i===15)){
      // Keep one closing praise clip behind the numbers, even on rapid taps.
      if(number||pendingSpeech.at(-1)?.[0]!==15)pendingSpeech.push([i,quantity]);
      return;
    }
    if(!number)pendingSpeech.length=0;
    speakingNumber=number;
    spokenCount=quantity;
    if(number&&$('#counter text'))$('#counter text').textContent=spokenCount;
    clearTimeout(clipTimer);
    function finish(){
      if(voice.onended!==finish)return;
      if(pendingSpeech.length){
        speakingNumber=false;
        say(...pendingSpeech.shift());
      }else stopVoice();
    }
    voice.src=`assets/lt/${i}.mp3`;
    duck(true);
    voice.onended=voice.onerror=finish;
    clipTimer=setTimeout(finish,number?3000:10000);
    voice.play().catch(finish);
  }
  function tone(start,end,length,type='sine',volume=.1){
    if(!config.sound || !config.effectVolume || !window.AudioContext)return;
    volume*=config.effectVolume/100;
    audio ||= new AudioContext();
    audio.resume();
    const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
    o.type=type;
    o.frequency.setValueAtTime(start,t);
    o.frequency.exponentialRampToValueAtTime(end,t+length);
    g.gain.setValueAtTime(volume,t);
    g.gain.exponentialRampToValueAtTime(.001,t+length);
    o.connect(g).connect(audio.destination);
    o.start();o.stop(t+length);
  }
  const blue=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
  const text=(x,y,size,str,color='white',border=0)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" stroke="${blue}" stroke-width="${border}">${str}</text>`;
  const button=(action,label,x,y,art,cls='',pressed)=>at(x,y,1,`<g role="button" aria-label="${label}"${pressed===undefined?'':` aria-pressed="${pressed}"`} tabindex="0" data-do="${action}"><g class="press"><g class="${cls}">${art}</g></g></g>`);
  const line=(d,w=8,c=blue)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const icons={
    home:`<path d="M-25 0L0-24L25 0H19V21H6V4H-6V21H-19V0" fill="${blue}"/>`,
    gear:`${many(8,i=>`<g transform="rotate(${45*i})">${rect(-6,-26,12,16,3,blue)}</g>`)}${dot(0,0,20,blue)}${dot(0,0,9,'white')}`,
    sound:`<path d="M-25-10H-16L0-23V23L-16 10H-25Z" fill="${blue}"/>${line('M9-9Q17 0 9 9M18-18Q34 0 18 18',6)}`,
    music:`<path fill="${blue}" d="M-13 13V-17L20-24V8H14V-10L-7-5V13Z"/>${dot(-17,14,10,blue)}${dot(10,9,10,blue)}`,
    mute:line('M-16-16L16 16M-16 16L16-16'),
    pedal:`<g transform="rotate(18)">${rect(-28,-46,56,92,12,blue)}${many(5,i=>rect(-19,-36+i*16,38,8,4,'#a9c1d3'))}</g>`,
    light:line('M5-20Q39 0 5 20H-4V-20ZM-16-12H-31M-16 0H-31M-16 12H-31',6),
    horn:`<path d="M-30-10H-18L7-26V26L-18 10H-30Z" fill="${blue}"/>${line('M17 0H30M16-12L26-20M16 12L26 20',6)}`
  };
  const circle=(icon,r=45,c='white')=>dot(0,6,r,'#18759f')+dot(0,0,r,'white')+dot(0,0,r-6,c)+icons[icon];
  const play=()=>button('play','Žaisti',640,692,`
    ${rect(-185,-55,370,135,68,'#76552c66')}${rect(-185,-65,370,135,67,'#fffef1')}
    ${rect(-176,-56,352,118,59,'#228526')}${rect(-176,-56,352,105,53,'url(#play)')}
    ${line('M-142-32Q-128-46-104-46H96',6,'#dcff80')}
    <path d="M-109-24Q-118-29-118-17V20Q-118 31-109 26L-75 7Q-66 1-75-5Z" fill="white"/>
    ${text(33,24,71,'Žaisti','#268126')}${text(33,19,71,'Žaisti')}`,'hint');
  const cow=(x,y,k)=>button('cow','Karvytė',x,y,`<ellipse cx="${25*k}" cy="${220*k}" rx="${111*k}" ry="${15*k}" fill="#80451b44"/>`+use('cow',0,0,k));
  const steps={
    fleet:['Pasirink traktorių',31],hose:['Prijunk žarną',32],key:['Užvesk traktorių',30],
    wheels:['Uždėk ratus',4],fuel:['Pripilk degalų',5],drive:['Laikyk pedalą',6],
    load:['Nutempk šieną',7],quiz:['Kiek rulonų?',13],feed:['Patrauk svirtį žemyn',10],
    wash:['Uždenk dėmes putomis',11],brush:['Nušveisk dėmes',19],rinse:['Nuplauk putas',20],win:['Šaunuolis!',12]
  };
  let stage='start',count=0,target=1,used=[],distance=0,lights=false,driving=false,choices=3;
  let timer,locked=false,frame,wrong=0,helper,hold,pausedAction;
  const pointers=new Map();
  let selectedPiece;
  const filledSlots=new Set();
  function countClip(n){
    if(stage==='wheels')return `wheel${n}`;
    if(stage==='load')return `hay${n}`;
    if(washNext[stage])return `spot${n}`;
    return n; // Degalinėje skaičiuojami paspaudimai.
  }
  const loadClips=[null,7,8,9,24,25];
  const deliveryClips=[null,16,17,18,26,27];
  const shortGoal=()=>Math.min(choices,3);
  const adventures=window.Farm.createAdventures({
    config,button,text,line,circle,save,enter,render,later,say,tone,effect,
    state:()=>({stage,count,target,choices,used,prepare:startTrip}),
    advance(clip,id){
      if(id!==undefined)used.push(id);
      count++;
      say(clip,clip===15?0:count);
      render();
    },
    wrongMove:()=>{say(14);hintLater(180)},
    delay(fn,ms){locked=true;schedule(()=>{locked=false;fn()},ms)}
  });
  const isQuiz=()=>stage==='quiz'||adventures.quizzes.includes(stage);
  function instruction(){
    if(adventures.instruction())return adventures.instruction();
    if(stage==='load')return loadClips[target]||`load${target}`;
    if(stage==='fuel')return [null,28,29,5][shortGoal()];
    if(stage==='wheels'&&choices===1)return 33;
    if(choices===1&&(stage==='wash'||stage==='brush'))return `${stage}-one`;
    return steps[stage]?.[1]||0;
  }
  function schedule(fn,ms){
    clearTimeout(timer);
    timer=setTimeout(()=>{if(document.hidden)pausedAction=fn;else fn()},ms);
  }
  const garageStages=['garage','repair','bolts','oil'];
  const indoorStages=[...garageStages,'wheels','fleet','wash','brush','rinse','fuel','hose'];
  function enter(next){
    stop(); clearTimeout(timer);
    clearInputs();
    if(next==='load')filledSlots.clear();
    stage=next;count=0;distance=0;used=[];locked=false;wrong=0;lights=false;
    adventures.prepare(next);
    if(next==='win'){config.wins++;save()}
    afterSpeech=null;
    stopVoice();
    const backdrop=adventures.drives.includes(stage)?'drive':garageStages.includes(stage)?'fleet':stage;
    $('#backdrop').innerHTML=stage==='boards'?adventures.boardTerrain():background(backdrop);
    render();
    syncMusic();
    if(keyboard)$('#scene [data-do]')?.focus({preventScroll:true});
    if(next!=='start') say(instruction());
  }
  function later(next,ms=1200){
    locked=true;
    schedule(()=>{
      if(voice.onended)afterSpeech=()=>enter(next);
      else enter(next);
    },ms);
  }
  function welcomePrompt(){
    return button('welcome','Paliesk traktoriuką',640,692,
      rect(-440,-450,880,505,60,'transparent')+
      rect(-276,-54,552,122,56,'#287635')+rect(-276,-62,552,118,56,'white')+
      rect(-268,-54,536,102,51,'url(#play)')+text(0,12,48,'Paliesk traktoriuką','white',7)+
      at(68,-255,1.52,hand));
  }
  function menu(){
    return `<g transform="translate(52 5) scale(.92) rotate(-3 640 151)">
    ${text(640,129,111,'Traktoriuko','#115379',24)}
    ${text(640,120,111,'Traktoriuko','white',18)}
    ${text(640,237,133,'pasaulis','#115379',25)}
    ${text(640,227,133,'pasaulis','url(#gold)',18)}
    ${[-1,1].map(s=>`<g transform="translate(640 180) scale(${s} 1)">${line('M293-8L333-27M300 16L347 18M288 39L317 58',14,'#fffce2')}${line('M293-8L333-27M300 16L347 18M288 39L317 58',8,'#ffb813')}</g>`).join('')}</g>
    ${welcome?at(312,247,1.065,`<g class="bob">${tractor()}</g>`)+use('cow',971,391,.92)+welcomePrompt():
      button('horn','Traktorius',312,247,at(0,0,1.065,tractor()),'bob')+cow(971,391,.92)+play()}`;
  }
  function fleet(){
    return many(3,i=>{
      const unlocked=config.wins>=i;
      const shapes=window.Farm.tractor().replaceAll('url(#green)',`url(#${['green','red','glass'][i]})`);
      const art=rect(-187,-182,374,349,35,'#fff9df')+at(-163,-130,i===2?.49:.54,shapes+(i===2?at(477,232,.88,bucket()):i===1?rect(506,245,65,90,8,'#ffb628'):''))+
        text(0,132,42,unlocked?['Žalias','Raudonas','Mėlynas'][i]:`${i} ★`,blue);
      return unlocked?button('model'+i,'Traktorius '+(i+1),225+415*i,418,art,'hint'):at(225+415*i,418,1,`<g opacity=".63">${art}</g>`);
    });
  }
  function counter(n,max){
    if(max>5)return at(706,166,1,`<g id="counter">${rect(-184,-53,368,106,48,'#fffdf2')}${text(-119,26,72,spokenCount||n,blue)}
      ${many(max,i=>at(-31+i%5*45,i<5?-21:21,1,dot(0,0,18,blue)+dot(0,0,13,i<count?'#ffbf00':'white')))}</g>`);
    return at(640,167,.94,`<g id="counter">${rect(-164,-55,328,110,52,'#fffdf2')}${text(-112,28,83,spokenCount||n,blue)}
    ${many(max,i=>dot(37+(i-(max-1)/2)*43,0,19,blue)+dot(37+(i-(max-1)/2)*43,0,14,i<count?'#ffbf00':'white'))}</g>`);
  }
  function wheels(){
    const big=used.includes('wheel'),small=choices===1||used.includes('wheelSmall');
    return at(355,230,1.06,tractor(big,small))+counter(count,Math.min(choices,2))+
      (!big?button('wheel','Didelis ratas',189,626,use('wheel'),'hint'):'')+
      (!small?button('wheelSmall','Mažas ratas',1060,640,use('wheel',0,0,.79),'hint'):'');
  }
  function fuel(){
    const hose=stage==='hose';
    const body=`
      ${line(hose?'M-86 106Q-187 490 170 243':'M-86 106C-154 113-44 398-171 322Q-210 302-201 208',21)}
      ${rect(-117,-69,234,420,32,blue)}${rect(-109,-61,218,402,26,'url(#red)')}
      ${rect(-88,-31,176,140,18,blue)}
      ${many(shortGoal(),i=>rect(-77+i*53,-18,47,114,10,i<count?'url(#play)':'#ecf9ff'))}
      <g class="hint">${dot(0,218,83,'white')}${dot(0,218,75,'url(#gold)')}
      <path d="M0 164Q-80 259 0 264Q80 259 0 164" fill="#148cd8"/></g>`;
    const nozzle=rect(-22,-45,48,100,10,blue)+rect(-15,-35,33,65,6,'url(#red)')+line('M0-38L-14-61H-57',15);
    return at(170,245,1.1,tractor())+(hose?at(938,305,1,body)+dot(708,468,49,'#fffd')+dot(708,468,32,blue)+
      button('nozzle','Prijunk žarną',1140,526,dot(0,0,90,'#fff8')+nozzle,'hint'):
      counter(count,shortGoal())+button('pump','Įpilti degalų',938,305,body)+at(755,524,1,nozzle));
  }
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  function vehicleTransform(){
    const bounce=reducedMotion.matches?0:6*Math.sin(distance*45);
    // Fit the whole tractor on each bank, outside the river (x=357–923).
    if(stage==='cross')return `translate(${30+905*distance} ${340+bounce}) scale(.62)`;
    return `translate(${40+715*distance} ${315+bounce}) scale(.8)`;
  }
  function positionDrive(refresh=false){
    const vehicle=$('#vehicle');
    if(!vehicle)return;
    vehicle.setAttribute('transform',vehicleTransform());
    $('#trail').setAttribute('width',Math.max(24,distance*608));
    if(reducedMotion.matches&&!refresh)return;
    const scroll=reducedMotion.matches?0:distance;
    $('#trees')?.setAttribute('transform',`translate(${-scroll*900} 0)`);
    $('#passing').setAttribute('transform',`translate(${-scroll*2240} 0)`);
  }
  reducedMotion.addEventListener('change',()=>positionDrive(true));
  function drive(){
    const effectsArt=smoke+`<path id="beam" d="M482 192L854 52V336L482 216" fill="#fff78c99" visibility="${lights?'visible':'hidden'}"/>`;
    const vehicle=adventures.drives.includes(stage)?adventures.driveVehicle(effectsArt):tractor()+effectsArt;
    return `${rect(328,145,624,38,19,'white')}<rect id="trail" x="336" y="152" height="24" rx="12" fill="#57ba25"/>
    <g id="passing">${many(10,i=>use('bush',i*490-400,538,.67)+`<g color="white">${use('flower',i*490-375,507,.8)}</g>`)}</g>
    ${adventures.road()}
    <g id="vehicle"><g class="motor">${vehicle}</g></g>
    ${button('horn','Signalas',177,689,circle('horn',67,'url(#gold)'))}
    ${button('light','Žibintai',351,689,circle('light',67),'',lights)}
    ${stage==='key'?button('key','Užvesti',680,470,dot(0,0,109,'white')+dot(0,0,98,'url(#gold)')+dot(-31,-22,38,blue)+dot(-31,-22,19,'white')+line('M-10 3L52 58M36 42L53 24',19),'hint'):button('pedal','Važiuoti',1065,672,circle('pedal',94,'url(#play)'),'hint')}`;
  }
  function haySlots(){
    const columns=Math.min(5,target),spacing=420/Math.max(3,columns);
    return Array.from({length:target},(_,i)=>({
      i,x:344+(i%5-(columns-1)/2)*spacing,y:354-spacing*.32-(i>=5?72:0),scale:spacing/140
    }));
  }
  function trailer(){
    const unloaded=stage==='feed'&&count>0;
    return at(124,354,1,`
      ${rect(10,95,575,23,8,blue)}
      ${use('wheel',87,150,.52)}${use('wheel',347,150,.52)}
      <g id="bed">
      ${unloaded?'':haySlots().map(({i,x,y,scale})=>at(x-124,y-354,scale,filledSlots.has(i)?use('hay'):`<rect data-slot="${i}" x="-63" y="-50" width="126" height="101" rx="42" stroke="white" fill="#143f5e99" stroke-dasharray="10 8" stroke-width="6"/>`)).join('')}
      ${rect(0,0,439,101,12,blue)}${rect(7,7,425,81,9,'url(#red)')}
      ${many(5,i=>rect(23+i*85,16,54,62,8,'#be3729'))}
      </g>`)+at(598,228,.97,tractor());
  }
  function load(){
    const total=choices>5?10:Math.max(4,choices+1);
    return trailer()+counter(count,target)+
      at(1040,427,.92,`<g id="loader">${bucket()}</g>`)+
      many(total,i=>used.includes(i)?'':button('hay'+i,'Šieno rulonas',
        total>6?640+(i%5-2)*213:640+(i-(total-1)/2)*185,
        total>6?(i<5?613:737):681,use('hay',0,0,total>6?1:1.24),'hint'));
  }
  function quiz(){
    const art=stage==='quiz'?trailer():adventures.draw();
    const compact=choices>5;
    return (compact?at(109,3,.83,art):art)+many(choices,i=>{
      const n=i+1,incorrect=wrong===n;
      const x=compact?240+i%5*200:640+(i-(choices-1)/2)*216;
      const y=compact?(i<5?546:706):673;
      const mark=incorrect?at(58,-50,1,dot(0,0,25,blue)+line('M-10-10L10 10M-10 10L10-10',7,'white')):'';
      const face=dot(0,8,86,blue)+dot(0,0,86,'white')+dot(0,0,76,incorrect?'#ffc691':'url(#gold)')+text(0,34,104,n,blue)+mark;
      return button('num'+n,`Skaičius ${n}${incorrect?', klaidingas atsakymas':''}`,x,y,
        at(0,0,compact?.82:1,face),wrong&&n===target?'hint':'');
    });
  }
  function feed(){
    return at(258,102,.83,trailer())+`<g class="${count?'eating':''}">${cow(147,334,1.01)+cow(310,429,.65)}</g>`+
    (count?many(target,i=>at(177+i%5*126,634+(i>=5?100:0),.93,`<g class="fall">${use('hay')}</g>`)):
      button('lever','Išversti šieną',1079,646,`${rect(-87,45,174,40,16,blue)}${line('M0 60V-49',24)}<g class="hint">${dot(0,-51,53,'white')}${dot(0,-51,46,'url(#red)')}</g>${line('M-62-32L-62 19M-80 3L-62 21L-44 3',10,'white')}`));
  }
  const stains=[[446,422],[660,310],[877,469]];
  const washNext={wash:'brush',brush:'rinse',rinse:'win'};
  const brush=rect(-70,6,140,43,9,'#ffb327')+rect(-80,-14,160,29,12,blue)+rect(-45,-42,90,34,12,'#fc5b2b');
  function tool(){
    return stage==='brush'?brush:
      `${rect(-18,0,39,73,9,blue)}${rect(-66,-24,119,50,12,stage==='wash'?'#ff8b18':'#00a4ff')}${rect(-69,-31,22,62,7,blue)}${many(3,i=>dot(-95,i*28-28,10,'#eefaff'))}`;
  }
  function wash(){
    return at(240,211,1.42,adventures.mission==='garage'?adventures.garageArt:tractor())+many(shortGoal(),i=>{
      const [x,y]=stains[i];
      const clean=used.includes(i);
      const phase=clean?washNext[stage]:stage;
      const foam=many(9,j=>dot(Math.sin(j*2.7)*48,Math.cos(j*2.7)*43,24+j%3*8,'url(#milk)'))+dot(0,0,52,'white');
      const art={
        wash:many(7,j=>dot(Math.sin(j)*46,Math.cos(j)*40,21+j%3*9,'#864b2c'))+dot(0,0,53,'#864b2c')+dot(-18,-16,15,'#af7344'),
        brush:foam+at(0,0,.54,brush),
        rinse:foam+`<path d="M0-45Q-72 38 0 42Q72 38 0-45" fill="url(#glass)" stroke="#1485c4" stroke-width="5"/>`,
        win:text(0,15,80,'✦','#fff893',3)
      }[phase];
      return clean?at(x,y,1,art+(used.at(-1)===i?splash():'')):button('mud'+i,'Nuplauti dėmę',x,y,dot(0,0,90,'#fff4')+art,'hint');
    })+counter(count,shortGoal())+button('tool','Plovimo įrankis',1110,630,dot(0,0,113,'#ffffffe6')+tool(),'bob');
  }
  function win(){
    const reward=adventures.rewards[config.wins];
    return (adventures.award()||at(352,238,1,tractor())+cow(1000,365,1))+play()+text(640,178,54,`★ ${config.wins}`,'#ffd334',10)+
      text(640,222,34,[reward,adventures.sticker].filter(Boolean).join('  ·  '),'white',7)+
      (config.wins<=2?at(95,327,.39,window.Farm.tractor().replaceAll('url(#green)',config.wins===1?'url(#red)':'url(#glass)'))+text(191,518,38,'Naujas!','white',7):'')+
      `<g pointer-events="none">${many(80,i=>at((i*97)%1280,-(i*53)%460,1,`<g class="fly" style="animation-delay:${i%9*.15}s">${rect(0,0,14,25,4,['#fd6930','#feda24','#19abef','#f75b93'][i%4])}</g>`))}</g>`;
  }
  function render(){
    cancelTapInput();
    const start=stage==='start';
    const inMenu=start||!!adventures.pages[stage]||stage==='album';
    const enteredMenu=inMenu&&document.body.dataset.scene!==stage;
    document.body.dataset.scene=stage;
    document.body.toggleAttribute('data-menu',inMenu);
    if(enteredMenu)document.dispatchEvent(new Event('farm-menu'));
    const views={start:menu,fleet,wheels,hose:fuel,fuel,key:drive,drive,load,quiz,feed,wash,brush:wash,rinse:wash,win};
    const weather=$('#weather');
    const weatherKey=stage+':'+config.weatherEnabled;
    if(weather.dataset.key!==weatherKey){
      weather.dataset.key=weatherKey;
      weather.innerHTML=inMenu||indoorStages.includes(stage)?'':adventures.weather();
    }
    const view=views[stage]||(isQuiz()?quiz:adventures.drives.includes(stage)?drive:adventures.draw);
    $('#scene').innerHTML=view();
    if(view===drive)positionDrive(true);
    const singular={wheels:'Uždėk ratą',wash:'Uždenk dėmę putomis',brush:'Nušveisk dėmę'};
    const title=start?'Traktoriuko pasaulis':adventures.name||(choices===1&&singular[stage])||steps[stage][0];
    $('#live').textContent=title;
    $('#hud').innerHTML=button(start?'sound':'home',start?'Garsas':'Į pradžią',74,73,circle(start?(config.sound?'sound':'mute'):'home'))+
      (start&&!welcome?button('music','Muzika',181,73,circle('music')+`<g id="musicPlay">${dot(29,30,19,'#258327')}<path fill="white" d="M24 20L40 30L24 40Z"/></g>`):'')+
      button('settings','Nustatymai – palaikykite 1,5 sekundės',1206,73,circle('gear')+text(0,76,23,'1,5 s',blue))+
      (start?'':button('repeat','Pakartoti užduotį',640,63,rect(-337,-44,674,88,44,'#fffef3')+text(-28,17,46,title,blue)+at(275,0,.94,icons.sound)));
    if(start)$('[data-do=sound]').setAttribute('aria-pressed',String(config.sound));
    hintLater();
  }
  const dropPoints={
    wheel:{x:500,y:487,r:126},wheelSmall:{x:792,y:512,r:105},nozzle:{x:708,y:468,r:104}
  };
  function destinations(action){
    if(action.startsWith('piece'))return adventures.targets(action);
    if(action.startsWith('hay'))return haySlots().filter(slot=>!filledSlots.has(slot.i));
    return dropPoints[action]?[dropPoints[action]]:[];
  }
  function dropAt(action,p){
    // Choose the closest slot before testing occupancy, even where tolerances overlap.
    const candidates=action.startsWith('hay')?haySlots():destinations(action);
    const distance=d=>Math.hypot(p.x-d.x,p.y-d.y);
    const nearest=candidates.sort((a,b)=>distance(a)-distance(b))[0];
    if(!nearest)return;
    if(nearest.rx)return Math.hypot((p.x-nearest.x)/nearest.rx,(p.y-nearest.y)/nearest.ry)<=1?nearest:null;
    if(nearest.r)return distance(nearest)<=nearest.r?nearest:null;
    if(filledSlots.has(nearest.i))return;
    if(Math.abs(p.x-nearest.x)<=70*nearest.scale+20&&Math.abs(p.y-nearest.y)<74)return nearest;
  }
  function highlight(action,p,allowed=true){
    const match=allowed&&dropAt(action,p);
    $('#guide').innerHTML=destinations(action).map(d=>{
      const active=match&&match.x===d.x&&match.y===d.y;
      return `<ellipse cx="${d.x}" cy="${d.y}" rx="${d.rx||(d.r?d.r*.82:64*d.scale)}" ry="${d.ry||(d.r?d.r*.82:52*d.scale)}" fill="${active?'#90ee4899':'#fff3'}" stroke="${active?'#2d8d27':'white'}" stroke-width="7" stroke-dasharray="${active?'none':'10 7'}"/>`;
    }).join('');
  }
  function selectPiece({el,action,center}){
    clearTimeout(helper);
    selectedPiece=el;
    el.setAttribute('aria-pressed','true');
    const {x,y,width,height}=el.getBBox();
    const outline=`<rect x="${x-9}" y="${y-9}" width="${width+18}" height="${height+18}" rx="22" fill="none" stroke="${blue}" stroke-width="7"/>`;
    const check=dot(0,0,24,blue)+line('M-11 0L-3 9L12-9',7,'white');
    const [target]=destinations(action);
    $('#guide').insertAdjacentHTML('beforeend',at(center.x,center.y,1,outline+at(x+width,y,1,check))+at(target.x,target.y+9,1.25,hand));
  }
  function clearSelection(){
    if(!selectedPiece)return;
    selectedPiece.setAttribute('aria-pressed','false');
    selectedPiece=null;
    $('#guide').replaceChildren();
  }
  function hintLater(delay=6500){
    clearTimeout(helper);
    $('#guide').innerHTML='';
    helper=setTimeout(()=>{
      if(dialog.open||document.hidden||locked||driving||pointers.size||stage==='start')return;
      const action=isQuiz()?'num'+target:adventures.hint()||{drive:'pedal',ride:'pedal',truck:'pedal',key:'key',feed:'lever',win:'play',load:$('#scene [data-do^=hay]')?.dataset.do}[stage];
      const el=action?$(`[data-do="${action}"]`):$('#scene [data-do]');
      if(!el)return;
      const b=el.getBoundingClientRect();
      const p=action?.startsWith('piece')?new DOMPoint().matrixTransform(el.getScreenCTM()).matrixTransform(world.getScreenCTM().inverse()):point({clientX:b.x+b.width/2,clientY:b.y+b.height/2});
      let end=destinations(el.dataset.do)[0];
      if(stage==='feed'){p.y=595;end={x:p.x,y:p.y+leverTravel}}
      if(washNext[stage]){p.x-=60;end={x:p.x+120,y:p.y}}
      const guide=$('#guide');
      guide.innerHTML=at(p.x,p.y+9,1.25,hand);
      if(end){
        const route=stage==='roadline'?Array.from({length:25},(_,i)=>{
          const x=149+i*982/24;
          return {x,y:adventures.roadY(x)};
        }):[p,end];
        const path=route.map(({x,y},i)=>`${i?'L':'M'}${x} ${y}`).join('');
        guide.insertAdjacentHTML('afterbegin',`<g stroke-dasharray="8 15">${line(path,12,blue)}${line(path,6,'white')}</g>`);
        if(!reducedMotion.matches){
          const frames=route.map(({x,y},i)=>({transform:`translate(${x-p.x}px,${y-p.y}px)`,offset:.2+.61*i/(route.length-1)}));
          const moving=document.createElementNS(world.namespaceURI,'g');
          moving.append(guide.lastElementChild);
          guide.append(moving);
          moving.animate([{transform:'none'},...frames,{transform:frames.at(-1).transform,opacity:0}],{duration:2100,iterations:Infinity,easing:'ease-in-out'});
        }
      }
      if(isQuiz())recordAnswer(false);
    },isQuiz()&&choices>5&&delay===6500?10000:delay);
  }
  function stop(){
    effects.engine.pause();
    driving=false;cancelAnimationFrame(frame);
    $('#vehicle')?.classList.remove('moving');
  }
  function go(){
    if(driving || locked)return;
    driving=true;
    effect('engine');
    $('#vehicle').classList.add('moving');
    let last=performance.now();
    function tick(now){
      distance=Math.min(1,distance+Math.min(now-last,80)/4500);
      last=now;
      positionDrive();
      if(distance>=1){stop();later(adventures.routes[stage]||(stage==='truck'?'tip':stage==='ride'?'garage':'load'),450)}
      else frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  let recorded=false;
  function startTrip(){
    choices=Math.min(config.limit,config.auto?config.level:maximum);
    target=1+Math.floor(Math.random()*choices);
    recorded=false;
  }
  function recordAnswer(correct){
    if(choices===1||recorded)return;
    recorded=true;
    const digit=config.digits[target-1];
    digit.attempts++;
    config.attempts++;
    if(correct){
      digit.correct++;
      config.correct++;
      if(config.auto&&++config.streak>=2){
        config.level=Math.min(maximum,config.level+1);
        config.streak=0;
      }
    }else if(config.auto){
      config.streak=0;
      config.level=Math.max(2,choices-1);
    }
    save();
  }
  function act(a,slot){
    if(a==='home')return enter(adventures.pages[stage]?'start':adventures.mission==='garage'&&!['garage','album'].includes(stage)?'garage':adventures.area);
    if(welcome&&(a==='welcome'||a==='sound')){
      welcome=false;
      welcomed=true;
      if(a==='welcome'){
        syncMusic();
        render();
        updateMusicIcon();
        tone(74,128,.45,'triangle',.15);
        return;
      }
    }
    if(a==='music'){
      config.music=music.paused;
      if(config.music){config.sound=true;if(!config.musicVolume)config.musicVolume=32;applyVolumes()}
      save();render();syncMusic(0);return;
    }
    if(a==='sound'){config.sound=!config.sound;save();render();syncMusic();if(config.sound)say(0);else stopVoice();return}
    if(a==='cow')return tone(163,89,1.1,'triangle',.28);
    if(a==='horn'){tone(394,380,.45,'square',.065);tone(499,478,.45,'triangle');return}
    if(locked)return;
    if(adventures.action(a,slot))return;
    if(a==='settings'){
      stop();stopVoice();
      $('#limit').value=config.limit;$('#auto').checked=config.auto;$('#quiz').checked=config.quiz;$('#sound').checked=config.sound;
      for(const key of volumes)$('#'+key).value=config[key];
      $('#musicEnabled').checked=config.music;
      $('#weatherEnabled').checked=config.weatherEnabled;
      $('#digits').textContent=config.digits.map(({attempts,correct},i)=>`${i+1}  ·  ${attempts?correct+' / '+attempts:'dar nebandyta'}`).join('\n');
      $('#progress').textContent=`Kelionės: ${config.wins} · Traktoriai: ${Math.min(3,config.wins+1)}/3`;
      $('#achievements').innerHTML=adventures.stats();
      $('#stats').textContent=`Iš pirmo karto be pagalbos: ${config.correct} iš ${config.attempts}.`;
      $('#guide').innerHTML='';
      dialog.showModal();return;
    }
    if(a==='repeat'&&!speakingNumber)return say(instruction());
    if(a==='tool')return act('mud'+[0,1,2].find(i=>!used.includes(i)));
    if(a==='play')return enter(stage==='win'?adventures.area:'map');
    if(a.startsWith('model')){config.model=+a.slice(5);save();return enter('wheels')}
    if(a==='nozzle'){effect('bolt');return enter('fuel')}
    if(a==='key'){effect('bolt');return enter('drive')}
    if(a==='light'){
      lights=!lights;
      $('#beam').setAttribute('visibility',lights?'visible':'hidden');
      $('[data-do=light]').setAttribute('aria-pressed',String(lights));
      return;
    }
    if(a==='lever'){
      $('#bed').classList.add('tip');tone(160,600,1,'triangle');
      locked=true;
      schedule(()=>{count=1;render();say(deliveryClips[target]||`feed${target}`);later('wash',2450)},750);return;
    }
    if(a.startsWith('num')){
      const correct=+a.slice(3)===target;
      recordAnswer(correct);
      if(correct){tone(560,985,.45);say(15);later(stage==='quiz'?'feed':adventures.afterQuiz)}
      else{wrong=+a.slice(3);say(14);render();hintLater(1300)}
      return;
    }
    if(a==='wheel'||a==='wheelSmall'||a==='pump'||/^(hay|mud)/.test(a)){
      if(a.startsWith('hay')){
        const place=slot??destinations(a)[0]?.i;
        if(place===undefined||filledSlots.has(place))return;
        filledSlots.add(place);
      }
      if(a.startsWith('wheel'))used.push(a);
      if(/^(hay|mud)/.test(a))used.push(+a.slice(3));
      count++;
      if(stage==='wheels')effect('bolt');
      else if(washNext[stage])effect('spray');
      else tone(270,400+count*150,.3);
      say(countClip(count),count);render();
      if(stage==='load'){
        const lift=$('#loader');
        const duration=reducedMotion.matches?0:820;
        lift.style.transformOrigin='0 0';
        lift.animate([{transform:'rotate(0)'},{transform:'rotate(-52deg)'},{transform:'rotate(0)'}],duration);
      }
      if(stage==='wheels'&&count===Math.min(choices,2))later('hose');
      if(stage==='fuel'&&count===shortGoal())later('key');
      if(stage==='load'&&count===target)later(config.quiz?'quiz':'feed');
      if(washNext[stage]&&count===shortGoal())later(stage==='rinse'&&adventures.mission==='garage'?'garage':washNext[stage]);
    }
  }
  $('#resume').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    for(const key of volumes)config[key]=+$('#'+key).value;
    config.music=$('#musicEnabled').checked;
    config.weatherEnabled=$('#weatherEnabled').checked;
    applyVolumes();
    config.limit=+$('#limit').value;config.auto=$('#auto').checked;config.quiz=$('#quiz').checked;config.sound=$('#sound').checked;save();
    if(!config.sound||!config.musicVolume||!config.music)welcome=false;
    render();
    syncMusic(0);
    if(stage!=='start')say(instruction());
    $('[data-do=settings]')?.focus({preventScroll:true});
  };
  const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(world.getScreenCTM().inverse());
  const leverTravel=40;
  function objectPosition(drag,p){
    const pos={x:p.x+drag.offset.x,y:p.y+drag.offset.y};
    if(stage==='dig'||stage==='tip'){
      pos.x=drag.center.x;
      pos.y=686+Math.max(0,Math.min(72,p.y-drag.p.y));
    }
    if(stage==='left'||stage==='right'){
      const angle=Math.atan2(pos.x-640,462-pos.y);
      pos.x=640+208*Math.sin(angle);
      pos.y=462-208*Math.cos(angle);
    }
    if(stage==='roadline'){
      // Check the path between events. A child can return to a missed bend.
      const from=drag.last||drag.center;
      const steps=Math.max(1,Math.ceil(Math.abs(pos.x-from.x)/24));
      for(let i=1;i<=steps;i++){
        const x=from.x+(pos.x-from.x)*i/steps;
        const y=from.y+(pos.y-from.y)*i/steps;
        if(Math.abs(y-adventures.roadY(x))>98){
          drag.returnTo??=x;
          continue;
        }
        if(drag.returnTo!==undefined){
          if(x>drag.returnTo+75)continue;
          drag.returnTo=undefined;
        }
        if(x>350&&x<440&&y>465)drag.firstBend=true;
        if(x>840&&x<930&&y<397&&drag.firstBend)drag.secondBend=true;
      }
      drag.last=pos;
    }
    return pos;
  }
  function wipe(drag,p){
    if(locked||stage!==drag.stage)return;
    if(!drag.moved&&Math.hypot(p.x-drag.p.x,p.y-drag.p.y)<38)return;
    drag.moved=true;
    // Cover the whole swipe, including gaps between sparse touch events.
    const from=drag.last||drag.p;
    const dx=p.x-from.x,dy=p.y-from.y;
    drag.last=p;
    const lengthSq=dx*dx+dy*dy;
    if(!lengthSq)return;
    stains.forEach(([x,y],i)=>{
      if(i>=shortGoal()||used.includes(i))return;
      const t=Math.max(0,Math.min(1,((x-from.x)*dx+(y-from.y)*dy)/lengthSq));
      if(Math.hypot(from.x+t*dx-x,from.y+t*dy-y)<100){
        drag.cleaned=true;
        act('mud'+i);
      }
    });
  }
  function clearInputs(){
    clearSelection();
    for(const {el} of pointers.values())el?.removeAttribute('transform');
    pointers.clear();
    clearTimeout(hold);
    $('#wand')?.remove();
    $('[data-do=settings]')?.classList.remove('holding');
  }
  function cancelTapInput(){
    if(!adventures.tapStages.includes(stage)||(!selectedPiece&&!pointers.size))return;
    clearInputs();
    hintLater();
  }
  window.addEventListener('blur',cancelTapInput);
  document.addEventListener('keydown',cancelTapInput,true);
  let keyboard=false;
  function startHold(el){
    clearTimeout(hold);
    el.classList.add('holding');
    hold=setTimeout(()=>{
      clearInputs();
      if(el.isConnected)act('settings');
    },1500);
  }
  function cancelHold(){
    clearTimeout(hold);
    $('[data-do=settings]')?.classList.remove('holding');
  }
  world.addEventListener('focusout',e=>{
    if(keyboard&&e.target.dataset.do==='settings')cancelHold();
  });
  window.addEventListener('blur',cancelHold);
  document.addEventListener('pointerdown',enableMixer,{once:true,capture:true});
  document.addEventListener('keydown',enableMixer,{once:true,capture:true});
  function unlockMusic(e){
    if(stage!=='start'&&!dialog.open&&[...mix.keys()].some(player=>player.paused))syncMusic();
    if(stage!=='start'||!music.paused||dialog.open)return;
    const action=e.target.closest?.('[data-do]')?.dataset.do;
    if(!['music','sound','play'].includes(action))syncMusic();
  }
  document.addEventListener('keydown',unlockMusic);
  document.addEventListener('pointerup',unlockMusic);
  document.addEventListener('pointerdown',unlockMusic);
  world.addEventListener('pointerdown',e=>{
    keyboard=false;
    const el=e.target.closest('[data-do]');
    if(e.button!==0||dialog.open||(!el&&!selectedPiece&&!washNext[stage]))return;
    const action=(el||selectedPiece)?.dataset.do||'wipe';
    // Only the pointer that started driving should stop it on release.
    if(action==='pedal'&&driving)return;
    if(pointers.size&&(action==='settings'||(stage!=='drive'&&!adventures.drives.includes(stage)&&!washNext[stage])))return;
    const drag={el:el||selectedPiece,action,p:point(e),stage};
    if(adventures.tapStages.includes(stage)&&action.startsWith('piece')){
      drag.tap=!el?'place':el===selectedPiece?'cancel':'select';
    }
    clearSelection();
    hintLater();
    // A destination tap must both start and end inside the drop area.
    if(drag.tap&&(locked||(drag.tap==='place'&&!dropAt(action,drag.p))))return;
    world.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,drag);
    if(drag.tap==='place')return;
    if(destinations(action).length||action.startsWith('piece')){
      const center=new DOMPoint().matrixTransform(el.getScreenCTM()).matrixTransform(world.getScreenCTM().inverse());
      drag.offset={x:center.x-drag.p.x,y:center.y-drag.p.y};
      drag.center=center;
      $('#scene').append(el.parentNode);
      highlight(action,center);
    }
    if(action==='settings')startHold(el);
    if(action==='pedal')go();
  });
  world.addEventListener('pointermove',e=>{
    const drag=pointers.get(e.pointerId);
    if(!drag)return;
    const p=point(e),{el,action}=drag;
    if(drag.offset||drag.tap){
      const pos=drag.offset&&objectPosition(drag,p);
      const allowed=canRelease(drag,p);
      if(drag.tap&&allowed)drag.moved=true;
      if(!pos)return;
      el.setAttribute('transform',`translate(${pos.x-drag.center.x} ${pos.y-drag.center.y})`);
      highlight(action,pos,allowed);
    }
    if(action==='lever')el.setAttribute('transform',`translate(0 ${Math.min(leverTravel,Math.max(0,p.y-drag.p.y))})`);
    if(/^(wipe|tool|mud)/.test(action)&&stage===drag.stage&&!locked){
      wipe(drag,p);
      if(!drag.moved)return;
      $('#wand')?.remove();
      const jets=stage==='brush'?'':many(5,i=>line(`M-68 0L-170 ${i*18-36}`,5,stage==='wash'?'white':'#5adcff'));
      world.insertAdjacentHTML('beforeend',`<g id="wand" pointer-events="none">${at(p.x+(stage==='brush'?0:125),p.y,.85,jets+tool())}</g>`);
    }
  });
  function canRelease(drag,p){
    if(stage==='dig'||stage==='tip')return p.y-drag.p.y>=44;
    if(stage==='roadline')return !!drag.secondBend&&drag.returnTo===undefined;
    return Math.hypot(p.x-drag.p.x,p.y-drag.p.y)>=44;
  }
  function release(e){
    if(stage==='start'&&e.type==='pointerup'&&!['music','play','sound'].includes(pointers.get(e.pointerId)?.action))syncMusic();
    const drag=pointers.get(e.pointerId);
    if(!drag)return;
    const {action,el}=drag;pointers.delete(e.pointerId);
    $('#wand')?.remove();
    el?.removeAttribute('transform');
    if(action==='settings'){clearTimeout(hold);el.classList.remove('holding');return}
    if(action==='pedal'){stop();hintLater();return}
    if(e.type!=='pointerup'){hintLater();return}
    if(/^(wipe|tool|mud)/.test(action)){
      wipe(drag,point(e));
      hintLater(drag.cleaned?6500:180);
      return;
    }
    if(!el?.isConnected)return;
    const p=point(e);
    const distance=Math.hypot(p.x-drag.p.x,p.y-drag.p.y);
    if(drag.tap){
      if(locked||dialog.open||stage!==drag.stage)return;
      const tap=!drag.moved&&distance<44;
      if(drag.tap==='place'){
        const drop=tap&&dropAt(action,p);
        if(drop)act(action,drop.i);
        return;
      }
      if(tap){
        if(drag.tap==='select')selectPiece(drag);
        else hintLater();
        return;
      }
    }
    if(drag.offset){
      const drop=dropAt(action,objectPosition(drag,p));
      if(!canRelease(drag,p)){hintLater(180);return}
      if(distance>=44&&action.startsWith('piece')&&!destinations(action).length){act(action);return}
      if(distance<44||!drop){hintLater(180);return}
      return act(action,drop.i);
    }
    if(action==='lever'&&p.y-drag.p.y<leverTravel){hintLater(180);return}
    if(action==='home'&&distance>44)return;
    act(action);
  }
  world.addEventListener('pointerup',release);
  world.addEventListener('pointercancel',release);
  world.addEventListener('lostpointercapture',release);
  world.addEventListener('keydown',e=>{
    keyboard=true;
    const a=e.target.dataset.do;
    if(!a||!['Enter',' '].includes(e.key))return;
    e.preventDefault();if(e.repeat)return;
    if(a==='settings')startHold(e.target);
    else if(a==='pedal')go();
    else{act(a);if(!dialog.open)($(`[data-do="${a}"]`)||$('#scene [data-do]'))?.focus()}
  });
  window.addEventListener('keyup',e=>{
    if(![' ','Enter'].includes(e.key))return;
    if(keyboard)cancelHold();
    if(driving)stop();
  });
  document.addEventListener('visibilitychange',()=>{
    syncMusic();
    if(!document.hidden)positionDrive(true);
    if(document.hidden){
      clearInputs();stop();
      for(const effect of Object.values(effects))effect.pause();
      pausedAction=afterSpeech;afterSpeech=null;stopVoice();
    }else if(pausedAction){
      const resume=pausedAction;pausedAction=null;resume();
    }else if(!locked&&stage!=='start'){say(instruction());hintLater()}
  });
  render();
  syncMusic();
})();
