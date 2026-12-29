window.Farm = (() => {
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const at=(x,y,k,content)=>`<g transform="translate(${x} ${y}) scale(${k})">${content}</g>`;
  const use=(id,x=0,y=0,k=1)=>at(x,y,k,`<use href="#${id}"/>`);
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const grad=(id,...colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const ring=(n,shape)=>many(n,i=>`<g transform="rotate(${i*360/n})">${shape}</g>`);
  const ink='#183649';
  const eye=`${dot(0,0,16,ink)}${dot(-4,-6,6,'white')}${dot(6,5,3,'#7798a8')}`;
  const defs=`<defs>
    ${grad('sky','#54c9ff','#88e1ff','#fffde0')}
    ${grad('grass','#bbec4c','#8ed530','#59b926')}
    ${grad('road','#ffdf91','#f6b959')}
    ${grad('green','#e6ff72','#86dc20','#51b914','#229944')}
    ${grad('glass','#159ecb','#66e4ff','#dcfbff')}
    ${grad('tire','#455366','#212e40','#111c2c')}
    ${grad('gold','#fff982','#ffcf22','#ff9220')}
    ${grad('red','#ff7951','#ef4930','#ba302b')}
    ${grad('play','#b6fa49','#72d924','#41ba1b')}
    ${grad('milk','white','#fffdf3','#e5dcbd')}
    ${grad('pink','#ffbfad','#f98880')}
    ${grad('violet','#e2c6ff','#9552eb','#672cbd')}
    ${grad('turquoise','#a3ffec','#12d6ba','#008f93')}
    <g id="cloud"><path fill="#d9f6ff" d="M0 0Q-12-29 34-33Q45-92 103-59Q151-146 211-55Q274-69 275-22Q319-20 312 0Z"/>
    <path fill="white" d="M0 0Q7-36 49-24Q81-70 113-44Q152-125 206-41Q255-56 262-12Q292-24 312 0Q170 12 0 0"/></g>
    <g id="tree"><path d="M-11 0L-6-88H8L15 0" fill="#995329"/>
    <path fill="#218845" d="M0-202C-54-196-101-49-25-49C85-26 48-185 0-202"/>
    <path fill="url(#grass)" d="M0-202C-39-196-84-79-27-80C46-80 32-190 0-202"/>
    <ellipse cx="-18" cy="-155" rx="10" ry="23" transform="rotate(22 -18 -155)" fill="#d5ef59"/></g>
    <g id="bush">${many(6,i=>dot(i*35,-12-(i%3)*10,32+i%3*6,'#269446'))}
    ${many(6,i=>dot(i*35,-24-(i%3)*10,28+i%3*6,'url(#grass)'))}</g>
    <g id="fence" stroke="#ad642d" stroke-width="3">${rect(0,-54,120,15,3,'#ffe196')}${rect(0,-24,120,15,3,'#ffcd79')}
    <path d="M-10 0V-67L0-77L10-67V0Z" fill="#ffda91"/><path d="M-5-65V-8" stroke="#fff1bc" stroke-width="5"/></g>
    <g id="flower"><path d="M0 40Q7 17 0 0M3 32L-12 20M4 23L17 14" stroke="#308732" stroke-width="7" stroke-linecap="round"/>
    ${ring(7,`<ellipse cy="-11" ry="10" rx="6" fill="currentColor"/>`)}${dot(0,0,9,'#ffad18')}</g>
    <g id="barn">
      <path d="M0 0V-147L42-207L119-240L196-207L238-147V0Z" fill="url(#red)" stroke="#a73d2f" stroke-width="6"/>
      ${many(12,i=>rect(6+i*20,-143,6,137,3,'#bc352e'))}
      <path d="M-10-132L36-209L119-246L202-209L248-132" stroke="#263f59" stroke-width="24" fill="none" stroke-linejoin="round"/>
      <path d="M-9-124L39-200L119-237L199-200L247-124M4 0V-142H234V0" stroke="#fff3cd" stroke-width="10" fill="none"/>
      ${rect(52,-120,134,120,2,'#962d29')}${rect(89,-203,60,48,2,'#fffada')}${rect(96,-196,46,34,1,ink)}
      <path d="M119-198V-160M94-179H144M53 0V-118H185V0L53-118M53 0L185-118M119-118V0" stroke="#fff3cd" stroke-width="8" fill="none"/>
    </g>
    <g id="mill"><path d="M-64 0L-32-201H32L64 0" fill="url(#milk)"/><path fill="#f35132" d="M-52-191Q-34-241 0-250Q35-237 52-191Z"/>
    ${rect(-19,-55,38,61,17,'#7c4228')}${dot(0,-102,16,ink)}
    <g transform="translate(0 -178)"><g class="spin">${ring(4,`<path d="M0 0V-132H33L19-46H0" stroke="#9f6039" stroke-width="7" fill="#fffbda"/>`)}${dot(0,0,16,'#ba4724')}${dot(0,0,9,'#ffda48')}</g></g></g>
    <g id="wheel">
      <g class="wheel">
      ${dot(0,0,96,'#122031')}${ring(20,`<path d="M-16-86L-9-101H11L17-85" fill="#152233" stroke="#152233" stroke-width="6" stroke-linejoin="round"/>`)}
      ${dot(0,0,93,'url(#tire)')}${ring(20,`<path d="M-10-94L3-96L10-82L-4-86Z" fill="#546275"/>`)}
      ${dot(0,0,69,'#101c29')}${dot(0,0,61,'url(#gold)')}${dot(0,0,49,'#d57c13')}${dot(0,0,44,'#ffb813')}
      ${ring(6,dot(0,-33,6,'#61452d')+dot(0,-34,4,'#e1e9e9'))}${dot(0,0,22,'#ac601c')}${dot(0,-3,19,'url(#gold)')}
      </g>
    </g>
    <g id="hay" stroke="#c47916" stroke-width="4">
    ${rect(-64,-49,121,99,36,'url(#gold)')}
    <path d="M-33-46Q-65 0-33 47M-5-47Q-34 0-5 47" fill="none" stroke="#a76b21" stroke-width="7"/>
    <ellipse cx="22" rx="43" ry="50" fill="#ffe572"/>
    <path d="M22 0C37 10 34-22 16-14S1 27 24 26S56-11 35-27S-8-26-10 0S12 47 33 37" stroke="#f6ad23" stroke-width="7" fill="none"/>
    </g>
    <g id="cow">
      <path d="M63 150Q130 158 110 109" stroke="#593d31" stroke-width="6" fill="none"/>${dot(109,108,10,ink)}
      ${[-40,-12,32,60].map(x=>rect(x,165,23,55,10,'#eee4c9')+rect(x,205,23,17,6,ink)).join('')}
      ${rect(-51,104,144,90,44,'url(#milk)')}${dot(64,143,28,ink)}${dot(34,123,17,ink)}
      ${rect(-32,122,74,16,6,'#f14330')}${dot(0,142,14,'url(#gold)')}
      <g class="tilt">
      ${[-1,1].map(s=>`<g transform="scale(${s} 1)"><path d="M44 40Q85 1 114 38Q97 85 48 53" fill="${ink}"/><path d="M56 48Q94 26 103 41Q89 61 56 48" fill="#f89487"/><path d="M25 25Q57 17 54-7Q77 32 44 43" fill="#ffe8aa"/></g>`).join('')}
      ${rect(-70,9,140,119,55,'url(#milk)')}${dot(32,54,33,ink)}
      ${[-32,32].map(x=>dot(x,59,15,'white')+at(x,59,.72,eye)).join('')}
      <path d="M-23 23Q-42 9-17 8Q-28-14 3 6Q29-9 24 14L7 28" fill="white"/>
      ${rect(-62,77,124,58,29,'url(#pink)')}${dot(-26,96,7,'#a64a48')}${dot(26,96,7,'#a64a48')}
      <path d="M-14 112Q0 127 14 112" fill="none" stroke="#753836" stroke-width="5" stroke-linecap="round"/></g>
    </g>
  </defs>`;
  function landscape(){
    return defs+`
    ${rect(-900,-1200,3100,1600,0,'#54c9ff')}${rect(-900,0,3100,470,0,'url(#sky)')}
    ${use('cloud',-100,200,1.05)}${use('cloud',216,105,.57)}${use('cloud',940,146,.82)}${use('cloud',1130,232,.74)}
    <path d="M-900 400Q-300 124 200 330T940 294T2100 400V900H-900Z" fill="#73caa4"/>
    <path d="M-900 410Q-200 182 180 321T760 336T1300 331L2120 365V820H-900Z" fill="#a5da4d"/>
    ${many(35,i=>use('tree',i*72-610,392+(i%3)*10,.32+(i%5)*.065))}
    ${rect(-900,395,3100,540,0,'url(#grass)')}${rect(-900,930,3100,1200,0,'#59b926')}
    ${use('tree',43,429,1.19)}${use('tree',349,418,.83)}${use('barn',111,436,.91)}
    ${use('tree',1215,433,1.13)}${use('mill',1072,410,.78)}
    ${many(13,i=>use('bush',i*195-620,439+(i%3)*8,.83))}
    ${many(24,i=>use('fence',i*115.2-637,490,.96))}
    <path d="M-900 536Q-80 581 412 515Q838 455 1483 573L2110 550V695Q1356 632 899 703T-120 671L-900 750Z" fill="url(#road)"/>
    ${many(78,i=>`<ellipse cx="${(i*137)%1697-220}" cy="${552+(i*17)%121}" rx="${4+i%12}" ry="${2+i%4}" fill="${i%2?'#ffebac':'#df983e'}" opacity=".58"/>`)}
    ${many(85,i=>`<path d="M${(i*73)%1891-260} ${i%2?744+i%59:499+i%24}l-9-15 14 11 8-20 1 19 14-9-12 15Z" fill="#419d29" opacity=".68"/>`)}
    ${use('bush',-58,527,1.08)}${use('bush',1204,541,1.3)}
    ${use('bush',-110,805,1.98)}${use('bush',1090,830,2.4)}
    ${many(22,i=>`<g color="${['white','#ffdf29','#ff7865','white'][i%4]}">${use('flower',i<11?i*39:1280-(i-11)*39,715+(i*37)%86,.53+(i%5)*.2)}</g>`)}
    ${[42,99,1194,1249].map((x,i)=>`<g color="#ffdf29">${use('flower',x,465+i%2*34,1.2)}</g>`).join('')}`;
  }
  function tractor(rear=true,front=true){
    return `<ellipse cx="261" cy="334" rx="257" ry="24" fill="#984e20" opacity=".29"/>
    <g stroke="${ink}" stroke-width="8" stroke-linejoin="round">
    ${rect(31,204,482,71,17,'#415468')}
    ${rect(317,47,24,147,10,'#344e5b')}${rect(311,65,36,77,10,'#526575')}
    <path d="M65 190L86 46Q90 26 110 26H231Q258 25 262 48L288 176Z" fill="#239448"/>
    <path d="M88 155L104 50H239Q246 50 248 63L265 152Z" fill="url(#glass)"/>
    <g class="beacon">${rect(203,3,41,38,15,'url(#gold)')}</g>
    <path d="M67 49Q58 20 101 19L244 18Q277 18 279 49Z" fill="url(#green)"/>
    <path d="M176 154H412Q477 154 477 197V259H181Z" fill="url(#green)"/>
    <path d="M42 200C106 117 220 145 252 231L222 247L30 238Z" fill="url(#green)"/>
    ${rect(364,248,162,37,12,'#637889')}
    ${rect(456,177,36,41,14,'url(#gold)')}
    ${rect(247,260,76,19,7,'#68869a')}
    </g>
    <path d="M108 60H133L99 112ZM139 60H151L96 137Z" fill="white" opacity=".6"/>
    <path d="M89 31H243M251 165H415M67 184Q137 139 205 189" stroke="#edff94" stroke-width="6" stroke-linecap="round" fill="none"/>
    ${rect(321,77,6,51,3,'#99adbb')}
    ${rect(252,182,89,13,6,'url(#gold)')}
    ${many(4,i=>rect(264+16*i,203,9,30,4,'#14643c'))}
    <g class="blink">${[158,216].map(x=>dot(x,91,26,'white')+at(x+5,92,1.12,eye)).join('')}</g>
    <path d="M166 124Q190 132 213 121Q192 160 166 124" fill="white" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
    ${rear?use('wheel',137,242):dot(137,242,102,'#16334488')}
    ${front?use('wheel',412,266,.77):dot(412,266,77,'#16334488')}`;
  }
  return {at,use,dot,rect,many,landscape,tractor};
})();
