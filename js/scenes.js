(() => {
  const {many,at,use,rect,dot}=window.Farm;
  const steel='#294866';
  const bay=wash=>`
    ${rect(-900,-1200,3100,3000,0,wash?'#78d9ee':'#84adc1')}
    ${many(15,i=>rect(-900,44*i,3100,4,0,'#ffffff55'))}
    ${rect(-900,520,3100,1600,0,wash?'#9eeaf6':'#acc7d6')}
    ${many(17,i=>`<path d="M640 190L${i*216-1088} 960" stroke="#fff5" stroke-width="5"/>`)}
    ${rect(278,84,724,456,24,steel)}
    ${rect(305,106,670,414,8,wash?'url(#glass)':'#57778c')}
    ${many(8,i=>rect(305,115+i*50,670,7,3,'#ffffff44'))}
    ${[278,960].map(x=>rect(x,120,42,405,6,'#ffd44a')+many(6,i=>at(x,140+i*65,1,`<path d="M0 0L42 18V46L0 28Z" fill="${steel}"/>`))).join('')}
    ${wash?many(42,i=>at(i*173%1360,180+i*37%580,.6+i%4*.32,`<g class="bob"><circle r="26" fill="#ffffff38" stroke="white" stroke-width="3"/>${dot(-9,-12,6,'white')}</g>`)):
    [38,1031].map(x=>at(x,156,1,`${rect(0,0,211,182,15,steel)}
      ${many(3,i=>at(42+i*63,48,1,`${rect(-10,0,20,104,10,'#ceddec')}${dot(0,0,22,'#ceddec')}${rect(-11,-28,22,32,8,steel)}${dot(0,89,6,steel)}`))}
      ${rect(0,212,211,150,12,'url(#red)')}${many(3,i=>rect(22,231+i*45,167,11,5,'#fff4bf'))}`)).join('')}`;
  function background(stage){
    if(['wheels','fleet'].includes(stage))return bay(false);
    if(['wash','brush','rinse'].includes(stage))return bay(true);
    if(['fuel','hose'].includes(stage))return `
      ${[122,1090].map(x=>rect(x,206,62,381,9,'#49647a')+rect(x,208,38,372,5,'#e1f3fc')).join('')}
      ${rect(48,142,1184,94,22,'url(#red)')}${rect(48,188,1184,22,6,'#ffe390')}
      ${rect(-900,563,3100,500,0,'#94b1bf')}${many(14,i=>rect(-300+i*150,739,100,14,6,'#fff6b8'))}`;
    if(stage==='drive')return `<g id="trees">${many(12,i=>use('tree',i*265,482,.88+i%3*.23))}${use('cow',1010,294,.8)}${use('cow',1750,293,.8)}</g>`;
    if(['load','quiz'].includes(stage))return `${rect(-900,326,3100,550,0,'url(#road)')}
      ${many(110,i=>at(i*101%1900-300,326+i%6*15,1,`<path d="M0 69V0M0 34L-13 12M0 46L15 25" stroke="#d99718" stroke-linecap="round" stroke-width="10"/>`))}
      ${many(5,i=>rect(-900,460+i*71,3100,10,5,'#ffe89d'))}`;
    if(stage==='feed')return `${use('barn',32,480,1.35)}${many(10,i=>use('fence',337+120*i,476))}`;
    return '';
  }
  function bucket(){
    return `<path d="M0 0L125 80H211Q163 74 144 11L110 0L125 80Z" stroke="${steel}" stroke-width="15" fill="#ffb22b" stroke-linejoin="round"/>
    <path d="M0 0L110 53" stroke="#ffd530" stroke-width="18"/>${dot(0,0,18,steel)}${dot(0,0,9,'#dae9ec')}`;
  }
  const smoke=many(3,i=>`<circle class="smoke" cx="329" cy="48" r="13" fill="#e2ecf2" style="animation-delay:${i*.45}s"/>`);
  const hand=`<g class="point"><path d="M-7 58L-27 28Q-33 10-17 17L-8 26V-4Q0-22 9-4V14Q19 7 26 17Q40 13 43 26Q57 26 50 46L42 66H-2Z" fill="#fffdf5" stroke="${steel}" stroke-width="5"/>${rect(-9,57,58,18,8,'#ffb521')}</g>`;
  const splash=()=>many(22,i=>`<circle class="spray" style="--dx:${Math.sin(i)*140}px;--dy:${Math.cos(i)*128}px" r="${4+i%10}" fill="${i%2?'#75ebff':'white'}" stroke="#3da7dc"/>`);
  Object.assign(window.Farm,{background,bucket,smoke,hand,splash});
})();
