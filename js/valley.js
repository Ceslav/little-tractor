window.Farm.createValley = function({config,button,line,state,part,hen,hintRing,advance,later,effect}){
  const {at,many,box,rect,dot,use,tractor,customTractor,path}=window.Farm;
  const ink='#163e61',gold='url(#gold)',red='url(#red)',blue='url(#glass)';
  const titles={valley:'Slėnis',album:'Lipdukų albumas',bridge:'Atvežk lentas',boards:'Sudėk lentas',
    cross:'Pervažiuok tiltą',rescue:'Prikabink lyną',tow:'Ištrauk automobilį',animals:'Sukelk vištytes',
    deliver:'Nuvežk vištytes',repair:'Uždėk ratą',bolts:'Prisuk varžtus',oil:'Įpilk alyvos'};
  const transitions={
    drive:{bridge:'boards',cross:'win',tow:'win',deliver:'win'},
    drop:{boards:'cross',rescue:'tow',animals:'deliver',repair:'bolts',oil:'win'},
    quiz:{animals:'howmany'},
    bolts:'oil'
  };
  // An optional counting question interrupts the normal drop route.
  const afterQuiz=mission=>transitions.quiz[mission]&&transitions.drop[mission];
  const car=path('M-145 0L-104-15L-64-91Q-55-104-15-104H51Q77-104 110-23L149-5V53H-145Z',red)+
    path('M-79-22L-43-83H4V-22ZM25-83H50L83-22H25Z',blue)+
    box(117,1,34,24,7,gold)+use('wheel',-89,48,.4)+use('wheel',87,48,.4);
  const can=line('M-28-18L-86-52M-15-37V-67H44V-21',18)+box(-54,-43,116,108,20,gold)+
    path('M0-27Q-49 37 0 42Q49 37 0-27',ink);
  const halfWidth=55,halfHeight=113;
  const plank=box(-halfWidth,-halfHeight,2*halfWidth,2*halfHeight,11,'#ffb84c')+line('M-24-60V63M19-50V41',6,'#dd8136')+dot(0,-86,9,ink)+dot(0,86,9,ink);
  const river=rect(357,-300,566,1450,0,'#71e6ef')+rect(382,-300,516,1450,0,'#269ddf')+
    many(12,i=>line(`M${406+i*131%362} ${145+i*55}q23 18 46 0t46 0`,6,'#b4f7ff'));
  const beams=[269,413].map(y=>box(219,y,842,40,9,'#984a25')).join('');
  const boardCount=5;
  const boardSlots=Array.from({length:boardCount},(_,i)=>({x:408+i*116,y:360,rx:halfWidth,ry:halfHeight}));
  function deck(count){
    return boardSlots.map(({x,y},i)=>at(x,y,1,i<count?plank:
      i===count?hintRing(0,0,halfWidth):rect(-51,-104,102,208,10,'#ffffff50'))).join('');
  }
  const bridge=beams+deck(boardCount);
  const icons={bridge:at(-156,-208,.245,bridge),rescue:at(0,-85,.83,car),
    animals:at(-46,-72,.8,hen)+at(55,-56,.57,hen),repair:use('wheel',-25,-100,.81)+at(65,-60,.77,can)};
  const mud=`<ellipse cx="227" cy="556" rx="227" ry="48" fill="#804427"/>`+
    many(8,i=>dot(59+i*51,545+i%3*13,14,'#b67439'));
  const hook=line('M0-38V0C67 50-43 83-35 15',20)+box(-18,-53,36,32,8,gold);
  const tire=use('wheel',0,0,1.52);
  const boltSpots=[[640,281],[726,371],[640,461],[554,371]];
  const chicken=at(0,8,.67,hen);
  function flock(n){
    return many(n,i=>at(640+((i%5)-(Math.min(n,5)-1)/2)*120,i<5?381:258,1,chicken));
  }
  function boardTerrain(){
    return rect(-950,-1200,3200,3200,0,'url(#grass)')+river+
      many(28,i=>`<g color="${i%3?'#fff':'#ffe05c'}">${use('flower',i%2?935+i*67%318:i*49%335,145+i*113%630,.75)}</g>`)+
      use('tree',152,352,1.02)+use('tree',1136,268,.86)+use('bush',123,683,.82)+use('bush',1057,593,.66);
  }
  function draw(){
    const {stage,count,target,used}=state();
    switch(stage){
      case 'boards':
        return at(51,424,.47,tractor())+beams+deck(count)+
          (count<boardCount?part(640,651,plank,boardSlots[count],'Lenta'):'');
      case 'rescue':
        return mud+at(213,453,1.17,car)+at(685,232,1,tractor())+
          (count?line('M385 466L722 467',14)+at(385,466,.65,hook):
            line('M722 467Q604 514 646 638',13)+hintRing(385,466,67)+
            part(646,661,hook,{x:385,y:466},'Lyno kablys',true,116));
      case 'animals':
        return use('wheel',426,444,.62)+use('wheel',855,444,.62)+box(290,159,700,269,26,'#904423')+
          box(313,181,654,232,16,'#ffe7ac')+flock(count)+box(282,408,716,56,13,red)+
          (count<target?hintRing(640,310,88):'')+
          many(target,i=>used.includes(i)?'':part(640+((i%5)-(Math.min(5,target)-1)/2)*177,
            i<5?596:731, chicken,{x:640,y:310},'Vištytė',true,135,i));
      case 'repair':
        return at(412,174,1.27,tractor(!!count,true))+
          (count?'':hintRing(586,481,147)+part(176,511,use('wheel',0,0,1.27),{x:586,y:481},'Naujas ratas',true,164));
      case 'bolts':
        return at(640,371,1.28,tire)+dot(640,371,150,ink)+dot(640,371,137,gold)+
          boltSpots.map(([x,y],i)=>used.includes(i)?at(x,y,1,dot(0,0,35,ink)+line('M-16 0L-4 14L18-13',9,'white')):
            button('bolt'+i,'Varžtas '+(i+1),x,y,dot(0,0,55,ink)+dot(0,0,47,'#d7efff')+line('M-24 0H24M0-24V24',13),'hint')).join('');
      case 'oil':
        return at(192,190,1.24,tractor())+dot(694,435,49,ink)+
          (count?at(694,435,1,can):hintRing(694,435,59)+part(1057,565,at(0,0,1.42,can),{x:694,y:435},'Alyvos indas',true,114));
    }
  }
  function drop(piece){
    const {stage,count,target}=state();
    const next=transitions.drop[stage];
    if(!next)return false;
    const total=stage==='boards'?boardCount:stage==='animals'?target:1;
    effect(stage==='oil'?'spray':'bolt');
    const counting=stage==='animals'||stage==='boards';
    advance(counting&&count<state().choices?'f'+(count+1):15,piece.source);
    if(count+1===total)later((config.quiz&&transitions.quiz[stage])||next,900);
    return true;
  }
  function tighten(i){
    const {count,used}=state();
    if(used.includes(i))return;
    effect('bolt');
    advance(count>=state().choices?15:'m'+(count+1),i);
    if(count===boltSpots.length-1)later(transitions.bolts,850);
  }
  function vehicle(effects){
    const {stage,target}=state();
    if(stage==='cross')return tractor()+effects;
    if(stage==='tow')return at(94,206,.61,at(0,92,.94,car)+line('M137 98H332',14)+at(281,-157,1,tractor()+effects));
    const cargo=stage==='bridge'?many(boardCount,i=>box(-398,40-i*30,347,31,5,'#ffb84c')):
      at(-545,-135,.5,flock(target));
    return at(259,108,.68,customTractor('green',0,0,true)+cargo+effects);
  }
  function road(){
    const {stage}=state();
    if(stage==='cross')return at(0,179,1,'<clipPath id="banks"><rect x="0" y="215" width="1280" height="700"/></clipPath><g clip-path="url(#banks)">'+river+'</g>'+bridge);
    if(stage==='tow')return at(-72,-2,1,mud);
    if(stage==='deliver')return use('barn',950,487,.95);
    return '';
  }
  return {titles,icons,routes:transitions.drive,tapStages:Object.keys(transitions.drop),afterQuiz,
    draw,drop,tighten,vehicle,road,boardTerrain,chicken};
};
