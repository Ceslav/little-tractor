window.Farm.createAdventures = function({config,button,text,line,circle,save,enter,render,later,say,tone,effect,state,advance,wrongMove,delay,recordAnswer}) {
  const {many,at,use,dot,rect,box,path,bucket,tractor,customTractor,excavator,parts,chassis,truck,combine,roller,apple,wheat,house,houseParts,smoke}=window.Farm;
  const ink='#163e61',gold='url(#gold)',red='url(#red)',blue='url(#glass)',green='url(#green)';
  const phases=houseParts.map(p=>p.name);
  const titles={
    map:'Mano ūkis',more:'Už upelio',garage:'Mano garažas',assemble:'Surink ekskavatorių',
    dig:'Prikask smėlio',dump:'Supilk smėlį',tip:'Išpilk smėlį',truck:'Į statybas!',base:'Pamatai',
    wall:'Sudėk sienas',window:'Įstatyk langus',door:'Įstatyk duris',roof:'Uždėk stogą',
    compare:'Kur daugiau?',big:'Didžiausias obuolys',red:'Raudoni obuoliai',yellow:'Geltoni obuoliai',apples:'Kiek obuolių?',
    grain:'Nupjauk javus',sacks:'Kiek maišų?',garden:'Pasėk morkas',water:'Palaistyk',carrots:'Surink morkas',
    wood:'Ilgiausias rąstas',road:'Sudėk iš eilės',roadline:'Išlygink kelią',fire:'Užgesink ugnį',
    eggs:'Surink kiaušinius',snow:'Nustumk sniegą',memory:'Surask poras',ride:'Pasivažinėk',
    howmany:'Kiek iš viso?',left:'Suk į kairę',right:'Suk į dešinę'
  };
  const unlock={excavator:3,truck:5,garage:7,combine:10,fire:15,pond:20};
  const pondUnlocked=()=>config.wins>=unlock.pond;
  const rewards={1:'Raudonas traktorius',2:'Mėlynas traktorius',[unlock.excavator]:'Ekskavatorius',[unlock.truck]:'Savivartis',[unlock.garage]:'Didysis garažas',[unlock.combine]:'Kombainas',[unlock.fire]:'Gaisrinė',[unlock.pond]:'Žuvyčių tvenkinys'};
  const labels={farm:'Tvartas',build:'Statybos',garage:'Garažas',fruit:'Sodas',grain:'Javai',garden:'Daržas',wood:'Miškas',road:'Kelias',fire:'Gaisrinė',eggs:'Vištidė',snow:'Žiema',memory:'Tvenkinys'};
  const quizzes=['apples','sacks','howmany'];
  const drives=['ride','truck'];
  const colors=['green','red','glass','gold','pink'];
  const machines=[['Traktorius',0],['Ekskavatorius',unlock.excavator],['Savivartis',unlock.truck],['Kombainas',unlock.combine],['Gaisrinė',unlock.fire]];
  const random=n=>Math.floor(Math.random()*n);
  function shuffle(items){
    for(let i=items.length-1;i>0;i--){
      const j=random(i+1);
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  }
  let sceneHour;
  const isNight=()=>sceneHour<6||sceneHour>=21;
  const buildShape=()=>house(config.weatherEnabled&&(sceneHour>=18||sceneHour<7));
  const seed=path('M0-29Q49 22 0 32Q-50 24 0-29','#b76432');
  const leaf=path('M0 0Q-63-8-44-57Q-5-53 0 0Q5-55 44-57Q60-10 0 0',green,4);
  const carrot=path('M-34-22Q0-45 34-22L3 68Q0 73-3 68Z','#ff7928',5)+at(0,-29,.8,leaf)+line('M-24-5H-5M-14 17H2',5,'#ffb74c');
  const egg=path('M0-51C37-51 63 48 0 48S-36-51 0-51','url(#milk)',5)+dot(-11,-17,9,'white');
  const drop=path('M0-58Q-82 40 0 50Q82 40 0-58',blue,5)+dot(-12,10,9,'white');
  const flame=path('M-40 31Q-63 2-36-50L-20-19L0-85Q12-59 31-31L40-47Q77 12 33 42Q-11 65-40 31',red,5)+path('M-23 27L3-21L22 24Q4 54-23 27',gold,2);
  const sack=path('M-23-56H28L13-30Q74 55 15 56H-20Q-73 56-13-30Z','#fff1bb')+line('M-16-30H16',7,'#915739')+at(0,7,.32,wheat);
  const fish=i=>path('M-36 0L-66-25V25Z',red)+`<ellipse rx="47" ry="33" fill="${[gold,red,green][i]}" stroke="${ink}" stroke-width="5"/>`+dot(20,-6,9,ink)+dot(21,-9,3,'white')+text(-7,12,30,['★','●','▲'][i],ink);
  const log=w=>box(-w/2,-34,w,68,31,'#af5a2c')+line(`M${-w/2+24}-13h${w-76}`,7,'#e5a056')+dot(w/2-24,0,29,'#ffce87')+dot(w/2-24,0,16,'#bd7940')+dot(w/2-24,0,9,'#ffcb86');
  const can=box(-53,-37,106,82,17,blue)+line('M-47-21L-92-54M28-28Q30-82-32-66L-32-32',14)+at(-90,-36,.34,drop);
  const hen=dot(0,0,70,'url(#milk)')+dot(27,-77,23,red)+dot(8,-76,16,red)+dot(23,-42,45,'white')+dot(30,-44,8,ink)+path('M50-40L90-25L50-14Z',gold,4)+dot(-30,9,38,'#f1cb94');
  const tree=rect(-20,-154,40,164,9,'#99532b')+dot(-47,-143,74,green)+dot(44,-139,79,green)+dot(0,-201,78,green)+at(-46,-167,.48,apple(false))+at(47,-135,.54,apple(true))+at(13,-223,.4,apple(false));
  const row=(n,i,step=134,center=640)=>center+(i-(n-1)/2)*step;
  const shadow=(x,y,r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.18}" fill="#28481944"/>`;
  const pill=(name,w=222)=>box(-w/2,-31,w,70,30,'#fffbdd')+text(0,16,36,name,ink);
  const hintRing=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff38" stroke="white" stroke-width="6" stroke-dasharray="11 10"/>`;
  const progress=config.completed;
  const valley=window.Farm.createValley({config,button,line,state,part,hen,hintRing,advance,later,effect});
  Object.assign(titles,valley.titles);
  Object.assign(labels,{bridge:'Tiltas',rescue:'Gelbėjimas',animals:'Kelionė',repair:'Remontas'});
  drives.push(...Object.keys(valley.routes));
  const pages={map:['farm','build','fruit','garage','grain'],more:['garden','wood','eggs','fire','road','snow'],valley:Object.keys(valley.icons)};
  const jobs=Object.values(pages).flat().filter(id=>id!=='garage').concat('memory');
  const collected=()=>jobs.reduce((total,id)=>total+(progress[id]?1:0),0);
  const prizes={
    violet:{required:3,name:'Violetinė spalva'},
    rims:{required:6,name:'Nauji ratlankiai'},
    flag:{required:10,name:'Vėliavėlė'},
    turquoise:{required:15,name:'Turkio spalva'}
  };
  const medals=Object.values(prizes);
  const trackX=270,trackWidth=506;
  const fillWidth=n=>trackWidth*n/jobs.length;
  const paints=[...colors,'violet','turquoise'];
  function paintCount(){
    const total=collected();
    return colors.length+Number(total>=prizes.violet.required)+Number(total>=prizes.turquoise.required);
  }
  const wheelCount=()=>4+Number(collected()>=prizes.rims.required);
  const flagUnlocked=()=>collected()>=prizes.flag.required;
  function medal({required,name},total){
    const earned=total>=required;
    const label=`${name}, reikia lipdukų: ${required}, medalis ${earned?'gautas':'negautas'}`;
    return `<g role="img" aria-label="${label}">`+
      path('M-29-47H-5L12-5H-11ZM6-47H30L11-5H-12Z',earned?red:'#91a3b4')+
      dot(0,8,34,ink)+dot(0,8,29,earned?gold:'#d5e0e7')+text(0,19,31,required,ink)+
      (earned?dot(31,30,18,ink)+line('M22 30L29 37L41 23',5,'white'):'')+'</g>';
  }
  function album(icons){
    const total=collected(),next=medals.find(({required})=>required>total);
    return rect(-950,-1200,3200,3200,0,'#247489')+box(43,132,1194,506,46,'#fff6d5')+
      jobs.map((id,i)=>{
        const earned=!!progress[id],locked=id==='memory'&&!pondUnlocked();
        const x=184+i%5*228,y=269+Math.floor(i/5)*161;
        const art=rect(-104,-123,208,151,27,earned?'#ffde70':'#e4e6d9')+
          `<g opacity="${earned?1:.42}">${at(0,-19,.47,icons[id])}</g>`+
          text(0,13,27,locked?`${unlock.pond} ★`:labels[id],ink)+(earned?text(78,-84,36,'★',ink):'');
        if(locked)return at(x,y,1,`<g role="img" aria-label="${labels[id]}, atsirakina surinkus ${unlock.pond} žvaigždučių">${art}</g>`);
        return button('job-'+id,labels[id]+(earned?', lipdukas gautas':''),x,y,art);
      }).join('')+
      text(151,722,48,`${total}/${jobs.length}`)+
      rect(trackX-6,684,trackWidth+12,33,16,ink)+rect(trackX,690,fillWidth(total),21,10,gold)+
      medals.map(prize=>at(trackX+fillWidth(prize.required),699,1,medal(prize,total))).join('')+
      text(1030,696,30,next?'Kitas prizas':'Visi prizai tavo!')+text(1030,739,32,next?.name||'★ ★ ★','#fff3ad');
  }
  function weather(){
    if(!config.weatherEnabled)return '';
    const hour=sceneHour,night=isNight();
    const tint=night?'#12204c88':hour<9?'#ffcc6538':hour>=18?'#f75b504d':'transparent';
    const kind=forecast();
    const precipitation=kind==='snow'||kind==='rain';
    return rect(-950,-1200,3200,3200,0,tint)+
      (night?many(24,i=>dot(i*197%1280,i*71%180,3,'white'))+dot(1122,130,39,'#fff6b8'):
        precipitation?'':at(hour<9?150:hour>=18?1100:315,151,1,dot(0,0,51,'#fff4a777')+dot(0,0,37,gold)))+
      (kind==='rainbow'?['#ff6376','#ffab3d','#fff07a','#6fe78b','#63caff','#b399ff'].map((c,i)=>
        line(`M282 375Q640 ${-210+i*40} 998 375`,19,c)).join(''):'')+
      `<g class="drift" opacity=".66">${use('cloud',87,163,.67)+use('cloud',867,153,.81)}</g>`+
      (precipitation?many(48,i=>`<g class="shower" style="animation-delay:-${i*.37}s">${at(i*373%1540-76,i*157%960-130,1,
        kind==='snow'?dot(0,0,6,'#ffffffdd'):line('M0 0L-7 21',5,'#c7f7ff'))}</g>`):'');
  }
  function forecast(){
    if(!config.weatherEnabled)return 'clear';
    if(mission==='snow'&&!pages[stage()]&&stage()!=='album')return 'snow';
    return ['clear','rain','rainbow','snow','clear'][config.wins%5];
  }
  function ambience(){
    const kind=forecast();
    if(kind==='rain')return 'rain';
    if(kind==='snow')return 'wind';
    return config.weatherEnabled&&isNight()?'night':'birds';
  }
  function life(){
    return `<g pointer-events="none">
      <g class="drift">${many(3,i=>at(320+i*57,137+i%2*18,1,line('M-17 0Q-7-6 0 7Q8-6 17 0',5)))}</g>
      <g class="wander">${at(368,553,.31,hen)+at(411,565,.21,hen)}</g>
      <g class="commute">${at(515,381,.19,tractor())}</g>
      <g color="#ffd859">${many(Math.min(config.wins,12),i=>use('flower',36+i*108,779,.8))}</g>
    </g>`;
  }
  const movedSources=new Set();
  let mission='farm',area='map',pieces=[],bag=[],up=false,opened=[],matched=[],light=false,running=false,mode=0;
  const stage=()=>state().stage;
  function mapJob(id,x,y,art,badgeX=112,badgeY=-25){
    const times=progress[id];
    let label=labels[id];
    if(times){
      label+=`, atlikta kartų: ${times}`;
      const mark=times===1?'★':times>99?'×99+':`×${times}`;
      const size=times===1?35:times>99?21:25;
      art+=at(badgeX,badgeY,1,dot(0,0,32,ink)+text(0,size*.35,size,mark,'#ffdb39'));
    }
    return button('job-'+id,label,x,y,art);
  }
  function map(){
    const first=stage()==='map',last=stage()==='valley';
    const roads='M-200 580Q140 735 226 341Q321 185 590 393Q662 454 973 288Q1232 163 1083 581Q1034 766 707 599Q552 510 242 622L-200 738';
    let art=rect(-950,-1200,3200,3200,0,'url(#grass)')+
      many(44,i=>use('tree',i*55-530,155+i%4*13,.72+i%3*.16))+
      many(38,i=>`<g color="${i%2?'#fff':'#ffe80c'}">${use('flower',i*149%1310,190+i*37%580,.62)}</g>`)+
      line('M-50 219Q364 522 659 406T1360 437',106,'#fff6b8')+line('M-50 219Q364 522 659 406T1360 437',85,'#42c6f4')+
      line(roads,93,'#c28736')+line(roads,81,'#ffdc89')+
      many(8,i=>at(538+i*23,419,1,box(-10,-49,24,112,4,'#b8763b')))+
      many(12,i=>use('bush',i*180-435,844,.98))+weather()+life();
    const artByJob={
      farm:use('barn',-123,-20,.91)+use('cow',45,-138,.67),
      build:(progress.build?at(-38,-106,.53,buildShape()):rect(-128,-64,236,48,8,'#d99946'))+at(-54,-154,.43,excavator()),
      fruit:at(-41,-6,.79,tree)+at(72,-43,.56,tree)+at(91,-34,.83,apple(false)),
      garage:box(-126,-178,252,174,12,config.wins>=unlock.garage?'#ffc23b':'#7798ae')+box(-105,-155,210,147,8,ink)+at(-111,-134,.43,tractor()),
      grain:many(4,i=>at(i*56-87,-110,.95,wheat))+at(-121,-132,.41,combine()),
      garden:many(3,i=>at(i*75-75,-78,1.15,carrot)),
      wood:use('tree',-83,-24,.9)+use('tree',23,-30,1.11)+use('tree',81,-40,.66)+at(0,-42,1,log(226)),
      road:at(-115,-154,.45,roller),fire:at(-123,-151,.45,truck(0,false,true)),
      eggs:at(-32,-100,1,hen)+at(63,-53,.86,egg),snow:dot(0,-72,69,'white')+dot(0,-162,54,'white')+dot(-15,-174,7,ink)+dot(15,-174,7,ink)+path('M0-163L39-147H0Z','#fa8424',3),
      memory:at(0,-85,1.5,fish(0)),...valley.icons
    };
    if(stage()==='album')return album(artByJob);
    if(progress.grain)artByJob.grain+=box(53,-155,104,144,9,'#895837')+
      path('M39-152L104-196L171-152Z',red)+many(Math.min(3,progress.grain),i=>at(96,-36-43*i,.39,sack));
    if(progress.garden)artByJob.garden+=many(4,i=>at(i*73-111,-150,.35+.12*Math.min(3,progress.garden),leaf));
    if(progress.farm)artByJob.farm+=use('cow',-107,-73,.32);
    if(progress.fruit)artByJob.fruit+=many(Math.min(3,progress.fruit),i=>at(-118+i*34,-35,.42,apple(true)));
    if(progress.wood)artByJob.wood=at(0,-29,1,artByJob.wood)+at(0,-27,.73,log(253));
    if(progress.road)artByJob.road=box(-145,-58,297,66,8,'#53677a')+line('M-133-23H-65M-32-23H46M72-23H134',7,'white')+at(0,-31,1,artByJob.road);
    if(progress.snow)artByJob.snow+=box(-58,-221,116,17,7,ink)+box(-39,-266,78,51,7,ink);
    if(progress.fire)artByJob.fire+=at(-119,-146,.8,drop);
    if(progress.rescue)artByJob.rescue+=at(-121,-141,.49,leaf);
    if(progress.animals)artByJob.animals+=at(118,-114,.38,hen);
    if(progress.repair)artByJob.repair+=at(-25,-100,1,dot(0,0,35,green)+line('M-17 0L-3 15L19-15',10,'white'));
    if(progress.eggs)artByJob.eggs+=at(106,-134,.43,hen);
    if(progress.bridge)art+=many(2,i=>box(521,362+i*108,212,16,6,'#fca638'));
    const locations=pages[stage()];
    const coords=last?[[319,333],[937,333],[319,639],[937,639]]:[[198,325],[638,333],[1050,319],[208,644],[636,635],[1038,620]];
    locations.forEach((id,i)=>{
      const [x,y]=coords[i];
      art+=mapJob(id,x,y,rect(-156,-224,312,281,50,'transparent')+shadow(0,-10,150)+
        `<g class="bob">${artByJob[id]}</g>`+pill(labels[id]));
    });
    if(first){
      art+=button('page-more','Dar daugiau',1037,602,dot(0,7,88,ink)+dot(0,0,87,'white')+dot(0,0,78,gold)+line('M-39 0H43M11-34L45 0L11 34',17)+at(0,106,1,pill('Dar daugiau',264)),'hint');
    }else if(last)art+=button('page-more','Atgal už upelio',640,743,pill('‹ Už upelio',280));
    else art+=button('page-map','Atgal į ūkį',447,746,pill('‹  Į ūkį'))+
      button('page-valley','Slėnis',827,746,pill('Slėnis  ›',254),'hint');
    art+=button('page-album',`Lipdukai, žvaigždučių: ${config.wins}`,213,65,box(-76,-50,152,100,26,'#fff7dd')+text(0,-3,34,`★ ${config.wins}`,ink)+text(0,32,25,'Lipdukai',ink));
    if(pondUnlocked())art+=mapJob('memory',1054,71,dot(0,0,58,blue)+at(0,0,.68,fish(0)),46,-31);
    return art;
  }
  const garage=config.garage;
  if(garage.color>=paintCount())garage.color=0;
  if(garage.wheels>=wheelCount())garage.wheels=0;
  const myTractor=trailer=>customTractor(paints[garage.color],garage.wheels,garage.tool,trailer,garage.flag&&flagUnlocked());
  function driveVehicle(effects){
    if(valley.routes[stage()])return valley.vehicle(effects);
    return (stage()==='truck'?truck(1+Math.min(2,state().choices-1)):vehicle())+effects;
  }
  function vehicle(){
    if(mode===1)return excavator();
    if(mode===2||mode===4)return truck(0,false,mode===4);
    if(mode===3)return combine();
    return myTractor(garage.trailer);
  }
  function garageView(){
    const extras=garage.trailer&&!mode;
    const controls=[
      ...(config.wins>=unlock.excavator&&config.wins<unlock.garage?[['machine',at(-48,-34,.18,mode?vehicle():tractor()),'Keisti techniką']]:[]),
      ...mode?[]:[
        ['color',many(3,i=>dot(i*25-25,0,21,`url(#${colors[i]})`)),'Spalva'],
        ['wheels',use('wheel',0,0,.4),'Ratai'],
      ['tool',at(-44,-19,.47,bucket()),'Kaušas, šakės ar plūgas'],
        ...(flagUnlocked()?[['flag',line('M-18 27V-29',6)+path('M-17-28L30-13L-17 2Z',red),prizes.flag.name,garage.flag]]:[]),
        ['trailer',at(65,-34,.29,customTractor('green',0,0,true).split('<ellipse')[0]),'Priekaba',garage.trailer]
      ],
      ['engine',text(0,14,39,'⏻',ink),'Variklis',running],['light',circle('light',48),'Žibintai',light],
      ['horn',circle('horn',48),'Signalas'],...mode?[]:[['wash',at(0,0,.69,drop),'Plovykla']],
      ['ride',circle('pedal',55,green),'Važiuoti']
    ];
    const showroom=config.wins>=unlock.garage?many(machines.length,i=>{
      if(machines[i][1]>config.wins)return '';
      const icon=[tractor(),excavator(),truck(),combine(),truck(0,false,true)][i];
      return button('free-select'+i,machines[i][0],i<2?104+i*148:913+(i-2)*129,176,
        box(-60,-46,120,92,22,mode===i?gold:'white')+at(-53,-32,.19,icon));
    }):'';
    return showroom+at(640,163,1,pill(machines[mode][0],353))+
      at(extras?545:324,extras?264:212,extras?.96:1.04,`<g class="${running?'moving':''}"><g class="motor">${vehicle()}${running?smoke:''}</g></g>`+
      (light?path('M478 174L835 35V327L478 216Z','#fff78fa3',0)+at(300,12,1,`<g class="beacon">${dot(0,0,21,gold)}</g>`):''))+
      many(controls.length,i=>{
        const [id,icon,label,pressed]=controls[i];
        const step=Math.min(123,1230/controls.length);
        return button('free-'+id,label,row(controls.length,i,step),681,at(0,0,step/123,dot(0,6,56,ink)+dot(0,0,56,'white')+icon),'',pressed);
      });
  }
  function garageAction(key){
    if(key.startsWith('select'))mode=+key.slice(6);
    if(key==='machine')mode=(mode+1)%machines.filter(([,score])=>config.wins>=score).length;
    if(key==='color')garage.color=(garage.color+1)%paintCount();
    if(key==='wheels')garage.wheels=(garage.wheels+1)%wheelCount();
    if(key==='flag')garage.flag=!garage.flag;
    if(key==='tool')garage.tool=(garage.tool+1)%4;
    if(key==='trailer')garage.trailer=!garage.trailer;
    if(key==='light')light=!light;
    if(key==='engine')running=!running;
    if(key==='ride'||key==='wash'){running=false;enter(key);return}
    if(key==='horn')tone(415,360,.6,'square',.06);
    else if(key==='engine')effect(running?'engine':'stop');
    else effect('bolt');
    save();render();
  }
  function start(id){
    mission=id;
    if(stage()!=='album')area=stage();
    mode=0;light=false;running=false;
    state().prepare();
    const first={farm:config.wins?'fleet':'wheels',build:'assemble',fruit:state().choices>1?'compare':'big',road:'road',snow:random(2)?'left':'right'};
    enter(first[id]||id);
  }
  function prepare(s){
    sceneHour=new Date().getHours();
    movedSources.clear();
    pieces=[];
    if(pages[s]){area=s;running=false}
    if(s==='dig')up=false;
    if(s==='memory'){opened=[];matched=[];bag=shuffle([0,0,1,1,2,2])}
    if(s==='compare')bag=shuffle([1,2+random(state().choices-1)]);
    if(s==='big'||s==='wood')bag=shuffle([.72,1.16,.93]);
    if(s==='red'||s==='yellow')bag=shuffle(Array(state().target).fill(true).concat(false,false));
    if(s==='road')bag=shuffle(Array.from({length:state().choices},(_,i)=>i+1));
    if(s==='snow')bag=[random(2),random(2),random(2)];
    if(s==='win'){progress[mission]=(progress[mission]||0)+1}
  }
  function instruction(){
    if(stage()==='garage'&&mode)return 'shed';
    if(stage()==='dig'&&up)return 'dump';
    if(stage()==='win'&&mission!=='farm')return mission==='build'?'house':'done';
    return titles[stage()]?stage():null;
  }
  const collectStage=()=>config.quiz?(stage()==='grain'?'sacks':['red','yellow'].includes(stage())?'apples':'howmany'):'win';
  const countVoice=n=>(['garden','carrots','fire','snow'].includes(stage())?'f':'m')+n;
  const goal=()=>state().target;
  function finishPart(next,clip){
    advance(clip);
    if(next)later(next,820);
  }
  function part(x,y,art,to,label,valid=true,r=88,source){
    const i=pieces.length;
    pieces.push({x,y,to:{...to,r},valid,source});
    const pressed=valley.tapStages.includes(stage())?false:undefined;
    return button('piece'+i,label,x,y,dot(0,0,50,'transparent')+art,'hint',pressed);
  }
  function puzzle(){
    const s=stage(),idx=phases.indexOf(s),{count}=state();
    const assembly=s==='assemble';
    let art=assembly?at(325,152,1.13,chassis):
      line('M193 552V157H1074M275 157L193 244M954 157L193 110',18,'#df8a18')+
      many(7,i=>line(`M${216+i*107} 154l47 -27 52 27`,7,'#f2af24'))+
      line('M640 157v44',6)+dot(640,205,10,ink);
    if(!assembly)for(const p of houseParts.slice(0,idx))art+=many(p.n,i=>at(row(p.n,i,p.space),374+p.y,1,p.art));
    const p=houseParts[idx];
    const items=assembly?parts.map(a=>({...a,x:325+a.x*1.13,y:152+a.y*1.13})):
      Array.from({length:p.n},(_,i)=>({...p,x:row(p.n,i,p.space),y:374+p.y}));
    for(const [i,item] of items.entries()){
      const k=assembly?1.13:1;
      art+=at(item.x,item.y,k,state().used.includes(i)?item.art:
        `<g opacity=".47">${item.art}</g>`+hintRing(0,0,assembly?54:42));
    }
    const free=items.findIndex((_,i)=>!state().used.includes(i));
    items.forEach((item,i)=>{
      if(movedSources.has(i))return;
      const k=assembly?[.7,.74,.72,1][i]:s==='wall'?.75:s==='roof'?.81:1;
      const x=row(items.length,i,assembly?281:239);
      art+=part(x,676,at(0,0,k,item.art),assembly?item:items[free],item.label,true,assembly?96:77,i);
    });
    return art+at(112,172,1,pill(`${count} / ${items.length}`,163));
  }
  function dig(){
    const {count,choices}=state();
    const tip=stage()==='tip';
    const stick=active=>box(-66,22,132,34,10,ink)+line('M0 29V-57',19)+dot(0,-54,48,'white')+dot(0,-54,41,active?red:'#9fbdc4')+
      (active?line('M74-67V12M53-10L74 13L96-10',10,'white'):'');
    let art=tip?at(233,145,1.12,truck(Math.min(3,choices),count>0)):
      at(77,186,1,excavator(up))+at(652,179,1,truck(count))+
      path('M350 562Q551 398 758 562Z','#ffc248',4)+at(640,173,1,pill(`${count} / ${Math.min(3,choices)}`));
    const x=tip?641:up?865:419;
    if(!tip)art+=at(up?419:865,697,1,stick(false));
    if(count&&tip)return art+path('M33 599Q148 284 349 599Z','#f0b431');
    return art+part(x,686,stick(true),{x,y:758},'Trauk žemyn',true,68);
  }
  function tray(items,n,show=false){
    return at(640,show?420:655,1,box(-378,-45,756,139,23,'#c17539')+
      many(5,i=>rect(-346+144*i,-30,115,98,10,'#ad5623'))+
      many(n,i=>at(row(Math.min(5,n),i%5,132,0),-45-(i>=5?96:0),goal()>5?.69:1,items))+
      box(-389,-20,778,48,11,'#ffcc77'));
  }
  function compare(){
    return many(2,i=>button('basket'+i,'Krepšys '+(i+1)+', obuolių kiekis: '+bag[i],325+i*630,438,
      rect(-272,-205,544,362,59,'#fff8dd')+box(-250,3,500,130,22,'#cd7843')+
      many(bag[i],j=>at(row(Math.min(5,bag[i]),j%5,94,0),-35-(j>=5?93:0),.8,apple(false)))+
      box(-256,0,512,35,12,'#ffc45c')));
  }
  function fruit(){
    const s=stage(),big=s==='big',yellow=s==='yellow';
    const n=bag.length;
    const art=rect(578,286,124,281,40,'#8e4727')+many(8,i=>dot(132+i*145,293+(i%2)*37,169,green))+
      tray(apple(yellow),state().count)+at(640,185,.81,pill(big?'1':`${state().count} / ${goal()}`));
    return art+many(n,i=>{
      if(state().used.includes(i))return '';
      const valid=big?bag[i]===1.16:bag[i];
      return part(n>7?row(6,i%6,180):row(n,i,big?260:157),n>7?(i<6?280:412):327+i%2*77,at(0,0,big?bag[i]*1.36:1.15,apple(big?false:valid?yellow:!yellow)),
        {x:640,y:643},big?({.72:'Mažas',.93:'Vidutinis',1.16:'Didelis'})[bag[i]]+' obuolys':(valid?yellow:!yellow)?'Geltonas obuolys':'Raudonas obuolys',valid,135,i);
    })+(!big?at(goal()>5?85:640,goal()>5?186:502,.66,apple(yellow)):'');
  }
  const plot=(n,i)=>({x:row(Math.min(n,5),i%5,206),y:n<=5?375:i<5?240:415});
  function crops(){
    const s=stage(),n=goal(),{count,used}=state();
    const harvesting=s==='carrots'||s==='eggs';
    let art=harvesting?tray(s==='eggs'?egg:carrot,count):'';
    if(s==='eggs')art+=n>5?at(82,154,.54,hen):at(640,225,.93,hen);
    art+=many(n,i=>{
      const {x,y}=plot(n,i);
      const bed=shadow(x,y+31,86)+at(x,y+28,1,box(-89,-39,178,78,37,'#a55628'));
      if(harvesting)return bed+(used.includes(i)?'':part(x,y-38,s==='eggs'?egg:carrot,{x:640,y:643},'Į krepšį',true,132,i));
      const planted=used.includes(i);
      return bed+at(x,y+12,1,planted?(s==='water'?carrot:leaf):s==='garden'?dot(0,0,30,ink):leaf)+
        (!planted?hintRing(x,y,71):'');
    });
    if(s==='garden')art+=many(n,i=>movedSources.has(i)?'':part(plot(n,i).x,n<=5?675:i<5?588:720,at(0,0,1.46,seed),plot(n,i),'Sėkla',true,88,i));
    if(s==='water'&&count<n)art+=part(640,665,can,plot(n,usedIndex(n)),'Laistytuvas');
    return art;
  }
  function usedIndex(n){return Array.from({length:n},(_,i)=>i).find(i=>!state().used.includes(i))}
  function harvest(){
    const {count}=state();
    const n=goal();
    return many(n,i=>at(row(n,i,n>5?112:191)+(n>5?(i<5?-21:21):0),265,1,i<count?sack:at(0,0,1,wheat)))+
      rect(0,417,1280,193,0,'#deb042')+many(10,i=>i<count*10/n?'':at(329+i*96,493,1.1,wheat))+
      line('M277 678H1000M944 628L1000 678L944 728',23,'white')+
      (count<n?part(174,464,at(-149,-117,.57,combine()),{x:1096,y:464},'Kombainas',true,157):at(941,353,.55,combine()));
  }
  function forestry(){
    return many(10,i=>use('tree',i*145,444,1.5+i%2*.33))+
      at(798,298,.73,customTractor('green',1,0,true))+hintRing(634,335,94)+
      (state().count?at(634,335,.74,log(310)):many(3,i=>part(row(3,i,405),668,log(301*bag[i]),{x:634,y:335},({.72:'Trumpas',.93:'Vidutinis',1.16:'Ilgas'})[bag[i]]+' rąstas',bag[i]===1.16,117)));
  }
  const tile=n=>box(-89,-72,178,144,13,'#657889')+text(0,29,79,n);
  function road(){
    const n=bag.length,{count}=state();
    const compact=n>5,spacing=compact?1190/n:183,scale=compact?spacing/185:1;
    const slotX=i=>row(n,i,spacing);
    return rect(-800,237,3000,216,0,'#414d59')+
      many(n,i=>at(slotX(i),345,scale,i<count?tile(i+1):hintRing(0,0,66)+text(0,24,70,i+1)))+
      many(n,i=>{
        const number=bag[i];
        if(number<=count)return '';
        const x=compact?row(5,i%5,222):row(n,i,219);
        const y=compact?(i<5?542:704):650;
        return part(x,y,tile(number),{x:slotX(count),y:345},`${number}`,number===count+1,compact?spacing*.52:88);
      });
  }
  const roadY=x=>431+110*Math.sin((x-149)/982*Math.PI*2);
  function finishRoad(){
    const d='M149 431'+many(50,i=>`L${149+(i+1)*982/50} ${roadY(149+(i+1)*982/50)}`);
    return line(d,164,ink)+line(d,143,'#748795')+`<g stroke-dasharray="29 31">${line(d,12,'white')}</g>`+
      line('M1131 432V276',10)+path('M1131 276H1230L1204 311L1230 350H1131Z',red)+
      part(149,431,at(-123,-101,.46,roller),{x:1131,y:431},'Volas',true,96);
  }
  function firefighting(){
    const n=goal();
    return at(38,355,.68,truck(0,false,true))+many(n,i=>at(fireTarget(i).x,fireTarget(i).y,n>5?.93:1.3,
      state().used.includes(i)?dot(0,0,42,blue):flame))+
      (state().count<n?part(466,660,at(0,0,1.36,drop),fireTarget(usedIndex(n)),'Vanduo',true,112):'');
  }
  const fireTarget=i=>goal()>5?{x:532+i%5*161,y:i<5?266:482}:{x:631+(i%3)*223,y:298+Math.floor(i/3)*205};
  function snow(){
    const {count,choices}=state(),right=bag[count],dir=right?1:-1;
    const blade=customTractor('glass',0,3,false);
    return rect(-900,439,3100,1200,0,'#e7faff')+many(52,i=>dot(i*89%1276,i*47%746,6,'white'))+
      line(`M${640-dir*200} 246h${dir*400}l${-dir*65}-57M${640+dir*200} 246l${-dir*65} 57`,22,ink)+
      (count<Math.min(choices,3)?part(640-dir*395,497,`<g transform="scale(${dir} 1)">${at(-178,-119,.65,blade)}${dot(240,55,66,'white')}</g>`,
        {x:640+dir*395,y:497},'Sniego traktorius',true,165):text(640,530,88,'★',ink));
  }
  function turn(){
    const dir=stage()==='left'?-1:1;
    return at(640,462,1,dot(0,0,233,ink)+dot(0,0,185,blue)+line('M-211 0H211M0 0V205',49)+dot(0,0,72,ink)+dot(0,0,55,gold))+
      line(`M640 252Q${640+208*dir} 252 ${640+208*dir} 461l${-dir*49}-59`,13,'white')+
      part(640,252,dot(0,0,57,'white')+dot(0,0,48,red),{x:640+dir*208,y:461},'Vairo rankenėlė',true,80);
  }
  function memory(){
    return rect(80,141,1120,620,215,blue)+many(6,i=>button('card'+i,'Kortelė '+(i+1)+(matched.includes(i)?', pora rasta':opened.includes(i)?', '+['žvaigždė','apskritimas','trikampis'][bag[i]]:', užversta'),317+i%3*323,292+Math.floor(i/3)*290,
      box(-119,-112,238,224,43,matched.includes(i)?green:'url(#milk)')+
      (matched.includes(i)||opened.includes(i)?at(0,0,1.47,fish(bag[i])):text(0,46,127,'?',ink))));
  }
  function flip(i){
    if(matched.includes(i)||opened.includes(i))return;
    opened.push(i);tone(393,700,.32);render();
    if(opened.length===2){
      if(bag[opened[0]]===bag[i]){
        matched.push(...opened);opened=[];render();say('gota');
        if(matched.length===6)later('win');
      }else delay(()=>{opened=[];render()},1100);
    }
  }
  function quizArt(){
    const item={grain:sack,fruit:apple(bagColor),garden:carrot,eggs:egg,fire:drop,
      animals:`<g role="img" aria-label="Vištytė">${valley.chicken}</g>`}[mission];
    return tray(item,goal(),true);
  }
  let bagColor=false;
  function draw(){
    pieces=[];
    const s=stage();
    if(pages[s]||s==='album')return map();
    if(valley.titles[s])return valley.draw();
    if(quizzes.includes(s))return quizArt();
    if(phases.includes(s))return puzzle();
    const views={garage:garageView,assemble:puzzle,dig,tip:dig,compare,red:fruit,yellow:fruit,big:fruit,
      grain:harvest,wood:forestry,road,roadline:finishRoad,garden:crops,water:crops,carrots:crops,eggs:crops,fire:firefighting,snow,memory,left:turn,right:turn};
    return views[s]?.()||'';
  }
  function targets(action){
    if(!action.startsWith('piece'))return [];
    const piece=pieces[+action.slice(5)];
    if(!piece||!piece.valid)return [];
    const s=stage(),{used}=state();
    if(['big','red','yellow','eggs','carrots','animals'].includes(s))return [{...piece.to,rx:380,ry:s==='animals'?135:125}];
    if(phases.includes(s)){
      const p=houseParts[phases.indexOf(s)];
      return Array.from({length:p.n},(_,i)=>({x:row(p.n,i,p.space),y:374+p.y,r:63,i})).filter(t=>!used.includes(t.i));
    }
    if(['garden','water','fire'].includes(s))return Array.from({length:goal()},(_,i)=>({
      ...(s==='fire'?fireTarget(i):plot(goal(),i)),i,r:goal()>5?81:101
    })).filter(t=>!used.includes(t.i));
    return [piece.to];
  }
  function hint(){
    if(drives.includes(stage()))return 'pedal';
    if(stage()==='compare')return 'basket'+bag.indexOf(Math.max(...bag));
    if(stage()==='garage')return 'free-ride';
    if(pieces.length)return 'piece'+pieces.findIndex(p=>p.valid);
    if(stage()==='memory')return 'card'+bag.findIndex((v,i)=>!matched.includes(i)&&!opened.includes(i)&&(!opened.length||v===bag[opened[0]]));
  }
  function dropPiece(i,slot){
    const s=stage(),{count,choices}=state(),n=count+1;
    if(!pieces[i]?.valid){wrongMove();return}
    if(valley.drop(pieces[i]))return;
    if(s==='dig'){
      up=!up;effect('bolt');
      if(up){render();say('dump');return}
      finishPart(n===Math.min(3,choices)?'truck':null,countVoice(n));return;
    }
    if(s==='tip'){finishPart('base',15);return}
    if(s==='left'||s==='right'){finishPart('snow',15);return}
    if(s==='big'){bagColor=!!random(2);finishPart(bagColor?'yellow':'red',15);return}
    if(s==='wood'||s==='roadline'){finishPart('win',s==='wood'?'forest':15);return}
    const idx=phases.indexOf(s);
    const size={assemble:4,road:choices,snow:Math.min(3,choices)}[s]||houseParts[idx]?.n||goal();
    const next={assemble:'dig',garden:'water',water:'carrots',road:'roadline',snow:'win'}[s]||
      (idx>=0?(phases[idx+1]||'win'):collectStage());
    const spoken=s==='assemble'||idx>=0?15:countVoice(n);
    effect(s==='water'||s==='fire'?'spray':'bolt');
    if(pieces[i].source!==undefined)movedSources.add(pieces[i].source);
    advance(spoken,slot??targets('piece'+i)[0]?.i??pieces[i].source??i);
    if(n===size)later(next,950);
  }
  function action(a,slot){
    if(a.startsWith('page-'))enter(a.slice(5));
    else if(a.startsWith('job-'))start(a.slice(4));
    else if(a.startsWith('free-'))garageAction(a.slice(5));
    else if(a.startsWith('piece'))dropPiece(+a.slice(5),slot);
    else if(a.startsWith('bolt'))valley.tighten(+a.slice(4));
    else if(a.startsWith('basket')){
      if(a===hint()){say(15);later('big')}
      else wrongMove();
    }
    else if(a.startsWith('card'))flip(+a.slice(4));
    else return false;
    return true;
  }
  function stats(){
    const jobs=Object.entries(labels).filter(([id])=>id!=='garage').map(([id,name])=>`${name}: ${progress[id]||0}`);
    return jobs.join(' · ')+'<hr>'+Object.entries(rewards).map(([n,name])=>`${config.wins>=n?'✓':'☆'} ${n} – ${name}`).join('<br>')+
      '<hr>Lipdukai: '+collected()+'<br>'+medals.map(({required,name})=>`${collected()>=required?'✓':'☆'} ${required} – ${name}`).join('<br>');
  }
  function award(){
    if(valley.icons[mission])return at(640,577,1.65,valley.icons[mission]);
    const art={build:at(640,410,1.02,buildShape()),fruit:at(640,584,1.25,tree),grain:at(348,228,1.06,combine()),
      garden:many(3,i=>at(429+i*201,425,1.89,carrot)),eggs:at(630,439,1.8,hen),fire:at(343,231,1.07,truck(0,false,true)),
      wood:at(645,402,1.55,log(370)),snow:at(317,232,1,customTractor('glass',0,3,false)),road:at(349,235,1.06,roller),memory:at(640,420,3,fish(1))};
    return art[mission]||'';
  }
  return {draw,action,prepare,targets,hint,instruction,stats,award,driveVehicle,roadY,drives,quizzes,titles,labels,rewards,
    pages,weather,ambience,road:valley.road,boardTerrain:valley.boardTerrain,routes:valley.routes,
    tapStages:valley.tapStages,get afterQuiz(){return valley.afterQuiz(mission)||'win'},
    get sticker(){return progress[mission]===1?(medals.find(({required})=>required===collected())?.name||'Naujas lipdukas!'):''},
    get mission(){return mission},get area(){return area},get running(){return running},get mode(){return mode},
    get name(){return stage()==='dig'&&up?titles.dump:titles[stage()]},
    get garageArt(){return myTractor(false)}};
};
