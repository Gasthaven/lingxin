export function createArticleIllustration(article, variant='hero') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 720 300');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', article.title + '主题插画');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.style.width = '100%'; svg.style.height = '100%'; svg.style.display = 'block';
  const palettes = {
    sleep:['#F1EDE4','#D8C9B6','#9D8F9E','#E3C98D'],conversation:['#F1EEE5','#C2D2C0','#8C9F8A','#D8B99B'],
    waves:['#EEF0E8','#B7C9BC','#819F94','#D7BD9B'],sprout:['#F0EEE4','#C5D2B6','#789273','#D7B58C'],
    doorway:['#F0EDE5','#D7C8B5','#8A9B8A','#E0C58C'],notebook:['#F2EEE6','#D6C6AF','#899B91','#C99F8A'],
    two_chairs:['#F2EDE7','#D8BDA9','#8D9C8B','#C7B5C9'],lamp:['#F1EEE7','#D9C9A9','#879589','#C99D83'],
    storm:['#EEEDE8','#AEBDB7','#7C9290','#D4AF8E'],mirror:['#F1EEE7','#D7C7B8','#91A294','#C5A2A8'],
    mask:['#F0EDE7','#D7C4B6','#899B91','#C7A5A4'],window:['#F0EEE7','#C7D0C5','#879A8C','#E4C991'],
    walking:['#F0EEE4','#BED0B8','#829B80','#D8AF84'],
    home:['#F1EEE6','#D7C5B2','#8C9B88','#D9B58F'],
    network:['#F0EEE8','#C5D3CC','#7F9A91','#D6BBA0'],
    support:['#F3EEE8','#D8C7B8','#8D9B91','#C8B4A4'],
    loop:['#F0EEE8','#C8D2C8','#7F948B','#D8B99A']
  };
  const p=palettes[article.visual]||palettes.sprout;
  const add=(tag,attrs,parent=svg)=>{const n=document.createElementNS(ns,tag);Object.entries(attrs||{}).forEach(([k,v])=>n.setAttribute(k,String(v)));parent.appendChild(n);return n;};
  const path=(d,stroke=p[2],width=5,fill='none',extra={})=>add('path',{d,fill,stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',...extra});
  const circle=(cx,cy,r,fill,stroke='none',width=0)=>add('circle',{cx,cy,r,fill,stroke,'stroke-width':width});
  const rect=(x,y,w,h,rx,fill,stroke='none',sw=0)=>add('rect',{x,y,width:w,height:h,rx,fill,stroke,'stroke-width':sw});
  const line=(x1,y1,x2,y2,stroke=p[2],width=4)=>add('line',{x1,y1,x2,y2,stroke,'stroke-width':width,'stroke-linecap':'round'});
  rect(0,0,720,300,28,p[0]);circle(605,68,92,p[1]).setAttribute('opacity','.30');circle(92,250,74,p[3]).setAttribute('opacity','.18');
  [0,1,2,3,4].forEach(i=>circle(520+i*22,36+(i%2)*12,3,p[2]).setAttribute('opacity','.48'));
  switch(article.visual){
    case 'sleep':
      rect(230,34,270,190,20,'#E7E0D6',p[2],4);rect(244,48,242,162,13,'#D6D8D0');circle(415,97,40,p[3]);circle(431,82,36,'#D6D8D0');
      [0,1,2,3,4].forEach(i=>{const x=284+i*34;path('M'+x+' 77 l0 12 m-6 -6 h12',p[2],2.5);});
      rect(140,198,438,42,16,p[1]);rect(185,174,105,39,13,'#F5F1E8');path('M140 219 Q260 250 370 220 T578 219',p[2],4);break;
    case 'conversation':
      rect(116,72,220,126,25,'#F8F5EE',p[2],4);path('M162 198 l-15 26 42 -26',p[2],4,'#F8F5EE');
      rect(390,94,205,115,24,p[1],p[2],4);path('M540 209 l22 24 -2 -25',p[2],4,p[1]);
      line(160,112,288,112);line(160,145,266,145);line(430,132,550,132);line(430,164,520,164);path('M350 232 q18 -44 36 0',p[3],5);circle(368,222,7,p[3]);break;
    case 'waves':
      path('M75 185 C150 70 220 270 300 150 S450 65 510 150 S630 250 680 120',p[2],8);path('M74 220 C150 105 220 300 310 188 S445 110 518 188 S620 255 680 165',p[1],13);
      circle(350,125,42,p[3]);circle(350,125,25,'#F7F3EA');path('M333 126 q17 -28 34 0 q-17 27 -34 0',p[2],3);break;
    case 'sprout':
      path('M360 240 Q350 170 365 93',p[2],7);path('M362 160 Q285 110 260 147 Q292 194 362 160',p[1],5,p[1]);path('M365 125 Q422 62 470 97 Q448 158 365 125',p[2],5,p[1]);
      path('M352 240 Q275 228 210 243 M352 240 Q442 221 520 242',p[2],5);path('M300 246 Q360 266 430 246',p[3],7);circle(545,83,23,p[3]).setAttribute('opacity','.65');break;
    case 'doorway':
      path('M250 244 V104 Q250 48 360 48 Q470 48 470 104 V244',p[2],7);path('M278 244 V112 Q278 78 360 78 Q442 78 442 112 V244',p[1],6);
      circle(365,142,19,p[3]);path('M365 164 V218 M365 184 l-24 22 M365 184 l27 15 M365 218 l-20 29 M365 218 l22 29',p[2],6);path('M175 248 H540',p[2],4);break;
    case 'notebook':
      rect(202,58,316,190,14,'#F8F5EE',p[2],4);line(360,66,360,240,p[2],3);[0,1,2,3].forEach(i=>{line(232,100+i*31,325,100+i*31,p[1],4);line(394,100+i*31,486,100+i*31,p[1],4);});
      path('M390 210 C418 160 447 248 472 175 S515 158 492 120',p[3],7);circle(493,119,8,p[3]);break;
    case 'two_chairs':
      rect(174,138,126,71,25,p[1],p[2],4);rect(174,198,18,43,7,p[2]);rect(282,198,18,43,7,p[2]);rect(420,138,126,71,25,'#E5D9D0',p[2],4);rect(420,198,18,43,7,p[2]);rect(528,198,18,43,7,p[2]);circle(360,104,26,p[3]);path('M330 242 Q360 220 390 242',p[2],4);break;
    case 'lamp':
      path('M230 214 L490 214',p[2],5);path('M350 211 V110 L315 76 H405 L370 110',p[2],6);path('M324 77 Q360 34 396 77',p[3],7);path('M340 120 Q360 136 380 120',p[1],6);rect(190,220,130,20,8,p[1]);rect(400,220,130,20,8,p[2]);break;
    case 'storm':
      path('M240 155 Q218 98 280 88 Q310 37 365 72 Q420 43 448 94 Q508 96 488 157 Z',p[2],5,p[1]);path('M366 155 l-24 43 h28 l-18 42',p[3],8);
      path('M210 242 Q300 220 390 242 T550 242',p[1],7);circle(545,78,30,p[3]).setAttribute('opacity','.72');break;
    case 'mirror':
      rect(280,34,160,228,76,'#E8E2D9',p[2],5);rect(296,50,128,196,62,'#D9E2D9');circle(360,112,28,p[3]);path('M310 218 Q316 156 360 156 Q404 156 410 218',p[2],6);
      circle(530,100,8,p[1]);circle(555,130,5,p[2]);circle(510,150,4,p[3]);break;
    case 'mask':
      path('M270 75 Q360 28 450 75 V158 Q360 235 270 158 Z',p[2],5,'#F8F5EE');path('M305 120 Q330 95 350 120 M370 120 Q390 95 415 120',p[2],5);
      path('M322 168 Q360 192 398 168',p[3],5);path('M210 238 Q250 190 280 238 M440 238 Q470 190 510 238',p[1],7);break;
    case 'window':
      rect(245,35,230,222,15,'#E7E5DC',p[2],5);rect(260,50,200,192,8,'#D8E3DD');line(360,50,360,242,p[2],5);line(260,146,460,146,p[2],5);
      circle(410,92,24,p[3]);path('M275 210 Q315 165 350 210 T430 210',p[2],5);break;
    case 'walking':
      path('M60 246 Q180 112 300 220 Q400 100 520 205 Q610 142 690 230',p[1],10);path('M100 258 H640',p[2],4);circle(358,105,18,p[3]);
      path('M358 125 L342 177 L382 202 M346 163 L309 185 M350 176 L326 224 M380 202 L410 229',p[2],7);path('M341 143 L395 154',p[2],6);break;
    case 'home':
      path('M210 142 L360 52 L510 142',p[2],7);
      rect(238,139,244,105,9,'#F8F5EE',p[2],5);
      rect(276,166,52,48,7,p[1],p[2],3);rect(390,166,52,48,7,p[1],p[2],3);
      rect(337,184,46,60,4,p[3],p[2],3);
      path('M176 248 Q360 228 544 248',p[1],7);
      circle(560,100,22,p[3]);path('M560 123 V196 M560 151 l-20 18 M560 151 l20 18',p[2],5);
      break;
    case 'network':
      line(360,148,230,82,p[1],7);line(360,148,495,82,p[1],7);line(360,148,360,238,p[1],7);
      circle(230,82,42,'#F8F5EE',p[2],5);circle(495,82,42,'#F8F5EE',p[2],5);circle(360,238,42,'#F8F5EE',p[2],5);
      circle(230,72,10,p[3]);path('M204 105 Q230 82 256 105',p[2],4);
      circle(495,72,10,p[3]);path('M469 105 Q495 82 521 105',p[2],4);
      circle(360,228,10,p[3]);path('M334 261 Q360 238 386 261',p[2],4);
      circle(360,148,30,p[3]);circle(360,148,11,'#F8F5EE');
      break;
    case 'support':
      path('M190 220 Q190 150 250 150 H320 Q345 150 345 180 V230',p[2],5,'#E8E3DA');
      path('M530 220 Q530 150 470 150 H400 Q375 150 375 180 V230',p[2],5,'#E8E3DA');
      rect(325,190,70,44,12,p[1],p[2],4);
      circle(265,102,25,p[3]);circle(455,102,25,p[3]);
      path('M228 145 Q265 122 302 145 M418 145 Q455 122 492 145',p[2],6);
      path('M325 168 Q360 140 395 168',p[3],5);
      path('M190 240 H530',p[2],4);
      break;
    case 'loop':
      path('M470 130 C530 60 600 155 548 212 C510 255 420 250 376 214 C315 164 328 78 392 64 C446 52 475 87 470 130',p[2],8);
      path('M448 128 C430 97 385 114 390 155 C395 192 442 196 464 173',p[1],7);
      circle(435,152,18,p[3]);circle(435,152,7,'#F8F5EE');
      [0,1,2,3,4,5].forEach(i=>circle(265+i*22,70+(i%2)*12,3,p[2]).setAttribute('opacity','.55'));
      break;
  }
  return svg;
}
