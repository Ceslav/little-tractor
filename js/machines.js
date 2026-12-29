// All large vehicles use a 560 × 340 drawing area with wheels on the same baseline.
(() => {
  const {at,use,rect,dot,many,bucket}=window.Farm;
  const ink='#213d57', gold='url(#gold)', red='url(#red)', glass='url(#glass)';
  const box=(x,y,w,h,r,c)=>rect(x,y,w,h,r,ink)+rect(x+7,y+7,w-14,h-14,Math.max(1,r-5),c);
  const path=(d,c,w=7)=>`<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const face=()=>`<g class="blink">${[0,50].map(x=>dot(x,0,22,'white')+dot(x+4,0,14,ink)+dot(x, -6,5,'white')).join('')}</g>`+path('M6 29Q27 40 51 24Q39 65 6 29','white',5);
  const cab=box(-76,-78,152,162,28,glass)+box(-87,-95,174,32,14,gold)+at(-24,-16,1,face());
  const tracks=box(-172,-45,344,90,44,ink)+many(6,i=>dot(-137+i*55,0,25,'#537089')+dot(-137+i*55,0,16,gold));
  const arm=path('M-108 92L-33-83Q-20-106 5-89L114-1L93 20L-9-48L-55 105Z',gold)+
    path('M-62 55L-21-60M9-56L80-3','none',11)+dot(-13,-70,11,'white');
  const scoop=path('M-31-31L15-50Q59-18 29 24Q-2 57-58 28L-19 4Z',gold)+dot(-5,-19,10,ink);
  const parts=[
    {x:201,y:296,art:tracks,label:'Vikšrai'},
    {x:184,y:114,art:cab,label:'Kabina'},
    {x:370,y:102,art:arm,label:'Strėlė'},
    {x:488,y:146,art:scoop,label:'Kaušas'}
  ];
  const chassis=box(46,189,304,80,27,gold)+many(4,i=>rect(68+i*22,210,12,36,6,ink));
  function excavator(full=false){
    return chassis+parts.map(({x,y,art},i)=>at(x,y+(i>=2&&!full?75:0),1,
      (i===3&&full?dot(-9,6,30,'#dc8933'):'')+art)).join('');
  }
  function truck(load=0,tilt=false,fire=false){
    const body=fire?box(8,102,320,139,14,red)+box(28,122,184,100,9,'#f3f5ef')+dot(268,175,42,ink)+dot(268,175,28,'white')+
      at(35,55,1,box(-35,-20,485,39,9,'#dadfea')+many(11,i=>rect(-20+42*i,-12,28,23,3,ink)))+dot(418,26,18,glass):
      `<g class="${tilt?'tip':''}">${many(load,i=>dot(70+i*80,110,56,'#e39732'))}
      ${path('M5 89H278L298 51H349L314 226H47Z',gold)}
      ${many(5,i=>rect(54+i*49,115,22,82,8,'#ce771c'))}</g>`;
    return box(25,206,520,65,21,ink)+box(342,48,172,198,26,red)+box(355,62,148,117,20,glass)+
      at(402,110,.97,face())+box(465,174,89,61,17,red)+dot(538,199,13,'#fff78c')+body+
      [98,241,451].map(x=>use('wheel',x,269,.7)).join('');
  }
  function combine(){
    return box(0,83,302,159,25,'url(#green)')+box(23,43,222,70,19,gold)+at(340,107,1,cab)+
      box(75,177,390,77,18,'url(#green)')+many(5,i=>rect(29+i*35,115,17,52,7,ink))+
      use('wheel',98,277,.62)+use('wheel',331,244,.94)+path('M396 248L554 277V313H415Z',red)+
      at(490,245,1,`<g class="spin">${dot(0,0,70,ink)}${dot(0,0,61,red)}${many(6,i=>`<g transform="rotate(${60*i})">${rect(-6,-62,12,62,4,ink)}</g>`)}${dot(0,0,15,gold)}</g>`);
  }
  const roller=at(174,122,1,cab)+box(24,192,456,72,16,gold)+use('wheel',130,264,.74)+
    dot(401,250,93,ink)+dot(401,250,83,'#b1c9d2')+dot(401,250,46,'#638095')+dot(401,250,18,gold);
  const cart=box(-346,160,343,39,8,ink)+box(-402,69,348,118,15,red)+
    many(4,i=>rect(-377+i*82,89,41,74,8,'#a93228'))+use('wheel',-228,249,.91);
  function customTractor(color,wheels,attachment,trailer,flag=false){
    const tires=[gold,red,glass,'url(#milk)','url(#violet)'];
    const tool=['',bucket(),path('M0 0H43L60 66L163 76L57 96L28 21H0Z','#93acb6'),
      path('M0 0H53V-28H104Q66 55 145 88H52V26H0Z',red)][attachment];
    return (trailer?cart:'')+window.Farm.tractor(false,false).replaceAll('url(#green)',`url(#${color})`)+
      [[137,242,1],[412,266,.77]].map(([x,y,k])=>at(x,y,k,use('wheel')+dot(0,0,58,tires[wheels])+dot(0,0,29,ink)+dot(0,0,20,'#d7e7ed'))).join('')+
      at(485,231,.89,tool)+(flag?path('M93 41V-47H-5L23-14L-5 14H93Z',gold)+dot(58,-16,16,red):'');
  }
  const houseParts=[
    {name:'base',label:'Pamatas',n:3,y:151,space:151,art:box(-75,-24,150,48,9,'#93a9b5')},
    {name:'wall',label:'Siena',n:4,y:18,space:105,art:box(-54,-112,108,224,6,'#ffe497')},
    {name:'window',label:'Langas',n:2,y:6,space:272,art:box(-49,-57,98,114,10,glass)+rect(-5,-52,10,102,1,'white')+rect(-43,-9,86,10,1,'white')},
    {name:'door',label:'Durys',n:1,y:54,space:0,art:box(-47,-76,94,152,13,'#ab5933')+dot(24,8,7,gold)},
    {name:'roof',label:'Stogas',n:1,y:-147,space:0,art:path('M-248 61L0-69L248 61Z',red)+dot(0,16,24,ink)+dot(0,16,16,gold)}
  ];
  function house(night=false){
    return houseParts.map(p=>many(p.n,i=>at((i-(p.n-1)/2)*p.space,p.y,1,p.art))).join('').replaceAll(glass,night?gold:glass)+
      at(-72,110,1,rect(-15,-9,31,42,12,'#df533e')+dot(0,-29,22,'#ffb075')+dot(-7,-30,3,ink)+dot(7,-30,3,ink)+rect(-24,-55,48,14,7,ink));
  }
  const apple=yellow=>path('M0-40C-62-78-74-4-38 38Q-23 54 0 46Q22 54 38 38C75-6 59-76 0-40Z',yellow?gold:red,5)+
    path('M0-29Q-9-61 8-69','none',8)+path('M0-49Q19-87 47-66Q35-40 0-49','#91d827',4)+dot(-27,-22,10,'#fff9')+(yellow?path('M-16 13L0-10L16 13Z','white',3):dot(0,5,14,ink)+dot(0,5,11,'white'));
  const wheat=many(6,i=>at((i%3)*28-28,Math.floor(i/3)*28,.9,rect(-3,-35,7,100,3,'#ac6716')+many(4,j=>at(0,-58+j*16,1,path('M0 6Q-18 0-13-16Q0-13 0 6Q0-13 13-16Q18 0 0 6',gold,2)))));
  Object.assign(window.Farm,{box,path,parts,chassis,excavator,truck,combine,roller,customTractor,houseParts,house,apple,wheat});
})();
