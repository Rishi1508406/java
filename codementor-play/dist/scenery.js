'use strict';
// Vector scenery and sprites. All coordinates are relative to an 800 × 434 board.
const scenery=(()=>{
const palettes=[
 ['#70d3f5','#fff7c8','#81cbd1','#60b6b0','#399e86','#1b8272','#10605b','#50d5d1','#148ea2','#ade548','#51b94e','#ffd644'],
 ['#8989ea','#f9dbf6','#b0a9e1','#938fd5','#7673b5','#514c99','#353a71','#99cbff','#5a80c3','#c5feff','#5fbfd2','#ffe99a'],
 ['#ff9f74','#ffefae','#f4b489','#e88772','#b66577','#884571','#513469','#ffbf80','#b35379','#f5d660','#de8c35','#fff4bc']
];
const pip='<g id="pip-idle">'+
 '<g id="pip-tail"><path d="M-8 -8Q-52 6 -63 -46Q-50 -39 -44 -43Q-23 -50 -11 -22Z" fill="#c74719"/><path d="M-13 -14Q-48 -3 -63 -46C-42 -35 -40 -58 -21 -34L-9 -19Z" fill="#f5741e"/><path d="M-63 -46Q-52 -40 -40 -44L-42 -35L-35 -35L-42 -26L-40 -20Q-56 -25 -63 -46" fill="#fff6d9"/></g>'+
 '<path fill="#64332a" d="M-20 -12h14l1 11q-7 3 -16 0zM5 -14h11l6 10q2 5 -15 4z"/>'+
 '<path fill="#e65813" d="M-18 -41Q-29 -11 -17 -6L15 -6Q22 -18 10 -42Z"/><path fill="#fff0cc" d="M7 -37Q-5 -21 3 -9H16L14 -29Z"/>'+
 '<path d="M-16 -43L-37 -36L-25 -32L-28 -25L-8 -33Z" fill="#146580"/><path fill="#13acb0" d="M-22 -47L18 -40L17 -32Q-2 -26 -22 -36Z"/>'+
 '<path d="M-27 -60L-30 -98Q-27 -103 -4 -83Q6 -86 17 -82Q37 -107 38 -94L35 -61L43 -50Q32 -34 5 -34Q-24 -34 -36 -51Z" fill="#c9501d"/>'+
 '<path d="M-26 -57L-28 -96L-5 -80Q6 -85 19 -79L36 -95L33 -60L42 -53Q24 -33 5 -36Q-22 -36 -34 -52Z" fill="#ff8524"/>'+
 '<path d="M-23 -87L-10 -76L-21 -69ZM31 -86L30 -69L22 -75Z" fill="#753735"/>'+
 '<path d="M-33 -52Q-19 -62 -5 -54Q7 -47 12 -48Q24 -61 40 -54Q32 -37 9 -36Q-20 -36 -33 -52Z" fill="#fff5d8"/>'+
 '<g fill="#352427"><ellipse cx="-5" cy="-59" rx="4.4" ry="6"/><ellipse cx="26" cy="-60" rx="4.1" ry="5.8"/><path d="M7 -52Q12 -55 18 -52Q16 -45 12 -46Z"/></g>'+
 '<g fill="#fff"><circle cx="-4" cy="-61" r="1.6"/><circle cx="27" cy="-62" r="1.6"/></g><path d="M8 -44Q12 -41 15 -45" fill="none" stroke="#804032" stroke-width="1.7" stroke-linecap="round"/>'+
 '<g fill="#ffa879"><ellipse cx="-15" cy="-51" rx="5" ry="2.4"/><ellipse cx="32" cy="-52" rx="4" ry="2"/></g></g>';
const star='M0 -11L3 -4L11 -3L5 2L7 10L0 6L-7 10L-5 2L-11 -3L-3 -4Z';
function coin(x,y,i,scale){
 return '<g transform="translate('+x+' '+y+') scale('+scale+')" id="gold-'+i+'"><g class="pip-coin" style="animation-delay:-'+i*.37+'s"><circle r="28" fill="#ffea73" opacity=".23"/><circle r="21" cy="2" fill="#c57218"/><circle r="20" fill="#fff58c" stroke="#e6a023" stroke-width="2.4"/><circle r="16.8" fill="#ffc821"/><circle r="13" fill="#efa211" stroke="#ffe14d" stroke-width="1.6"/><path d="'+star+'" fill="#fff68d"/><path d="M14 -16l3 -9 2 8 8 3 -8 2 -3 9 -2 -8 -8 -3Z" fill="white"/></g></g>';
}
function flag(x,scale,zero){
 return '<g transform="translate('+(x+(zero?28:-10)*scale)+' 287) scale('+scale+')"><path d="M0 0V-110" stroke="#85412b" stroke-width="7" stroke-linecap="round"/><path d="M-1 0V-109" stroke="#e8aa5f" stroke-width="3"/><circle cy="-111" r="7" fill="#ffca3c" stroke="#b8791e" stroke-width="2"/><g id="pip-flag"><path d="M2 -103C29 -118 42 -86 68 -102L57 -79L68 -61C44 -46 28 -76 2 -61Z" fill="#df452b"/><path d="M2 -103C29 -118 42 -86 68 -102L55 -82L63 -66C39 -58 24 -81 2 -66Z" fill="#ff6138"/><path d="'+star+'" transform="translate(27 -82) rotate(12) scale(1.2)" fill="#fff6cd"/></g><path d="M-12 1L-10 -8L0 -13L9 -10L14 1Z" fill="#866752"/></g>';
}
function board(c,chapter){
 const [sky,haze,far,hills,woods,pine,deep,river,water,grass,sod,sun]=palettes[chapter];
 let seed=37;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const grad=(id,a,b)=>'<linearGradient id="pip-'+id+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
 let s='<svg viewBox="0 0 800 434" role="img" aria-label="Pip starts at zero. Flag at '+c.goal+'. Coins on '+(c.coins.join(', ')||'no tiles')+'. Gaps on '+(c.holes.join(', ')||'no tiles')+'." xmlns="http://www.w3.org/2000/svg"><defs>'+
 grad('sky',sky,haze)+grad('water',river,water)+grad('hill',far,haze)+
 '<g id="pine"><path d="M-3 0L-2 -65H2L3 0Z"/><path d="M0 -100L-18 -62L-10 -64L-26 -38L-14 -41L-32 -12L0 -19L32 -12L14 -41L26 -38L10 -64L18 -62Z"/><path d="M0 -100L-18 -62L-10 -64L-26 -38L-14 -41L-32 -12L0 -19L-5 -26L0 -24L-4 -43L1 -41L-2 -63L1 -61Z" fill="#daffb5" opacity=".13"/></g>'+
 '<path id="cloud" d="M0 0Q3 -12 22 -12Q29 -40 57 -30Q79 -64 112 -38Q125 -32 127 -19Q145 -26 155 -10Q178 -12 182 0Z"/>'+
 '</defs><path fill="url(#pip-sky)" d="M0 0H800V265H0Z"/>';
 const path=(fill,d,opacity=1)=>'<path fill="'+fill+'" d="'+d+'" opacity="'+opacity+'"/>';
 const tree=(x,y,size,col)=>'<use href="#pine" transform="translate('+x+' '+y+') scale('+size+')" fill="'+col+'"/>';
 for(const r of [73,55,39])s+='<circle cx="555" cy="97" r="'+r+'" fill="'+(r===39?sun:'#fffaca')+'" opacity="'+(r===39?1:.29)+'"/>';
 for(const [x,y,z] of [[-23,118,.76],[166,76,.56],[432,131,.84],[616,94,1.16],[296,145,.43]])s+='<use href="#cloud" fill="#fffeeb" opacity=".88" transform="translate('+x+' '+y+') scale('+z+')"/>';
 for(const [x,y,z] of [[342,74,.8],[367,60,.58],[390,78,.46]])s+='<path d="M-12 -5Q-3 -5 0 1Q7 -6 14 -4" stroke="'+deep+'" opacity=".65" stroke-width="3" stroke-linecap="round" fill="none" transform="translate('+x+' '+y+') scale('+z+')"/>';
 s+=path('url(#pip-hill)','M-10 194L135 86L214 164L265 111L397 212L502 145L537 164L645 107L824 196V275H-10Z');
 s+=path('#fffeed','M96 115L135 86L167 118L143 112L139 119L126 108ZM236 142L265 111L309 145L276 133L262 144L252 133ZM592 135L645 107L696 133L658 126L642 135L633 125Z',.91);
 s+=path(hills,'M-10 177L73 143L153 198L197 172L247 184L348 106L450 191L525 173L591 196L716 132L807 167V263H-10Z');
 s+=path(far,'M348 106L368 168L356 159L399 214L465 204Z');
 s+=path('#fffbed','M304 140L348 106L396 146L369 138L360 149L346 130L332 145L326 135Z');
 s+=path(woods,'M0 129Q98 129 224 216Q290 235 357 209Q411 192 485 212Q563 229 640 172Q751 131 801 141V260H0Z');
 for(let i=0;i<65;i++){
   const x=i*13,y=238-46*Math.pow((x-400)/400,2)+Math.sin(i/4)*8;
   s+=tree(x,y,.21+rand()*.34,woods);
 }
 s+=path(pine,'M0 162Q120 179 219 226Q260 249 392 240Q525 249 666 201L802 148V268H0Z');
 for(let i=0;i<43;i++){
   const x=i*20,d=Math.abs(x-420)/420;
   s+=tree(x,256-25*d,.1+rand()*.42+d*d*.68,pine);
 }
 s+=path('url(#pip-water)','M0 248H800V434H0Z');
 for(let i=0;i<104;i++){
   const x=rand()*800,y=249+rand()*184;
   s+=path(i%3===0?deep:'#fffbd5','M'+x+' '+y+'l'+(7+rand()*75)+' 0 -8 '+(1+rand()*3)+'h-36Z',.1+rand()*.32);
 }
 for(const side of [0,1]){
   s+='<g transform="translate('+(side*800)+' 0) scale('+(side?-1:1)+' 1)">';
   s+=path(deep,'M0 185Q34 198 54 236Q104 226 141 266H0Z')+tree(8,246,1.76,deep)+tree(69,257,1.06,deep)+tree(117,268,.54,deep);
   s+=path(woods,'M0 269Q60 257 158 269L139 273H0Z');
   s+='</g>';
 }
 const n=Math.max(c.goal,5),dx=640/n,origin=c.goal<5?400-c.goal*dx/2:80;
 const x=i=>origin+i*dx;
 const scale=Math.min(1,dx/118),actorScale=Math.max(.7,scale);
 for(let i=0;i<=c.goal;i++){
   const at=x(i);
   if(c.holes.includes(i)){
     s+='<text x="'+at+'" y="343" fill="#effffc" font-size="21" opacity=".9" text-anchor="middle" font-weight="700">'+i+'</text>';
     continue;
   }
   s+='<g transform="translate('+at+' 287) scale('+scale+' 1)">';
   s+='<ellipse cy="83" rx="59" ry="7" fill="'+deep+'" opacity=".35"/>';
   s+=path('#75412e','M-55 7L55 8L49 64L36 77L-32 76L-49 66Z')+path('#ad6338','M-54 11H54L47 60L35 70H-28L-49 60Z')+path('#934d2f','M15 16H53L46 61L27 70L28 51L39 47L28 35Z')+path('#cb7a41','M-53 18L-23 16L-32 40L-45 45L-40 61L-49 57Z');
   for(let j=0;j<11;j++)s+=path(j%2?'#f1a85b':'#703620','M'+(rand()*80-42)+' '+(24+rand()*38)+'l7 -2 2 5 -7 2Z',.43);
   s+=path('#62341d','M-55 3H55V28L41 26L35 35L25 29L-26 29L-40 36L-46 27L-55 28Z',.55);
   s+=path('#237448','M-58 5Q-55 -2 -46 0H46Q58 0 58 9V19Q56 29 44 23L40 29Q32 30 30 23L-23 24Q-28 32 -37 29L-44 23Q-59 27 -58 17Z');
   s+=path(sod,'M-58 6Q-55 -3 -45 -3H47Q57 -3 58 7V16Q52 22 42 18L37 25L29 18Q17 23 9 17Q-9 22 -21 18Q-33 32 -42 19L-51 21Q-60 18 -58 6Z');
   s+=path(grass,'M-57 7L-53 -1L-41 -4L42 -4Q60 -3 56 8L39 6L31 13L26 7L7 10L-5 7L-28 11L-31 7L-47 11Z');
   s+=path(grass,'M-44 0L-50 -13L-39 -5L-35 -16L-33 -5L-25 -8L-28 0ZM33 0L28 -10L36 -6L43 -14L40 -3L50 -7L47 0Z');
   if(i%2===0)s+='<circle cx="40" cy="-13" r="5" fill="#fffeea"/><circle cx="40" cy="-13" r="2.6" fill="#ffbf20"/>';
   s+='</g><text x="'+at+'" y="346" fill="#fff8dc" stroke="#753a22" stroke-width="4" paint-order="stroke" font-family="system-ui" font-size="26" text-anchor="middle" font-weight="850">'+i+'</text>';
 }
 s+=flag(x(c.goal),actorScale,c.goal===0);
 for(const i of c.coins)s+=coin(x(i),232,i,Math.max(.8,scale));
 s+='<g id="pip-mover" transform="translate('+origin+' 285)"><g transform="scale('+actorScale+')"><ellipse rx="31" ry="5" fill="#243627" opacity=".23"/>'+pip+'</g></g>';
 for(let i=0;i<2;i++){
   s+='<g transform="translate('+(800*i)+' 0) scale('+(i?-1:1)+' 1)">';
   s+=path(deep,'M-1 336Q27 347 22 375Q59 358 78 398Q124 375 149 420Q187 401 224 435H-2Z');
   for(let j=0;j<31;j++){
     const a=rand()*210,b=377+Math.sqrt(a)*4.7+rand()*13;
     s+='<g transform="translate('+a+' '+b+') rotate('+(rand()*140-70)+')">'+path([pine,deep,woods,sod][j%4],'M0 10Q-19 -1 2 -34Q18 -8 0 10')+'</g>';
     if(j%6===0)s+='<circle cx="'+a+'" cy="'+(b-18)+'" r="5" fill="'+(j%12?'#fffde3':'#ffd464')+'"/>';
   }
   s+='</g>';
 }
 return {svg:s+'</svg>',x};
}
return board;
})();
