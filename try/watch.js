var $=i=>document.getElementById(i),FROM=66.2,GO=true,ASKED=0,SAW={};
"use strict";
/* The Blank Manual: helpers, sounds and brushes. Taken over from the first version of the game. */
/* 'high' smoothing is for sheets that are painted once and kept. A sheet that asks for it in picture after picture is one that is painted all the time: from the fourth picture on it gets 'medium',
   which looks the same there and costs the graphics card a tenth (measured: 64 ms a picture with it, 10 ms without) */
{const P=CanvasRenderingContext2D.prototype,d=Object.getOwnPropertyDescriptor(P,'imageSmoothingQuality'),seen=new WeakMap();
  if(d?.set)Object.defineProperty(P,'imageSmoothingQuality',{configurable:true,enumerable:true,get:d.get,set(v){if(v==='high'){const now=document.timeline?.currentTime||0;let e=seen.get(this);if(!e)seen.set(this,e={t:-1,n:0});if(e.t!==now){e.t=now;e.n++}if(e.n>3)v='medium'}d.set.call(this,v)}})}
const J=(()=>{
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NS='http://www.w3.org/2000/svg';
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=t=>t.split('\n').map(p=>'<p>'+esc(p).replace(/`([^`]+)`/g,(_,q)=>`<code${q.length<25?' class="k"':''}>${q}</code>`)+'</p>').join('');
const wait=ms=>new Promise(r=>setTimeout(r,still?ms*.5:ms));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let sound=load('blank-manual.v1',{}).sound!==false;

/* ---- sound: a few plucked pentatonic notes ---- */
let ac;const audio=()=>{try{seat();return ac??=new AudioContext()}catch{}};
// An iPhone in silent mode mutes a page like this one, even while its button says "Sound on". As a film it may be heard; with the sound off the phone gets its own music back
const seat=()=>{try{const s=navigator.audioSession,k=sound?'playback':'auto';if(s&&s.type!==k)s.type=k}catch{}};
// and a phone puts the sound to sleep when it is locked or somebody calls: the next touch wakes it up again
const wake=()=>{if(sound&&ac&&ac.state!=='running'&&ac.state!=='closed')try{ac.resume()?.catch?.(()=>{})}catch{}};
if(typeof document!=='undefined'&&document.addEventListener){for(const k of['touchend','pointerup','click','keydown'])document.addEventListener(k,wake,{capture:true,passive:true});document.addEventListener('sound',seat)}
const PENTA=[293.7,329.6,392,440,523.3,587.3,659.3];
function pluck(f,at=0,len=.7,type='triangle',vol=.13){
  if(!sound)return;
  try{audio();const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();
    o.type=type;o.frequency.setValueAtTime(f*1.02,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)}catch{}
}
const snd={move:()=>pluck(PENTA[Math.random()*5|0]),hop:n=>pluck(PENTA[n%7],0,.4),
  fall:()=>[220,165,110].forEach((f,k)=>pluck(f,k*.13,.6,'sawtooth',.06)),
  burn:()=>[880,700,560].forEach((f,k)=>pluck(f,k*.05,.25,'square',.03)),
  win:()=>[0,2,4,5,6].forEach((n,k)=>pluck(PENTA[n],k*.1,1))};


/* ---- painting pieces ---- */
function peak(x,b,w,h,g,line){
  const p=(a,c)=>`${(x+w*a).toFixed(1)} ${(b-h*c).toFixed(1)}`;
  return `<path d="M${p(-.5,0)}C${p(-.36,.12)} ${p(-.31,.55)} ${p(-.17,.7)}S${p(-.05,1)} ${p(.02,1)}S${p(.12,.8)} ${p(.18,.62)}S${p(.36,.16)} ${p(.5,0)}Z" fill="url(#${g})"${line?` stroke="#f0cf7c" stroke-width="1.6"`:''}/>
  <path d="M${p(.02,1)}C${p(-.03,.72)} ${p(.09,.55)} ${p(.03,.34)}S${p(.1,.12)} ${p(.07,0)}L${p(.5,0)}C${p(.36,.16)} ${p(.24,.4)} ${p(.18,.62)}S${p(.12,1)} ${p(.02,1)}Z" fill="#0b2230" opacity="${line?.2:.08}"/>`+
  (line?`<path d="M${p(-.17,.7)}C${p(-.14,.5)} ${p(-.2,.4)} ${p(-.18,.2)}M${p(-.07,.88)}C${p(-.08,.6)} ${p(-.02,.5)} ${p(-.07,.24)}M${p(.18,.62)}C${p(.16,.45)} ${p(.22,.3)} ${p(.2,.12)}" fill="none" stroke="#f0cf7c" stroke-width="1.1" opacity=".7"/>`:'');
}
const cloud=(x,y,w)=>`<path d="M${x} ${y}q${w*.06} -14 ${w*.2} -10q${w*.08} -18 ${w*.26} -8q${w*.16} -12 ${w*.26} 4q${w*.2} -4 ${w*.28} 14z" fill="#fbe6b4" opacity=".85"/>`;
const pine=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0C4 -22 -7 -34 3 -62" fill="none" stroke="#4d2c1c" stroke-width="6" stroke-linecap="round"/><path d="M-1 -30L-20 -40M2 -44L22 -52" stroke="#4d2c1c" stroke-width="3"/>${[[-22,-44,19],[24,-56,20],[3,-70,24]].map(([a,b,r])=>`<ellipse cx="${a}" cy="${b}" rx="${r}" ry="${r*.42}" fill="#17695a"/><ellipse cx="${a-3}" cy="${b-3}" rx="${r*.75}" ry="${r*.25}" fill="#3cab91"/>`).join('')}</g>`;
// a standing figure, feet at 0,0
const person=(robe,{hair='#0b2230',extra='',skin='#eec093'}={})=>`<path d="M-5 -7L-6 0M5 -7L6 0" stroke="#0b2230" stroke-width="5" stroke-linecap="round"/><path d="M-14 -5L-8 -36Q0 -42 8 -36L14 -5Q0 1 -14 -5Z" fill="${robe}" stroke="#0b2230" stroke-width="1.6"/><path d="M3 -38L-4 -22L-6 -4" fill="none" stroke="#0b2230" stroke-width="1.2"/><circle cy="-46" r="8" fill="${skin}" stroke="#0b2230" stroke-width="1.3"/><path d="M-9 -46Q-10 -57 0 -57T9 -46Q4 -52 0 -51T-9 -46Z" fill="${hair}"/><circle cy="-58" r="3.600" fill="${hair}"/>${extra}`;
const loud=()=>sound,toggle=()=>{sound=!sound;document.dispatchEvent(new Event('sound'));store('blank-manual.v1',{...load('blank-manual.v1',{}),sound});return sound};
return{look:{fig:'a',scarf:'#d93526',hat:'#d9a441'},   // what the hero wears: who.js fills it in, the small games read it
  $,still,NS,esc,fmt,wait,load,store,pluck,PENTA,snd,peak,cloud,pine,person,toggle,loud,audio};
})();

"use strict";
/* The long scroll: the road, Ferry Town, the landing, the cave on the other bank, the house of ten thousand drawers, the garden behind it, the plain, the workshop at the foot of the mountain and the cliff above the clouds, in world units. The ground is at G, the picture is 600 high. */
const Paint=(()=>{
const{peak,cloud,pine,person}=J,G=440,WIDE=24700,INK='#0b2230';
const zh=(t,x,y,s,fill=INK,down)=>down?[...t].map((c,k)=>zh(c,x,y+k*s*1.02,s,fill)).join(''):`<text x="${x}" y="${y}" font-size="${s}" fill="${fill}" class="zh">${t}</text>`;
const put=(x,y,s,h,id='')=>`<g ${id} transform="translate(${x} ${y}) scale(${s})">${h}</g>`;
const DEFS=`<defs><clipPath id="cs"><rect x="3100" y="0" width="220" height="${G+4}"/></clipPath><linearGradient id="gm" x2="0" y2="1"><stop stop-color="#1b5f93"/><stop offset=".45" stop-color="#2f9a84"/><stop offset="1" stop-color="#d7b366"/></linearGradient>
<linearGradient id="gg" x2="0" y2="1"><stop stop-color="#3cab91"/><stop offset=".12" stop-color="#23806f"/><stop offset=".5" stop-color="#175f5c"/><stop offset="1" stop-color="#0c3a50"/></linearGradient>
<linearGradient id="gp"><stop stop-color="#f6e6bd" stop-opacity="0"/><stop offset="1" stop-color="#f6e6bd"/></linearGradient>
<linearGradient id="gw" x2="0" y2="1"><stop stop-color="#7fc0c4"/><stop offset="1" stop-color="#1c6a94"/></linearGradient></defs>`;
const FAR=`<defs><linearGradient id="fs" x2="0" y2="1"><stop stop-color="#e0ac4e"/><stop offset=".75" stop-color="#f7dc9c"/></linearGradient><linearGradient id="ff" x2="0" y2="1"><stop stop-color="#79a99b"/><stop offset="1" stop-color="#edd190"/></linearGradient></defs>`;
// a roof with lifted corners, y is the height of the eaves
const roof=(x,y,w,h,c)=>`<path d="M${x-w/2-24} ${y+2}Q${x-w/2+4} ${y-4} ${x-w/2+22} ${y-h}H${x+w/2-22}Q${x+w/2-4} ${y-4} ${x+w/2+24} ${y+2}Q${x} ${y+14} ${x-w/2-24} ${y+2}Z" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="${Array.from({length:Math.round(w/20)},(_,k,n=Math.round(w/20))=>{const f=(k+1)/(n+1);return`M${(x-w/2+22+(w-44)*f).toFixed(1)} ${y-h+3}L${(x-w/2-8+(w+16)*f).toFixed(1)} ${y+6}`}).join('')}" stroke="${INK}" stroke-width="1.2" opacity=".38"/><path d="M${x-w/2+16} ${y-h}q-4 -9 2 -9H${x+w/2-18}q6 0 2 9Z" fill="#d9a441" stroke="${INK}" stroke-width="1.6"/>`;
const wall=(x,y,w,h,c='#f6deA2',posts=2)=>`<rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" fill="${c}" stroke="${INK}" stroke-width="1.6"/>${Array.from({length:posts},(_,k)=>`<rect x="${(x-w/2+(w-9)*k/(posts-1)).toFixed(1)}" y="${y-h}" width="9" height="${h}" fill="#7a2417" stroke="${INK}" stroke-width="1"/>`).join('')}`;
const lattice=(x,y,w,h,c='#ffd98a')=>`<rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" fill="${c}" stroke="#7a2417" stroke-width="4"/><path d="M${x-w/6} ${y-h}V${y}M${x+w/6} ${y-h}V${y}M${x-w/2} ${y-h/2}H${x+w/2}" stroke="#7a2417" stroke-width="2"/>`;
const lantern=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -14V0" stroke="${INK}" stroke-width="1.6"/><rect x="-11" width="22" height="27" rx="9" fill="#d93526" stroke="${INK}" stroke-width="1.6"/><path d="M-5 1V26M5 1V26" stroke="#8d1c14" stroke-width="1.2"/><rect x="-6" y="-3" width="12" height="4" fill="#d9a441"/><path d="M0 27v13" stroke="#d9a441" stroke-width="2.4"/></g>`;
const flag=(x,y,t,c='#a4231a')=>`<path d="M${x} ${G}V${y}" stroke="#4d2c1c" stroke-width="5"/><path d="M${x+3} ${y+4}h34v${[...t].length*31+12}l-17 -9l-17 9Z" fill="${c}" stroke="${INK}" stroke-width="1.6"/>${zh(t,x+20,y+34,28,'#fbeecb',1)}`;
const grass=x=>`<path d="M${x} ${G+4}q-3 -13 -9 -17M${x} ${G+4}q1 -15 5 -20M${x} ${G+4}q4 -9 11 -11" stroke="#175f5c" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
const willow=x=>{const top=[[-58,-128],[-34,-150],[-6,-162],[24,-156],[50,-138]],hang=(c,w,o)=>`<path d="${Array.from({length:23},(_,k)=>{const f=k/22*2-1,px=x+f*72+o,py=G-158+f*f*42,l=58+(k*37)%41-Math.abs(f)*16;return`M${px.toFixed(1)} ${py.toFixed(1)}c${(f*9).toFixed(1)} ${(l*.3).toFixed(1)} ${(f*7).toFixed(1)} ${(l*.7).toFixed(1)} ${(f*3).toFixed(1)} ${l.toFixed(1)}`}).join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
 return`<path d="M${x-9} ${G+4}Q${x+8} ${G-50} ${x-4} ${G-96}L${x-40} ${G-136}M${x-3} ${G-94}Q${x+4} ${G-126} ${x+34} ${G-140}M${x-4} ${G-96}L${x-6} ${G-146}" fill="none" stroke="#4d2c1c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x-12} ${G+4}Q${x+6} ${G-50} ${x-5} ${G-96}" fill="none" stroke="#4d2c1c" stroke-width="15" stroke-linecap="round"/>`
  +hang('#17695a',4.5,0)+top.map(([p,q],k)=>`<ellipse cx="${x+p}" cy="${G+q}" rx="${[24,30,34,31,25][k]}" ry="${[15,19,21,19,15][k]}" fill="#23806f"/>`).join('')+top.map(([p,q],k)=>`<ellipse cx="${x+p-4}" cy="${G+q-6}" rx="${[16,21,24,21,16][k]}" ry="${[7,9,10,9,7][k]}" fill="#3cab91"/>`).join('')+hang('#3cab91',2.2,4)};
const crate=(x,w=34,h=28,y=G)=>`<rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" fill="#b07a3c" stroke="${INK}" stroke-width="1.6"/><path d="M${x-w/2} ${y-h}L${x+w/2} ${y}M${x+w/2} ${y-h}L${x-w/2} ${y}" stroke="#7a4a22" stroke-width="2"/>`;
const house=(x,w,h,c,wc)=>wall(x,G,w,h,wc,3)+lattice(x-w*.24,G-h*.3,w*.26,h*.42)+`<rect x="${x+w*.1}" y="${G-h*.74}" width="${w*.26}" height="${h*.74}" fill="#7a4a22" stroke="${INK}" stroke-width="1.6"/>`+roof(x,G-h,w,h*.42,c);

// the ferryman in a straw cape. He stands in the boat, so he has to be there before the world is painted
const LU=person('#a98444',{hair:'#5b5450',extra:`<path d="M-9 -36L-19 -10L-13 -13L-10 -6L-5 -12L0 -5L5 -12L10 -6L13 -13L19 -10L9 -36Q0 -42 -9 -36Z" fill="#d9b45c" stroke="${INK}" stroke-width="1.300"/><path d="M-8 -30L-12 -14M-3 -32L-4 -13M3 -32L4 -13M8 -30L12 -14" stroke="#8a5d1c" stroke-width="1.100"/><path d="M-20 -50L0 -66L20 -50Q0 -44 -20 -50Z" fill="#d9a441" stroke="${INK}" stroke-width="1.500"/><circle cx="-3" cy="-45" r="1.200"/><circle cx="3" cy="-45" r="1.200"/><path d="M-6 -41Q0 -30 6 -41Q0 -38 -6 -41Z" fill="#f4f1e6" stroke="${INK}" stroke-width=".9"/><path d="M13 -26L24 -34" stroke="#eec093" stroke-width="5" stroke-linecap="round"/>`});

function far(w){let s=FAR+`<rect width="${w}" height="600" fill="url(#fs)"/><circle cx="430" cy="112" r="46" fill="#fff3d0"/>`;
  for(let a=0,k=0;a<w+200;a+=190,k++){const v=Math.abs(Math.sin(a*7.3+1));s+=peak(a,520,330,190+190*v,'ff')}
  for(let a=60,k=0;a<w;a+=330,k++)s+=cloud(a,250-46*(k%3),190);return s}

/* ---- the far bank and the cave. The mountain is cut open, so that one can see in ---- */
const LAMPS=[[5700,196],[5924,168],[6106,176],[6290,170],[6480,190],[6730,172],[6880,190],[7110,178],[7236,226]];
const arch=(x,y,w,h)=>`M${(x-w/2).toFixed(1)} ${y.toFixed(1)}V${(y-h+w*.42).toFixed(1)}Q${(x-w/2).toFixed(1)} ${(y-h).toFixed(1)} ${x.toFixed(1)} ${(y-h).toFixed(1)}T${(x+w/2).toFixed(1)} ${(y-h+w*.42).toFixed(1)}V${y.toFixed(1)}Z`;
// a door with a smaller door in it, and so on
const doors=(x,n=7)=>Array.from({length:n},(_,k)=>{const s=.72**k,y=G+2-(1-s)*74;return`<path d="${arch(x,y,190*s,236*s)}" fill="${['#8fa39b','#76908b','#5f7c7a','#4a686b','#37545b','#27434d','#1a333f'][k]}" stroke="${INK}" stroke-width="${(2.6*s+.4).toFixed(1)}"/><path d="${arch(x,y,190*s*.82,236*s*.89)}" fill="${['#2c5862','#264f5a','#204551','#1b3c48','#16333f','#122b36','#ffd98a'][k]}" stroke="${INK}" stroke-width="${(1.6*s+.3).toFixed(1)}"/><circle cx="${x}" cy="${(y-236*s*.945).toFixed(1)}" r="${(5.500*s).toFixed(1)}" fill="#d9a441" stroke="${INK}" stroke-width="${s.toFixed(1)}"/>`}).join('');
const hand=(x,y,a,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" stroke="#06131c" stroke-linecap="round" fill="#06131c"><ellipse rx="6" ry="6.500" stroke="none"/><path d="M-5 -4L-8 -14M-1.500 -6L-2.500 -18M2 -6L3 -17M5 -4L8 -13M6 2L13 -3" stroke-width="3.400" fill="none"/></g>`;
const crystal=(x,s,c,d)=>`<g transform="translate(${x} ${G+4}) scale(${s})" stroke="${INK}" stroke-width="1.300" stroke-linejoin="round"><path d="M-22 0L-26 -24L-19 -34L-11 -26L-9 0Z" fill="${d}"/><path d="M8 0L12 -30L20 -40L27 -28L24 0Z" fill="${d}"/><path d="M-11 0L-13 -44L-3 -60L9 -46L10 0Z" fill="${c}"/><path d="M-3 -60L-2 0" stroke="#fff3d0" opacity=".5"/></g>`;
const strokes=(x,y,n)=>{let d='';for(let k=0;k<n;k++){const g=k/5|0,i=k%5,a=x+(g%7)*24,b=y+(g/7|0)*28;d+=i<4?`M${a+i*4.500} ${b}l${(k*7)%3-1} 17`:`M${a-3} ${b+13}l20 -9`}return`<path d="${d}" stroke="#f4efdc" stroke-width="1.900" stroke-linecap="round" fill="none" opacity=".9"/>`};
function cave(){
  const mass=`M5270 ${G+6}C5370 380 5400 270 5450 200S5540 70 5630 26L5690 -14H7170C7240 26 7290 110 7330 206S7420 400 7480 ${G+6}Z`,room=`M5606 ${G+8}L5600 340Q5594 250 5640 186Q5690 124 5790 104Q6000 74 6180 92T6600 84T7000 96Q7160 106 7228 180Q7290 250 7296 340L7302 ${G+8}Z`;
  let s=`<defs><linearGradient id="gc" x2="0" y2="1"><stop stop-color="#0f3a4b"/><stop offset=".6" stop-color="#1f5a63"/><stop offset="1" stop-color="#2c6a68"/></linearGradient><linearGradient id="gf" x2="0" y2="1"><stop stop-color="#5f8a80"/><stop offset=".14" stop-color="#2f5d62"/><stop offset="1" stop-color="#0c2c3a"/></linearGradient><clipPath id="c5"><rect x="6290" y="0" width="160" height="${G+4}"/></clipPath></defs>`;
  // the other jetty, and the bank
  s+=`<path d="M5030 620Q5046 ${G+60} 5052 ${G+30}Q5070 ${G-2} 5130 ${G}H5590V${G+2}H7310V${G}T8100 ${G}H16700V620Z" fill="url(#gg)" stroke="#f0cf7c" stroke-width="2"/><path d="M5080 ${G+8}Q5400 ${G} 5700 ${G+4}V${G+31}Q5300 ${G+36} 5072 ${G+34}ZM7200 ${G+4}Q7500 ${G+2} 8100 ${G+6}H13100V${G+33}H8100Q7500 ${G+36} 7200 ${G+31}Z" fill="#dcbb74"/><path d="${[5140,5230,5320,5410,5500,7340,7430,7520,7610,7700].map((x,k)=>`M${x} ${G+14+(k%3)*6}h${18+(k%4)*7}`).join('')}" stroke="#b08a48" stroke-width="2.400" stroke-linecap="round"/>`
    +`<path d="M4956 ${G+8}H5110" stroke="#8a5d2a" stroke-width="15"/><path d="${Array.from({length:8},(_,k)=>`M${4962+k*20} ${G+1}v15`).join('')}" stroke="#4d2c1c" stroke-width="2"/><path d="M4970 ${G+14}V${G+86}M5036 ${G+14}V${G+80}" stroke="#4d2c1c" stroke-width="9"/>`
    +pine(5180,G+2,1.5)+pine(5238,G+2,1.1)+[5130,5290,5420].map(grass).join('');
  // the mountain, and the hollow in it
  s+=`<path d="${mass}" fill="url(#gm)" stroke="#f0cf7c" stroke-width="2"/><path d="M5400 420C5440 330 5440 270 5500 200M5470 420C5500 340 5510 300 5548 240M5560 120C5600 96 5640 70 5680 30M7340 400C7330 330 7300 260 7290 200M7400 420C7390 380 7370 330 7350 290M5800 60Q5880 20 5960 44M6120 40Q6220 14 6330 52M6480 46Q6600 6 6700 50M6860 54Q6950 16 7060 60" fill="none" stroke="#f0cf7c" stroke-width="1.300" opacity=".65"/>`
    +`<path d="${room}" fill="url(#gc)" stroke="${INK}" stroke-width="4"/><path d="M5640 300Q5800 268 6000 290T6420 280T6880 296T7280 286M5620 372Q5860 350 6100 366T6700 356T7290 368M5700 220Q5900 190 6100 206T6560 196T7180 214" fill="none" stroke="#9fd0c4" stroke-width="2" opacity=".2"/>`
    +`<path d="${[[5668,152,14,46],[5742,112,18,64],[5872,94,13,34],[6010,82,20,74],[6070,82,12,38],[6180,92,16,56],[6352,96,18,40],[6440,92,13,62],[6560,84,20,82],[6622,84,12,40],[6800,88,17,60],[6944,94,13,34],[7040,98,20,70],[7170,128,13,44]].map(([x,y,w,h])=>`M${x-w} ${y-8}Q${x-3} ${y+h*.4} ${x} ${y+h}Q${x+3} ${y+h*.4} ${x+w} ${y-8}Z`).join('')}" fill="#174a55" stroke="${INK}" stroke-width="1.800"/>`;
  // the floor inside, with a gap in it and a bridge over the gap
  s+=`<path d="M5596 ${G+3}Q5900 ${G-2} 6240 ${G+1}T6574 ${G}L6592 ${G+70}L6584 620H5580ZM6716 ${G}Q6900 ${G+3} 7100 ${G}T7306 ${G+2}L7320 620H6700L6694 ${G+80}Z" fill="url(#gf)" stroke="#9fd0c4" stroke-width="1.500"/><path d="M6574 ${G}L6592 ${G+70}L6584 620H6700L6694 ${G+80}L6716 ${G}Z" fill="#061c28"/><path d="M5600 ${G+6}Q5900 ${G+3} 6200 ${G+6}T6572 ${G+5}V${G+31}Q6200 ${G+36} 5600 ${G+32}ZM6718 ${G+5}Q6900 ${G+8} 7300 ${G+5}V${G+31}Q7000 ${G+36} 6716 ${G+31}Z" fill="#93a084"/><path d="${Array.from({length:22},(_,k)=>k*76+5630).filter(x=>x<6540||x>6730).map((x,k)=>`M${x} ${G+14+(k%3)*6}h${18+(k%4)*7}`).join('')}" stroke="#5f7466" stroke-width="2.400" stroke-linecap="round"/>`
    +`<path d="M6566 ${G+18}Q6645 ${G+30} 6724 ${G+18}" stroke="#8a5d2a" stroke-width="17" fill="none"/><path d="${Array.from({length:11},(_,k)=>`M${6572+k*15} ${G+11+Math.sin(k/10*Math.PI)*6}v16`).join('')}" stroke="#4d2c1c" stroke-width="2.200"/><path d="M6566 ${G+16}V${G-34}M6724 ${G+16}V${G-34}" stroke="#4d2c1c" stroke-width="7" stroke-linecap="round"/><path d="M6566 ${G-28}Q6645 ${G+2} 6724 ${G-28}" stroke="#d9b45c" stroke-width="3" fill="none"/>`;
  // the door with a smaller door in it, and the scroll next to it
  s+=doors(5800)+`<rect x="5774" y="${G-284}" width="52" height="46" rx="3" fill="${INK}" stroke="#d9a441" stroke-width="3"/>${zh('回',5800,G-247,38,'#f3cf82')}`
    +`<g id="notice"><rect x="5958" y="${G-162}" width="146" height="92" fill="#fffaf0" stroke="${INK}" stroke-width="1.600"/><path d="M5952 ${G-164}h158M5952 ${G-68}h158" stroke="#d9a441" stroke-width="6" stroke-linecap="round"/><g font-size="9" class="mono"></g></g>`+hand(5940,G-196,-20,1)+crystal(6062,.8,'#3cab91','#23806f');
  // the wall of the boy who does everything by hand, and the door with five stones
  s+=strokes(6120,G-204,119)+crystal(6146,.55,'#3f86b0','#1c6a94')
    +`<g clip-path="url(#c5)"><g id="slab2"><rect x="6312" y="${G-184}" width="116" height="186" fill="#7f8f8c" stroke="${INK}" stroke-width="2.600"/><path d="M6320 ${G-176}l40 -2M6414 ${G-60}l10 30M6320 ${G-30}l14 24" stroke="#5d6f6c" stroke-width="2"/>${[...'金木水火土'].map((c,k)=>{const a=-Math.PI/2+k*Math.PI*.4,x=6370+Math.cos(a)*36,y=G-92+Math.sin(a)*40;return`<g class="elem"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="#46585a" stroke="${INK}" stroke-width="2"/>${zh(c,x.toFixed(1),(y+7.5).toFixed(1),21,'#fbeecb')}</g>`}).join('')}</g></g>`
    +[6302,6438].map(x=>`<rect x="${x-13}" y="${G-222}" width="26" height="228" fill="#46626a" stroke="${INK}" stroke-width="2"/><rect x="${x-19}" y="${G-12}" width="38" height="20" fill="#7f8f8c" stroke="${INK}" stroke-width="1.800"/>`).join('')+`<rect x="6280" y="${G-226}" width="180" height="36" fill="#46626a" stroke="${INK}" stroke-width="2"/><rect x="6328" y="${G-229}" width="84" height="38" fill="${INK}" stroke="#d9a441" stroke-width="3"/>${zh('五行',6370,G-199,31,'#f3cf82')}`+hand(6496,G-120,24,1.05);
  // the hall of the lion, the rack with the nine badges, and the way out
  s+=crystal(6752,1,'#3f86b0','#1c6a94')+crystal(7076,.7,'#3cab91','#23806f')
    +`<path d="M6990 ${G-262}a96 96 0 1 0 .1 0" fill="#174a55" stroke="#d9a441" stroke-width="3" opacity=".8"/>${zh('一',6990,G-222,40,'#f3cf82')}`
    +`<path d="M7126 ${G}V${G-116}M7206 ${G}V${G-116}M7118 ${G-112}H7214M7118 ${G-78}H7214M7118 ${G-44}H7214" stroke="#7a4a22" stroke-width="5"/>${Array.from({length:9},(_,k)=>{const x=7142+(k%3)*24,y=G-104+(k/3|0)*34;return k===6?`<path d="M${x} ${y-6}v7" stroke="#d9b45c" stroke-width="2"/>`:`<path d="M${x} ${y-6}v7" stroke="#d9b45c" stroke-width="2"/><rect x="${x-8}" y="${y}" width="16" height="17" rx="2" fill="#f3cf82" stroke="${INK}" stroke-width="1.300"/><text x="${x}" y="${y+13}" font-size="12.500" fill="${INK}">${k+1}</text>`}).join('')}`+hand(7256,G-104,-16,1)
    +LAMPS.map(([x,y])=>`<path d="M${x} ${y-34}V${y-90}" stroke="${INK}" stroke-width="2"/>${lantern(x,y-20,.95)}`).join('')
    +`<path id="gloom" d="${room}" fill="#03131d"/>`
    // the way in, with its name over it, and outside again
    +`<path d="M5574 ${G}V${G-190}M5690 ${G}V${G-190}" stroke="#7a2417" stroke-width="13"/>${roof(5632,G-186,170,40,'#154e7d')}<rect x="5574" y="${G-216}" width="116" height="40" rx="3" fill="${INK}" stroke="#d9a441" stroke-width="3"/>${zh('回声洞',5632,G-184,33,'#f3cf82')}`
    +`<path d="M7300 ${G}V${G-150}M7372 ${G}V${G-150}" stroke="#7a2417" stroke-width="10"/>${roof(7336,G-146,104,28,'#1c6a94')}`
    +`<path d="M7400 ${G+2}L7408 ${G-44}H7492L7500 ${G+2}Z" fill="#8a5d2a" stroke="${INK}" stroke-width="1.800"/><path d="M7396 ${G-46}Q7424 ${G-62} 7450 ${G-50}Q7476 ${G-62} 7504 ${G-46}V${G-41}Q7476 ${G-54} 7450 ${G-43}Q7424 ${G-54} 7396 ${G-41}Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.800"/><path d="M7408 ${G-49}l30 -4M7460 ${G-53}l30 4" stroke="${INK}" stroke-width="1.500"/><path d="M7486 ${G-50}L7498 ${G-78}" stroke="#7a4a22" stroke-width="3"/>`+pine(7580,G+2,1.5)+pine(7690,G+2,1.2)+[7540,7640].map(grass).join('');
  return s}


/* ---- the house of ten thousand drawers. The front wall is left out, so that one can see into the five rooms ---- */
const HALL=[7940,8430,8890,9380,9870,10340],TOP=152,DRAWERS=[8206,8248,8290,8332,8374];
const plaque=(t,x,y,s=34)=>`<path d="M${x-14} ${y-s*.95}v-14M${x+14} ${y-s*.95}v-14" stroke="${INK}" stroke-width="2"/><rect x="${x-s*.72}" y="${y-s*.95}" width="${s*1.44}" height="${s*1.3}" fill="${INK}" stroke="#d9a441" stroke-width="3"/>${zh(t,x,y+s*.08,s,'#f3cf82')}`;
const trunk=(id,y,c,d,w)=>`<g id="${id}" class="trunk"><rect x="${9080-w/2}" y="${y-44}" width="${w}" height="44" rx="3" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M${9080-w/2} ${y-28}h${w}M${9080-w/2+16} ${y-44}v44M${9080+w/2-16} ${y-44}v44" stroke="${d}" stroke-width="4"/><rect x="9072" y="${y-34}" width="16" height="15" rx="2" fill="#d9a441" stroke="${INK}" stroke-width="1.600"/></g>`;
function hall(){
  const L=HALL[0],R=HALL[5],w=R-L;
  let s=`<defs><pattern id="dw" x="${L}" y="${TOP}" width="38" height="30" patternUnits="userSpaceOnUse"><rect width="38" height="30" fill="#a86c34"/><rect x="2.500" y="2.500" width="33" height="25" rx="1.500" fill="#c48a48" stroke="#6b3d1a" stroke-width="1.500"/><rect x="11" y="7" width="16" height="7" fill="#f6e6bd" stroke="#6b3d1a" stroke-width=".9"/><circle cx="19" cy="20.500" r="2.400" fill="#5a2f14"/></pattern><linearGradient id="gh" x2="0" y2="1"><stop stop-color="#2a1208" stop-opacity=".78"/><stop offset=".34" stop-color="#2a1208" stop-opacity=".3"/><stop offset=".8" stop-color="#2a1208" stop-opacity=".05"/><stop offset="1" stop-color="#2a1208" stop-opacity=".4"/></linearGradient><clipPath id="c7"><rect x="9300" y="0" width="74" height="${G+4}"/></clipPath></defs>`;
  // the way down into the valley, and the signpost
  s+=`<path d="M7796 ${G+2}V${G-104}" stroke="#7a4a22" stroke-width="8" stroke-linecap="round"/><path d="M7766 ${G-100}h74l16 13l-16 13h-74Z" fill="#d9b45c" stroke="${INK}" stroke-width="1.800"/>${zh('万屉楼',7804,G-79,23)}`+[7610,7850].map(grass).join('');
  // the upper floor, the wall and the long roof
  s+=`<rect x="8420" y="58" width="1440" height="40" fill="url(#dw)" stroke="${INK}" stroke-width="2"/><rect x="8420" y="58" width="1440" height="40" fill="#2a120866"/>${roof(9140,60,1520,38,'#1c6a94')}`
    +`<rect x="${L}" y="${TOP}" width="${w}" height="${G-TOP}" fill="url(#dw)"/><rect x="${L}" y="${TOP}" width="${w}" height="${G-TOP}" fill="url(#gh)"/>${roof(9140,TOP-4,w+20,56,'#154e7d')}`
    +`<rect x="${L-10}" y="${TOP-4}" width="${w+20}" height="20" fill="#7a2417" stroke="${INK}" stroke-width="2"/><path d="${Array.from({length:60},(_,k)=>`M${L+20+k*40} ${TOP+6}h18`).join('')}" stroke="#d9a441" stroke-width="3"/>`
    +`<path d="M${L-30} ${G+2}H${R+30}V${G+12}H${L-30}Z" fill="#8a5d2a" stroke="${INK}" stroke-width="1.600"/><path d="M${L-46} ${G+12}H${R+46}V${G+38}H${L-46}Z" fill="#b8874a" stroke="${INK}" stroke-width="1.600"/><path d="${Array.from({length:41},(_,k)=>`M${L-30+k*61} ${G+13}l-6 24`).join('')}" stroke="#7a4a22" stroke-width="1.800"/>`;
  // room one: the counter with the drawers that Granny Wan still knows, and the herbs
  s+=`<rect x="8180" y="${G-112}" width="222" height="112" fill="#8a4b22" stroke="${INK}" stroke-width="2.200"/><path d="M8172 ${G-114}h238" stroke="#5a2f14" stroke-width="8" stroke-linecap="round"/>`
    +DRAWERS.map((x,k)=>`<g class="tray"><rect x="${x-18}" y="${G-104}" width="37" height="42" rx="2" fill="#d9a05a" stroke="${INK}" stroke-width="1.800"/><rect x="${x-12}" y="${G-99}" width="25" height="17" fill="#fffaf0" stroke="${INK}" stroke-width="1.200"/><text x="${x+.5}" y="${G-85}" font-size="14" fill="${INK}">${k}</text><circle cx="${x+.5}" cy="${G-72}" r="4" fill="#d9a441" stroke="${INK}" stroke-width="1.400"/></g>`).join('')
    +DRAWERS.map((x,k)=>`<rect x="${x-18}" y="${G-54}" width="37" height="42" rx="2" fill="#c48a48" stroke="${INK}" stroke-width="1.800"/>${zh('药',x+.5,G-25,22,k===1||k===3?'#a4231a':INK)}`).join('')
    +`<path d="M8110 ${G+2}V${G-40}M8154 ${G+2}V${G-40}M8098 ${G-42}h68" stroke="#5a2f14" stroke-width="6" stroke-linecap="round"/><path d="M8118 ${G-46}q0 -20 14 -20t14 20Z" fill="#1c6a94" stroke="${INK}" stroke-width="1.600"/><path d="M8146 ${G-56}q9 -3 10 -9M8132 ${G-67}v-4" stroke="${INK}" stroke-width="2.400" fill="none"/>`;
  // room two: the desk of Miss Qian, the glass door with the writing on the wrong side, and labels everywhere
  s+=`<g><rect x="8466" y="${G-196}" width="104" height="198" fill="#bfe0dc" stroke="#7a2417" stroke-width="7"/><path d="M8518 ${G-196}V${G}M8466 ${G-98}h104" stroke="#7a2417" stroke-width="4"/><path d="M8478 ${G-180}l24 -8M8530 ${G-84}l26 -9" stroke="#fff" stroke-width="3" opacity=".8"/></g><g transform="translate(8518 0) scale(-1 1)" font-size="17" fill="${INK}"><text x="26" y="${G-138}">book</text><text x="-26" y="${G-118}">tea</text><text x="26" y="${G-40}">brush</text><text x="-26" y="${G-58}">hat</text></g>`
    +Array.from({length:11},(_,k)=>{const x=8596+k*25,h=46+(k*17)%34;return`<path d="M${x} ${TOP+16}v${18+(k*7)%20}" stroke="${INK}" stroke-width="1.200"/><rect x="${x-8}" y="${TOP+34+(k*7)%20}" width="17" height="${h}" fill="${k%4===2?'#f3cf82':'#fffaf0'}" stroke="${INK}" stroke-width="1.300"/><path d="M${x-3} ${TOP+44+(k*7)%20}v${h-20}M${x+3} ${TOP+42+(k*7)%20}v${h-26}" stroke="${INK}" stroke-width="1.300" opacity=".75"/>`}).join('')
    +`<path d="M8700 ${G-46}H8852V${G-36}H8700Z" fill="#8a5d2a" stroke="${INK}" stroke-width="1.800"/><path d="M8712 ${G-36}V${G}M8840 ${G-36}V${G}" stroke="#7a4a22" stroke-width="8"/>${[0,1,2,3,4].map(k=>`<rect x="${8790+(k%2)*5}" y="${G-54-k*7}" width="42" height="7" fill="${k%2?'#fffaf0':'#f3e3b4'}" stroke="${INK}" stroke-width="1"/>`).join('')}<rect x="8712" y="${G-74}" width="58" height="28" fill="#c48a48" stroke="${INK}" stroke-width="1.800"/><rect x="8722" y="${G-68}" width="38" height="16" fill="#fffaf0" stroke="${INK}" stroke-width="1.200"/><g id="boxlabel" font-size="12"><text x="8741" y="${G-56}" fill="${INK}">cold</text></g>`;
  // room three: the pile of trunks, and the inner gate
  s+=trunk('tk0',G+2,'#a4231a','#5a1a14',118)+trunk('tk1',G-42,'#1c6a94','#0c3a50',104)+trunk('tk2',G-86,'#2f7a68','#12463c',92)
    +`<rect x="9300" y="${G-190}" width="74" height="192" fill="#2a1208"/><g clip-path="url(#c7)"><g id="slab3"><rect x="9302" y="${G-188}" width="70" height="190" fill="#a4231a" stroke="${INK}" stroke-width="2.400"/><path d="M9337 ${G-188}V${G}" stroke="${INK}" stroke-width="2.400"/>${[0,1,2,3,4,5,6].map(r=>[0,1,3,4].map(c=>`<circle cx="${9311+c*13}" cy="${G-170+r*26}" r="3.600" fill="#d9a441" stroke="${INK}" stroke-width="1"/>`).join('')).join('')}</g></g><path d="M9296 ${G+2}V${G-194}H9378" stroke="#5a2f14" stroke-width="8" fill="none"/>`;
  // room four: the counter, and the lock with two signs
  // (the counter itself is in front of the clerk, see people)
  s+=`<g id="safe"><rect x="9802" y="${G-172}" width="60" height="174" fill="#46626a" stroke="${INK}" stroke-width="2.400"/><circle cx="9832" cy="${G-104}" r="22" fill="#d9a441" stroke="${INK}" stroke-width="2"/><path d="M9832 ${G-126}V${G-82}" stroke="${INK}" stroke-width="1.600"/><text x="9822" y="${G-99}" font-size="15" fill="${INK}">A</text><text x="9843" y="${G-99}" font-size="15" fill="${INK}">B</text><path d="M9810 ${G-160}h44M9810 ${G-60}h44M9810 ${G-20}h44" stroke="#2b4650" stroke-width="3"/></g>`;
  // room five: the ledger, and the drawer that belongs to number 1258. At the end one looks out into a garden
  s+=`<path d="M10010 ${G+2}L10022 ${G-52}H10098L10110 ${G+2}Z" fill="#7a2417" stroke="${INK}" stroke-width="2"/><path d="M9998 ${G-56}Q10030 ${G-74} 10060 ${G-60}Q10090 ${G-74} 10122 ${G-56}V${G-50}Q10090 ${G-66} 10060 ${G-52}Q10030 ${G-66} 9998 ${G-50}Z" fill="#fffaf0" stroke="${INK}" stroke-width="2"/><path d="M10012 ${G-61}l34 -4M10074 ${G-65}l34 5M10012 ${G-56}l26 -3" stroke="${INK}" stroke-width="1.500"/>`
    +`<g id="last"><rect x="10176" y="${G-150}" width="74" height="60" rx="2" fill="#d9a05a" stroke="${INK}" stroke-width="2.600"/><rect x="10188" y="${G-141}" width="50" height="20" fill="#fffaf0" stroke="${INK}" stroke-width="1.500"/><text x="10213" y="${G-125}" font-size="16" fill="${INK}">4071</text><circle cx="10213" cy="${G-105}" r="6" fill="#d9a441" stroke="${INK}" stroke-width="1.800"/></g><path d="M10164 ${G+2}L10184 ${G-104}M10204 ${G+2}L10214 ${G-90}${[20,42,64,84].map(k=>`M${10168+k*.18} ${G-k}h36`).join('')}" stroke="#7a4a22" stroke-width="4.500" stroke-linecap="round" fill="none"/>`
    +`<path d="M10284 ${G+2}V${G-128}Q10284 ${G-168} 10306 ${G-168}T10328 ${G-128}V${G+2}Z" fill="#cfe6c4" stroke="#5a2f14" stroke-width="6"/><path d="M10290 ${G+2}q10 -40 16 -52M10322 ${G+2}q-6 -34 -16 -52M10306 ${G-50}q-4 -30 2 -60" stroke="#dcbb74" stroke-width="5" fill="none"/><path d="M10286 ${G-70}q9 -14 16 -2M10312 ${G-86}q8 -14 14 0M10288 ${G-116}q10 -12 16 0" stroke="#23806f" stroke-width="7" fill="none"/>`;
  // pillars, and what the rooms are called
  s+=HALL.map((x,k)=>`<rect x="${x-10}" y="${TOP+16}" width="20" height="${G-TOP-14}" fill="#a4231a" stroke="${INK}" stroke-width="2"/><path d="M${x-4} ${TOP+20}V${G-14}" stroke="#d9523f" stroke-width="3"/><rect x="${x-17}" y="${G-10}" width="34" height="18" fill="#7f8f8c" stroke="${INK}" stroke-width="1.800"/>`).join('')
    +plaque('屉',8186,TOP+62)+plaque('签',8660,TOP+148,30)+plaque('叠',9190,TOP+62)+plaque('队',9600,TOP+62)+plaque('账',10060,TOP+62)
    +[8060,8330,9010,9470,9740,9950,10190].map(x=>lantern(x,TOP+30,.95)).join('')+flag(7880,G-178,'万屉');
  return s}

/* ---- the garden of forks: hedges, and behind every hedge another one ---- */
// where the doors at the end are, and what they are made of
const DOORX={willow:12320,reed:12392,bamboo:12464,iron:12600},BELLS=[11806,11850,11894],HOOKS=[12166,12204,12242];
const hedge=(x,w,h,c='#23806f',top='#3cab91')=>{const n=Math.max(2,Math.round(w/26)),d=w/n,y=G+3-h,b=`M${x-w/2} ${G+3}V${y}${Array.from({length:n},()=>`q${(d/2).toFixed(1)} -17 ${d.toFixed(1)} 0`).join('')}V${G+3}Z`;return`<path d="${b}" fill="${c}"/><path d="${b}" fill="url(#lf)" stroke="${INK}" stroke-width="2"/><path d="M${x-w/2+5} ${y+3}${Array.from({length:n},(_,k)=>`q${(d/2-(k?0:2)).toFixed(1)} -13 ${(d-(k&&k<n-1?0:3)).toFixed(1)} 0`).join('')}" fill="none" stroke="${top}" stroke-width="4" stroke-linecap="round"/>`};
const gap=(x,w,h,back='#dff0cf')=>`<path d="M${x-w/2} ${G+4}V${G-h+w/2}a${w/2} ${w/2} 0 0 1 ${w} 0V${G+4}Z" fill="${back}" stroke="${INK}" stroke-width="2"/><path d="M${x-w*.36} ${G+4}Q${x-w*.1} ${G-h*.3} ${x-w*.04} ${G-h*.5}H${x+w*.04}Q${x+w*.1} ${G-h*.3} ${x+w*.36} ${G+4}Z" fill="#dcbb74"/>`;
const flower=(x,y,c)=>`<path d="M${x} ${y}v-13" stroke="#175f5c" stroke-width="2"/><circle cx="${x}" cy="${y-15}" r="4.600" fill="${c}" stroke="${INK}" stroke-width="1"/><circle cx="${x}" cy="${y-15}" r="1.500" fill="#fff3d0"/>`;
const sideDoor=(k,c,d,t)=>{const x=DOORX[k];return`<rect x="${x-23}" y="${G-104}" width="46" height="107" fill="#0f3a34"/><g id="door-${k}" class="side"><rect x="${x-22}" y="${G-103}" width="44" height="106" fill="${c}" stroke="${INK}" stroke-width="2"/>${d}<circle cx="${x+14}" cy="${G-46}" r="3.400" fill="#d9a441" stroke="${INK}" stroke-width="1.200"/></g><path d="M${x-26} ${G+3}V${G-108}H${x+26}V${G+3}" fill="none" stroke="#5a2f14" stroke-width="6"/>${zh(t,x,G-114,20)}`};
function garden(){
  let s=`<defs><pattern id="lf" width="26" height="22" patternUnits="userSpaceOnUse"><path d="M3 7q5 -7 9 0M15 17q5 -7 9 0M15 5q4 -5 7 0M2 19q4 -5 7 0" fill="none" stroke="#0c3a50" stroke-width="1.500" opacity=".5"/><path d="M8 13q4 -5 7 0" fill="none" stroke="#7fd0a8" stroke-width="1.500" opacity=".45"/></pattern><clipPath id="c9"><circle cx="11990" cy="${G-94}" r="68"/></clipPath><clipPath id="c10"><rect x="12540" y="${G-212}" width="120" height="216"/></clipPath></defs>`;
  // behind everything: rows of hedges that go up the slope, and a pavilion
  s+=[[10700,520,212],[11180,470,196],[11660,430,206],[12180,520,216],[12640,300,190]].map(([x,w,h])=>`<g opacity=".5">${hedge(x,w,h,'#5a9c86','#8cc7a4')}</g>`).join('')+[[10560,300,150],[10980,330,158],[11420,300,140],[12400,420,150]].map(([x,w,h])=>`<g opacity=".72">${hedge(x,w,h,'#3f8d78','#6fbf9c')}</g>`).join('')
    +`<g opacity=".9">${[-46,46].map(d=>`<path d="M${11180+d} ${G-150}V${G-228}" stroke="#7a2417" stroke-width="6"/>`).join('')}${roof(11180,G-224,120,36,'#1c6a94')}</g>`;
  // the way in: a signpost that knows everything
  s+=pine(10420,G+2,1.45)+`<path d="M10500 ${G+3}V${G-138}" stroke="#7a4a22" stroke-width="8" stroke-linecap="round"/>${[[-1,-128,'左'],[1,-104,'右'],[-1,-80,'左'],[1,-56,'右']].map(([d,y,t])=>`<path d="M${10500-d*8} ${G+y}h${d*46}l${d*10} 9l${-d*10} 9h${-d*46}Z" fill="#d9b45c" stroke="${INK}" stroke-width="1.600"/>${zh(t,10500+d*17,G+y+15.500,17)}`).join('')}`+[10452,10548].map(grass).join('');
  // the front garden: two ways into the hedge, and somebody has tried to remember with chalk
  s+=hedge(10794,270,150)+gap(10738,54,104)+gap(10850,54,104)+`<path d="M10782 ${G-6}V${G-74}M10806 ${G-6}V${G-74}" stroke="#7a4a22" stroke-width="5"/><rect x="10762" y="${G-96}" width="64" height="30" fill="#f3e3b4" stroke="${INK}" stroke-width="1.800"/>${zh('歧路园',10794,G-74,19)}<path d="M10774 ${G-134}l6 9l9 -15M10800 ${G-136}l11 11m0 -11l-11 11" stroke="#fffaf0" stroke-width="2.600" fill="none"/>`+[10672,10700,10894,10912].map((x,k)=>flower(x,G+3,['#d93526','#f3cf82','#c4607a','#fffaf0'][k])).join('');
  // the stone table, with an ink stone that the rain has filled
  s+=`<path d="M10944 ${G+4}L10952 ${G-40}H10988L10996 ${G+4}Z" fill="#7f8f8c" stroke="${INK}" stroke-width="2"/><ellipse cx="10970" cy="${G-44}" rx="52" ry="12" fill="#9db1a8" stroke="${INK}" stroke-width="2.200"/><path d="M10946 ${G-50}h48l-5 9h-38Z" fill="#17242c" stroke="${INK}" stroke-width="1.500"/><ellipse cx="10970" cy="${G-49}" rx="18" ry="3.600" fill="#2b4650"/><path d="M10960 ${G-50}q6 -2 12 0" stroke="#bfe0dc" stroke-width="1.500" fill="none"/>`
    // the bench where Li sits
    +`<path d="M11050 ${G-24}H11136V${G-16}H11050Z" fill="#b07a3c" stroke="${INK}" stroke-width="1.800"/><path d="M11060 ${G-16}V${G+4}M11126 ${G-16}V${G+4}" stroke="#7a4a22" stroke-width="7"/>`+grass(11026);
  // a high hedge, with a hole in it about so high
  s+=hedge(11206,116,206,'#17695a')+`<path d="M11172 ${G+4}V${G-34}a32 34 0 0 1 64 0V${G+4}Z" fill="#dff0cf" stroke="${INK}" stroke-width="2"/><path d="M11182 ${G+4}q12 -22 22 -24q12 2 24 24Z" fill="#dcbb74"/><g id="thorn"><path d="M11172 ${G+4}V${G-34}a32 34 0 0 1 64 0V${G+4}Z" fill="#17695a"/><path d="M11170 ${G-8}q22 -26 40 -14t30 -18M11174 ${G-36}q20 14 36 2t26 14M11184 ${G+2}q14 -20 30 -8t24 -14M11190 ${G-56}q14 12 34 4" fill="none" stroke="#4d2c1c" stroke-width="4" stroke-linecap="round"/><path d="M11192 ${G-22}l-2 -8M11212 ${G-20}l4 -8M11226 ${G-34}l-2 -8M11200 ${G-30}l3 -8M11204 ${G-6}l-4 -7" stroke="#4d2c1c" stroke-width="2"/></g><g id="tuft"><circle cx="11240" cy="${G-60}" r="5" fill="#fffaf0" stroke="${INK}" stroke-width="1.200"/><circle cx="11247" cy="${G-57}" r="4.200" fill="#fffaf0" stroke="${INK}" stroke-width="1.200"/><circle cx="11242" cy="${G-53}" r="3.600" fill="#fffaf0" stroke="${INK}" stroke-width="1.200"/></g>`;
  // the herbs of Auntie Cao, her hut, and the pole with two baskets
  s+=wall(11560,G+2,110,82,'#f0d190',2)+lattice(11560,G-24,40,36)+`<path d="M11486 ${G-72}Q11560 ${G-168} 11634 ${G-72}Q11560 ${G-92} 11486 ${G-72}Z" fill="#c9a24c" stroke="${INK}" stroke-width="2"/><path d="M11510 ${G-84}l14 -20M11536 ${G-92}l10 -28M11562 ${G-94}v-30M11588 ${G-92}l-10 -28M11612 ${G-84}l-14 -20" stroke="#8a6a24" stroke-width="2"/>`
    +[[11300,'#7fd0a8','薄荷','M'],[11362,'#d98ab0','三叶','C'],[11486,'#fffaf0','盐','S']].map(([x,c,t,l],b)=>`<path d="M${x-28} ${G+6}V${G-10}H${x+28}V${G+6}Z" fill="#7a4a22" stroke="${INK}" stroke-width="1.800"/>${b<2?Array.from({length:7},(_,k)=>`<path d="M${x-22+k*7.300} ${G-10}q${k%2?4:-4} -12 ${k%2?1:-1} ${-18-(k*5)%9}" stroke="#23806f" stroke-width="2.400" fill="none"/><circle cx="${x-22+k*7.300+(k%2?1:-1)}" cy="${G-29-(k*5)%9}" r="4.200" fill="${c}" stroke="${INK}" stroke-width=".9"/>`).join(''):`<path d="M${x-24} ${G-10}Q${x-8} ${G-38} ${x} ${G-36}T${x+24} ${G-10}Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.600"/><path d="M${x-8} ${G-22}h.1M${x+6} ${G-26}h.1M${x+2} ${G-16}h.1" stroke="#9db1a8" stroke-width="3" stroke-linecap="round"/>`}<rect x="${x-9}" y="${G-5}" width="18" height="16" fill="#f3e3b4" stroke="${INK}" stroke-width="1.200"/><text x="${x}" y="${G+8}" font-size="13" fill="${INK}">${l}</text>`).join('')+grass(11650);
  // the wall with the moon gate, and three bells that hang in front of it
  s+=`<rect x="11926" y="${G-206}" width="150" height="210" fill="#fbf0d2" stroke="${INK}" stroke-width="2"/><path d="M11918 ${G-206}H12084L12072 ${G-226}H11930Z" fill="#46626a" stroke="${INK}" stroke-width="2"/><path d="${Array.from({length:10},(_,k)=>`M${11932+k*15} ${G-224}l-2 17`).join('')}" stroke="${INK}" stroke-width="1.200" opacity=".5"/><circle cx="11990" cy="${G-94}" r="68" fill="#bfe0c0" stroke="${INK}" stroke-width="2"/><g clip-path="url(#c9)"><path d="M11920 ${G-20}Q11990 ${G-44} 12060 ${G-20}V${G}H11920Z" fill="#3cab91"/><path d="M11964 ${G}Q11984 ${G-40} 11988 ${G-62}H11994Q11998 ${G-40} 12018 ${G}Z" fill="#dcbb74"/><path d="M11930 ${G-46}q14 -40 34 0ZM12016 ${G-44}q16 -46 36 0Z" fill="#23806f"/><g id="moon">${[[11918,11978],[11990,12002]].map(([x,k])=>`<g><rect x="${x}" y="${G-166}" width="73" height="146" fill="#a4231a" stroke="${INK}" stroke-width="2"/><circle cx="${k}" cy="${G-92}" r="6" fill="#d9a441" stroke="${INK}" stroke-width="1.600"/></g>`).join('')}</g></g><circle cx="11990" cy="${G-94}" r="68" fill="none" stroke="#7f8f8c" stroke-width="9"/><circle cx="11990" cy="${G-94}" r="73" fill="none" stroke="${INK}" stroke-width="1.800"/><circle cx="11990" cy="${G-94}" r="63" fill="none" stroke="${INK}" stroke-width="1.800"/><path d="M11950 ${G+4}h80v-8h-80Z" fill="#7f8f8c" stroke="${INK}" stroke-width="1.600"/>${zh('月',11990,G-180,26)}`
    +`<path d="M11778 ${G+4}V${G-150}M11922 ${G+4}V${G-150}M11764 ${G-146}H11936" stroke="#7a2417" stroke-width="8" stroke-linecap="round"/>${BELLS.map((x,k)=>{const h=[62,50,40][k];return`<g class="chime"><path d="M${x} ${G-146}v18" stroke="${INK}" stroke-width="3"/><path d="M${x-h*.34} ${G-128+h}Q${x-h*.28} ${G-128+h*.7} ${x-h*.25} ${G-128+h*.3}Q${x-h*.2} ${G-130} ${x} ${G-130}T${x+h*.25} ${G-128+h*.3}Q${x+h*.28} ${G-128+h*.7} ${x+h*.34} ${G-128+h}Z" fill="#c08a3a" stroke="${INK}" stroke-width="2"/>${zh('宫商角'[k],x,G-128+h*.72,[20,17,14][k],'#4d2c1c')}</g><text x="${x}" y="${G-154}" font-size="16" fill="${INK}">${'GSJ'[k]}</text>`}).join('')}`;
  // the old part: three lanterns on three hooks, three small doors, and the one without a handle
  s+=hedge(12290,430,172,'#1d6f60')+willow(12116)
    +`<path d="M12148 ${G+4}V${G-134}M12260 ${G+4}V${G-134}M12138 ${G-130}H12270" stroke="#5a2f14" stroke-width="7" stroke-linecap="round"/>${HOOKS.map((x,k)=>`<path d="M${x} ${G-126}v13" stroke="${INK}" stroke-width="2.400"/><g class="lan"><rect x="${x-14}" y="${G-113}" width="28" height="34" rx="11" fill="${['#d93526','#ffd36b','#3cab91'][k]}" stroke="${INK}" stroke-width="2"/><path d="M${x} ${G-79}v12" stroke="#d9a441" stroke-width="2.600"/><text x="${x}" y="${G-90}" font-size="15" fill="${INK}">${'RYG'[k]}</text></g>`).join('')}`
    +sideDoor('willow','#b8914c',`<path d="M${DOORX.willow-14} ${G-98}V${G}M${DOORX.willow-4} ${G-98}V${G}M${DOORX.willow+6} ${G-98}V${G}" stroke="#7a4a22" stroke-width="1.800"/>`,'柳')+sideDoor('reed','#d9c37a',`<path d="M${DOORX.reed-20} ${G-80}h40M${DOORX.reed-20} ${G-54}h40M${DOORX.reed-20} ${G-28}h40" stroke="#8a6a24" stroke-width="2.400"/>`,'苇')+sideDoor('bamboo','#8fae5a',`<path d="M${DOORX.bamboo-11} ${G-100}V${G}M${DOORX.bamboo} ${G-100}V${G}M${DOORX.bamboo+11} ${G-100}V${G}" stroke="#4f6f2a" stroke-width="2.400"/>`,'竹')
    +`<rect x="12528" y="${G-222}" width="144" height="226" fill="#7f8f8c" stroke="${INK}" stroke-width="2.400"/><path d="M12528 ${G-170}h22M12528 ${G-112}h20M12528 ${G-54}h22M12650 ${G-190}h22M12652 ${G-132}h20M12650 ${G-74}h22" stroke="#5d6f6c" stroke-width="2"/><rect x="12554" y="${G-176}" width="92" height="180" fill="#f7e2ae"/><path d="M12554 ${G-30}H12646V${G+4}H12554Z" fill="#dcbb74"/><path d="M12554 ${G-30}q46 -14 92 0" fill="#8fb08a" stroke="none"/><path d="${Array.from({length:26},(_,k)=>`M${12558+(k%13)*7} ${G-33-(k>12?9:0)+(k%3)}v-6`).join('')}" stroke="${INK}" stroke-width="3.400" stroke-linecap="round" opacity=".7"/><g clip-path="url(#c10)"><g id="iron"><rect x="12553" y="${G-177}" width="94" height="182" fill="#39474d" stroke="${INK}" stroke-width="2.600"/><path d="M12600 ${G-177}V${G+4}M12553 ${G-140}h94M12553 ${G-40}h94" stroke="${INK}" stroke-width="2.400"/>${Array.from({length:12},(_,k)=>`<circle cx="${12566+(k%4)*22+(k%4>1?2:0)}" cy="${G-158+(k>>2)*68}" r="3.600" fill="#7f8f8c" stroke="${INK}"/>`).join('')}</g></g>${roof(12600,G-218,172,34,'#17242c')}<rect x="12548" y="${G-212}" width="104" height="32" fill="${INK}" stroke="#d9a441" stroke-width="2.600"/>${zh('有去无回',12600,G-188,23,'#f3cf82')}`
    +[12090,12284,12500].map(grass).join('')+[12356,12428].map((x,k)=>flower(x,G+3,['#c4607a','#f3cf82'][k])).join('')+pine(12720,G+2,1.4);
  return s}
/* ---- the plain: one single line, from the iron gate to the mountain ---- */
const RIDGE=x=>G-66-13*Math.sin((x-12900)/410)-7*Math.sin(x/173),SOULS=118;
function plain(){
  const along=(a,b,s=60)=>Array.from({length:Math.floor((b-a)/s)+1},(_,k)=>`${k?'L':'M'}${a+k*s} ${RIDGE(a+k*s).toFixed(1)}`).join('');
  let s=`<defs><linearGradient id="gy" x2="0" y2="1"><stop stop-color="#f0d38a"/><stop offset=".14" stop-color="#d9b25c"/><stop offset=".55" stop-color="#a77d3a"/><stop offset="1" stop-color="#5a4327"/></linearGradient><clipPath id="c11"><rect x="15900" y="${G-190}" width="160" height="196"/></clipPath></defs>`;
  // far away it is so flat that one can see the evening coming. And in front of it the ridge where they stand
  s+=`<path d="M12700 ${G+4}Q13300 ${G-150} 14100 ${G-128}T15500 ${G-138}T16700 ${G-120}V${G+4}Z" fill="#ecd497" opacity=".75"/><path d="M12692 ${G+6}Q12728 ${G-14} 12780 ${G-40}Q12830 ${G-62} 12900 ${RIDGE(12900).toFixed(1)}${along(12900,16740).replace("M","L")}V${G+6}Z" fill="#e3c273" stroke="#c39a4c" stroke-width="1.500"/><path d="${Array.from({length:70},(_,k)=>{const x=12740+k*47+(k*31)%23;return`M${x} ${(RIDGE(x)+18+(k*17)%34).toFixed(0)}h${10+(k%4)*6}`}).join('')}" stroke="#c39a4c" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
  s+=`<g id="souls">${Array.from({length:SOULS},(_,k)=>{const x=12990+k*25.200;return`<g transform="translate(${x.toFixed(1)} ${(RIDGE(x)+3).toFixed(1)}) scale(.86)"><path class="soul" d="M-8 0L-5.500 -20Q0 -24 5.500 -20L8 0Q0 3 -8 0Z" fill="#b8914c" stroke="${INK}" stroke-width="1.600"/><circle cy="-26" r="5.200" fill="#eec093" stroke="${INK}" stroke-width="1.300"/><path d="M-5.700 -26Q-6 -33 0 -33T5.700 -26Q3 -29.500 0 -29T-5.700 -26Z" fill="${['#0b2230','#5b5450','#3a2a20'][k*7%3]}"/></g>`}).join('')}</g>`;
  // the ground in front, yellow with dry grass
  s+=`<path d="M12640 620Q12690 ${G+90} 12704 ${G+3}Q12900 ${G-2} 13400 ${G}T14800 ${G}T16700 ${G}V620Z" fill="url(#gy)" stroke="#fbe6b4" stroke-width="2"/><path d="M12700 ${G+7}Q13600 ${G+1} 14600 ${G+6}T16700 ${G+4}V${G+33}Q15600 ${G+38} 14600 ${G+31}T12696 ${G+34}Z" fill="#f3dda4"/><path d="${Array.from({length:52},(_,k)=>`M${12730+k*73} ${G+14+(k%3)*6}h${18+(k%4)*7}`).join('')}" stroke="#c7a25a" stroke-width="2.400" stroke-linecap="round"/>`;
  const straw=x=>`<path d="M${x} ${G+4}q-3 -13 -9 -17M${x} ${G+4}q1 -15 5 -20M${x} ${G+4}q4 -9 11 -11" stroke="#a77d3a" stroke-width="2.400" fill="none" stroke-linecap="round"/>`;
  s+=[12790,12905,13130,13480,13700,13850,14480,14600,15110,15220,15600,15830,16180,16290].map(straw).join('');
  s+=`<path d="M12850 ${G}V${G-104}" stroke="#4d2c1c" stroke-width="8"/><path d="M12796 ${G-116}H12894L12912 ${G-96}L12894 ${G-76}H12796Z" fill="#cf9450" stroke="${INK}" stroke-width="2"/>${zh('万人平原',12848,G-87,25)}`;
  // the company of the marshal: three flags and a mat for every sergeant
  s+=flag(14030,G-196,'左','#1c6a94')+flag(14100,G-214,'中')+flag(14170,G-196,'右','#2f7a68')+Array.from({length:15},(_,k)=>`<ellipse cx="${14036+k*12.500}" cy="${G+(k%2?6:12)}" rx="8" ry="3" fill="#a4231a" stroke="${INK}" stroke-width="1"/>`).join('');
  // the soup kitchen, where Mr Ai is always first
  s+=wall(14780,G,150,96,'#f6dea2',2)+roof(14780,G-92,164,38,'#8d1c14')+`<rect x="14716" y="${G-60}" width="128" height="26" fill="#17242c"/><path d="M14704 ${G-34}H14856V${G-24}H14704Z" fill="#8a5d2a" stroke="${INK}" stroke-width="1.800"/><path d="M14756 ${G-34}q0 -20 -4 -22h48q-4 2 -4 22Z" fill="#46585a" stroke="${INK}" stroke-width="1.800"/><path d="M14766 ${G-62}q-7 -12 2 -22t0 -20M14784 ${G-62}q-7 -12 2 -22t0 -20" stroke="#fffaf0" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/><rect x="14754" y="${G-126}" width="52" height="36" fill="${INK}" stroke="#d9a441" stroke-width="2.600"/>${zh('粥',14780,G-98,30,'#f3cf82')}`
    +Array.from({length:10},(_,k)=>`<path d="M${14894+k*21} ${G+13}h16l2 -7h-16Z" fill="#cfc6b0" stroke="${INK}" stroke-width="1.100"/><text x="${14903+k*21}" y="${G+12}" font-size="6.500" fill="${INK}">${k}</text>`).join('');
  // two railings that come together at a small gate
  s+=`<path d="M15290 ${G-46}L15500 ${G-12}M15290 ${G-28}L15500 ${G+4}" stroke="#8a5d2a" stroke-width="5" stroke-linecap="round"/>${[0,1,2,3,4].map(k=>`<path d="M${15294+k*50} ${G-50+k*8.200}V${G-6+k*3}" stroke="#7a4a22" stroke-width="7" stroke-linecap="round"/>`).join('')}<path d="M15500 ${G+6}V${G-124}M15580 ${G+6}V${G-124}M15484 ${G-118}H15596" stroke="#a4231a" stroke-width="10" stroke-linecap="round"/><rect x="15518" y="${G-112}" width="44" height="42" fill="${INK}" stroke="#d9a441" stroke-width="2.600"/>${zh('合',15540,G-81,32,'#f3cf82')}`;
  // the gate at the foot of the mountain, with its hundred bolts
  const leaf=(x,k)=>`<g><rect x="${x}" y="${G-168}" width="66" height="172" fill="#7a2417" stroke="${INK}" stroke-width="2.200"/>${Array.from({length:50},(_,i)=>`<circle class="bolt" cx="${x+9+(i%5)*12}" cy="${G-158+Math.floor(i/5)*16}" r="3.600" fill="#d9a441" stroke="${INK}" stroke-width="1"/>`).join('')}</g>`;
  s+=`<rect x="15850" y="${G-236}" width="260" height="242" fill="#93a084" stroke="${INK}" stroke-width="2.400"/><path d="M15850 ${G-180}h34M15850 ${G-120}h40M15850 ${G-60}h34M16110 ${G-200}h-36M16110 ${G-140}h-32M16110 ${G-80}h-38" stroke="#6d7a62" stroke-width="2"/><rect x="15910" y="${G-172}" width="140" height="178" fill="#bfe0dc"/><g clip-path="url(#c11)"><path d="M15900 ${G+6}L15950 ${G-150}L15986 ${G-90}L16010 ${G-130}L16060 ${G+6}Z" fill="#2f9a84" stroke="#f0cf7c" stroke-width="1.500"/><path d="M15952 ${G+6}L15976 ${G-30}L15962 ${G-52}L15984 ${G-84}H15990L15978 ${G-52}L15994 ${G-30}L15996 ${G+6}Z" fill="#dcbb74"/><g id="pass">${leaf(15912,0)}${leaf(15982,1)}</g></g><path d="M15908 ${G+6}V${G-174}H16052V${G+6}" fill="none" stroke="#5a2f14" stroke-width="8"/>${roof(15980,G-232,290,50,'#154e7d')}${roof(15980,G-280,190,40,'#1c6a94')}<rect x="15928" y="${G-228}" width="104" height="44" fill="${INK}" stroke="#d9a441" stroke-width="3"/>${zh('山门',15980,G-193,36,'#f3cf82')}`+pine(15810,G+2,1.500)+pine(16160,G+2,1.700)+pine(16250,G+2,1.300);
  return s}
/* ---- the workshop at the foot of the mountain, and the cliff above the clouds. In between one goes up in a basket ---- */
// sixty-four niches, eight in a row, and who sleeps in them. NOOKS is where the lamps are, LIFT is where the basket stops
const NOOK=i=>[18370+57.5*(i%8+.5),34+45*(i>>3)+41],NOOKS=Array.from({length:64},(_,i)=>[NOOK(i)[0]+13.5,NOOK(i)[1]-9]),ASLEEP=[0,1,2,3,4,5,6,7,11,16,19,21,23,32,34,35,39,56,59,61,63],LIFT=[17130,18000];
const line=(d,w,c)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w+3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const boulder=(x,y,w,h,c='#6f9a8c',d='#2f6a68')=>{const o=`M${x-w/2} ${y}L${x-w*.43} ${y-h*.52}L${x-w*.17} ${y-h}L${x+w*.2} ${y-h*.9}L${x+w*.45} ${y-h*.42}L${x+w/2} ${y}Z`;return`<path d="${o}" fill="${c}"/><path d="M${x+w*.2} ${y-h*.9}L${x+w*.03} ${y-h*.45}L${x+w*.13} ${y}H${x+w/2}L${x+w*.45} ${y-h*.42}Z" fill="${d}"/><path d="${o}" fill="none" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/><path d="M${x-w*.17} ${y-h}L${x-w*.1} ${y-h*.5}L${x-w*.24} ${y-h*.2}" fill="none" stroke="#d9e6cf" stroke-width="1.500" opacity=".6"/>`};
// one curl, the way clouds have been painted for a thousand years
const curl=(x,y,r,s=1)=>Array.from({length:27},(_,k)=>{const f=k/26,a=Math.PI*(1-s*f*2.7),q=r*(1-f*.86);return`${k?'L':'M'}${(x+s*Math.cos(a)*q*1.25).toFixed(1)} ${(y+Math.sin(a)*q).toFixed(1)}`}).join('');
// one bank of the sea of clouds, from a to b, with its upper edge at about y
const bank=(a,b,y,c,l,n=3,z=1)=>{const Y=k=>y+(k*29)%17-8;let x=a,k=n,d=`M${a} 640V${Y(k)}`,e='';for(;x<b;k++){const w=Math.round((52+(k*41)%64)*z),h=w*(.27+(k*7%5)*.035);d+=`a${(w/2).toFixed(1)} ${h.toFixed(1)} 0 0 1 ${w} ${Y(k+1)-Y(k)}`;if(k%2)e+=curl(x+w*.54,Y(k)-h*.2,h*.5,k%4>2?1:-1);x+=w}return`<path d="${d}V640Z" fill="${c}" stroke="${l}" stroke-width="1.800"/><path d="${e}" fill="none" stroke="${l}" stroke-width="1.500" stroke-linecap="round"/>`};
// a cloud that lies across the rock
const wisp=(x,y,w,o=.92)=>`<g opacity="${o}"><path d="M${x} ${y}q${w*.04} -13 ${w*.13} -10q${w*.05} -19 ${w*.18} -11q${w*.1} -20 ${w*.24} -3q${w*.1} -12 ${w*.2} 3q${w*.17} -6 ${w*.25} 15q${-w*.09} 10 ${-w*.24} 5q${-w*.12} 13 ${-w*.28} 5q${-w*.16} 12 ${-w*.3} 3q${-w*.12} 5 ${-w*.18} -7Z" fill="#fbeecb"/><path d="${curl(x+w*.24,y-10,7)}${curl(x+w*.6,y-9,8,-1)}" fill="none" stroke="#e0b765" stroke-width="1.500" stroke-linecap="round"/></g>`;
// a pillar of rock from the top of the picture to the bottom, from x to x+w
const crag=(x,w,n)=>{const at=(b,s)=>Array.from({length:11},(_,k)=>{const j=((k*53+n*31+s*17)%19-9)*1.5;return[[b+j,k*66-20],[b+j*.7,k*66+20]]}).flat().map(p=>p.map(v=>v.toFixed(1)).join(' ')),l=at(x,0),r=at(x+w,1).reverse(),m=at(x+w*.64,2);
  return`<path d="M${l.join('L')}L${r.join('L')}Z" fill="url(#gm)" stroke="#f0cf7c" stroke-width="1.700" stroke-linejoin="round"/><path d="M${m.join('L')}L${r.join('L')}Z" fill="#0b2230" opacity=".17"/><path d="${[.2,.42,.83].map((f,i)=>[0,1,2,3].map(k=>`M${(x+w*f+(k*7+i*5+n)%9-4).toFixed(1)} ${k*156+(i*61+n*37)%90-30}l${(k*5+n)%7-3} ${50+(k*23+i*17)%46}l${(k*3+i)%9-4} ${22+(k*11)%20}`).join('')).join('')}" fill="none" stroke="#f0cf7c" stroke-width="1.200" opacity=".6"/>`};
const crane=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="${INK}" stroke-width="1.300" stroke-linejoin="round"><path d="M-15 1L-34 5M-15 3L-33 9" stroke-width="1.600"/><path d="M-4 -2Q-14 -26 -36 -30Q-24 -16 -20 -2Z" fill="#fffaf0"/><path d="M-36 -30l5 8l3 -4l3 9l4 -3" fill="${INK}"/><path d="M-20 0Q-4 -9 10 -3Q22 -7 33 -4Q20 -1 10 3Q-6 9 -20 0Z" fill="#fffaf0"/><path d="M4 -3Q2 -28 -10 -40Q12 -34 14 -3Z" fill="#fffaf0"/><path d="M-10 -40l6 11l5 -3l1 10l5 -2" fill="${INK}"/><path d="M33 -4l9 1.500" stroke-width="1.800"/><circle cx="31" cy="-5" r="1.700" fill="#d93526" stroke="none"/></g>`;
// the basket at x, and the rope it hangs on. It is painted over the people, so that somebody can stand in it (see people)
const basket=x=>{const q=(k,r)=>{const w=42-r*1.9,u=-w+k*w/5;return`${(x+u).toFixed(1)} ${(G+r*8.5+6*(1-(u/w)**2)).toFixed(1)}`},cane=c=>[0,1,2].map(r=>Array.from({length:10},(_,k)=>(k+r)%2===c?`M${q(k+.12,r)}L${q(k+.88,r)}`:'').join('')).join('');
  return`<path d="M${x} ${G-148}V-900" stroke="#6b4a1e" stroke-width="5.500"/><path d="M${x} ${G-148}V-900" stroke="#e0bd6a" stroke-width="3" stroke-dasharray="7 2.500"/>${line(`M${x-43} ${G-12}L${x-36} ${G-114}L${x} ${G-142}L${x+36} ${G-114}L${x+43} ${G-12}`,2.4,'#d9b45c')}${line(`M${x-43} ${G-114}H${x+43}`,5.5,'#a8692f')}${line(`M${x} ${G-151}a6 6 0 1 0 .1 0`,2.6,'#9fb0b2')}
  <path d="M${x-45} ${G-12}Q${x} ${G-2} ${x+45} ${G-12}L${x+37} ${G+22}Q${x} ${G+33} ${x-37} ${G+22}Z" fill="#b57c3c" stroke="${INK}" stroke-width="2"/><path d="${cane(0)}" stroke="#7a4a22" stroke-width="6" stroke-linecap="round"/><path d="${cane(1)}" stroke="#e6c078" stroke-width="6" stroke-linecap="round"/>${line(`M${x-46} ${G-13}Q${x} ${G-3} ${x+46} ${G-13}`,6,'#d9b45c')}<path d="${[-38,-26,-14,-2,10,22,34].map(d=>`M${x+d-2} ${(G-6-5*(d/46)**2).toFixed(1)}l5 -5`).join('')}" stroke="#8a5d2a" stroke-width="1.800"/>`};
// a rock that has been cut by the weather and by nobody else
const tor=(x,b,w,h,o=1)=>{const q=l=>l.map(([a,c])=>`${(x+w*a).toFixed(1)} ${(b-h*c).toFixed(1)}`).join('L'),R=[[.02,1],[.13,.93],[.19,.7],[.3,.62],[.36,.36],[.45,.3],[.5,0]],A=[[-.5,0],[-.45,.3],[-.35,.38],[-.3,.64],[-.19,.72],[-.13,.94],...R];return`<g opacity="${o}"><path d="M${q(A)}Z" fill="url(#gr)" stroke="#f0cf7c" stroke-width="1.800" stroke-linejoin="round"/><path d="M${q([...R,[.1,0],[.15,.24],[.04,.42],[.08,.7]])}Z" fill="#0b2230" opacity=".2"/><path d="M${q([[-.13,.94],[-.08,.66],[-.14,.44]])}M${q([[-.3,.64],[-.26,.4],[-.32,.16]])}M${q([[.19,.7],[.2,.5]])}M${q([[.36,.36],[.32,.14]])}M${q([[-.02,.5],[-.06,.2]])}" fill="none" stroke="#f0cf7c" stroke-width="1.200" opacity=".6"/></g>`};
// a pine that has found a hold where there is none
const hold=(x,y,s)=>`<path d="M${x-34*s} ${y}L${x+32*s} ${y}L${x+20*s} ${y+13*s}L${x+12*s} ${y+34*s}L${x-2*s} ${y+22*s}L${x-10*s} ${y+44*s}L${x-20*s} ${y+17*s}Z" fill="#0b2230" opacity=".22"/><path d="M${x-36*s} ${y+2}L${x-24*s} ${y-5*s}L${x-6*s} ${y-9*s}L${x+14*s} ${y-6*s}L${x+34*s} ${y+2}L${x+18*s} ${y+7*s}L${x-14*s} ${y+8*s}Z" fill="#5fae8c"/><path d="M${x-36*s} ${y+2}L${x-24*s} ${y-5*s}L${x-6*s} ${y-9*s}L${x+14*s} ${y-6*s}L${x+34*s} ${y+2}" fill="none" stroke="#f0cf7c" stroke-width="1.400" stroke-linejoin="round" stroke-linecap="round"/>${pine(x,y,s)}`;
// a wheel with pegs, for somebody who is strong or for somebody who is quick
const wheel=(x,y,r,n=6)=>`${line(`M${x} ${y-r}a${r} ${r} 0 1 0 .1 0`,r*.2,'#a8692f')}${line(Array.from({length:n},(_,k)=>{const a=k*Math.PI/n+.2,c=Math.cos(a)*(r*1.24),s=Math.sin(a)*(r*1.24);return`M${(x-c).toFixed(1)} ${(y-s).toFixed(1)}L${(x+c).toFixed(1)} ${(y+s).toFixed(1)}`}).join(''),r*.075,'#d9a05a')}<circle cx="${x}" cy="${y}" r="${r*.26}" fill="#8a4b22" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r*.1}" fill="#d9a441" stroke="${INK}" stroke-width="1.500"/>`;
// a drawer: with a label and a knob, or without a knob yet, or still without a front
const box=(x,y,w,h,k)=>`<rect x="${x}" y="${y-h}" width="${w}" height="${h}" fill="${['#d9a05a','#c48a48','#e6b876'][k%3]}" stroke="${INK}" stroke-width="1.700"/>${k%2?`<rect x="${x+3.5}" y="${y-h+3.5}" width="${w-7}" height="${h-7}" fill="#5a2f14" stroke="${INK}" stroke-width="1.200"/><path d="M${x+4} ${y-4}l5 -5h${w-18}l5 5Z" fill="#a8692f"/>`:`<rect x="${x+w*.28}" y="${y-h+4}" width="${w*.44}" height="${h*.3}" fill="#f6e6bd" stroke="#6b3d1a" stroke-width="1"/>${k%4?'':`<circle cx="${x+w/2}" cy="${y-h*.27}" r="2.800" fill="#5a2f14"/>`}`}`;
const ladder=(x,y,u,v,w=22)=>{const n=Math.round((y-v)/19);return line(Array.from({length:n-1},(_,k)=>{const f=(k+1)/n,m=x+(u-x)*f;return`M${(m-w/2+3*f).toFixed(1)} ${(y+(v-y)*f).toFixed(1)}h${(w-6*f).toFixed(1)}`}).join(''),2,'#e0b06a')+line(`M${x-w/2} ${y}L${u-w/2+3} ${v}M${x+w/2} ${y}L${u+w/2-3} ${v}`,3.4,'#b8874a')};
// somebody who has a bed, and is in it
const sleeper=k=>`<g transform="translate(-6 -1) scale(${k%2?-.82:.82} .82)"><path d="M-14 0Q-15 -7 -8 -9L-7 -20Q0 -24 7 -20L8 -9Q15 -7 14 0Q0 4 -14 0Z" fill="#d98a2c" stroke="${INK}" stroke-width="1.500"/><path d="M4 -21L-6 -8" stroke="#a4231a" stroke-width="2.200"/><g transform="rotate(${[0,14,5][k%3]} 0 -20)"><circle cy="-27" r="6.600" fill="#eec093" stroke="${INK}" stroke-width="1.400"/><path d="M-4 -26.500q1.500 1.500 3 0M1.500 -26.500q1.500 1.500 3 0" stroke="${INK}" stroke-width="1.200" fill="none"/></g></g>`;
// the chain: every link holds only the next one
function chain(){const P=t=>{const u=1-t;return[u*u*19056+2*u*t*19270+t*t*19540,u*u*(G+18)+2*u*t*(G+104)+t*t*(G+6)]};let t=0,s='',back='';
  for(let k=0;t<1;k++){const z=1-t*.4,w=30*z,[x,y]=P(t),[a,b]=P(Math.min(1,t+.02)),g=Math.atan2(b-y,a-x)*180/Math.PI,l=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${g.toFixed(1)}) scale(${z.toFixed(2)})">${k%2?`<path d="M-14 0H14" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M-14 0H14" stroke="#8d9a98" stroke-width="6" stroke-linecap="round"/><path d="M-13 -1.500H13" stroke="#dfe6dc" stroke-width="1.500" stroke-linecap="round"/>`:`<rect x="-18" y="-9.500" width="36" height="19" rx="9.500" fill="none" stroke="${INK}" stroke-width="8"/><rect x="-18" y="-9.500" width="36" height="19" rx="9.500" fill="none" stroke="#6d7c7c" stroke-width="4.600"/><path d="M-9 -11H9" stroke="#c3cdc8" stroke-width="1.500" stroke-linecap="round"/>`}</g>`;if(k%2)s+=l;else back+=l;t+=w*.8/Math.hypot(...[0,1].map(i=>(P(Math.min(1,t+.01))[i]-P(Math.min(1,t+.01)-.01)[i])*100))}
  return back+s}
/* ---- the gorge: a needle of rock in the middle of it, and the other side. The two bridges hang there link by link, as many as the story wants (see setWorld) ---- */
const SPAN=[[19050,19526,34,17],[19690,20114,30,15]],dip=x=>{for(const[a,b,d]of SPAN)if(x>a&&x<b){const t=(x-a)/(b-a);return d*4*t*(1-t)}return 0};
// one link of a bridge: an iron ring at each end, a plank on top, and a number that hangs from it
function span(k){const[a,b,,n]=SPAN[k],w=(b-a)/n;return`<g id="span${k}" class="span">${Array.from({length:n},(_,j)=>{const x=a+w*(j+.5),y=G+9+dip(x),g=Math.atan2(dip(x+w*.5)-dip(x-w*.5),w)*180/Math.PI;return`<g class="bl gone" data-j="${j}"><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${g.toFixed(1)})"><path d="M${-w/2-3} 6H${w/2+3}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${-w/2-3} 6H${w/2+3}" stroke="#8d9a98" stroke-width="3.600" stroke-linecap="round" stroke-dasharray="6 5"/><rect x="${(-w/2+2).toFixed(1)}" y="-4" width="${(w-4).toFixed(1)}" height="8" rx="2" fill="#b57c3c" stroke="${INK}" stroke-width="1.600"/><path d="M${(-w/2+5).toFixed(1)} -1.500h${(w-10).toFixed(1)}" stroke="#e6c078" stroke-width="1.400"/><path d="M0 8v5" stroke="${INK}" stroke-width="1.400"/><rect x="-9" y="12" width="18" height="13" rx="2" fill="#fffaf0" stroke="${INK}" stroke-width="1.200"/><text class="no" y="22" font-size="10" text-anchor="middle" font-weight="700" fill="${INK}"></text></g></g>`}).join('')}</g>`}
const post=(x,m=1)=>`<path d="M${x-15} ${G+5}L${x-12} ${G-46}Q${x} ${G-56} ${x+12} ${G-46}L${x+15} ${G+5}Z" fill="#8fa39b" stroke="${INK}" stroke-width="2"/><path d="M${x+4} ${G-52}Q${x+10} ${G-50} ${x+12} ${G-46}L${x+15} ${G+5}H${x+4}Z" fill="${INK}" opacity=".2"/>${line(`M${x-13} ${G-18}H${x+13}M${x-12} ${G-34}H${x+12}`,3.600,'#46585a')}<circle cx="${x+m*16}" cy="${G+8}" r="8" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="${x+m*16}" cy="${G+8}" r="8" fill="none" stroke="#7f8f8c" stroke-width="4"/>`;
// a tree with two branches, and on each of them two more
function tree(x,y,len,a,d){if(!d)return'';const X=x+Math.cos(a)*len,Y=y+Math.sin(a)*len;return line(`M${x.toFixed(1)} ${y.toFixed(1)}L${X.toFixed(1)} ${Y.toFixed(1)}`,d*2.900+1,'#7a4a22')+tree(X,Y,len*.74,a-.52,d-1)+tree(X,Y,len*.74,a+.52,d-1)}
const leaves=(x,y,len,a,d)=>{const X=x+Math.cos(a)*len,Y=y+Math.sin(a)*len;return d<2?`<ellipse cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" rx="13" ry="8" fill="#d93526" stroke="${INK}" stroke-width="1.200"/><ellipse cx="${(X-3).toFixed(1)}" cy="${(Y-2.500).toFixed(1)}" rx="7" ry="3.600" fill="#f08a4b"/>`:leaves(X,Y,len*.74,a-.52,d-1)+leaves(X,Y,len*.74,a+.52,d-1)};
/* ---- the summit, and the valley below it. In the valley stand eight towers, one next to every place on the way. The first one is the closest, the last one stands by the sea ---- */
const TOWERS=[[23868,506,1.12],[24076,474,.98],[24262,446,.86],[24092,417,.75],[23926,391,.65],[24070,367,.56],[24216,347,.48],[24112,330,.41]];
const CREST=k=>{const[x,y,z]=TOWERS[k];return[x,y-66*z]};
function tower(k){const[x,y,z]=TOWERS[k];return`<g transform="translate(${x} ${y}) scale(${z})"><path d="M-17 2L-12 -46H12L17 2Z" fill="#c9b98a" stroke="${INK}" stroke-width="2.200"/><path d="M4 -46H12L17 2H6Z" fill="${INK}" opacity=".16"/><path d="M-14 -14h13M1 -24h12M-12 -34h11M2 -8h14" stroke="#8d7f58" stroke-width="1.600"/><path d="M-17 -46V-58H-10V-52H-4V-58H4V-52H10V-58H17V-46Z" fill="#dccb98" stroke="${INK}" stroke-width="2.200" stroke-linejoin="round"/><path d="M-5 2V-11Q0 -17 5 -11V2Z" fill="#5a3a22" stroke="${INK}" stroke-width="1.500"/></g>`}
const FLAME='M0 -26Q12 -12 9 -2Q6 6 0 6T-9 -2Q-11 -10 -4 -15Q-4 -8 0 -8Q3 -14 0 -26Z';
// the fires are painted above the dusk, or they would not shine
const flames=()=>TOWERS.map((t,k)=>{const[x,y]=CREST(k),z=t[2];return`<g class="fire" data-k="${k}" transform="translate(${x} ${y+8*z}) scale(${z})"><circle r="76" fill="url(#gl)"/><g class="flame"><path d="${FLAME}" fill="#f0722a" stroke="#a4231a" stroke-width="1.500"/><path d="${FLAME}" fill="#ffd36b" transform="translate(0 2) scale(.55)"/></g></g>`}).join('');
// what stands next to the towers, small and from far away
function places(){const at=(k,dx,dy,t)=>{const[x,y,z]=TOWERS[k];return`<g transform="translate(${(x+dx*z).toFixed(1)} ${(y+dy*z).toFixed(1)}) scale(${z})">${t}</g>`},hut=(x,w,c='#1c6a94')=>`<rect x="${x-w/2}" y="-22" width="${w}" height="22" fill="#f4e6c0" stroke="${INK}" stroke-width="1.800"/><path d="M${x-w/2-9} -20Q${x-w/2+2} -23 ${x-w/2+8} -36H${x+w/2-8}Q${x+w/2-2} -23 ${x+w/2+9} -20Z" fill="${c}" stroke="${INK}" stroke-width="1.800"/>`;
  return at(7,-92,4,hut(0,30)+hut(38,24,'#a4231a')+hut(-34,22)+`<path d="M-86 12q14 9 30 0l-3 -6h-22Z" fill="#7a4a22" stroke="${INK}" stroke-width="1.600"/>`)
   +at(6,64,4,`<path d="M-44 2Q-40 -46 -8 -52Q30 -50 44 2Z" fill="#6f9a8c" stroke="${INK}" stroke-width="2"/><path d="M-13 2V-14Q0 -32 13 -14V2Z" fill="${INK}"/>`)
   +at(5,-104,4,hut(0,104,'#a4231a')+`<path d="M-40 -11H40" stroke="#8a5d2a" stroke-width="3" stroke-dasharray="5 4"/>`)
   +at(4,-84,6,[0,1,2].map(i=>[0,1,2,3].map(j=>`<rect x="${-46+j*22+(i%2)*6}" y="${-32+i*14}" width="17" height="8" rx="3" fill="#2f7a46" stroke="${INK}" stroke-width="1.400"/>`).join('')).join(''))
   +at(3,86,2,Array.from({length:12},(_,i)=>`<path d="M${-52+i*10} 0v-9" stroke="${['#a4231a','#1c6a94','#d9a441'][i%3]}" stroke-width="6" stroke-linecap="round"/><circle cx="${-52+i*10}" cy="-15" r="3.400" fill="#efc19a" stroke="${INK}" stroke-width="1"/>`).join(''))
   +at(2,82,6,`<path d="M-42 4L-34 -70L4 -84L30 -60L40 4Z" fill="#d3bd84" stroke="${INK}" stroke-width="2"/>${[0,1,2].map(i=>[0,1,2].map(j=>`<rect x="${-24+j*17}" y="${-54+i*17}" width="10" height="9" rx="4" fill="${INK}" opacity=".75"/>`).join('')).join('')}`)
   +at(1,94,8,`<path d="M-62 6L-56 -34L-30 -30L-26 6ZM30 6L34 -30L58 -36L64 6Z" fill="#6f9a8c" stroke="${INK}" stroke-width="2"/><path d="M-34 -28Q0 -6 36 -28" stroke="${INK}" stroke-width="4" stroke-dasharray="6 3" fill="none"/>`)
   +at(0,104,2,`<path d="M-7 2L-4 -34H4L8 2Z" fill="#7a4a22" stroke="${INK}" stroke-width="1.800"/><ellipse cy="-48" rx="42" ry="23" fill="#d9452f" stroke="${INK}" stroke-width="2"/><ellipse cx="-10" cy="-54" rx="21" ry="9" fill="#ee7d55"/>`)}
function valley(){const L=(d,c,l='#f0cf7c')=>`<path d="${d}" fill="${c}" stroke="${l}" stroke-width="1.600"/>`,E=24760;
  let s=`<linearGradient id="gsea"><stop stop-color="#6fb6bd" stop-opacity="0"/><stop offset=".22" stop-color="#6fb6bd"/></linearGradient><rect x="23560" y="306" width="${E-23560}" height="340" fill="url(#gsea)"/><path d="M23900 312H${E}M23860 317h120M24300 319h180M23960 323h90M24420 326h120" stroke="#e8f3e4" stroke-width="1.600" opacity=".8"/>`;
  s+=[[23790,316,170,60],[24380,318,210,74],[24560,322,180,56]].map(([x,y,w,h])=>peak(x,y,w,h,'gm')).join('');
  s+=L(`M23600 640Q23660 372 23770 342T24040 327T24330 330T${E} 324V640Z`,'#9cc3a2')+L(`M23600 640Q23660 404 23780 368T24080 358T24420 350T${E} 356V640Z`,'#86b893')+L(`M23600 640Q23650 444 23770 402T24100 396T24460 386T${E} 392V640Z`,'#6fae8b')+L(`M23600 640Q23650 480 23770 440T24120 436T24480 424T${E} 430V640Z`,'#54a07f')+L(`M23600 640Q23660 520 23770 488T24160 484T24540 470T${E} 476V640Z`,'#3b8d72')+L(`M23600 640Q23680 560 23780 534T24200 528T${E} 520V640Z`,'#2a7565');
  // the way that you have come
  s+=`<path d="M23800 560Q23990 512 23960 494T24150 462T24210 432T24010 404T24010 380T24160 360T24170 342T24040 332" fill="none" stroke="#f3dda4" stroke-width="7" stroke-linecap="round" opacity=".9"/><path d="M24400 640Q24500 560 24390 520T24440 440T24330 392T24350 352T24280 326" fill="none" stroke="#a9dbd6" stroke-width="9" opacity=".8"/>`;
  return s+places()+[7,6,5,4,3,2,1,0].map(tower).join('')+bank(23600,E,572,'#fbeecb','#e3c07a',4,1.2)+bank(23600,E,606,'#fffaf0','#ecd49a',7,1.4)}
/* the stone with the hole: whoever speaks into it is heard as far as the sea */
const MOUTH=[23622,G-58];
function mouth(){const[x,y]=MOUTH;return`<path d="M${x-62} ${G+8}Q${x-74} ${G-60} ${x-44} ${G-104}Q${x-8} ${G-140} ${x+38} ${G-112}Q${x+66} ${G-84} ${x+58} ${G-30}L${x+64} ${G+8}Z" fill="#93a6a0" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"/><path d="M${x-44} ${G-104}Q${x-26} ${G-70} ${x-34} ${G+6}M${x-10} ${G-126}q-4 14 4 26" stroke="#dfe8dd" stroke-width="2" fill="none" opacity=".8"/>
  ${[[36,40,'#6a7d78'],[28,32,'#465a58'],[19,23,'#26383b'],[10,12,'#0b1b22']].map(([a,b,c],k)=>`<ellipse cx="${x+18+k*2}" cy="${y-6}" rx="${a}" ry="${b}" fill="${c}" stroke="${INK}" stroke-width="${k?1.200:2.200}"/>`).join('')}${zh('一声',x-46,G-46,21,'#a4231a',1)}`}
function summit(){const x=23336;
  // the last steps come up out of the clouds, and then there is only sky
  let s=wisp(22880,G-150,260,.95)+wisp(22820,G-90,320,.95)+wisp(22900,G-20,300,.95)+valley();
  s+=Array.from({length:5},(_,k)=>{const X=23020+k*34,y=G+70-k*17;return`<path d="M${X} 640V${y}h40V640Z" fill="${k%2?'#9db5a4':'#8aa595'}" stroke="${INK}" stroke-width="1.600"/><path d="M${X+3} ${y+4}h34" stroke="#e8e2c0" stroke-width="3"/>`}).join('');
  s+=`<path d="M23176 640L23168 ${G+30}Q23170 ${G} 23196 ${G}Q23420 ${G-5} 23660 ${G-1}Q23704 ${G} 23712 ${G+18}L23696 ${G+66}L23716 ${G+118}L23690 640Z" fill="url(#gm)" stroke="${INK}" stroke-width="2.600"/><path d="M23182 ${G+6}Q23420 ${G} 23704 ${G+5}V${G+24}Q23440 ${G+32} 23178 ${G+26}Z" fill="#dcbb74"/><path d="M23210 ${G+15}h26M23300 ${G+20}h32M23420 ${G+13}h24M23520 ${G+20}h30" stroke="#b08a48" stroke-width="2.400" stroke-linecap="round"/><path d="M23560 ${G+34}Q23590 ${G+90} 23570 640M23330 ${G+34}Q23300 ${G+100} 23322 640" stroke="#f0cf7c" stroke-width="1.800" fill="none" opacity=".7"/>`;
  s+=[23214,23420,23540].map(grass).join('')+pine(23214,G+3,1.150);
  // the hut, and in it the empty books
  s+=`<path d="M${x-52} ${G+4}V${G-104}M${x+52} ${G+4}V${G-104}" stroke="${INK}" stroke-width="12"/><path d="M${x-52} ${G+4}V${G-104}M${x+52} ${G+4}V${G-104}" stroke="#7a2417" stroke-width="8.600"/><rect x="${x-50}" y="${G-100}" width="100" height="62" fill="#f4e6c0" stroke="${INK}" stroke-width="1.800"/>${zh('正午',x-21,G-60,30,'#7a2417')}${roof(x,G-104,124,46,'#1c6a94')}
   <path d="M${x-46} ${G-22}H${x+46}V${G-12}H${x-46}Z" fill="#8a5d2a" stroke="${INK}" stroke-width="1.800"/><path d="M${x-38} ${G-12}V${G+4}M${x+38} ${G-12}V${G+4}" stroke="${INK}" stroke-width="6"/>${Array.from({length:4},(_,k)=>`<rect x="${x-34+(k%2)*4}" y="${G-29-k*7}" width="38" height="7" rx="1.500" fill="#a4231a" stroke="${INK}" stroke-width="1.300"/><path d="M${x-30+(k%2)*4} ${G-25.500-k*7}h33" stroke="#fffaf0" stroke-width="2"/>`).join('')}<path d="M${x+14} ${G-22}v-9h20v9Z" fill="${INK}"/><path d="M${x+24} ${G-30}l13 -22" stroke="#d9a441" stroke-width="2.600"/>`;
  return s+mouth()}
/* ---- the singing tree. A bird sits at the end of a branch, and the way there is written with L and R: 8 sits where the trunk forks, 3 one to the left of it ---- */
const SMALL=[20570,100],SEATS={8:'',3:'L',10:'R',1:'LL',6:'LR',14:'RR',4:'LRL',7:'LRR',5:'LRLR'},GRASS={8:20496,3:20650,10:20462,1:20684,6:20528,14:20716,4:20618,7:20430};
const seat=p=>{let x=SMALL[0],y=G+4,a=-Math.PI/2,l=SMALL[1];for(const c of' '+p){a+=c==='L'?-.52:c==='R'?.52:0;x+=Math.cos(a)*l;y+=Math.sin(a)*l;l*=.74}return[x,y]};
const BIRD=(n,k=1)=>`<path d="M-4 14v6M5 14v6" stroke="${INK}" stroke-width="2.200" stroke-linecap="round"/><path d="M-18 3L-33 -3L-30 6L-34 12L-17 10Z" fill="#1c6a94" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/><circle cx="17" cy="-13" r="9.500" fill="#2f9a84" stroke="${INK}" stroke-width="2"/><path d="M25 -16L34 -12L25 -9Z" fill="#f0a63a" stroke="${INK}" stroke-width="1.400"/><path d="M-21 4Q-18 -13 2 -13Q24 -13 24 2Q23 17 1 17Q-16 17 -21 4Z" fill="#fffaf0" stroke="${INK}" stroke-width="2.200"/><circle cx="20" cy="-15" r="1.900" fill="${INK}"/><text x="1" y="8" font-size="${n>999?15:21}" font-weight="700" text-anchor="middle" fill="${INK}" font-family="JetBrains Mono,monospace">${n}</text>`;
function little(){const[x,l]=SMALL,a=-Math.PI/2;
  return line(`M${x} ${G-34}Q${x+66} ${G-60} ${x+104} ${G-112}T${x+206} ${G-122}`,8,'#7a4a22')+tree(x,G+4,l,a,5)+leaves(x,G+4,l,a,5)+[[x+206,-124],[x+150,-126],[x+196,-114]].map(([X,y])=>`<ellipse cx="${X}" cy="${G+y}" rx="13" ry="8" fill="#d93526" stroke="${INK}" stroke-width="1.200"/><ellipse cx="${X-3}" cy="${G+y-2.500}" rx="7" ry="3.600" fill="#f08a4b"/>`).join('')
    +`<path d="M${x-34} ${G+5}q18 -14 28 -16M${x+34} ${G+5}q-16 -12 -26 -15" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`+Object.keys(SEATS).map(n=>`<g class="wb" id="wb${n}">${BIRD(+n)}</g>`).join('')}
/* the great tree. Its birds are dots: they lie in the grass, or sit in one single long line, or fill the whole crown. In the crown the small numbers sit on the left and the large ones on the right */
const GREAT=21560,WIDTH=470,wild=k=>{const v=Math.sin(k*127.1+11.7)*43758.5453;return v-Math.floor(v)};
const PUFF=[[-330,150,150,62],[330,146,160,66],[-190,74,190,78],[196,70,190,80],[0,40,220,74],[-60,150,200,70],[110,160,190,66]];
const CROWN=Array.from({length:460},(_,k)=>{const n=Math.round((k+.5)/460*10000),t=(k+.5)/460*2-1,x=t*WIDTH,h=Math.sqrt(1-t*t*.96);let y=140;for(let j=0;j<30;j++){y=118+(wild(k+j*611)*2-1)*96*h;if(PUFF.some(([a,b,w,q])=>((x-a)/(w-5))**2+((y-b)/(q-6))**2<1))break}return[n,GREAT+x,y]});
function great(){const x=GREAT,dot=(x,y,n)=>`<circle class="bd"${n!=null?` data-n="${n}"`:''} cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.200"/>`;
  const puff=(X,y,w,h,c)=>`<ellipse cx="${X}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
  let s=`<g>${[[-330,150,150,62],[330,146,160,66],[-190,74,190,78],[196,70,190,80],[0,40,220,74],[-60,150,200,70],[110,160,190,66]].map(([a,b,w,h])=>puff(x+a,b+4,w+5,h+5,INK)).join('')}${[[-330,150,150,62],[330,146,160,66],[-190,74,190,78],[196,70,190,80],[0,40,220,74],[-60,150,200,70],[110,160,190,66]].map(([a,b,w,h],k)=>puff(x+a,b,w,h,['#b93222','#b02c1e','#cf3a28','#c43424','#d9452f','#d9452f','#cf3a28'][k])).join('')}${Array.from({length:46},(_,k)=>{const t=wild(k+900)*2-1,X=x+t*430,y=112+(wild(k+300)*2-1)*88*Math.sqrt(1-t*t*.9);return`<path d="M${X.toFixed(1)} ${y.toFixed(1)}q16 -14 34 0" stroke="#f08a4b" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`}).join('')}</g>`;
  s+=[-1.02,-.46,.1,.56,1.08].map((a,k)=>tree(x+(k-2)*17,G-196+Math.abs(k-2)*14,[92,104,96,100,94][k],-Math.PI/2+a,3)).join('');
  s+=`<path d="M${x-150} ${G+8}Q${x-84} ${G-6} ${x-66} ${G-66}Q${x-52} ${G-150} ${x-58} ${G-214}L${x+58} ${G-214}Q${x+50} ${G-150} ${x+66} ${G-66}Q${x+86} ${G-6} ${x+156} ${G+8}Q${x+92} ${G+4} ${x+50} ${G+14}Q${x} ${G+4} ${x-46} ${G+14}Q${x-90} ${G+4} ${x-150} ${G+8}Z" fill="#7a4a22" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"/><path d="M${x+18} ${G-212}Q${x+12} ${G-120} ${x+30} ${G-60}T${x+50} ${G+13}Q${x+92} ${G+4} ${x+156} ${G+8}Q${x+86} ${G-6} ${x+66} ${G-66}Q${x+50} ${G-150} ${x+58} ${G-214}Z" fill="${INK}" opacity=".22"/><path d="M${x-30} ${G-200}Q${x-36} ${G-110} ${x-50} ${G-40}M${x-4} ${G-190}Q${x-14} ${G-90} ${x-20} ${G-8}M${x-44} ${G-150}q6 60 -8 100" stroke="#4d2c1c" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  // in the grass, in one line, in the crown
  s+=`<g id="inGrass" class="gone">${Array.from({length:230},(_,k)=>dot(20990+wild(k)*1040+(wild(k)*1040>330&&wild(k)*1040<400?90:0),G+4+wild(k+500)*24)).join('')}</g>`;
  const A=[x+30,G-236],B=[22480,G-26],at=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*Math.pow(t,.86)+Math.sin(t*22)*3];
  s+=`<g id="inLine" class="gone">${line('M'+Array.from({length:41},(_,k)=>at(k/40).map(v=>v.toFixed(1)).join(' ')).join('L'),5,'#9a6234')}${Array.from({length:120},(_,k)=>{const[X,y]=at((k+.5)/120);return dot(X,y-7)}).join('')}</g>`;
  return s+`<g id="inCrown" class="gone">${CROWN.map(([n,X,y])=>dot(X,y,n)).join('')}</g><g class="wb" id="wb1258">${BIRD(1258)}</g>`}
// behind the tree the way goes up
function upward(){let s='';for(let k=0;k<9;k++){const x=22330+k*58,y=G+2-k*17;s+=`<path d="M${x} ${G+8}V${y}h64V${G+8}Z" fill="${k%2?'#9db5a4':'#8aa595'}" stroke="${INK}" stroke-width="1.600"/><path d="M${x+3} ${y+4}h58" stroke="#e8e2c0" stroke-width="3"/>`}
  return`<g>${s}</g>`+pine(22300,G+3,1.100)+pine(22880,G-134,1)+boulder(22262,G+5,40,24,'#8db09a')+wisp(22640,G-60,300,.95)+wisp(22740,G-120,260,.95)}
function gorge(){
  // the needle: there is room for three people on it, if nobody makes large gestures
  let s=`<path d="M19520 ${G+4}L19556 ${G-1}H19664L19698 ${G+4}L19702 ${G+18}L19684 ${G+36}L19690 ${G+66}L19668 ${G+92}L19674 ${G+130}L19690 640H19524L19544 ${G+118}L19536 ${G+80}L19550 ${G+52}L19530 ${G+34}L19516 ${G+18}Z" fill="url(#gm)" stroke="#f0cf7c" stroke-width="2" stroke-linejoin="round"/><path d="M19640 ${G}H19664L19698 ${G+4}L19702 ${G+18}L19684 ${G+36}L19690 ${G+66}L19668 ${G+92}L19674 ${G+130}L19690 640H19626L19640 ${G+110}L19632 ${G+70}L19650 ${G+40}Z" fill="${INK}" opacity=".18"/><path d="M19524 ${G+7}Q19610 ${G+1} 19694 ${G+7}L19690 ${G+17}Q19610 ${G+24} 19528 ${G+17}Z" fill="#dcbb74"/><path d="M19566 ${G+44}l14 26l-5 40M19606 ${G+34}l-7 40l11 52M19584 ${G+140}l9 40" fill="none" stroke="#f0cf7c" stroke-width="1.300" opacity=".7"/>`+pine(19584,G+3,.95)+grass(19652);
  // the other side
  s+=`<path d="M20104 ${G+4}Q20300 ${G-4} 20600 ${G}T21060 ${G-2}Q21700 ${G-3} 22260 ${G}T22880 ${G-2}Q22940 ${G+2} 22946 ${G+34}L22928 ${G+80}L22950 ${G+124}L22936 640H20160L20148 ${G+140}L20162 ${G+104}L20134 ${G+76}L20142 ${G+44}L20112 ${G+30}Z" fill="url(#gg)" stroke="#f0cf7c" stroke-width="2"/><path d="M20112 ${G+7}Q20400 ${G+1} 20700 ${G+4}T21060 ${G+3}Q21700 ${G+2} 22260 ${G+5}T22880 ${G+3}Q22930 ${G+6} 22940 ${G+26}Q22300 ${G+34} 21060 ${G+28}Q20700 ${G+34} 20400 ${G+28}T20122 ${G+24}Z" fill="#dcbb74"/>`+boulder(20236,G+4,58,38)+boulder(20272,G+5,34,20,'#8db09a')+pine(20352,G+3,1.200)+[20196,20420,20800,20960,21160,21290,21836,22010,22150,22420].map(grass).join('')
    +little()+great()+upward()+summit();
  return s+post(19684)+post(20126,-1)+span(0)+span(1)
    +`<g id="torn" class="gone">${[0,1,2].map(k=>`<g transform="translate(${19066+k*3} ${G+26+k*24}) rotate(${80-k*9})"><rect x="-14" y="-8" width="28" height="16" rx="8" fill="none" stroke="${INK}" stroke-width="7"/><rect x="-14" y="-8" width="28" height="16" rx="8" fill="none" stroke="#6d7c7c" stroke-width="3.800"/></g>`).join('')}</g><g id="haze">${wisp(19256,404,150,.95)+wisp(19206,428,130,.7)+[[19620,452,230,74],[19560,404,150,46],[19680,392,140,42],[19640,340,110,30],[19500,498,190,50]].map(([x,y,w,h])=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#fbeecb" opacity=".93"/>`).join('')}</g>`}
function works(){
  let s=`<defs><linearGradient id="gr" x2="0" y2="1"><stop stop-color="#2b7f94"/><stop offset=".5" stop-color="#3b9b85"/><stop offset="1" stop-color="#a9b67e"/></linearGradient><linearGradient id="gj"><stop stop-color="#f3dda4"/><stop offset=".16" stop-color="#d3bd84"/><stop offset="1" stop-color="#c9b98a"/></linearGradient><linearGradient id="gk" x2="0" y2="1"><stop stop-color="#1c6a94"/><stop offset=".3" stop-color="#5ba7b3"/><stop offset=".58" stop-color="#f1dca6"/><stop offset=".78" stop-color="#fbeecb"/></linearGradient><linearGradient id="gq" x2="0" y2="1"><stop stop-color="#5f9fae"/><stop offset=".55" stop-color="#a8c4b0"/><stop offset="1" stop-color="#f6e4b6"/></linearGradient><linearGradient id="gs" x2="0" y2="1"><stop stop-color="#e2dab6"/><stop offset=".5" stop-color="#b3bb9f"/><stop offset=".56" stop-color="#6f8f86"/><stop offset="1" stop-color="#2c5a64"/></linearGradient><linearGradient id="gt" x2="0" y2="1"><stop stop-color="#c3c9a8"/><stop offset=".5" stop-color="#dccf9c"/><stop offset="1" stop-color="#c9ab6c"/></linearGradient><radialGradient id="gv"><stop stop-color="#fffaf0"/><stop offset=".36" stop-color="#fff3d0" stop-opacity=".85"/><stop offset="1" stop-color="#fff3d0" stop-opacity="0"/></radialGradient><clipPath id="c12"><rect x="17900" y="${G-288}" width="200" height="500"/></clipPath></defs>`;
  // the foot of the mountain: rocks, and more rocks behind them. The yellow of the plain ends here
  s+=tor(17186,G+30,190,452)+tor(17072,G+30,190,390)+tor(16946,G+30,200,318)+tor(16812,G+30,170,268)+pine(16806,206,.75)+tor(16690,G+30,190,300)+tor(16570,G+20,170,214)+pine(16566,250,.85)+tor(16474,G+16,150,152)
    +`<path d="M16284 ${G+8}L16302 ${G-22}L16322 ${G-34}L16336 ${G-74}L16360 ${G-88}L16372 ${G-112}L16398 ${G-116}L16414 ${G-92}L16440 ${G-84}L16458 ${G-58}L16500 ${G-66}L16540 ${G-48}L16600 ${G-58}L16660 ${G-40}L16840 ${G-52}L16900 ${G-38}L17000 ${G-56}L17060 ${G-40}L17230 ${G-60}V${G+8}Z" fill="#6ba182" stroke="#f0cf7c" stroke-width="1.800" stroke-linejoin="round"/><path d="M16398 ${G-116}L16414 ${G-92}L16440 ${G-84}L16458 ${G-58}L16500 ${G-66}V${G+6}H16404L16412 ${G-30}L16392 ${G-64}Z" fill="#0b2230" opacity=".17"/><path d="M16336 ${G-74}L16344 ${G-44}L16330 ${G-16}M16372 ${G-112}L16370 ${G-70}L16384 ${G-36}" fill="none" stroke="#f0cf7c" stroke-width="1.300" opacity=".7"/>`;
  // above the clouds there is another sky, and the sun is not far away
  s+=`<rect x="17560" y="-20" width="7200" height="660" fill="url(#gk)"/><circle cx="19236" cy="150" r="150" fill="url(#gv)"/><circle cx="19236" cy="150" r="42" fill="#fffaf0"/>`
    +[[17990,520,190,170],[18110,540,230,250],[18262,530,170,190],[18930,540,220,210],[19050,540,180,290],[19150,540,150,180],[19420,540,200,230],[19800,545,230,170],[19960,540,170,290],[20240,540,240,220]].map(([x,b,w,h])=>peak(x,b,w,h,'gq')).join('')+crane(18176,112,.85)+crane(18252,72,.6)+crane(18262,150,.5)+crane(18980,118,.7)+crane(19846,96,.8)+crane(19916,132,.6)
    +bank(17800,23360,452,'#f7e4b4','#e3c07a',5,1.1);
  // the summit on the other side, with somebody's roof on it
s+=peak(21010,560,300,300,'gm',1)+peak(22960,600,420,560,'gm',1)+`<path d="M22942 72V46M22980 72V46" stroke="#7a2417" stroke-width="5"/>${roof(22961,48,32,15,'#a4231a')}`+pine(22902,190,.5)+pine(23020,214,.6)+pine(22880,300,.6)+wisp(22790,300,260,.95)+wisp(22900,206,190,.85)+wisp(22700,372,240,.9)+wisp(20930,330,170,.8)+wisp(22260,300,220,.8);
  // the rock that nobody has ever climbed. It is as high as the picture, and higher
  s+=crag(17640,150,4)+crag(17760,118,9)+crag(17420,130,2)+crag(17212,120,7)+crag(17300,170,1)+crag(17500,190,6);
  s+=`<path d="M17476 -10C17470 60 17484 130 17478 200S17490 380 17480 600H17508C17510 400 17498 260 17500 180S17496 60 17500 -10Z" fill="#cfe9e4" stroke="#fffaf0" stroke-width="1.500"/><path d="M17484 0Q17480 120 17487 210T17488 600M17494 0Q17496 130 17492 230T17499 600" fill="none" stroke="#7fc0c4" stroke-width="1.800"/>`
    +[[17352,212,.8],[17598,128,.9],[17560,330,.7],[17702,250,.85],[17820,150,.7],[17806,356,.8]].map(p=>hold(...p)).join('')+wisp(17240,150,260)+wisp(17470,286,300)+wisp(17320,392,250)+wisp(17640,196,230)+wisp(17600,76,170,.8)+wisp(17700,400,230);
  // up there: the last bit of the rock, and what the rope runs over
  s+=`<path d="M17868 ${G+4}H17944L17952 ${G+14}L17940 ${G+32}L17946 ${G+48}L17922 ${G+66}L17926 ${G+104}L17904 ${G+130}L17908 640H17836L17850 ${G+96}L17842 ${G+50}L17862 ${G+30}Z" fill="#3f7f7c" stroke="#f0cf7c" stroke-width="1.600" stroke-linejoin="round"/><path d="M17926 ${G+24}L17910 ${G+60}L17914 ${G+100}L17888 640H17908L17904 ${G+130}L17926 ${G+104}L17922 ${G+66}L17946 ${G+48}L17940 ${G+32}L17952 ${G+14}Z" fill="#0b2230" opacity=".2"/>`;
  // two pillars of rock that carry the ledge, and the cliff with the niches
  s+=`<path d="M18096 ${G+30}L18116 ${G+84}L18108 ${G+130}L18130 640H18226L18240 ${G+120}L18232 ${G+76}L18262 ${G+30}Z" fill="#3f7f7c" stroke="#f0cf7c" stroke-width="1.500"/><path d="M18190 ${G+30}L18186 ${G+90}L18196 640H18226L18240 ${G+120}L18232 ${G+76}L18262 ${G+30}Z" fill="#0b2230" opacity=".2"/><path d="M18326 ${G+30}L18344 ${G+80}L18338 ${G+130}L18370 640H18846L18872 ${G+130}L18864 ${G+90}L18960 ${G+40}V${G+30}Z" fill="#3f7f7c" stroke="#f0cf7c" stroke-width="1.500"/><path d="M18720 ${G+30}L18706 ${G+90}L18730 640H18846L18872 ${G+130}L18864 ${G+90}L18960 ${G+40}V${G+30}Z" fill="#0b2230" opacity=".2"/>`;
  s+=`<path d="M18322 ${G+6}L18318 372L18326 330L18314 262L18322 190L18312 120L18324 60L18316 -20H18858L18866 40L18854 104L18868 170L18858 240L18872 300L18862 356L18876 ${G+6}Z" fill="url(#gm)" stroke="#f0cf7c" stroke-width="2" stroke-linejoin="round"/><path d="M18330 402V18Q18330 6 18344 6H18828Q18842 6 18842 18V402Z" fill="url(#gt)" stroke="${INK}" stroke-width="2"/><path d="M18332.500 398V20Q18332.500 8.500 18346 8.500" fill="none" stroke="#fffaf0" stroke-width="2" opacity=".7"/><path d="M18330 402H18842L18852 ${G+6}H18322Z" fill="#9fb096" stroke="${INK}" stroke-width="1.800"/><path d="M18330 408H18844" stroke="#e2dab6" stroke-width="3"/><path d="M18440 412l-6 26M18590 410l4 20l-8 12M18716 412l-4 28" stroke="#5f7f78" stroke-width="1.600" fill="none"/>`
    +`<path d="${[0,1,2,3,4,5,6,7].map(r=>`M18372 ${77.5+r*45}H18830`).join('')}" stroke="#8f7a45" stroke-width="2.600" opacity=".75"/>`
    +NOOKS.map(([a,b],i)=>{const[x,y]=NOOK(i);return`<g class="nook" data-i="${i}"><path d="${arch(x,y,45,38)}" fill="#1b3c48" stroke="${INK}" stroke-width="1.800"/><path d="${arch(x+2.5,y-1,37,32)}" fill="#0e2733"/><path d="M${x-22} ${y}H${x+22}" stroke="#f0e4bb" stroke-width="2.400"/>${ASLEEP.includes(i)?`<g transform="translate(${x} ${y-1})">${sleeper(i)}</g>`:''}<path d="M${a-5} ${b+3.5}h10l-2.500 5h-5Z" fill="#d9a441" stroke="${INK}" stroke-width="1.100"/><circle class="lamp2" cx="${a}" cy="${b}" r="4.200" stroke="#d9a441" stroke-width="1.300"/></g>`}).join('')
    +['0xfc00','0xfc20','0xfc40','0xfc60','0xfc80','0xfca0','0xfcc0','0xfce0'].map((t,r)=>`<text x="18353" y="${61+r*45}" font-size="9.500" fill="#4d2c1c">${t}</text>`).join('')
    +ladder(18852,G+6,18838,70,20);
  // clouds under everything, and the tops of mountains that are higher than any at home
  s+=bank(17256,23360,508,'#f7e4b4','#e3c07a',2)+[[17600,190,132],[17420,130,104],[18010,150,126],[18300,170,130],[18560,150,122],[18800,190,134],[19196,210,142],[19040,130,112],[19330,130,112],[19850,170,128],[20000,140,116]].map(([x,w,h])=>peak(x,640,w,h,'gm',1)).join('')+bank(17280,23360,572,'#fbeecb','#e3c07a',6,1.2)+bank(17260,23360,604,'#fffaf0','#ecd49a',7,1.4);
  // the ground at the foot, and the way across it
  s+=`<path d="M16372 640Q16318 ${G+96} 16290 ${G+3}Q16700 ${G-3} 17000 ${G}T17290 ${G}L17322 ${G+18}L17330 ${G+62}L17352 ${G+92}L17346 640Z" fill="url(#gg)" stroke="#f0cf7c" stroke-width="2"/><path d="M16294 ${G+7}Q16700 ${G+2} 17000 ${G+5}T17286 ${G+6}L17308 ${G+20}L17300 ${G+33}Q17000 ${G+38} 16700 ${G+31}T16304 ${G+34}Z" fill="url(#gj)"/><path d="${Array.from({length:14},(_,k)=>`M${16350+k*68} ${G+14+(k%3)*6}h${18+(k%4)*7}`).join('')}" stroke="#9b9a74" stroke-width="2.400" stroke-linecap="round"/>`
    +boulder(16334,G+4,64,42)+boulder(16370,G+5,40,22,'#8db09a')+[16312,16392,16538].map(grass).join('');
  // the gate of the workshop. No nails in it, he is proud of that
  s+=`${line(`M16398 ${G+4}V${G-150}M16502 ${G+4}V${G-150}`,8,'#8a5d2a')}${line(`M16376 ${G-128}H16524M16384 ${G-86}H16516`,7,'#a8692f')}<path d="M16390 ${G-134}h16v12h-16ZM16494 ${G-134}h16v12h-16ZM16391 ${G-91}h14v10h-14ZM16495 ${G-91}h14v10h-14Z" fill="#d9a05a" stroke="${INK}" stroke-width="1.500"/>${roof(16450,G-146,128,30,'#17695a')}<rect x="16393" y="${G-125}" width="114" height="36" fill="#f0d190" stroke="${INK}" stroke-width="2"/><path d="M16398 ${G-120}h104v26h-104Z" fill="none" stroke="#a8692f" stroke-width="1.500"/>${zh('云上作坊',16450,G-98,26,'#7a2417')}`;
  // his drawings, hung up to dry
  s+=`${line(`M16542 ${G+3}V${G-134}`,6,'#8a5d2a')}<path d="M16542 ${G-128}Q16578 ${G-112} 16612 ${G-122}" fill="none" stroke="${INK}" stroke-width="1.600"/>${[[16562,-120,3],[16592,-118,-3]].map(([x,y,a],k)=>`<g transform="translate(${x} ${G+y}) rotate(${a})"><rect x="-13" width="26" height="36" fill="#fffaf0" stroke="${INK}" stroke-width="1.400"/><path d="${k?'M-8 10h16v16h-16ZM-8 18h16M-2 14h4M-2 22h4':'M-8 28V14L0 8L8 14V28ZM-8 14H8M0 8V28M-9 32h18'}" fill="none" stroke="#1c6a94" stroke-width="1.500"/><path d="M-6 -3v6M6 -3v6" stroke="#a4231a" stroke-width="2.600"/></g>`).join('')}`;
  // the workshop of Master Ban: everything is in it, and half of it is finished
  s+=`<rect x="16614" y="${G-126}" width="204" height="128" fill="#d8a761" stroke="${INK}" stroke-width="1.800"/><path d="${[0,1,2,3,4,5,6].map(k=>`M${16640+k*26} ${G-126}V${G}`).join('')}" stroke="#a8692f" stroke-width="1.600"/><path d="M16614 ${G-126}h204v24h-204Z" fill="#2a1208" opacity=".28"/>`
    // on the wall: a saw, a plane, chisels, and a wheel that is waiting for its carriage
    +`<path d="M16650 ${G-94}h50l-4 11l-4 -4l-4 4l-4 -4l-4 4l-4 -4l-4 4l-4 -4l-4 4l-4 -4l-4 4l-4 -4Z" fill="#c3cdc8" stroke="${INK}" stroke-width="1.300" stroke-linejoin="round"/><path d="M16650 ${G-96}q-14 -3 -14 7t14 6Z" fill="#8a4b22" stroke="${INK}" stroke-width="1.500"/>${[0,1,2,3].map(k=>`<path d="M${16764+k*11} ${G-119}v11" stroke="#7a2417" stroke-width="4.500"/><path d="M${16764+k*11} ${G-108}v${9+k*3}" stroke="#7f8f8c" stroke-width="3"/>`).join('')}<path d="M16756 ${G-113}h48" stroke="#5a2f14" stroke-width="3"/>`
    // the bench, with a drawer on it
    +`${box(16648,G-46,40,26,1)}<path d="M16696 ${G-46}h22v-9h-7l-3 -5h-6l-2 5h-4Z" fill="#8a4b22" stroke="${INK}" stroke-width="1.400"/><path d="M16630 ${G-46}H16728V${G-36}H16630Z" fill="#a8692f" stroke="${INK}" stroke-width="1.800"/>${line(`M16642 ${G-34}L16636 ${G+3}M16716 ${G-34}L16722 ${G+3}M16640 ${G-14}H16718`,5,'#8a5d2a')}`
    // what is waiting for its label
    +box(16776,G+3,40,30,0)+box(16780,G-27,36,28,3)+box(16774,G-55,38,24,4)
    +line(`M16612 ${G+4}V${G-130}M16820 ${G+4}V${G-130}`,8,'#8a5d2a')+line(`M16604 ${G-128}H16828`,6,'#a8692f')+roof(16716,G-128,210,50,'#1c6a94')+`<rect x="16694" y="${G-166}" width="44" height="42" fill="${INK}" stroke="#d9a441" stroke-width="2.600"/>${zh('班',16716,G-135,32,'#f3cf82')}`
    // and what is left over
    +box(16566,G+5,34,28,2)+box(16570,G-23,30,24,1)+`<path d="${[[16622,9],[16644,14],[16662,8],[16686,13],[16704,9],[16760,12],[16606,15]].map(([x,y],k)=>curl(x,G+y,4+k%3,k%2?1:-1)).join('')}" fill="none" stroke="#8a5d2a" stroke-width="3.600" stroke-linecap="round"/><path d="${[[16622,9],[16644,14],[16662,8],[16686,13],[16704,9],[16760,12],[16606,15]].map(([x,y],k)=>curl(x,G+y,4+k%3,k%2?1:-1)).join('')}" fill="none" stroke="#f6e0a8" stroke-width="2" stroke-linecap="round"/>`;
  // the board with the large sheet. What is written on it comes from the story
  s+=`${line(`M16850 ${G+5}L16862 ${G-190}M16994 ${G+5}L16982 ${G-190}`,6,'#8a5d2a')}<rect x="16836" y="${G-186}" width="172" height="124" rx="2" fill="#b57c3c" stroke="${INK}" stroke-width="2"/><g id="planboard"><rect x="16842" y="${G-180}" width="160" height="112" fill="#fffaf0" stroke="${INK}" stroke-width="1.500"/><path d="M16842 ${G-68}v-13l13 13Z" fill="#e6d9b4" stroke="${INK}" stroke-width="1.200"/><g class="mono" font-size="8"></g></g>${[[16847,-175],[16997,-175],[16997,-73]].map(([x,y])=>`<circle cx="${x}" cy="${G+y}" r="2.800" fill="#d93526" stroke="${INK}" stroke-width="1"/>`).join('')}${line(`M16832 ${G-58}H17012`,4.5,'#a8692f')}`;
  // the tower, the wheel, and a rope that goes up and does not come back
  s+=line(`M17070 ${G+5}L17092 60M17190 ${G+5}L17168 60`,9,'#8a5d2a')+line([[G-8,G-116],[G-116,G-214],[G-214,G-302]].map(([a,b])=>{const h=y=>60-22*(G+5-y)/(G-55);return`M${(17130-h(a)).toFixed(1)} ${a}L${(17130+h(b)).toFixed(1)} ${b}M${(17130+h(a)).toFixed(1)} ${a}L${(17130-h(b)).toFixed(1)} ${b}`}).join(''),4,'#a8692f')+line(`M17066 ${G-116}H17194M17072 ${G-214}H17188M17076 ${G-302}H17184`,6,'#a8692f')+roof(17130,72,124,32,'#17695a')
    +boulder(17288,G+6,70,52,'#5f8a80')+line(`M17206 ${G+6}L17222 ${G-54}L17240 ${G+6}`,7,'#7a4a22')+`<path d="M17184 ${G-60}V-20" stroke="#6b4a1e" stroke-width="4.500"/><path d="M17184 ${G-60}V-20" stroke="#e0bd6a" stroke-width="2.200" stroke-dasharray="7 2.500"/>`+wheel(17222,G-58,36)+boulder(17322,G+20,46,30,'#8db09a')+[17052,17256].map(grass).join('');
  // the ledge. It is as wide as two feet, and one foot is one's own
  s+=`<path d="M18052 ${G+3}Q18400 ${G-2} 18700 ${G+1}T19050 ${G+2}L19064 ${G+10}L19058 ${G+26}L19034 ${G+38}L19010 ${G+36}L18984 ${G+54}L18950 ${G+46}L18914 ${G+66}L18872 ${G+50}L18820 ${G+44}L18770 ${G+58}L18716 ${G+46}L18650 ${G+52}L18590 ${G+44}L18520 ${G+60}L18460 ${G+46}L18396 ${G+54}L18330 ${G+42}L18286 ${G+56}L18250 ${G+44}L18196 ${G+60}L18150 ${G+44}L18112 ${G+52}L18080 ${G+38}L18054 ${G+34}L18046 ${G+18}Z" fill="url(#gs)" stroke="${INK}" stroke-width="1.900" stroke-linejoin="round"/><path d="${Array.from({length:14},(_,k)=>`M${18150+k*64} ${G+12+(k%3)*6}h${18+(k%4)*7}`).join('')}" stroke="#a7a887" stroke-width="2.200" stroke-linecap="round"/><path d="${Array.from({length:13},(_,k)=>`M${18120+k*70+(k*31)%22} ${G+32}l${k%2?-5:4} ${9+(k*7)%8}`).join('')}" stroke="${INK}" stroke-width="1.400" opacity=".5" stroke-linecap="round"/>`;
  s+=`<path d="M17872 ${G+2}H17950V${G+12}H17872ZM18046 ${G+1}H18142V${G+27}H18046Z" fill="#c08a48" stroke="${INK}" stroke-width="1.700"/><path d="${[18062,18078,18094,18110,18126].map(x=>`M${x} ${G+2}l-3 24`).join('')}M17892 ${G+3}v8M17912 ${G+3}v8M17932 ${G+3}v8" stroke="#7a4a22" stroke-width="1.800"/>`
    +line(`M17932 ${G+3}V130M18072 ${G+5}V130`,8,'#8a5d2a')+line(`M17934 176L17962 136M18070 176L18042 136`,4,'#a8692f')+line(`M17914 134H18090`,7,'#a8692f')+roof(18002,124,134,30,'#17695a')
    +`<path d="M18022 154L18080 ${G-54}" stroke="#6b4a1e" stroke-width="4"/><path d="M18022 154L18080 ${G-54}" stroke="#e0bd6a" stroke-width="2" stroke-dasharray="7 2.500"/>${line(`M18011 136V152`,4,'#7f8f8c')}<circle cx="18011" cy="152" r="12" fill="#a8692f" stroke="${INK}" stroke-width="2.200"/><circle cx="18011" cy="152" r="7.500" fill="none" stroke="#7a4a22" stroke-width="2"/><circle cx="18011" cy="152" r="2.800" fill="#d9a441" stroke="${INK}"/>`+wheel(18086,G-40,17,4);
  // the place of the keeper. Her lectern stands in front of her, see people
  s+=line(`M18184 ${G+5}V${G-140}M18300 ${G+5}V${G-140}`,6,'#7a2417')+line(`M18174 ${G-134}H18310`,5,'#a4231a')+roof(18242,G-140,106,28,'#8d1c14')+`<rect x="18221" y="${G-176}" width="42" height="42" fill="${INK}" stroke="#d9a441" stroke-width="2.600"/>${zh('龛',18242,G-144,32,'#f3cf82')}`+lantern(18200,G-116,.85);
  // a smooth stone. Somebody has stood here with a nail in his hand, a long time ago
  s+=`<path d="M18874 ${G+7}C18862 ${G-44} 18876 ${G-108} 18912 ${G-112}S18956 ${G-58} 18946 ${G+7}Z" fill="#b9c7b8" stroke="${INK}" stroke-width="2"/><path d="M18912 ${G-112}C18948 ${G-114} 18956 ${G-58} 18946 ${G+7}H18926C18940 ${G-50} 18936 ${G-92} 18912 ${G-112}Z" fill="#0b2230" opacity=".2"/><path d="M18880 ${G-50}C18882 ${G-80} 18892 ${G-98} 18904 ${G-103}" fill="none" stroke="#fffaf0" stroke-width="2.600" stroke-linecap="round" opacity=".7"/><path d="${[0,1,2,3,4].map(r=>{let x=18884+r%2,d='';for(let k=0;x<[18931,18926,18932,18924,18908][r];k++){const n=2+(r*5+k*3)%4;d+=`M${x} ${G-80+r*13}`;for(let j=0;j<n;j++)d+=['l1.200 -4l1.300 4','c0 -4 2.600 -4 2.600 -.500l.3 .8','l1 -7.500l1 7.500','q1.600 1.200 2.600 -2.600l.2 2.400','l1.800 -3.500l.3 7l.8 -3.500'][(r*3+k*5+j*7+j*k)%5];x+=n*2.7+4}return d}).join('')}" fill="none" stroke="#4f6a66" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>`;
  // here it stops. There is a chain, and on the other side there is a roof
  s+=`<path d="M19016 ${G+5}L19020 ${G-58}Q19034 ${G-68} 19046 ${G-58}L19050 ${G+5}Z" fill="#8fa39b" stroke="${INK}" stroke-width="2"/><path d="M19038 ${G-64}Q19044 ${G-62} 19046 ${G-58}L19050 ${G+5}H19038Z" fill="#0b2230" opacity=".2"/>${line(`M19018 ${G-24}H19049M19019 ${G-44}H19047`,4,'#46585a')}<path d="M19024 ${G-34}q-16 6 -20 22l6 -3l3 6q3 -14 14 -22ZM19040 ${G-34}q14 8 13 26l-6 -5l-4 5q3 -14 -8 -23Z" fill="#d93526" stroke="${INK}" stroke-width="1.300"/><g id="chain">${chain()}</g><path d="M19040 ${G+22}V${G+8}Q19049 ${G-2} 19058 ${G+8}V${G+22}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M19040 ${G+22}V${G+8}Q19049 ${G-2} 19058 ${G+8}V${G+22}" fill="none" stroke="#7f8f8c" stroke-width="4.600" stroke-linecap="round"/>`
    +gorge();
  return s}
function world(){
  const mid=[[40,400,390],[330,330,300],[640,300,250],[1250,360,350],[1660,420,420],[2180,330,300],[2440,430,390],[2890,330,290],[3300,470,430],[3640,300,230],[3960,400,350],[4400,520,300],[4860,460,380],[5140,420,300],[5290,300,370],[7520,460,400],[7800,380,300],[8010,340,360],[10480,330,320],[10860,430,400],[11330,360,330],[11820,450,420],[12320,380,350],[12760,460,430],[13180,420,190],[13900,520,170],[14620,480,200],[15300,460,240],[15760,520,360],[16260,760,560],[16560,420,420],[16800,460,500],[17090,420,560]];
  let s=DEFS+mid.map(([x,w,h])=>peak(x,G+60,w,h,'gm',1)).join('')+[[150,270,170],[1430,205,200],[2010,250,170],[2760,215,190],[3420,235,200],[4080,225,220],[4660,240,230],[5060,210,190],[7560,230,190],[10620,190,200],[11480,205,220],[12180,180,190],[12980,150,230],[13500,110,190],[14020,170,260],[14640,120,210],[15240,160,230],[15700,110,190],[16500,150,210],[16860,96,200]].map(c=>cloud(...c)).join('');
  // the ground, and the road along it
  s+=`<path d="M-40 ${G+3}Q240 ${G-5} 620 ${G}T1500 ${G}T2500 ${G}T4030 ${G}L4170 ${G+2}Q4194 ${G+60} 4170 620H-40Z" fill="url(#gg)" stroke="#f0cf7c" stroke-width="2"/><path d="M-40 ${G+5}Q900 ${G} 1800 ${G+4}T4160 ${G+5}L4164 ${G+30}Q2900 ${G+38} 1800 ${G+29}T-40 ${G+33}Z" fill="#dcbb74"/><path d="${Array.from({length:58},(_,k)=>`M${k*71+20} ${G+14+(k%3)*6}h${18+(k%4)*7}`).join('')}" stroke="#b08a48" stroke-width="2.4" stroke-linecap="round"/>`;
  // the road in
  s+=pine(76,G+2,1.7)+pine(330,G+2,1.25)+pine(700,G+2,1.5)+`<path d="M470 ${G}V${G-92}" stroke="#4d2c1c" stroke-width="8"/><path d="M424 ${G-104}H520L538 ${G-84}L520 ${G-64}H424Z" fill="#cf9450" stroke="${INK}" stroke-width="2"/>${zh('渡口镇',474,G-74,29)}`+[210,390,560,600].map(grass).join('');
  // the Rain Inn
  s+=wall(950,G-120,250,88,'#f0d190',4)+lattice(880,G-142,56,48)+lattice(1020,G-142,56,48)+roof(950,G-206,250,54,'#154e7d')+`<rect x="800" y="${G-126}" width="300" height="9" fill="#7a2417" stroke="${INK}" stroke-width="1.4"/>`
    +wall(950,G,330,118,'#f6dea2',4)+lattice(836,G-34,58,56)+lattice(1066,G-34,58,56)+roof(950,G-112,340,38,'#1c6a94')+`<rect x="908" y="${G-150}" width="84" height="36" rx="3" fill="${INK}" stroke="#d9a441" stroke-width="3"/>${zh('听雨',950,G-122,30,'#f3cf82')}`
    +`<rect x="912" y="${G-98}" width="76" height="98" fill="#ffd36b" stroke="${INK}" stroke-width="2"/><path d="M918 ${G}V${G-62}H944V${G}M956 ${G-80}h26" stroke="#c78a35" stroke-width="3" fill="none"/>
    <g id="door"><rect x="912" y="${G-98}" width="76" height="98" fill="#7a4a22" stroke="${INK}" stroke-width="2.4"/><path d="M950 ${G-98}V${G}M925 ${G-92}V${G-6}M938 ${G-92}V${G-6}M963 ${G-92}V${G-6}M976 ${G-92}V${G-6}" stroke="#4d2c1c" stroke-width="2"/><circle cx="943" cy="${G-46}" r="4.500" fill="none" stroke="#d9a441" stroke-width="2.600"/><circle cx="957" cy="${G-46}" r="4.500" fill="none" stroke="#d9a441" stroke-width="2.600"/>
    <g id="slot" opacity="0"><rect x="931" y="${G-80}" width="38" height="15" fill="#ffd36b" stroke="${INK}" stroke-width="2"/><path d="M937 ${G-77}l8 2M963 ${G-77}l-8 2" stroke="${INK}" stroke-width="2.4"/><circle cx="942" cy="${G-71}" r="2.400"/><circle cx="958" cy="${G-71}" r="2.400"/></g></g>`
    +lantern(900,G-90)+lantern(1000,G-90)+`<ellipse cx="1096" cy="${G-14}" rx="17" ry="15" fill="#8a4b2a" stroke="${INK}" stroke-width="1.6"/><path d="M1084 ${G-28}h24" stroke="${INK}" stroke-width="4"/>`;
  // the street, and Quickbrush's stall
  s+=house(1262,130,96,'#17695a','#f0d190')+crate(1180)+crate(1186,26,22,G-28)+house(1700,140,104,'#8d1c14','#f6dea2')
    +`<path d="M1420 ${G}V${G-124}M1570 ${G}V${G-124}" stroke="#4d2c1c" stroke-width="7"/><rect x="1412" y="${G-118}" width="166" height="82" fill="#cf9450" stroke="${INK}" stroke-width="2"/>${[0,1,2,3].map(k=>`<g transform="translate(${1434+k*41} ${G-108}) rotate(${[-3,2,-1,4][k]})"><rect x="-14" width="29" height="58" fill="#fffaf0" stroke="${INK}" stroke-width="1.400"/><path d="M-6 12h13M-6 21h13M-6 30h9M-6 39h13" stroke="${INK}" stroke-width="1.700"/><rect x="2" y="44" width="9" height="9" fill="#d93526"/></g>`).join('')}${roof(1495,G-118,170,28,'#154e7d')}<rect x="1452" y="${G-32}" width="86" height="24" fill="#a4231a" stroke="${INK}" stroke-width="1.6"/>${zh('快笔',1495,G-13,20,'#fbeecb')}`+[1360,1610,1800].map(grass).join('');
  // the ferry office and the stone
  s+=pine(1826,G+2,1.35)+`<path d="M1868 ${G}V${G-136}M2032 ${G}V${G-136}" stroke="#7a2417" stroke-width="9"/>${roof(1950,G-128,190,44,'#1c6a94')}<rect x="1902" y="${G-163}" width="96" height="36" fill="${INK}" stroke="#d9a441" stroke-width="2.600"/>${zh('渡口司',1950,G-135,28,'#f3cf82')}`
    +`<path d="M2096 ${G+4}L2104 ${G-122}Q2130 ${G-140} 2156 ${G-122}L2164 ${G+4}Z" fill="#2b4650" stroke="${INK}" stroke-width="2.400"/><path d="M2112 ${G-114}Q2130 ${G-126} 2142 ${G-120}" stroke="#6f9099" stroke-width="3" fill="none"/>${zh('内力',2130,G-88,23,'#f3cf82')}${Array.from({length:10},(_,k)=>`<circle class="lamp" cx="${2117+(k%2)*26}" cy="${G-10-Math.floor(k/2)*15}" r="5.500" fill="#12303c" stroke="#6f9099" stroke-width="1.500"/>`).join('')}`+[2240,2290].map(grass).join('');
  // Hong's yard
  s+=`<path d="M2360 ${G-62}H2540M2360 ${G-30}H2540" stroke="#8a5d2a" stroke-width="6"/>${[2364,2408,2452,2496,2536].map(x=>`<path d="M${x} ${G}V${G-80}" stroke="#7a4a22" stroke-width="8" stroke-linecap="round"/>`).join('')}`
    +wall(2650,G,190,128,'#f0d190',3)+roof(2650,G-122,200,42,'#8d1c14')
    +`<rect x="2572" y="${G-110}" width="152" height="70" fill="#fffaf0" stroke="${INK}" stroke-width="1.8"/><path d="M2566 ${G-112}h164M2566 ${G-38}h164" stroke="#a4231a" stroke-width="7" stroke-linecap="round"/><g font-size="9.300" class="mono" text-anchor="start"><text x="2580" y="${G-93}">int doubleValue(int x) {</text><text x="2594" y="${G-79}">x *= 2;</text><text x="2594" y="${G-65}">return x;</text><text x="2580" y="${G-51}">}</text></g>`
    +flag(2768,G-190,'洪家拳')+`<g stroke="${INK}" stroke-width="1.8"><rect x="2380" y="${G-104}" width="20" height="104" rx="8" fill="#b07a3c"/><path d="M2390 ${G-82}l34 -8M2390 ${G-66}l-34 -4M2390 ${G-46}l32 4" stroke="#7a4a22" stroke-width="8" stroke-linecap="round"/></g>`+pine(2900,G+2,1.2)+[2340,2830].map(grass).join('');
  // the stone gate with its thirty studs
  s+=`<g clip-path="url(#cs)"><g id="slab"><rect x="3150" y="${G-168}" width="112" height="170" fill="#7f8f8c" stroke="${INK}" stroke-width="2.600"/><path d="M3156 ${G-160}L3200 ${G-162}M3240 ${G-90}l14 26M3160 ${G-40}l12 30" stroke="#5d6f6c" stroke-width="2"/>${Array.from({length:30},(_,k)=>`<circle class="stud" cx="${3168+(k%5)*19}" cy="${G-16-Math.floor(k/5)*27}" r="6" fill="#46585a" stroke="${INK}" stroke-width="1.6"/>`).join('')}</g></g>`
    +[3140,3272].map(x=>`<rect x="${x-13}" y="${G-206}" width="26" height="212" fill="#a4231a" stroke="${INK}" stroke-width="2"/><rect x="${x-19}" y="${G-12}" width="38" height="20" fill="#7f8f8c" stroke="${INK}" stroke-width="1.8"/>`).join('')
    +`<rect x="3116" y="${G-202}" width="180" height="26" fill="#1c6a94" stroke="${INK}" stroke-width="2"/>${roof(3206,G-202,196,46,'#154e7d')}<rect x="3160" y="${G-205}" width="92" height="36" fill="${INK}" stroke="#d9a441" stroke-width="3"/>${zh('三十',3206,G-177,30,'#f3cf82')}`;
  // the square behind the gate, and the board where orders are put up
  s+=pine(3336,G+2,1.3)+`<path d="M3356 ${G}V${G-150}M3484 ${G}V${G-150}" stroke="#7a2417" stroke-width="9"/><rect x="3346" y="${G-142}" width="148" height="90" fill="#cf9450" stroke="${INK}" stroke-width="2"/><path d="M3346 ${G-112}H3494M3346 ${G-82}H3494" stroke="#8a5d2a" stroke-width="1.500"/>${roof(3420,G-142,164,28,'#154e7d')}
    <path d="M3444 ${G-128}h15v26q0 5 -5 7l-17 7q-9 2 -9 -6q0 -5 6 -7l10 -5Z" fill="#a4231a" stroke="${INK}" stroke-width="1.600"/><path d="M3444 ${G-121}h15" stroke="#fbeecb" stroke-width="3"/><circle cx="3451" cy="${G-130}" r="2.200" fill="${INK}"/>
    <g id="warrant" opacity="0"><rect x="3354" y="${G-136}" width="132" height="78" fill="#fffaf0" stroke="${INK}" stroke-width="1.400"/><path d="M3354 ${G-132}h132M3354 ${G-62}h132" stroke="#d9a441" stroke-width="4"/><g font-size="9.300" class="mono"><text x="3362" y="${G-110}">if (badge = 7) {</text><text x="3376" y="${G-96}">arrest(badge);</text><text x="3362" y="${G-82}">}</text></g>${[3440,3456,3472].map(x=>`<rect x="${x-6}" y="${G-78}" width="11" height="11" fill="#d93526"/>`).join('')}</g>`
    +willow(3640)+`<g id="nets"><path d="M3730 ${G}L3742 ${G-84}L3754 ${G}M3856 ${G}L3868 ${G-84}L3880 ${G}M3736 ${G-80}H3874" stroke="#7a4a22" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M3744 ${G-78}Q3805 ${G+2} 3866 ${G-78}M3756 ${G-78}Q3805 ${G-24} 3854 ${G-78}M3772 ${G-78}Q3805 ${G-46} 3838 ${G-78}M3762 ${G-78}L3786 ${G-41}M3784 ${G-78}L3806 ${G-38}M3806 ${G-78}V${G-38}M3828 ${G-78}L3806 ${G-38}M3848 ${G-78}L3826 ${G-41}" stroke="#46585a" stroke-width="1.500" fill="none"/></g>`+[3300,3530,3700,3915].map(grass).join('');
  // the landing
  s+=`<path d="M4174 ${G+34}H5400V620H3990Q4150 ${G+120} 4174 ${G+34}Z" fill="url(#gw)"/><path d="M4174 ${G+34}Q4150 ${G+120} 3990 620" fill="none" stroke="#d9f0ea" stroke-width="3" opacity=".7"/><path d="${Array.from({length:44},(_,k)=>`M${4200+(k*137)%1100} ${G+52+(k*31)%110}q16 -7 32 0t32 0`).join('')}" stroke="#d9f0ea" stroke-width="2" fill="none" opacity=".6"/>`
    +`<path d="M4030 ${G+8}H4330" stroke="#8a5d2a" stroke-width="15"/><path d="${Array.from({length:15},(_,k)=>`M${4036+k*21} ${G+1}v15`).join('')}" stroke="#4d2c1c" stroke-width="2"/><path d="M4182 ${G+14}V${G+78}M4250 ${G+14}V${G+82}M4316 ${G+14}V${G+86}" stroke="#4d2c1c" stroke-width="9"/>`
    +`<path d="M3948 ${G}V${G-128}M4040 ${G}V${G-128}M3934 ${G-122}H4054" stroke="#7a2417" stroke-width="9"/>${roof(3994,G-126,120,26,'#1c6a94')}<g id="bell"><path d="M3994 ${G-120}v16" stroke="${INK}" stroke-width="4"/><path d="M3970 ${G-46}Q3976 ${G-58} 3976 ${G-82}Q3978 ${G-104} 3994 ${G-104}T4012 ${G-82}Q4012 ${G-58} 4018 ${G-46}Z" fill="#c08a3a" stroke="${INK}" stroke-width="2.200"/><path d="M3974 ${G-60}H4014M3977 ${G-80}H4011" stroke="#7a4a22" stroke-width="2"/></g>`
    +`<g id="boat"><path d="M4476 ${G+8}V${G-34}H4460" stroke="#4d2c1c" stroke-width="4" fill="none"/>${lantern(4460,G-20,.8)}<path d="M4360 ${G+46}Q4376 ${G+76} 4420 ${G+76}H4530Q4566 ${G+72} 4580 ${G+40}Q4470 ${G+58} 4360 ${G+46}Z" fill="#5a3a22" stroke="${INK}" stroke-width="2"/><path d="M4420 ${G+50}Q4430 ${G+8} 4476 ${G+8}T4530 ${G+50}Z" fill="#b8914c" stroke="${INK}" stroke-width="2"/><path d="M4592 ${G-54}L4568 ${G+110}" stroke="#7a4a22" stroke-width="4" stroke-linecap="round"/>${put(4552,G+50,1.4,LU)}</g>`;
  s+=cave()+hall()+garden()+plain()+works();
  return s+`<g id="paper"><rect x="0" y="-10" width="170" height="640" fill="url(#gp)"/><rect x="169" y="-10" width="11000" height="640" fill="#f6e6bd"/></g>`;
}

/* ---- people, feet at 0,0 ---- */
// two figures (fa, fb), and colors that the student has chosen: --scarf and --hat
const HERO=`<path class="fb" d="M-2 -47Q-14 -45 -13 -33Q-13 -22 -20 -11Q-11 -12 -8 -20Q-5 -29 -1 -35Z" fill="#1d2230" stroke="${INK}" stroke-width="1.300" stroke-linejoin="round"/><path id="scarf2" fill="none" style="stroke:color-mix(in srgb,var(--scarf,#d93526) 72%,#1a0a10)" stroke-width="4.200" stroke-linecap="round"/><path id="scarf" fill="none" style="stroke:var(--scarf,#d93526)" stroke-width="5" stroke-linecap="round"/><path d="M-13 -13L9 -49" stroke="${INK}" stroke-width="3.400"/><path d="M5 -49l9 5" stroke="#d9a441" stroke-width="3"/>
 <path id="legA" d="M-3 -10L-5 0" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path id="legB" d="M3 -10L5 0" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
 <path class="fa" d="M-12 -7L-7 -34Q0 -39 7 -34L12 -7Q0 -2 -12 -7Z" fill="#fdf5df" stroke="${INK}" stroke-width="1.600"/><path class="fa" d="M2 -35L-3 -22L-5 -5" fill="none" stroke="${INK}" stroke-width="1.200"/>
 <path class="fb" d="M-16 -5Q-8 -18 -6.500 -34Q0 -39 6.500 -34Q8 -18 16 -5Q10 -1.500 5 -4Q0 -.5 -5 -4Q-10 -1.500 -16 -5Z" fill="#fdf5df" stroke="${INK}" stroke-width="1.600" stroke-linejoin="round"/><path class="fb" d="M2 -35L-3 -25M-4 -18L-6 -5M5 -18L7 -5" fill="none" stroke="${INK}" stroke-width="1.100"/>
 <path class="fa" d="M-9 -23L9 -23L9.500 -18L-10 -18Z" style="fill:var(--scarf,#d93526)"/><path class="fb" d="M-8 -26H8L9 -20H-9ZM3 -20.500L6 -9.500L9.500 -10.500L6.500 -20.500Z" style="fill:var(--scarf,#d93526)"/><path d="M6 -32L15 -25" stroke="#fdf5df" stroke-width="6" stroke-linecap="round"/><circle cx="16" cy="-24" r="3" fill="#eec093"/>
 <circle cy="-41" r="7.500" fill="#eec093" stroke="${INK}" stroke-width="1.300"/><circle cx="4" cy="-40" r="1.200" fill="${INK}"/><path class="fb" d="M3.200 -42l3 -1.200M-7 -44Q-4 -38 -5.500 -31" fill="none" stroke="#1d2230" stroke-width="1.900" stroke-linecap="round"/><path class="fb" d="M-9.500 -34l-6 -4l.5 6.500ZM-9.500 -34l-4.500 5.500l6 .5Z" style="fill:var(--scarf,#d93526)" stroke="${INK}" stroke-width=".8"/>
 <path d="M-19 -43L0 -61L19 -43Q0 -36 -19 -43Z" style="fill:var(--hat,#d9a441)" stroke="${INK}" stroke-width="1.600"/><path d="M0 -61L-7 -40M0 -61L7 -40" stroke="${INK}" stroke-opacity=".5" stroke-width="1.100"/>`;
// the same, standing still, for the page on which one chooses
const heroCard=(fig,scarf,hat)=>`<svg viewBox="-36 -65 60 68" aria-hidden="true" style="--scarf:${scarf};--hat:${hat}">${HERO.replace(new RegExp(`<path class="f${fig==='a'?'b':'a'}"[^>]*/>`,'g'),'').replace(/ class="f[ab]"/g,'').replace(/ id="\w+"/g,'').replace('<path fill="none" style="stroke:color-mix','<path d="M-3 -33C-10 -31 -16 -23 -26 -24" fill="none" style="stroke:color-mix').replace('<path fill="none" style="stroke:var(--scarf','<path d="M-3 -34C-12 -38 -20 -30 -31 -35" fill="none" style="stroke:var(--scarf')}</svg>`;
const eyes=`<circle cx="-3" cy="-46" r="1.200" fill="${INK}"/><circle cx="3" cy="-46" r="1.200" fill="${INK}"/>`;
const QIU=person('#a4231a',{hair:'#5b5450',extra:eyes+`<path d="M-9 -30H9L12 -7Q0 -3 -12 -7Z" fill="#fbeecb" stroke="${INK}" stroke-width="1.200"/><path d="M-9 -50Q0 -60 9 -50Q4 -54 0 -54T-9 -50Z" fill="#1c6a94"/><path d="M-3 -42q3 2 6 0" stroke="${INK}" stroke-width="1.100" fill="none"/><path d="M-9 -32L-18 -24M9 -32L18 -24" stroke="#a4231a" stroke-width="5" stroke-linecap="round"/><circle cx="-19" cy="-23" r="2.800" fill="#eec093"/><circle cx="19" cy="-23" r="2.800" fill="#eec093"/>`});
const BAO=person('#154e7d',{extra:`<path d="M-10 -51H10V-57Q8 -65 0 -65T-10 -57Z" fill="${INK}"/><path d="M-10 -54H-25V-51H-10M10 -54H25V-51H10" fill="${INK}" stroke="${INK}" stroke-width="1.500"/><circle cx="-3.600" cy="-46" r="3" fill="#fff" stroke="${INK}" stroke-width="1.100"/><circle cx="3.600" cy="-46" r="3" fill="#fff" stroke="${INK}" stroke-width="1.100"/><circle cx="-3.600" cy="-46" r="1.100"/><circle cx="3.600" cy="-46" r="1.100"/><path d="M-3 -40Q-6 -36 -6 -32M3 -40Q6 -36 6 -32" stroke="${INK}" stroke-width="1.300" fill="none"/>`});
const HONG=`<path d="M-9 -8L-11 0M9 -8L11 0" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M-18 -5L-13 -30H13L18 -5Q0 1 -18 -5Z" fill="#154e7d" stroke="${INK}" stroke-width="1.800"/><path d="M-19 -28Q-24 -54 -10 -56H10Q24 -54 19 -28Q0 -20 -19 -28Z" fill="#e0a27a" stroke="${INK}" stroke-width="1.800"/><path d="M-6 -40Q0 -36 6 -40M0 -56V-42" stroke="#a96d49" stroke-width="1.400" fill="none"/>
 <path d="M-17 -50L-30 -38L-22 -24M17 -50L30 -38L22 -24" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M-17 -50L-30 -38L-22 -24M17 -50L30 -38L22 -24" fill="none" stroke="#e0a27a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M-20 -31H20V-22H-20Z" fill="#d93526" stroke="${INK}" stroke-width="1.500"/><path d="M8 -24l5 17l5 -2l-5 -15" fill="#d93526" stroke="${INK}" stroke-width="1.200"/>
 <circle cy="-66" r="12" fill="#e0a27a" stroke="${INK}" stroke-width="1.500"/><path d="M-11 -64Q-9 -40 0 -38Q9 -40 11 -64Q6 -57 0 -58T-11 -64Z" fill="#f4f1e6" stroke="${INK}" stroke-width="1.200"/><path d="M-9 -71L-2 -69M9 -71L2 -69" stroke="#f4f1e6" stroke-width="3.400"/><circle cx="-4.500" cy="-66" r="1.500"/><circle cx="4.500" cy="-66" r="1.500"/><path d="M-4 -77q4 -3 8 0" stroke="#fff" stroke-width="2" fill="none"/>`;
const MERCHANT=person('#6d4a8d',{hair:'#0b2230',extra:eyes+`<path d="M-10 -52H10L7 -61H-7Z" fill="#d9a441" stroke="${INK}" stroke-width="1.300"/><path d="M-9 -32L-17 -34M8 -32L15 -28" stroke="#6d4a8d" stroke-width="5" stroke-linecap="round"/><g transform="rotate(-8 -20 -40)"><rect x="-28" y="-50" width="14" height="20" fill="#fffaf0" stroke="${INK}" stroke-width="1.200"/><path d="M-25 -45h8M-25 -41h8M-25 -37h5" stroke="${INK}" stroke-width="1.100"/><rect x="-19" y="-35" width="3.500" height="3.500" fill="#d93526"/></g>`});
const sore=c=>`<g transform="translate(0 13)">${person(c,{extra:eyes+`<path d="M-9 -52L9 -47L9 -51L-6 -55Z" fill="#fff" stroke="${INK}" stroke-width=".9"/><path d="M-3 -40q3 -2 6 0" stroke="${INK}" stroke-width="1.200" fill="none"/><path d="M8 -32L16 -22L6 -18" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>`})}</g><path d="M-22 1Q0 -13 22 1Q0 9 -22 1Z" fill="${c}" stroke="${INK}" stroke-width="1.500"/>`;
// his own badge has been there all along, for anybody who looks
const TIE=`<path d="M-18 -20L-34 6" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-13 -24L-22 -17" stroke="#d9a441" stroke-width="3.500"/><path d="M-8 -8L-10 0M8 -8L10 0" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M-18 -5L-14 -41Q0 -47 14 -41L18 -5Q0 1 -18 -5Z" fill="#2b4650" stroke="${INK}" stroke-width="1.800"/><path d="M-15 -39L-22 -21M15 -39L22 -21" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M-15 -39L-22 -21M15 -39L22 -21" stroke="#2b4650" stroke-width="8" stroke-linecap="round"/><circle cx="-23" cy="-18" r="3.600" fill="#d9a47a" stroke="${INK}"/><circle cx="23" cy="-18" r="3.600" fill="#d9a47a" stroke="${INK}"/>
 <path d="M-22 -36Q-20 -46 -7 -44L-8 -34ZM22 -36Q20 -46 7 -44L8 -34Z" fill="#9fb0b2" stroke="${INK}" stroke-width="1.500"/><path d="M-16.500 -21H16.500V-15H-17Z" fill="#a4231a" stroke="${INK}" stroke-width="1.200"/><rect x="-5.500" y="-37" width="12" height="13" rx="1.500" fill="#f3cf82" stroke="${INK}" stroke-width="1.200"/><text x=".5" y="-26.500" font-size="11" fill="${INK}">7</text>
 <path d="M-9 -60H9V-51Q8 -43 0 -43T-9 -51Z" fill="#d9a47a" stroke="${INK}" stroke-width="1.500"/><path d="M-7 -56H-1.500M1.500 -56H7" stroke="${INK}" stroke-width="2.200"/><circle cx="-4" cy="-53" r="1.200"/><circle cx="4" cy="-53" r="1.200"/><path d="M-7 -47Q-4 -51 0 -49.500Q4 -51 7 -47Q3 -48 0 -47.500T-7 -47Z" fill="${INK}"/>
 <path d="M-15 -58H15L11 -63V-69Q0 -74 -11 -69V-63Z" fill="#17242c" stroke="${INK}" stroke-width="1.500"/><path d="M-11 -63H11" stroke="#d9a441" stroke-width="2"/><path d="M0 -72q-9 -7 -14 1q8 -2 14 2q6 -4 14 -2q-5 -8 -14 -1Z" fill="#d93526"/>`;
const HUI=person('#7a3f63',{hair:'#8d8a86',extra:eyes+`<path d="M-10 -31L0 -20L10 -31L14 -12Q0 -4 -14 -12Z" fill="#d9a441" stroke="${INK}" stroke-width="1.200"/><g class="wool"><circle cx="-10" cy="-46" r="4.200" fill="#fffaf0" stroke="${INK}" stroke-width="1"/><circle cx="10" cy="-46" r="4.200" fill="#fffaf0" stroke="${INK}" stroke-width="1"/></g><path d="M-3 -41.500q3 1.500 6 0" stroke="${INK}" stroke-width="1.100" fill="none"/><path d="M9 -32L20 -27" stroke="#7a3f63" stroke-width="5" stroke-linecap="round"/><path d="M21 -52V0" stroke="#7a4a22" stroke-width="2.800" stroke-linecap="round"/><circle cx="21" cy="-27" r="2.800" fill="#eec093"/>`});
const SHI=person('#2f7a8f',{extra:eyes+`<path d="M-9 -49Q-8 -58 0 -58T9 -49L6 -52L3 -49L0 -52L-3 -49L-6 -52Z" fill="${INK}"/><path d="M-2 -42h4" stroke="${INK}" stroke-width="1.100"/><path d="M-9 -32L-19 -38" stroke="#2f7a8f" stroke-width="5" stroke-linecap="round"/><circle cx="-20" cy="-39" r="2.700" fill="#eec093"/><path d="M-22 -41l-4 -6" stroke="#fffaf0" stroke-width="2.600" stroke-linecap="round"/><path d="M-10 -10l5 3M4 -14l6 -2M-3 -25l5 2" stroke="#f4efdc" stroke-width="1.800" opacity=".8"/>`});
const LION=`<path d="M-58 0H58L52 -20H-52Z" fill="#6d8480" stroke="${INK}" stroke-width="2"/><path d="M-36 -20Q-50 -66 -26 -92H26Q50 -66 36 -20Z" fill="#8fa39b" stroke="${INK}" stroke-width="2"/><path d="M36 -24Q62 -30 56 -58Q52 -70 44 -62Q52 -46 36 -40" fill="#8fa39b" stroke="${INK}" stroke-width="2"/>
 <path d="M-28 -20V-54Q-28 -62 -18 -62T-8 -54V-20M8 -20V-54Q8 -62 18 -62T28 -54V-20" fill="#9db1a8" stroke="${INK}" stroke-width="2"/><path d="M-33 -20Q-33 -31 -18 -31T-4 -20ZM4 -20Q4 -31 18 -31T33 -20Z" fill="#b1c3b8" stroke="${INK}" stroke-width="1.800"/><path d="M-23 -20v-6M-14 -20v-6M14 -20v-6M23 -20v-6" stroke="${INK}" stroke-width="1.500"/>
 ${Array.from({length:15},(_,k)=>{const a=-Math.PI*1.32+k*Math.PI*1.64/14,x=Math.cos(a)*37,y=-112+Math.sin(a)*34;return`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10.500" fill="#23806f" stroke="${INK}" stroke-width="1.600"/><path d="M${(x-4).toFixed(1)} ${y.toFixed(1)}a4 4 0 1 1 4 4" stroke="#9fd0c4" stroke-width="1.500" fill="none"/>`}).join('')}
 <path d="M-34 -120Q-34 -142 0 -142T34 -120Q36 -92 22 -84Q0 -76 -22 -84Q-36 -92 -34 -120Z" fill="#a9bcb1" stroke="${INK}" stroke-width="2"/><path d="M-26 -126Q-16 -138 -4 -126M26 -126Q16 -138 4 -126" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-14" cy="-117" r="7" fill="#fffaf0" stroke="${INK}" stroke-width="1.600"/><circle cx="14" cy="-117" r="7" fill="#fffaf0" stroke="${INK}" stroke-width="1.600"/><circle cx="-12" cy="-116" r="3"/><circle cx="12" cy="-116" r="3"/>
 <path d="M-9 -109Q0 -116 9 -109Q6 -101 0 -101T-9 -109Z" fill="#a4231a" stroke="${INK}" stroke-width="1.500"/><path d="M-22 -99Q0 -92 22 -99Q18 -82 0 -82T-22 -99Z" fill="#5a1a14" stroke="${INK}" stroke-width="1.800"/><path d="M5 -95.500L9 -85L13 -96.500Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.200"/><path d="M-30 -78Q0 -62 30 -78" stroke="#a4231a" stroke-width="6" fill="none"/><circle cy="-68" r="6.500" fill="#d9a441" stroke="${INK}" stroke-width="1.500"/>`;
const STRAW=`<path d="M0 0V-58M-24 -38H24" stroke="#7a4a22" stroke-width="5" stroke-linecap="round"/><path d="M-11 -10L-9 -42Q0 -47 9 -42L11 -10L6 -14L2 -8L-3 -14L-7 -8Z" fill="#d9b45c" stroke="${INK}" stroke-width="1.400"/><path d="M-20 -42l-9 3l6 2l-7 4M20 -42l9 3l-6 2l7 4M-5 -38l-1 20M3 -40l1 22" stroke="#8a5d1c" stroke-width="1.800" fill="none"/><circle cy="-55" r="9" fill="#e6c877" stroke="${INK}" stroke-width="1.400"/><path d="M-5 -57l3 3m0 -3l-3 3M2 -57l3 3m0 -3l-3 3M-3 -50h6" stroke="${INK}" stroke-width="1.300"/><path d="M-15 -61L0 -73L15 -61Q0 -57 -15 -61Z" fill="#b8914c" stroke="${INK}" stroke-width="1.400"/><rect x="-6" y="-37" width="12" height="13" rx="1.500" fill="#f3cf82" stroke="${INK}" stroke-width="1.200"/><text y="-26.500" font-size="11" fill="${INK}">7</text>`;
const DESK=`<path d="M-62 -34H62V-26H-62Z" fill="#8a5d2a" stroke="${INK}" stroke-width="1.800"/><path d="M-54 -26V0M54 -26V0" stroke="#7a4a22" stroke-width="8"/><rect x="-54" y="-26" width="108" height="16" fill="#a4231a" stroke="${INK}" stroke-width="1.400"/><rect x="-30" y="-39" width="36" height="5" fill="#fffaf0" stroke="${INK}" stroke-width="1"/><path d="M34 -36L44 -58" stroke="#7a4a22" stroke-width="2.600"/><rect x="28" y="-40" width="14" height="6" fill="${INK}"/>`;
const WAN=person('#3f6b57',{hair:'#ece8de',extra:eyes+`<circle cy="-60" r="6" fill="#ece8de" stroke="${INK}" stroke-width="1.200"/><path d="M-9 -61L9 -65" stroke="#d9a441" stroke-width="2.200" stroke-linecap="round"/><path d="M-9 -30H9L11 -8Q0 -4 -11 -8Z" fill="#c48a48" stroke="${INK}" stroke-width="1.200"/><path d="M-7 -25h6v6h-6ZM1 -25h6v6h-6ZM-7 -17h6v6h-6ZM1 -17h6v6h-6Z" fill="#f6e6bd" stroke="${INK}" stroke-width=".9"/><path d="M-3 -41.500q3 1.500 6 0M-7 -49l4 1M7 -49l-4 1" stroke="${INK}" stroke-width="1.100" fill="none"/><path d="M9 -31L18 -24" stroke="#3f6b57" stroke-width="5" stroke-linecap="round"/><circle cx="19" cy="-23" r="2.800" fill="#eec093"/><circle cx="21" cy="-16" r="5" fill="none" stroke="#d9a441" stroke-width="2"/><path d="M19 -11v7M23 -12v6" stroke="#d9a441" stroke-width="2"/>`});
const QIAN=person('#c4607a',{hair:'#1b1a24',extra:eyes+`<path d="M-9 -49Q-10 -60 0 -60T9 -49Q4 -55 0 -55T-9 -49Z" fill="#1b1a24"/><path d="M6 -56L18 -66" stroke="#7a4a22" stroke-width="2.600"/><path d="M16 -67q5 -4 6 -1q-1 4 -5 3Z" fill="${INK}"/><path d="M-2.500 -42h5" stroke="${INK}" stroke-width="1.100"/><circle cx="6" cy="-43" r="1.500" fill="${INK}"/><path d="M-9 -31L-19 -26" stroke="#c4607a" stroke-width="5" stroke-linecap="round"/><path d="M-25 -36h11v20h-11Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.200"/><path d="M-22 -32h5M-22 -28h5M-22 -24h3" stroke="${INK}" stroke-width="1.100"/><path d="M-5 -14l4 3M4 -20l3 2" stroke="${INK}" stroke-width="2" opacity=".6"/>`});
const guard=(c,arms,t)=>person(c,{extra:eyes+`<path d="M-10 -51H10L8 -60Q0 -66 -8 -60Z" fill="#17242c" stroke="${INK}" stroke-width="1.200"/><path d="M-10 -52H10" stroke="#d9a441" stroke-width="2"/><path d="M-10 -21H10V-16H-10Z" fill="#d9a441" stroke="${INK}" stroke-width="1"/><path d="${arms}" stroke="${INK}" stroke-width="7.500" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${arms}" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-3 -41.500h6" stroke="${INK}" stroke-width="1.200"/>${zh(t,0,-5,10,'#fbeecb')}`});
const KAI=guard('#2b5f80','M-7 -32L-24 -40M7 -32L24 -40','开'),BI=guard('#7d4a2a','M-7 -32L9 -23M7 -32L-9 -23','闭');
const LU2=person('#6f8f4e',{hair:'#c9c4b8',extra:eyes+`<path d="M-10 -48Q-11 -60 0 -60T10 -48L6 -53H-6Z" fill="#b8752f" stroke="${INK}" stroke-width="1.200"/><path d="M-3 -41q3 -2 6 0" stroke="${INK}" stroke-width="1.100" fill="none"/><path d="M8 -31L15 -22" stroke="#6f8f4e" stroke-width="5" stroke-linecap="round"/><path d="M8 -20h17l-3 12h-11Z" fill="#d9b45c" stroke="${INK}" stroke-width="1.300"/><path d="M9 -20q8 -14 15 0" stroke="#8a5d1c" stroke-width="2" fill="none"/>`});
const MONK=person('#d98a2c',{hair:'#eec093',extra:`<circle cy="-46" r="9" fill="#eec093" stroke="${INK}" stroke-width="1.300"/>${eyes}<path d="M-3 -53h.1M0 -54h.1M3 -53h.1" stroke="${INK}" stroke-width="1.600" stroke-linecap="round"/><path d="M-9 -33L9 -13" stroke="#a4231a" stroke-width="4"/><path d="M-3 -41q3 2 6 0" stroke="${INK}" stroke-width="1.100" fill="none"/>`});
const SMITH=person('#5a5f66',{extra:eyes+`<path d="M-8 -42Q0 -30 8 -42Q4 -39 0 -39T-8 -42Z" fill="${INK}"/><path d="M-9 -30H9L11 -7Q0 -3 -11 -7Z" fill="#8a5d2a" stroke="${INK}" stroke-width="1.300"/><path d="M9 -31L20 -30" stroke="#eec093" stroke-width="6" stroke-linecap="round"/><path d="M20 -44V-20" stroke="#7a4a22" stroke-width="3"/><path d="M13 -49h15v9h-15Z" fill="#7f8f8c" stroke="${INK}" stroke-width="1.400"/>`});
const DUCK=`<path d="M-3 -3v4M4 -3v4" stroke="#d98a2c" stroke-width="2.400"/><path d="M-15 -14Q-6 -10 -2 -14L-4 -23Q-3 -31 4 -31T11 -23Q11 -19 9 -16Q15 -3 1 -3Q-13 -3 -15 -14Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.500"/><path d="M10 -25l10 2l-10 4Z" fill="#d98a2c" stroke="${INK}" stroke-width="1.200"/><circle cx="6" cy="-25" r="1.400" fill="${INK}"/><path d="M-6 -11q5 4 10 0" stroke="${INK}" stroke-width="1.300" fill="none"/>`;
/* ---- the people in the garden. Master Quickbrush is made of paper, and one can see where he was folded ---- */
const QUICK=(()=>{const R=19,A=1.220,p=(r,a)=>`${(Math.sin(a)*r).toFixed(1)} ${(-Math.cos(a)*r).toFixed(1)}`,ribs=[...Array(9)].map((_,i)=>`M0 0L${p(8,-A+A*i/4)}`).join(''),dark=[1,3,5,7].map(i=>`M${p(7,-A+A*i/4)}L${p(R,-A+A*i/4)}A${R} ${R} 0 0 1 ${p(R,-A+A*(i+1)/4)}L${p(7,-A+A*(i+1)/4)}Z`).join('');
 return`<path d="M-5 -42Q-14 -34 -16 -22T-24 -10Q-14 -14 -11 -26T-2 -40Z" fill="#141b26"/><path d="M4 -3Q8 -4 11 -1.200H3" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><g transform="translate(-2 -30) rotate(-35.500)"><path d="M0 27V-24" stroke="${INK}" stroke-width="4.800" stroke-linecap="round"/><path d="M0 26V-24" stroke="#a9773c" stroke-width="2.200"/><path d="M-3 -23.500H3V-28.500H-3Z" fill="#d9a441" stroke="${INK}" stroke-width="1.200"/><path d="M-3.200 -28.500Q-6 -36 .800 -48Q5.600 -36 3.200 -28.500Z" fill="#16202c" stroke="${INK}" stroke-width="1.500"/></g>
 <path d="M-7 -42Q-9.500 -30 -10.500 -21Q-12 -10 -22 -4Q-13 1.200 -3 -1Q6 1.400 13.500 -1.500Q11 -13 9.500 -21Q9.500 -31 7 -42Q0 -45.500 -7 -42Z" fill="#2b5070" stroke="${INK}" stroke-width="1.700" stroke-linejoin="round"/><path d="M-6.600 -41Q-8.600 -30 -9.600 -21Q-11 -10 -20 -4.200Q-15 -2 -10.500 -1.600Q-7 -10 -6.600 -21Z" fill="#203d57"/><path d="M2 -24Q3.500 -11 6 -1.500" stroke="#f7efdc" stroke-width="2.400" fill="none"/><path d="M.600 -24Q1.600 -11 3.600 -1" stroke="${INK}" stroke-width="1.200" fill="none"/><path d="M-3.500 -43L2.400 -30.500L6.200 -42.500" stroke="#fff" stroke-width="3" fill="none"/><path d="M5.500 -42L.800 -27" stroke="${INK}" stroke-width="1.200"/><path d="M-10.600 -24.500H9.700L10 -19.500H-11Z" fill="#c9392b" stroke="${INK}" stroke-width="1.300"/>
 <circle cx=".5" cy="-45" r="7.300" fill="#eec093" stroke="${INK}" stroke-width="1.300"/><g transform="translate(18.500 -30) rotate(24)"><path d="${ribs}" stroke="#8a5d2a" stroke-width="1.100"/><path d="M${p(7,-A)}L${p(R,-A)}A${R} ${R} 0 0 1 ${p(R,A)}L${p(7,A)}A7 7 0 0 0 ${p(7,-A)}Z" fill="#fffaf0"/><path d="${dark}" fill="#ece2c8"/><path d="M${p(7,-A)}L${p(R,-A)}A${R} ${R} 0 0 1 ${p(R,A)}L${p(7,A)}A7 7 0 0 0 ${p(7,-A)}Z" fill="none" stroke="${INK}" stroke-width="1.500"/>${zh('快',0,-8.800,11.500,'#c9291b')}</g>
 <path d="M3 -41Q10 -41 14 -35L18.500 -33L20 -27.500Q17.500 -20 11.500 -13Q9.500 -23 4 -29Z" fill="#3b6a90" stroke="${INK}" stroke-width="1.600" stroke-linejoin="round"/><path d="M19 -26.500Q16.500 -20 12 -15.500" stroke="#f7efdc" stroke-width="2.200" fill="none"/><circle cx="18.500" cy="-30" r="2.900" fill="#eec093" stroke="${INK}" stroke-width="1"/>
 <path d="M-14 -47.500Q-22 -45 -27 -38T-37 -33M-14 -48Q-22 -48 -28 -43" stroke="#d9a441" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M-20.500 -47.500Q-8.500 -53.500 -1 -63.500Q.500 -65.500 2 -63.500Q9.500 -53.500 21.500 -47.500Q.500 -40.500 -20.500 -47.500Z" fill="#c8371f" stroke="${INK}" stroke-width="1.700" stroke-linejoin="round"/><path d="M2.400 -63Q9.500 -53.500 20.800 -47.600Q14 -45.400 7.500 -44.800Q6.500 -54 2.400 -63Z" fill="#a42a17"/><path d="M-.300 -63L-7.500 -45.200M1.300 -63L8.500 -45.200" stroke="${INK}" stroke-opacity=".55" stroke-width="1.200"/><circle cx=".5" cy="-64.600" r="1.900" fill="#d9a441" stroke="${INK}" stroke-width="1"/>`})();
const SHEEP=`<path d="M-15 -10V0M-7 -9V0M7 -9V0M14 -10V0" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${[[-17,-20,9],[-9,-28,10],[2,-30,10],[12,-26,10],[17,-17,8],[8,-13,9],[-4,-12,10],[-14,-13,8],[0,-21,12]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf0" stroke="${INK}" stroke-width="1.700"/>`).join('')}<path d="M-16 -13H15V-28H-14Z" fill="#fffaf0"/><path d="M-9 -23q4 -5 7 0M3 -18q4 -5 7 0M-6 -14q3 -4 6 0" stroke="#b9b3a2" stroke-width="1.300" fill="none"/><path d="M-20 -36Q-31 -37 -31 -26Q-29 -17 -23 -18Q-16 -20 -16 -30Z" fill="#2b2f33" stroke="${INK}" stroke-width="1.500"/><path d="M-18 -34l7 -3l-3 7Z" fill="#2b2f33"/><circle cx="-25" cy="-29" r="1.900" fill="#fffaf0"/><circle cx="-25.400" cy="-29" r=".9" fill="${INK}"/><path d="M-20 -39q5 -7 9 0" fill="#fffaf0" stroke="${INK}" stroke-width="1.300"/><path d="M-19 -17l5 -1" stroke="#d93526" stroke-width="3"/><circle cx="-18" cy="-13" r="3" fill="#d9a441" stroke="${INK}" stroke-width="1.200"/>`;
const YANG=person('#a5895a',{hair:'#3a2a20',extra:eyes+`<path d="M-17 -50Q0 -68 17 -50Q0 -44 -17 -50Z" fill="#d9b45c" stroke="${INK}" stroke-width="1.500"/><path d="M-9 -34H9L6 -25H-6Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.200"/><path d="M-3 -40.500q3 -2 6 0" stroke="${INK}" stroke-width="1.200" fill="none"/><path d="M9 -31L19 -26" stroke="#a5895a" stroke-width="5" stroke-linecap="round"/><path d="M20 0V-56q0 -9 -7 -9t-6 7" stroke="#7a4a22" stroke-width="3" fill="none" stroke-linecap="round"/>`});
const folk=(c,h,x)=>person(c,{hair:h,extra:eyes+x});
const ZHAO=folk('#5f7a9c','#5b5450',`<path d="M-9 -41Q0 -31 9 -41Q4 -38 0 -38T-9 -41Z" fill="#5b5450"/><path d="M-9 -31L-17 -20" stroke="#5f7a9c" stroke-width="5" stroke-linecap="round"/><path d="M-10 -52H10V-56H-10Z" fill="#d9a441" stroke="${INK}" stroke-width="1"/>`),
 QIAN2=folk('#9c5f7a','#0b2230',`<circle cx="-8" cy="-55" r="4.500" fill="#0b2230"/><circle cx="8" cy="-55" r="4.500" fill="#0b2230"/><path d="M-3 -41q3 2 6 0" stroke="${INK}" stroke-width="1.100" fill="none"/><path d="M-9 -31L9 -25M9 -31L-9 -25" stroke="#7f4560" stroke-width="4.500" stroke-linecap="round"/>`),
 SUN2=folk('#c07a3a','#3a2a20',`<path d="M-12 -50H12L6 -58H-6Z" fill="#46626a" stroke="${INK}" stroke-width="1.300"/><path d="M8 -32L24 -36" stroke="#c07a3a" stroke-width="5" stroke-linecap="round"/><circle cx="25" cy="-36" r="2.800" fill="#eec093"/><path d="M-3 -40q3 -1.500 6 0" stroke="${INK}" stroke-width="1.200" fill="none"/>`),
 LI2=`<path d="M-8 -13L-11 -2M4 -13L3 -2" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-13 -11L-9 -42Q0 -47 9 -42L13 -13Q0 -7 -13 -11Z" fill="#6d8f6a" stroke="${INK}" stroke-width="1.600"/><circle cy="-52" r="8" fill="#eec093" stroke="${INK}" stroke-width="1.300"/><path d="M-9 -52Q-10 -63 0 -63T9 -52Q4 -58 0 -57T-9 -52Z" fill="#c9c4b8"/><circle cx="-3" cy="-52" r="1.200"/><circle cx="3" cy="-52" r="1.200"/><path d="M-3 -47q3 2 6 0" stroke="${INK}" stroke-width="1.100" fill="none"/><path d="M8 -36L15 -22" stroke="#6d8f6a" stroke-width="5" stroke-linecap="round"/><path d="M17 -24V0" stroke="#7a4a22" stroke-width="2.800" stroke-linecap="round"/>`;
const CAO=folk('#5f7f3a','#3a2a20',`<path d="M-10 -47Q-12 -61 0 -61T10 -47L5 -53H-5Z" fill="#c4607a" stroke="${INK}" stroke-width="1.300"/><path d="M-9 -30H9L11 -8Q0 -4 -11 -8Z" fill="#f3e3b4" stroke="${INK}" stroke-width="1.200"/><path d="M-3 -41q3 1.500 6 0" stroke="${INK}" stroke-width="1.200" fill="none"/><path d="M9 -32L17 -40" stroke="#5f7f3a" stroke-width="5" stroke-linecap="round"/><path d="M-30 -39Q0 -47 34 -39" stroke="#8a5d2a" stroke-width="3.600" fill="none"/>${[-28,32].map(x=>`<path d="M${x} -40L${x-8} -17M${x} -40L${x+8} -17" stroke="${INK}" stroke-width="1"/><path d="M${x-10} -17h20l-3 11h-14Z" fill="#d9b45c" stroke="${INK}" stroke-width="1.400"/>`).join('')}`);
const KUANG=person('#46566e',{hair:'#ece8de',extra:`<path d="M-6 -47h4M2 -47h4" stroke="${INK}" stroke-width="1.700" stroke-linecap="round"/><path d="M-6 -42Q-5 -22 0 -20Q5 -22 6 -42Q3 -39 0 -39T-6 -42Z" fill="#ece8de" stroke="${INK}" stroke-width="1.100"/><path d="M-9 -31L-18 -37" stroke="#46566e" stroke-width="5" stroke-linecap="round"/><path d="M-19 -38L-27 -50" stroke="#7a4a22" stroke-width="2.600"/><circle cx="-28" cy="-52" r="4" fill="#d9b45c" stroke="${INK}" stroke-width="1.300"/><path d="M9 -31L16 -22" stroke="#46566e" stroke-width="5" stroke-linecap="round"/>`});
/* ---- the people on the plain, and the drum that goes where the questions are ---- */
const GU=folk('#7a2417','#0b2230',`<path d="M-9 -51H9V-47.500H-9Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.100"/><path d="M-9 -49L-17 -53M-9 -48L-16 -46" stroke="#fffaf0" stroke-width="2.200"/><path d="M-4 -41q2 -2 4 0q2 -2 4 0" stroke="${INK}" stroke-width="1.500" fill="none"/><path d="M8 -33L21 -40M8 -28L20 -28" stroke="${INK}" stroke-width="7.500" stroke-linecap="round"/><path d="M8 -33L21 -40M8 -28L20 -28" stroke="#eec093" stroke-width="5" stroke-linecap="round"/><path d="M20 -39L34 -51M19 -28L36 -33" stroke="#d9b45c" stroke-width="3.400" stroke-linecap="round"/><path d="M-11 -19H11V-14H-11Z" fill="#d9a441" stroke="${INK}" stroke-width="1"/>`),
 PAI=folk('#2b4f7a','#8a8f92',`<path d="M-10 -49Q-10 -61 0 -61T10 -49L6 -51H-6Z" fill="#d9a441" stroke="${INK}" stroke-width="1.400"/><path d="M0 -61q-2 -10 7 -13q-1 6 -3 13Z" fill="#d93526" stroke="${INK}" stroke-width="1"/><path d="M-6 -49.500L-1 -48M6 -49.500L1 -48" stroke="${INK}" stroke-width="1.400"/><path d="M-6 -41Q0 -44 6 -41L8 -37Q3 -40 0 -40T-8 -37Z" fill="#ece8de" stroke="${INK}" stroke-width="1"/><path d="M-9 -30H9V-20H-9Z" fill="#7f8f8c" stroke="${INK}" stroke-width="1.200"/><path d="M-9 -25H9M-3 -30V-20M3 -30V-20" stroke="${INK}" stroke-width=".9"/><path d="M8 -31L17 -33" stroke="#2b4f7a" stroke-width="5" stroke-linecap="round"/><path d="M18 0V-72" stroke="#7a4a22" stroke-width="3" stroke-linecap="round"/><path d="M19 -72h20l-5 7l5 7h-20Z" fill="#a4231a" stroke="${INK}" stroke-width="1.300"/>${zh('列',26,-61,10,'#fbeecb')}`),
 ZOU2=folk('#8a8f6a','#2b2320',`<path d="M-9 -49H9L7 -60H-7Z" fill="${INK}"/><path d="M-9 -51L-22 -49M9 -51L22 -49" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M-3 -41q3 2.500 6 0" stroke="${INK}" stroke-width="1.200" fill="none"/><rect x="-6" y="-34" width="12" height="13" fill="#fffaf0" stroke="${INK}" stroke-width="1"/>${zh('邹',0,-23.500,10.500)}<path d="M9 -31L16 -20" stroke="#8a8f6a" stroke-width="5" stroke-linecap="round"/><path d="M12 -20h9v17h-9Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.200"/><path d="M14 -16h5M14 -12h5M14 -8h4" stroke="${INK}" stroke-width="1"/>`),
 MO=folk('#3f7f6f','#5b5450',`<path d="M-10 -36Q-34 -44 -33 -20Q-32 -6 -10 -10Z" fill="#d98a2c" stroke="${INK}" stroke-width="1.600"/><path d="M-12 -34Q-22 -26 -14 -12M-27 -36q-3 12 2 24" stroke="#8a4b2a" stroke-width="1.500" fill="none"/><path d="M-34 -14q-7 2 -6 9h12q0 -7 -6 -9Z" fill="#46585a" stroke="${INK}" stroke-width="1.200"/><path d="M-15 -50Q0 -65 15 -50Q0 -45 -15 -50Z" fill="#e6c877" stroke="${INK}" stroke-width="1.400"/><path d="M-3 -41q3 -1.500 6 0" stroke="${INK}" stroke-width="1.200" fill="none"/><path d="M9 -31L17 -27" stroke="#3f7f6f" stroke-width="5" stroke-linecap="round"/><rect x="15" y="-33" width="11" height="9" fill="#fffaf0" stroke="${INK}" stroke-width="1"/><text class="no" x="20.500" y="-26" font-size="6.500" fill="${INK}">15</text>`),
 AI=folk('#5c4282','#0b2230',`<path d="M-6 -51q6 -4 12 0l-1 -8h-10Z" fill="#d9a441" stroke="${INK}" stroke-width="1.100"/><path d="M-6 -48h4M2 -48h4" stroke="${INK}" stroke-width="1.300"/><path d="M-3 -40.500q3 -1 5 -.500" stroke="${INK}" stroke-width="1.200" fill="none"/><path d="M-4 -39q4 7 8 0q-1 9 -4 11q-3 -2 -4 -11Z" fill="#0b2230"/><path d="M-11 -20H11V-15H-11Z" fill="#d9a441" stroke="${INK}" stroke-width="1"/><path d="M8 -31L18 -28" stroke="#5c4282" stroke-width="5" stroke-linecap="round"/><path d="M17 -26L14 -48Q27 -56 38 -44Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.400"/><path d="M17 -26L20 -50M17 -26L27 -50M17 -26L34 -48" stroke="${INK}" stroke-width=".8"/>${zh('一',26,-40,10,'#a4231a')}`);
const CART=`<path d="M-62 ${G-30}H146V${G-20}H-62Z" fill="#8a5d2a" stroke="${INK}" stroke-width="2"/>${[-34,44,118].map(x=>`<circle cx="${x}" cy="${G-10}" r="17" fill="#7a4a22" stroke="${INK}" stroke-width="2.400"/><circle cx="${x}" cy="${G-10}" r="4" fill="#d9a441" stroke="${INK}"/><path d="M${x-15} ${G-10}h30M${x} ${G-25}v30" stroke="${INK}" stroke-width="1.800"/>`).join('')}<path d="M-46 ${G-30}L-30 ${G-62}M46 ${G-30}L30 ${G-62}" stroke="#7a4a22" stroke-width="8" stroke-linecap="round"/><g id="skin"><circle cy="${G-82}" r="50" fill="#a4231a" stroke="${INK}" stroke-width="2.600"/><circle cy="${G-82}" r="38" fill="#f6e6bd" stroke="${INK}" stroke-width="2"/>${Array.from({length:16},(_,k)=>`<circle cx="${(44*Math.cos(k*Math.PI/8)).toFixed(1)}" cy="${(G-82+44*Math.sin(k*Math.PI/8)).toFixed(1)}" r="2.600" fill="#d9a441"/>`).join('')}${zh('鼓',0,G-65,46,'#7a2417')}</g><path d="M60 ${G-44}H144V${G-30}H60Z" fill="#cf9450" stroke="${INK}" stroke-width="1.800"/>${Array.from({length:20},(_,k)=>`<path class="stick" d="M${64+k*4} ${G-44}V${G-80+(k*7)%5}" stroke="${k%2?'#d9b45c':'#c99a4a'}" stroke-width="3" stroke-linecap="round"/>`).join('')}`;
/* ---- the carpenter, the girl with the basket, and the keeper of the cliff ---- */
// Master Ban has the measure of everything in his hand, and what he writes with behind his ear
const BAN=`<path d="M-8 -8L-9 0M8 -8L9 0" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M-18 -5L-14 -37Q0 -44 14 -37L18 -5Q0 1 -18 -5Z" fill="#f0dfae" stroke="${INK}" stroke-width="1.700"/><path d="M-14 -36L-23 -25L-15 -17" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M-14 -36L-23 -25" stroke="#f0dfae" stroke-width="7.200" stroke-linecap="round"/><path d="M-23 -25L-15 -17" stroke="#d9a47a" stroke-width="6.500" stroke-linecap="round"/>
 <path d="M-10 -37L-9 -28H9L10 -37" fill="none" stroke="#5a2f14" stroke-width="3"/><path d="M-11 -29H11L15 -5Q0 0 -15 -5Z" fill="#8a4b22" stroke="${INK}" stroke-width="1.500"/><path d="M-6 -21H6V-13H-6ZM-1 -21V-13" fill="#a8622f" stroke="${INK}" stroke-width="1"/><path d="M-4.500 -21v-6M2.500 -21v-5" stroke="#d9c37a" stroke-width="2"/>
 <path d="M14 -36L24 -39" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M14 -36L19 -37.500" stroke="#f0dfae" stroke-width="7.200" stroke-linecap="round"/><path d="M20 -38L25 -39.500" stroke="#d9a47a" stroke-width="6.500" stroke-linecap="round"/><path d="M23 -12V-66H28V-17H47V-12Z" fill="#e6c078" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round"/><path d="M23 -60h2.500M23 -54h2.500M23 -48h2.500M23 -30h2.500M23 -24h2.500M33 -12v-2.500M38 -12v-2.500M43 -12v-2.500" stroke="${INK}" stroke-width="1.100"/><circle cx="26" cy="-40" r="3.700" fill="#d9a47a" stroke="${INK}" stroke-width="1.200"/>
 <circle cy="-51" r="10" fill="#d9a47a" stroke="${INK}" stroke-width="1.500"/><path d="M-10.500 -50Q-12 -60 -4 -61Q-8 -57 -8 -50ZM10.500 -50Q12 -60 4 -61Q8 -57 8 -50Z" fill="#c9c4b8" stroke="${INK}" stroke-width="1"/><circle cy="-62.500" r="4" fill="#c9c4b8" stroke="${INK}" stroke-width="1.200"/><path d="M-4.500 -61H4.500" stroke="#1c6a94" stroke-width="2.600"/><path d="M-7 -54.500L-2 -53.500M7 -54.500L2 -53.500" stroke="#f4f1e6" stroke-width="2.800" stroke-linecap="round"/><circle cx="-3.800" cy="-50.500" r="1.300"/><circle cx="3.800" cy="-50.500" r="1.300"/><path d="M-8 -48Q-7 -37 0 -36Q7 -37 8 -48Q4 -45 0 -46T-8 -48Z" fill="#f4f1e6" stroke="${INK}" stroke-width="1.100"/><path d="M-6 -57L-19 -62" stroke="#a8692f" stroke-width="2.400" stroke-linecap="round"/><path d="M-17 -63.500q-4 -2.500 -8 -1.500q3 4 7 4Z" fill="${INK}"/>`;
// Swallow: black above and white below, like the bird, and she does not stand still any better
const YAN=`<path d="M-4 -14L-9 -1M4 -14L8 -2" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-6 -9L-9 -1.500M6 -8L8 -2" stroke="#eec093" stroke-width="3.600" stroke-linecap="round"/><path d="M-12 -1h6M6 -1.500h6" stroke="#8a5d2a" stroke-width="3" stroke-linecap="round"/><path d="M-8 -20L-10 -9H-2L0 -14L2 -9H10L8 -20Z" fill="#e9dcb8" stroke="${INK}" stroke-width="1.400" stroke-linejoin="round"/>
 <path d="M-7 -33L-14 -9L-6 -16H6L14 -9L7 -33Q0 -38 -7 -33Z" fill="#24405f" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round"/><path d="M-4 -34L-5 -17H5L4 -34Q0 -37 -4 -34Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.100"/><path d="M-9 -20.500H9" stroke="#d93526" stroke-width="3.400"/>
 <path d="M-7 -32L-15 -26L-9 -20" fill="none" stroke="${INK}" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M-7 -32L-12 -28.500" stroke="#24405f" stroke-width="4.600" stroke-linecap="round"/><path d="M-13.500 -27L-15 -26L-9 -20" fill="none" stroke="#eec093" stroke-width="3.800" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 -32L19 -37" stroke="${INK}" stroke-width="6.500" stroke-linecap="round"/><path d="M7 -32L12 -34" stroke="#24405f" stroke-width="4.600" stroke-linecap="round"/><path d="M13.500 -34.700L19.500 -37.200" stroke="#eec093" stroke-width="3.800" stroke-linecap="round"/><path d="M20 -38l5 -3" stroke="#eec093" stroke-width="2.400" stroke-linecap="round"/>
 ${[0,1,2].map(k=>`<ellipse cx="${1-k*.8}" cy="${-24+k*1.200}" rx="${9.500+k*1.700}" ry="${11+k*1.500}" transform="rotate(38 0 -24)" fill="none" stroke="${INK}" stroke-width="3.600"/><ellipse cx="${1-k*.8}" cy="${-24+k*1.200}" rx="${9.500+k*1.700}" ry="${11+k*1.500}" transform="rotate(38 0 -24)" fill="none" stroke="#d9b45c" stroke-width="2.200"/>`).join('')}
 <circle cy="-44" r="8.600" fill="#eec093" stroke="${INK}" stroke-width="1.300"/><path d="M-9.500 -43Q-11 -55 0 -55T9.500 -43Q7 -49 3 -50L0 -47L-3 -50Q-7 -49 -9.500 -43Z" fill="${INK}"/><circle cx="-9" cy="-54" r="5" fill="${INK}"/><circle cx="9" cy="-54" r="5" fill="${INK}"/><path d="M-6 -51.500l-4 3M6 -51.500l4 3" stroke="#d93526" stroke-width="2.600" stroke-linecap="round"/><circle cx="-3" cy="-43.500" r="1.400"/><circle cx="3.400" cy="-43.500" r="1.400"/><path d="M-5.500 -46.500l4 .8M6 -47l-4 1.300" stroke="${INK}" stroke-width="1.100"/><path d="M-2 -39.500q3 1.800 5.500 -.8" stroke="${INK}" stroke-width="1.200" fill="none"/><circle cx="-5.500" cy="-40.500" r="1.500" fill="#d93526" opacity=".35"/><circle cx="6" cy="-40.500" r="1.500" fill="#d93526" opacity=".35"/>`;
// Kan does not hurry. The keys are for the doors, the strips are for whoever says that he has paid
const KAN=`<path d="M-15 -1L-9 -38Q0 -44 9 -38L15 -1Q0 4 -15 -1Z" fill="#2f3346" stroke="${INK}" stroke-width="1.600"/><path d="M-15 -1Q0 4 15 -1L14 -5Q0 0 -14 -5Z" fill="#8f7fa0"/><path d="M-5 -40L3 -25L6 -2M5 -40L-2 -30" fill="none" stroke="#e9dcb8" stroke-width="2.600"/><path d="M-11 -24.500Q0 -21.500 11 -24.500L11.500 -19.500Q0 -16.500 -12 -19.500Z" fill="#a9874a" stroke="${INK}" stroke-width="1.100"/>
 <path d="M-9 -37.500L-17 -25Q-9 -17.500 0 -18.500Q9 -17.500 17 -25L9 -37.500L4 -29.500Q0 -28 -4 -29.500Z" fill="#454b66" stroke="${INK}" stroke-width="1.400" stroke-linejoin="round"/><path d="M-1.800 -28.500L-2.200 -19M1.800 -28.500L2.200 -19" stroke="#e9dcb8" stroke-width="1.700"/><path d="M0 -28.500V-19" stroke="${INK}" stroke-width="1.200"/>
 <circle cx="11.500" cy="-14.500" r="5.600" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="11.500" cy="-14.500" r="5.600" fill="none" stroke="#e3b04a" stroke-width="2.200"/><path d="M8 -10L6.500 -2M11.500 -9V.500M15 -10L17 -2" stroke="${INK}" stroke-width="3.800" stroke-linecap="round"/><path d="M6.500 -2.500l3.500 .7M11.500 0h3.600M17 -2.500l3.400 -.8" stroke="${INK}" stroke-width="3.400" stroke-linecap="round"/><path d="M8 -10L6.500 -2M11.500 -9V.500M15 -10L17 -2M6.500 -2.500l3.500 .7M11.500 0h3.600M17 -2.500l3.400 -.8" stroke="#e3b04a" stroke-width="1.800" fill="none"/><path d="M-11 -19l-3 13l4 1l3 -13ZM-7 -18l-1.500 13.500h4L-3 -18Z" fill="#e6c877" stroke="${INK}" stroke-width="1"/>
 <circle cy="-48" r="8" fill="#e9b98c" stroke="${INK}" stroke-width="1.300"/><path d="M-9 -47Q-10.500 -59 0 -59T9 -47Q7 -53 2 -55Q-6 -54 -9 -47Z" fill="#9aa1a6" stroke="${INK}" stroke-width="1"/><path d="M-6 -59Q-7 -68 1 -68T6 -59Q0 -56 -6 -59Z" fill="#9aa1a6" stroke="${INK}" stroke-width="1.200"/><path d="M-3 -61Q0 -66 4 -62" stroke="#c9ced0" stroke-width="1.200" fill="none"/><path d="M-13 -60L13 -66M-11 -67L12 -59" stroke="${INK}" stroke-width="3"/><path d="M-13 -60L13 -66M-11 -67L12 -59" stroke="#3cab91" stroke-width="1.500"/><circle cx="14" cy="-66" r="2.200" fill="#d93526" stroke="${INK}" stroke-width=".9"/>
 <path d="M-5.500 -48.500q2 -1.600 4 0M1.500 -48.500q2 -1.600 4 0" stroke="${INK}" stroke-width="1.500" fill="none"/><path d="M-5.500 -51.500h4M1.500 -51.500l4 -1" stroke="#7d8488" stroke-width="1.300"/><circle cx="-3.300" cy="-47.600" r=".9"/><circle cx="3.700" cy="-47.600" r=".9"/><path d="M-2.500 -43h5l1.200 -.8" stroke="${INK}" stroke-width="1.200" fill="none"/>`;
// Lian: iron on the shoulder, iron in her hair, and in her hand the only slip there is
const LIAN=`<path d="M-7 -8L-8 0M7 -8L8 0" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M-15 -4L-10 -38Q0 -44 10 -38L15 -4Q0 1 -15 -4Z" fill="#5a6d73" stroke="${INK}" stroke-width="1.600"/><path d="M-9 -32H9L12 -8Q0 -3 -12 -8Z" fill="#7a3a22" stroke="${INK}" stroke-width="1.300"/><path d="M-10.500 -21H10.500" stroke="#4d2010" stroke-width="2.600"/><path d="M-3 -21v5h6v-5" fill="#c9ced0" stroke="${INK}" stroke-width="1"/>
 <path d="M-10 -37L-18 -25L-12 -17" fill="none" stroke="${INK}" stroke-width="8.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M-10 -37L-18 -25" stroke="#5a6d73" stroke-width="6" stroke-linecap="round"/><path d="M-18 -25L-12 -17" stroke="#8a4b22" stroke-width="5.600" stroke-linecap="round"/><path d="M10 -37L21 -35" stroke="${INK}" stroke-width="8.600" stroke-linecap="round"/><path d="M10 -37L16 -36" stroke="#5a6d73" stroke-width="6" stroke-linecap="round"/><path d="M17 -35.800L22 -35" stroke="#8a4b22" stroke-width="5.600" stroke-linecap="round"/><path d="M21 -46h14v13h-14Z" fill="#fbe3a6" stroke="${INK}" stroke-width="1.300"/><path d="M24 -42h8M24 -38h5" stroke="#a4231a" stroke-width="1.500"/>
 ${[[-9,-36,38],[-4,-30,38],[1,-24,38],[6,-18,38],[10,-12,52]].map(([x,y,a])=>`<ellipse cx="${x}" cy="${y}" rx="4.600" ry="2.900" transform="rotate(${a} ${x} ${y})" fill="none" stroke="${INK}" stroke-width="3.600"/><ellipse cx="${x}" cy="${y}" rx="4.600" ry="2.900" transform="rotate(${a} ${x} ${y})" fill="none" stroke="#c3cdc8" stroke-width="1.900"/>`).join('')}
 <circle cy="-48" r="8.600" fill="#dba57c" stroke="${INK}" stroke-width="1.300"/><path d="M-9.500 -46Q-11 -59 0 -59T9.500 -46Q8 -53 3 -54L-4 -53Q-8 -52 -9.500 -46Z" fill="#33393f" stroke="${INK}" stroke-width="1"/><path d="M-9 -53Q0 -57 9 -53" fill="none" stroke="#d93526" stroke-width="2.600"/><ellipse cy="-62.500" rx="5.500" ry="4.200" fill="#33393f" stroke="${INK}" stroke-width="1.200"/><ellipse cy="-60" rx="4" ry="2.200" fill="none" stroke="#c3cdc8" stroke-width="1.700"/>
 <circle cx="-3.200" cy="-47.500" r="1.200"/><circle cx="3.600" cy="-47.500" r="1.200"/><path d="M-6 -50.500l4.500 .6M6.500 -50.500l-4.500 .6" stroke="${INK}" stroke-width="1.500"/><path d="M-2.500 -42.700h5.500" stroke="${INK}" stroke-width="1.300"/><path d="M6.500 -44.500l1.500 2.500" stroke="#a8683f" stroke-width="1"/>`;
// Little Ye. Her feet are at 0,0, as with everybody else. Only that the rest of her is below them
const YE=`<g transform="rotate(180)"><path d="M-6 -3Q-9 8 -2 7M6 -3Q3 8 10 7" stroke="${INK}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M-6 -3Q-9 8 -2 7M6 -3Q3 8 10 7" stroke="#e8b48c" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M-6 -14V-3M6 -14V-3" stroke="${INK}" stroke-width="8.600"/><path d="M-6 -14V-3M6 -14V-3" stroke="#2f9a84" stroke-width="5.800"/><path d="M-12 -12L-9 -36Q0 -41 9 -36L12 -12Q0 -8 -12 -12Z" fill="#f3b63f" stroke="${INK}" stroke-width="1.600"/><path d="M-10.500 -20H10.500" stroke="#a4231a" stroke-width="3"/>
 <path d="M-9 -34L-17 -46L-15 -58M9 -34L18 -45L17 -57" fill="none" stroke="${INK}" stroke-width="7.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9 -34L-17 -46M9 -34L18 -45" stroke="#f3b63f" stroke-width="5" stroke-linecap="round"/><path d="M-17 -46L-15 -58M18 -45L17 -57" stroke="#e8b48c" stroke-width="4.800" stroke-linecap="round"/>
 <circle cy="-45" r="9" fill="#efc19a" stroke="${INK}" stroke-width="1.300"/><path d="M-9.500 -43Q-11 -56 0 -56T9.500 -43Q6 -50 0 -50T-9.500 -43Z" fill="#2a1c16"/><path d="M-8 -52L-13 -70L-6 -63M8 -52L13 -71L6 -63" fill="#2a1c16" stroke="#2a1c16" stroke-width="3" stroke-linejoin="round"/><path d="M-9 -54h4M5 -54h4" stroke="#d93526" stroke-width="4"/><circle cx="-3.400" cy="-44.500" r="1.400"/><circle cx="3.400" cy="-44.500" r="1.400"/><path d="M-3 -40Q0 -37 3 -40" stroke="${INK}" stroke-width="1.300" fill="none"/><circle cx="-6" cy="-41.500" r="1.700" fill="#e88a6a"/><circle cx="6" cy="-41.500" r="1.700" fill="#e88a6a"/></g>`;
// Old Gen. He has been sitting on his root for so long that nobody knows how tall he is
const GEN=`<path d="M-26 0Q-24 -13 -8 -14H9Q25 -13 27 0Z" fill="#4c6b52" stroke="${INK}" stroke-width="1.600"/><path d="M-13 -10L-11 -36Q0 -43 11 -36L14 -10Q0 -4 -13 -10Z" fill="#6f8f6a" stroke="${INK}" stroke-width="1.600"/><path d="M11 -33L23 -24" stroke="${INK}" stroke-width="8.600" stroke-linecap="round"/><path d="M11 -33L18 -28" stroke="#6f8f6a" stroke-width="6" stroke-linecap="round"/><path d="M19 -27L23 -24" stroke="#d9a47c" stroke-width="5.600" stroke-linecap="round"/><path d="M22 -35h17v13h-17Z" fill="#fbe3a6" stroke="${INK}" stroke-width="1.300"/><text x="30.500" y="-25.500" font-size="7" font-weight="700" text-anchor="middle" fill="#a4231a">root</text>
 <path d="M-11 -32L-20 -20L-14 -12" fill="none" stroke="${INK}" stroke-width="8.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M-11 -32L-20 -20" stroke="#6f8f6a" stroke-width="6" stroke-linecap="round"/><circle cx="-14" cy="-12" r="3" fill="#d9a47c"/>
 <circle cy="-47" r="9" fill="#dfae86" stroke="${INK}" stroke-width="1.300"/><path d="M-9.500 -46Q-11 -52 -8 -54M9.500 -46Q11 -52 8 -54" stroke="#f4efdc" stroke-width="3.400" stroke-linecap="round"/><path d="M-7 -44Q-10 -26 0 -14Q10 -26 7 -44Q0 -38 -7 -44Z" fill="#f4efdc" stroke="${INK}" stroke-width="1.200"/><path d="M-6 -49.500q2.500 -2 5 0M1.500 -49.500q2.500 -2 5 0" stroke="#f4efdc" stroke-width="2.400" fill="none"/><path d="M-5 -46.500h3.500M2 -46.500h3.500" stroke="${INK}" stroke-width="1.500" stroke-linecap="round"/><path d="M-1 -57q4 -8 9 -7q-1 6 -9 7Z" fill="#d93526" stroke="${INK}" stroke-width="1"/>`;
// Number 1258: the same hat and the same scarf as the hero, only forty years older. And ink on the thumb
const NOON=`<path d="M-3 -33C-9 -29 -12 -19 -20 -17" fill="none" style="stroke:color-mix(in srgb,var(--scarf-old,#b8655a) 74%,#1a0a10)" stroke-width="4.200" stroke-linecap="round"/><path d="M-3 -34C-12 -33 -16 -25 -25 -27" fill="none" style="stroke:var(--scarf-old,#b8655a)" stroke-width="5" stroke-linecap="round"/><path d="M-4 -9L-5 0M4 -9L5 0" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-13 -5L-8 -34Q0 -39 8 -34L13 -5Q0 1 -13 -5Z" fill="#e6dabb" stroke="${INK}" stroke-width="1.600"/><path d="M-10 -13h7v7h-7Z" fill="#b9c7b0" stroke="${INK}" stroke-width=".9" stroke-dasharray="2 1.400"/><path d="M-9.500 -23H9.500L10 -18H-10.500Z" style="fill:var(--scarf-old,#b8655a)"/>
 <path d="M7 -32L15 -22" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M7 -32L14 -23.500" stroke="#e6dabb" stroke-width="5.600" stroke-linecap="round"/><circle cx="16" cy="-21" r="3.200" fill="#d9a47c" stroke="${INK}" stroke-width=".8"/><circle cx="17.500" cy="-23" r="1.700" fill="${INK}"/><path d="M-7 -32L-13 -20L-9 -13" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-7 -32L-13 -20L-9 -13" fill="none" stroke="#e6dabb" stroke-width="5.600" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-9" cy="-12" r="3" fill="#d9a47c"/>
 <path d="M-8 -42Q-12 -30 -9 -22M8 -42Q11 -34 9 -27" stroke="#d8dcd6" stroke-width="4.600" fill="none" stroke-linecap="round"/><circle cy="-42" r="8" fill="#dba883" stroke="${INK}" stroke-width="1.300"/><path d="M-5 -43q2 -1.800 4 0M1.500 -43q2 -1.800 4 0" stroke="${INK}" stroke-width="1.300" fill="none" stroke-linecap="round"/><path d="M-3 -37.500Q0 -35.500 3.500 -38" stroke="${INK}" stroke-width="1.200" fill="none"/><path d="M-6.500 -40l-1.500 1M7 -40l1.500 1" stroke="#a96d49" stroke-width=".9"/>
 <path d="M-20 -44L0 -62L20 -44Q0 -37 -20 -44Z" style="fill:var(--hat-old,#bd9a55)" stroke="${INK}" stroke-width="1.600"/><path d="M0 -62L-7 -41M0 -62L7 -41" stroke="#7d5a22" stroke-width="1.100"/><path d="M6 -53l7 3l-3 5l-6 -3Z" fill="#a9bf9d" stroke="${INK}" stroke-width=".9" stroke-dasharray="2 1.400"/><path d="M-20 -44l-3 3M20 -44l4 2" stroke="#bd9a55" stroke-width="1.600"/>`;
// her lectern, with the ledger on it. It stands in front of her, but not in front of the keys
const LECTERN=`<g transform="translate(18206 0)"><path d="M-26 ${G+6}L-20 ${G-38}H20L26 ${G+6}Z" fill="#8fa39b" stroke="${INK}" stroke-width="1.800"/><path d="M8 ${G-38}H20L26 ${G+6}H10Z" fill="#0b2230" opacity=".18"/><path d="M-32 ${G+8}V${G-1}H32V${G+8}Z" fill="#7f8f8c" stroke="${INK}" stroke-width="1.800"/><path d="M-36 ${G-46}H36L31 ${G-37}H-31Z" fill="#b1c3b8" stroke="${INK}" stroke-width="1.800"/>${zh('册',-2,G-9,22,'#f6e6bd')}<path d="M-29 ${G-46}V${G-60}Q-14 ${G-68} 0 ${G-60}Q14 ${G-68} 29 ${G-60}V${G-46}Z" fill="#a4231a" stroke="${INK}" stroke-width="1.700"/><path d="M-26 ${G-48}V${G-62}Q-13 ${G-70} 0 ${G-62}Q13 ${G-70} 26 ${G-62}V${G-48}Q13 ${G-55} 0 ${G-48}Q-13 ${G-55} -26 ${G-48}Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.400"/><path d="M-26 ${G-52}Q-13 ${G-59} 0 ${G-52}Q13 ${G-59} 26 ${G-52}M-26 ${G-56}Q-13 ${G-63} 0 ${G-56}Q13 ${G-63} 26 ${G-56}M0 ${G-62}V${G-48}" fill="none" stroke="${INK}" stroke-width="1" opacity=".7"/></g>`;
const FOLK={tie:TIE,qiu:QIU,bao:BAO,hong:HONG,merchant:MERCHANT,sore1:sore('#2f7a68'),sore2:sore('#b8752f'),hui:HUI,shi:SHI,lion:LION,hero:HERO,wan:WAN,qian:QIAN,kai:KAI,bi:BI,bao2:BAO,lu2:LU2,monk:MONK,smith:SMITH,duck2:DUCK,quick:QUICK,sheep:SHEEP,yang:YANG,zhao:ZHAO,qian2:QIAN2,sun2:SUN2,li:LI2,cao:CAO,kuang:KUANG,gu:GU,pai:PAI,zou:ZOU2,mo:MO,ai:AI,ban:BAN,yan:YAN,kan:KAN,lian:LIAN,ye:YE,gen:GEN,noon:NOON};
const face=(k,bg,f,y,s)=>`<rect width="80" height="80" fill="${bg}"/><g transform="translate(40 ${y}) scale(${s})">${f}</g>`;
const FACES={qiu:['Mother Qiu, innkeeper',face('qiu','#2f9a84',QIU,156,2.5)],door:['A voice behind the door',`<rect width="80" height="80" fill="#4d2c1c"/><path d="M14 0V80M30 0V80M50 0V80M66 0V80" stroke="#321c10" stroke-width="3"/><rect x="12" y="28" width="56" height="24" fill="#ffd36b" stroke="${INK}" stroke-width="3"/><path d="M20 33l13 4M60 33l-13 4" stroke="${INK}" stroke-width="4"/><circle cx="29" cy="42" r="4"/><circle cx="51" cy="42" r="4"/>`],
 bao:['Clerk Bao, ferry office',face('bao','#d9a441',BAO,158,2.45)],hong:['Master Hong',face('hong','#a4231a',HONG,160,1.8)],merchant:['A merchant',face('m','#2f9a84',MERCHANT,156,2.4)],sore:['A sore man',face('s','#1c6a94',sore('#2f7a68'),146,2.6)],
 tie:['The Iron Constable',face('t','#7f8f8c',TIE,163,2.3)],ferry:['A voice in the fog',`<rect width="80" height="80" fill="#b9cbc7"/><circle cx="40" cy="34" r="25" fill="#ffd98a" opacity=".55"/><g transform="translate(40 26)">${lantern(0,0,.7)}</g><g fill="#f4efdc"><ellipse cx="20" cy="56" rx="34" ry="11" opacity=".85"/><ellipse cx="62" cy="66" rx="36" ry="13" opacity=".9"/><ellipse cx="58" cy="24" rx="24" ry="6" opacity=".6"/></g>`],lu:['Old Lu, ferryman',face('l','#7fc0c4',LU,158,2.5)],
 hui:['Auntie Hui, keeper of the cave',face('u','#1f5a63',HUI,156,2.450)],shi:['Little Stone',face('i','#93a084',SHI,152,2.450)],wan:['Granny Wan, keeper of the house',face('w','#a86c34',WAN,154,2.400)],qian:['Miss Qian, who writes the labels',face('q','#bfe0dc',QIAN,158,2.450)],kai:['Kai, who opens',face('k','#d9a441',KAI,154,2.300)],bi:['Bi, who closes',face('b','#d9a441',BI,154,2.300)],bao2:['Clerk Bao the Younger',face('bao','#7d4a2a',BAO,158,2.450)],lu2:['Mrs Lu',face('lu','#2f9a84',LU2,154,2.400)],monk:['The monk',face('mo','#46626a',MONK,156,2.450)],smith:['The smith',face('sm','#d9b45c',SMITH,154,2.350)],duck2:['The duck',face('du','#7fc0c4',DUCK,96,2.500)],
 yang:['Shepherd Yang',face('y','#7fc79a',YANG,154,2.350)],quick:['Master Quickbrush',face('qb','#1c6a94',QUICK,152,2.300)],zhao:['Neighbor Zhao',face('z','#e6c877',ZHAO,156,2.450)],qian2:['Neighbor Qian',face('q2','#e6c877',QIAN2,156,2.450)],sun2:['Neighbor Sun',face('s2','#e6c877',SUN2,156,2.450)],li:['Neighbor Li',face('li','#e6c877',LI2,170,2.450)],cao:['Auntie Cao, gardener',face('ca','#b7d68a',CAO,152,2.200)],kuang:['Old Kuang, keeper of the bells',face('ku','#d9a441',KUANG,154,2.400)],sheep:['A sheep',face('sh','#7fc79a',SHEEP,86,1.950)],
 gu:['Gu, who beats the drum',face('gu','#d9b25c',GU,156,2.400)],pai:['Marshal Pai, who keeps the line',face('pa','#7fc0c4',PAI,152,2.250)],zou:['Mr Zou',face('zo','#e3c273',ZOU2,156,2.350)],mo:['Auntie Mo, the last in line',face('mo','#b7d68a',MO,154,2.350)],ai:['Mr An, the first in line',face('ai','#f3cf82',AI,152,2.300)],
 ban:['Master Ban, carpenter',face('ban','#7fb8a4',BAN,160,2.150)],yan:['Swallow, who runs the basket',face('yan','#f3cf82',YAN,158,2.500)],kan:['Kan, keeper of the cliff',face('kan','#c9ab6c',KAN,162,2.450)],lian:['Lian, who holds the first link',face('lian','#9cc4c4',LIAN,160,2.450)],ye:['Little Ye, upside down',face('ye','#f9d98a',YE,-74,2.450)],gen:['Old Gen, who sits at the root',face('gen','#c9dcae',GEN,158,2.450)],noon:['Number 1258',face('noon','#d6c7dd',NOON,152,2.350)],
 lion:['The stone lion',face('n','#174a55',LION,136,.86)],
 deep:['A voice in the cave',`<rect width="80" height="80" fill="#8fa39b"/>${Array.from({length:6},(_,k)=>{const s=.74**k;return`<path d="${arch(40,82-(1-s)*28,78*s,88*s)}" fill="${['#2c5862','#37545b','#27434d','#1f3a45','#16333f','#ffd98a'][k]}" stroke="${INK}" stroke-width="${(2.4*s).toFixed(1)}"/>`}).join('')}`],
 book:['The book',`<rect width="80" height="80" fill="#a4231a"/><path d="M10 22Q26 14 40 23Q54 14 70 22V62Q54 54 40 63Q26 54 10 62Z" fill="#fffaf0" stroke="${INK}" stroke-width="2.500"/><path d="M40 23V63" stroke="${INK}" stroke-width="2"/>`]};
// where everybody lives, and how large they are. In act five they are somewhere else
const HOME={qiu:[948,G,1.55],bao:[1950,G,1.6],hong:[2530,G+2,1.5],merchant:[1370,G+2,1.5],sore1:[2985,G+2,1.4],sore2:[3052,G+3,1.4],hui:[5330,G+2,1.55],shi:[6236,G+3,1.44],lion:[6990,G+3,1.18],wan:[8066,G+3,1.5],qian:[8650,G+3,1.52],kai:[9196,G+3,1.55],bi:[9262,G+4,1.55],lu2:[9560,G+4,1.45],monk:[9516,G+3,1.5],smith:[9470,G+4,1.5],duck2:[9432,G+6,1.35],bao2:[9726,G-8,1.5],yang:[10610,G+3,1.5],zhao:[10660,G+4,1.5],qian2:[10694,G+6,1.45],sun2:[10908,G+4,1.5],li:[11092,G+3,1.42],quick:[11012,G+4,1.2],cao:[11424,G+4,1.5],sheep:[11610,G+5,1.35],kuang:[11752,G+4,1.5],mo:[12990,G+4,1.45],gu:[13264,G+4,1.55],zou:[13560,G+4,1.5],pai:[13960,G+4,1.55],ai:[14694,G+4,1.5],ban:[16740,G+4,1.52],yan:[17040,G+5,1.32],kan:[18250,G+3,1.55],lian:[18984,G+4,1.5],ye:[20716,G-121,1.32],gen:[21404,G+6,1.55],noon:[23470,G+4,1.6]};
const tag=(y,n)=>`<g class="tag" opacity="0"><rect x="-12" y="${y-14}" width="24" height="16" rx="2" fill="#fffaf0" stroke="${INK}" stroke-width="1.400"/><text y="${y-1.5}" font-size="12.500" fill="${INK}">${n}</text></g>`;
const one=(k,y,n)=>put(...HOME[k],FOLK[k]+tag(y,n),`id="${k}"${k==='qiu'?' opacity="0"':''}`);
const crowd=()=>Array.from({length:26},(_,k)=>`<g class="head" transform="translate(${3664+(k%13)*17.5+(k>12?8:0)} ${G-(k>12?0:13)}) scale(${k>12?1.22:1.18})">${person(['#2f7a68','#b8752f','#6d4a8d','#1c6a94','#a4231a','#46585a','#c08a3a'][(k*5)%7],{hair:['#0b2230','#5b5450','#3a2a20'][k%3],extra:eyes})}</g>`).join('');
const bars=()=>`<path d="M3644 ${G-66}H3902M3644 ${G-20}H3902" stroke="#6f7f34" stroke-width="7"/>${Array.from({length:11},(_,k)=>{const x=3650+k*25;return`<path d="M${x} ${G+6}V${G-94}" stroke="#4f5f24" stroke-width="9" stroke-linecap="round"/><path d="M${x} ${G+5}V${G-93}" stroke="#a9b957" stroke-width="6" stroke-linecap="round"/><path d="M${x-4} ${G-30}h8M${x-4} ${G-58}h8M${x-4} ${G-84}h8" stroke="#4f5f24" stroke-width="1.800"/>`}).join('')}<path d="M3903 ${G-90}V${G-112}" stroke="#4f5f24" stroke-width="7"/><rect x="3881" y="${G-150}" width="44" height="42" fill="${INK}" stroke="#d9a441" stroke-width="2.600"/>${zh('牢',3903,G-118,32,'#f3cf82')}`;
const mist=()=>[[4120,40,420],[4300,-30,520],[4230,96,460],[4560,30,560],[4480,-104,460],[4820,-40,540],[4960,70,480],[3960,58,300],[4700,110,520]].map(([x,y,w])=>`<ellipse cx="${x+w/2-60}" cy="${G+y}" rx="${w/2}" ry="${w*.19}"/>`).join('');
// people with data-own come and go with the story, not with the edge of the paper
const people=()=>`<g id="crowd" data-own opacity="0">${crowd()}</g><g id="cart" transform="translate(13330 0)">${CART}</g>`+one('qiu',-70,44)+one('bao',-74,2)+put(1950,G+2,1.15,DESK)+one('hong',-88,70)+one('merchant',-70,12)+one('sore1',-72,23)+one('sore2',-72,24)+one('hui',-74,1)+one('shi',-74,2)+one('lion',-170,1)+one('wan',-80,0)+one('qian',-78,0)+one('kai',-76,0)+one('bi',-76,0)+['smith','monk','lu2'].map(k=>one(k,-74,0)).join('')+one('duck2',-40,0)+['yang','zhao','sun2','qian2','li','cao','kuang','mo','zou','pai','ai','gu','quick','sheep'].map(k=>one(k,-74,0)).join('')+one('ban',-76,0)+one('yan',-76,0)+one('kan',-78,0)+LECTERN+one('lian',-78,0)+one('ye',-78,0)+one('gen',-78,0)+one('noon',-80,0)+one('bao2',-74,0)+`<g transform="translate(9725 0)"><path d="M-65 ${G-46}H65V${G-36}H-65Z" fill="#8a5d2a" stroke="${INK}" stroke-width="1.800"/><rect x="-57" y="${G-36}" width="114" height="40" fill="#a4231a" stroke="${INK}" stroke-width="1.800"/>${zh('下一位',0,G-6,28,'#fbeecb')}</g>`+`<g id="bars" data-own opacity="0">${bars()}</g>`+put(3606,G+4,1.5,STRAW,'id="straw" data-own opacity="0"')+put(3560,G+6,1.72,TIE,'id="tie" data-own opacity="0"')+`<g id="hero" data-own><g id="body">${HERO}</g><g id="chick" class="gone" transform="translate(2 -66) scale(.42)">${BIRD(5)}</g></g><g id="basket" data-own>${basket(LIFT[0])}</g><g data-own clip-path="url(#c12)"><g id="basket2" data-own>${basket(LIFT[1])}</g></g><defs data-own><radialGradient id="fg"><stop stop-color="#f4efdc" stop-opacity=".95"/><stop offset=".55" stop-color="#f4efdc" stop-opacity=".8"/><stop offset="1" stop-color="#f4efdc" stop-opacity="0"/></radialGradient></defs><g id="fog" data-own opacity="0" fill="url(#fg)">${mist()}</g>`;
return{hero:heroCard,FOLK,G,WIDE,TOWERS,CREST,MOUTH,flames,SPAN,dip,SEATS,GRASS,seat,CROWN,GREAT,SOULS,far,world,people,FACES,lantern,HOME,LAMPS,DRAWERS,DOORX,BELLS,HOOKS,NOOKS};
})();

"use strict";
/* Who is playing: name, student number, what the courier looks like, and a save of one's own for everybody. All of it stays in this browser.
   One save lies under BASE:number. Whoever plays without a number lies under BASE, where the old saves have always been.
   Who.key()          where the save of this student lies
   Who.id(), .name()  the student number ('' if there is none) and the name that was typed in
   Who.wear(look?)    puts the colors on the page and into J.look. Without a look: the ones that this student has chosen
   Who.setup(o)       o: {save() the save as it is now, load() reads it anew and draws the cover, go() begins, last: the highest beat} */
const Who=(()=>{
const{$,esc,load,store}=J,WAY=window.WAY||'',BASE='blank-manual-world.v1'+WAY,LIST='blank-manual-who.v1'+WAY;
const SCARF=[['#d93526','red'],['#e58a1f','orange'],['#2f9a84','jade'],['#2a7fb8','blue'],['#8256b0','violet'],['#d95a86','pink']],HAT=[['#d9a441','straw'],['#a4602f','bamboo'],['#5f8f86','moss'],['#8aa0ad','rain'],['#2f4356','night']];
const PLAIN={fig:'a',scarf:SCARF[0][0],hat:HAT[0][0]};
const okLook=l=>({fig:l?.fig==='b'?'b':'a',scarf:SCARF.some(c=>c[0]===l?.scarf)?l.scarf:PLAIN.scarf,hat:HAT.some(c=>c[0]===l?.hat)?l.hat:PLAIN.hat});
let w={at:'',list:{},...load(LIST,{})};if(typeof w.list!=='object'||!w.list)w.list={};if(typeof w.at!=='string')w.at='';
let host,mode='new',look=PLAIN;
const me=()=>w.list['n'+w.at],key=(id=w.at)=>id?`${BASE}:${id}`:BASE,keep=()=>store(LIST,w);
const tidy=t=>String(t??'').replace(/[\s.\-–]/g,''),isId=t=>/^\d{9}$/.test(t),clean=t=>String(t??'').replace(/["\\<>`]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
// forty years in the rain do something to a color
const old=(c,to,p)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-p)+parseInt(to.slice(i,i+2),16)*p).toString(16).padStart(2,'0')).join('');
function wear(l=me()?.look){l=okLook(l);const r=document.documentElement.style;r.setProperty('--scarf',l.scarf);r.setProperty('--hat',l.hat);r.setProperty('--scarf-old',old(l.scarf,'#c7a99a',.5));r.setProperty('--hat-old',old(l.hat,'#a39a85',.45));document.body.dataset.fig=l.fig;Object.assign(J.look,l)}
// somebody else, for the last picture: the other figure, and other colors
const other=()=>{const l=okLook(me()?.look),at=SCARF.findIndex(c=>c[0]===l.scarf);return{fig:l.fig==='a'?'b':'a',scarf:SCARF[(at+2)%SCARF.length][0],hat:l.hat===HAT[0][0]?HAT[1][0]:HAT[0][0]}};

/* ---- the page on the cover ---- */
// painted by the same hand as the opening. If that does not work, the plain drawing stays
function picture(box,fig,l){const was={...J.look};try{const K=Prologue.kit,c=document.createElement('canvas');c.width=216;c.height=240;const x=c.getContext('2d');Object.assign(J.look,l,{fig});K.cast();const g=K.use(x);x.save();
    try{x.lineCap=x.lineJoin='round';x.scale(3,3);x.fillStyle='#071c3326';x.beginPath();x.ellipse(37,75,19,3.200,0,0,7);x.fill();K.hero(38,74,1.080,1.4,{fine:1,wind:.55,tail:26,arm:[13,-20]})}finally{x.restore();K.use(g)}box.replaceChildren(c)}
  catch(e){console.error(e);box.innerHTML=Paint.hero(fig,l.scarf,l.hat)}finally{Object.assign(J.look,was)}}
let next=null;
function form(m,{why,then,first}={}){tell('');mode=m;next=then||null;const p=m==='edit'?me():null;look=okLook(p?.look);const f=$('whois');
  f.innerHTML=`<h2>${why?'One thing first':m==='edit'?'How would you like to look?':'Who is setting out?'}</h2>${why?`<p>${esc(why)}</p>`:''}
  <label>Your name<input id="wname" maxlength="40" autocomplete="off" spellcheck="false"></label>
  <label>Student number<input id="wid" maxlength="14" inputmode="numeric" autocomplete="off" placeholder="9 digits"></label>
  <fieldset class="figs"><legend>You</legend>${['a','b'].map(k=>`<label><input type="radio" name="fig" value="${k}"><i></i><span><b lang="zh">${k==='a'?'侠客':'侠女'}</b>${k==='a'?'short hair':'long hair'}</span></label>`).join('')}</fieldset>
  <div class="two"><fieldset class="dots"><legend>Scarf</legend>${SCARF.map(([c,n])=>`<label title="${n}"><input type="radio" name="scarf" value="${c}" aria-label="${n}"><i style="background:${c}"></i></label>`).join('')}</fieldset>
  <fieldset class="dots"><legend>Hat</legend>${HAT.map(([c,n])=>`<label title="${n}"><input type="radio" name="hat" value="${c}" aria-label="${n}"><i style="background:${c}"></i></label>`).join('')}</fieldset></div>
  <p class="err" id="werr" aria-live="polite"></p>
  <div class="acts"><button class="go" type="submit">${m==='edit'||typeof WorldMap!=='undefined'?'That is me':'Set out'}</button>${first?'<button type="button" data-w="in">I have a save file</button>':'<button type="button" id="wback">Back</button>'}</div>
  <p class="how">Your student number stays in this browser until you hand something in yourself. ${typeof Boss!=='undefined'?'It gives you questions of your own in the two big fights, and a secret number at the end.':'It is also the name of your save.'} If you only want to play, leave it empty.</p>`;
  $('wname').value=p?.name||m==='edit'&&host.save().name||'';$('wid').value=p?w.at:'';for(const k of['fig','scarf','hat'])f.querySelector(`[name=${k}][value="${look[k]}"]`).checked=true;
  draw();f.hidden=false;document.body.classList.add('asked');$('cover').scrollTop=0;if(!matchMedia('(pointer:coarse)').matches)$('wname').focus({preventScroll:true})}
function draw(){wear(look);$('whois').querySelectorAll('.figs i').forEach((i,k)=>picture(i,'ab'[k],look));host.seen?.()}
function back(){next=null;$('whois').hidden=true;document.body.classList.remove('asked');wear();host.seen?.()}
const err=(t,at)=>{$('werr').textContent=t;if(at)$(at).focus()};
const begun=id=>(load(key(id),{}).beat||0)>0;
function done(){
  const name=clean($('wname').value),id=tidy($('wid').value);
  if(!/\p{L}/u.test(name))return err('What should they call you?','wname');
  if(id&&!isId(id))return err(/\D/.test(id)?'A student number has digits only.':`A student number has 9 digits. This one has ${id.length}.`,'wid');
  if(mode==='edit'){
    if(next&&!id)return err('The big fights at the end of a chapter need your student number.','wid');
    if(id!==w.at){if(!id)return err('Leave the number there. Your save lies under it.','wid');if(begun(id))return err('There is already a save under this number here. Go back and choose "Somebody else" to open it.','wid');
      // the number was wrong, or it comes only now: the save moves with it
      const from=w.at;store(key(id),host.save());localStorage.removeItem(key(from));if(typeof Yards!=='undefined')Yards.move(from,id);delete w.list['n'+from];w.at=id}
    w.list['n'+w.at]={name,look};keep();const go=next;back();host.load();if(go&&id)go();return}
  if(!id&&!w.at&&begun(''))return err('The save without a number is the one that is open now. Please type in your number.','wid');
  const known=begun(id);w.at=id;w.list['n'+id]={name,look:known&&w.list['n'+id]?okLook(w.list['n'+id].look):look};keep();back();host.load(name);if(!known)host.go()}

/* ---- take the save along ---- */
function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const bag=()=>{let boss=null;try{boss=w.at&&typeof Boss!=='undefined'&&Boss.exportState?Boss.exportState(w.at):null}catch{}return{kind:'blank-manual',v:1,id:w.at,name:me()?.name||'',look:okLook(me()?.look),save:host.save(),boss,yards:typeof Yards!=='undefined'?Yards.bag(w.at):{}}};
const plain=(o,deep=0)=>o===null||['string','number','boolean'].includes(typeof o)||typeof o==='object'&&deep<14&&Object.entries(o).every(([k,v])=>k!=='__proto__'&&plain(v,deep+1));
/* what comes out of a file is not trusted: it has to look exactly like something that download has written */
function unpack(text){let b;try{b=JSON.parse(text)}catch{return'This is not a save of the Blank Manual.'}
  const s=b?.save,int=(n,m)=>Number.isInteger(n)&&n>=0&&n<=m;
  if(b?.kind!=='blank-manual'||b.v!==1||!s||typeof s!=='object')return'This is not a save of the Blank Manual.';
  if(typeof b.id!=='string'||b.id&&!isId(b.id)||typeof b.name!=='string'||!int(s.beat,host.last)||!int(s.max,host.last)||!Array.isArray(s.notes)||!s.notes.every(n=>typeof n==='string')||typeof s.name!=='string'||s.name.length>60||!s.env||typeof s.env.vars!=='object'||typeof s.env.fns!=='object'||!plain(s)||b.yards!=null&&(typeof b.yards!=='object'||!plain(b.yards))||text.length>3e6)return'This save is damaged.';
  return{...b,name:clean(b.name),look:okLook(b.look)}}
function put(b){w.at=b.id;w.list['n'+b.id]={name:b.name||clean(b.save.name)||'courier',look:b.look};keep();store(key(),b.save);if(typeof Yards!=='undefined')Yards.put(b.yards,b.id);let t='';if(b.boss&&b.id&&typeof Boss!=='undefined'&&Boss.importState){try{const r=Boss.importState(b.id,b.boss);if(r===false||r?.error)t='The big fights in it could not be read.'}catch{t='The big fights in it could not be read.'}}wear();if(!$('whois').hidden)back();host.load();tell(t||`Here you are again, ${w.list['n'+b.id].name}.`)}
const tell=(t,ask)=>{const p=$('wtell');p.hidden=!t;p.innerHTML=t?`<span>${esc(t)}</span>${ask?'<button id="wyes">Yes, replace it</button><button id="wno">No, leave it</button>':''}`:''};
let waiting=null;
function pick(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;const b=unpack(f.size>3e6?'':await f.text());if(typeof b==='string')return tell(b);
  if(begun(b.id)&&JSON.stringify(load(key(b.id),{}))!==JSON.stringify(b.save)){waiting=b;return tell(`There is already a save here${b.id?' under this number':''}. Replace it with the one from the file?`,true)}put(b)};i.click()}
const row=()=>{const p=me(),b=(host.save().beat||0)>0;return`${b||p?`<button data-w="edit">Name and looks</button>`:''}${b?'<button data-w="out">Save to a file</button>':''}<button data-w="in">Load a file</button>${b||p?'<button data-w="new">Somebody else</button>':''}`};
function setup(o){host=o;const f=$('whois');f.addEventListener('submit',e=>{e.preventDefault();done()});f.addEventListener('input',e=>{const t=e.target;if(t.type==='radio'){look={...look,[t.name]:t.value};draw()}else err('')});
  $('cover').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='wback'){back();host.back?.()}else if(b.id==='wyes'&&waiting){const x=waiting;waiting=null;put(x)}else if(b.id==='wno'){waiting=null;tell('')}
    else if(b.dataset.w){tell('');if(b.dataset.w==='in')pick();else if(b.dataset.w==='out'){download('blank-manual-save.json',JSON.stringify(bag()));tell('Saved. On another computer choose "Load a file".')}else form(b.dataset.w)}})}
return{key,wear,other,setup,form,row,unpack,bag,id:()=>w.at,name:()=>me()?.name||'',known:()=>!!me()};
})();

"use strict";
/* What the opening is painted with.
   Film.light    the world, on the graphics card: rice paper, wet ink, mountains that dissolve into mist, a sea of clouds, rain, light. The people are laid into it, with light on their edges
   Film.ribbon   a scarf in the wind
   Nothing in here knows the story. That is in prologue.js */
const Film=(()=>{
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);

/* ================= the world ================= */
// four sheets of noise that go on at their edges: soft, soft, ridges, grain
function noise(n=512){const d=new Uint8Array(n*n*4);let q=9;const r=()=>(q=q*16807%2147483647)/2147483647;
  const oct=(p)=>{const v=new Float32Array(p*p);for(let i=0;i<v.length;i++)v[i]=r();return(x,y)=>{x*=p;y*=p;const a=x|0,b=y|0,fx=x-a,fy=y-b,u=fx*fx*fx*(fx*(fx*6-15)+10),w=fy*fy*fy*(fy*(fy*6-15)+10),a1=(a+1)%p,b1=(b+1)%p,A=a%p,B=b%p;return(v[B*p+A]*(1-u)+v[B*p+a1]*u)*(1-w)+(v[b1*p+A]*(1-u)+v[b1*p+a1]*u)*w}};
  const S=[0,1,2].map(()=>[4,8,16,32,64,128].map(oct));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n,Y=y/n,i=(y*n+x)*4;let s=0,t=0,u=0,a=.5;for(let k=0;k<6;k++){s+=S[0][k](X,Y)*a;t+=S[1][k](X,Y)*a;u+=(1-Math.abs(S[2][k](X,Y)*2-1))*a;a*=.5}
    d[i]=cl((s-.2)*1.700)*255;d[i+1]=cl((t-.2)*1.700)*255;d[i+2]=cl((u-.25)*1.500)*255;d[i+3]=r()*255}
  return d}
const VERT='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const HEAD=`precision highp float;varying vec2 v;uniform sampler2D N;uniform vec2 R;uniform float T;
vec4 n(vec2 p){return texture2D(N,p);}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`;
/* the first pass, small: sky, sun, mountains, clouds */
const LAND=HEAD+`
uniform vec3 top,low,ink,mist,sunc,cam;uniform vec4 sun,peak;uniform float tall,sea,gold,far,haze,day,rays;
void main(){
  float asp=R.x/R.y;vec2 p=vec2((v.x-.5)*asp,v.y);vec2 q=vec2(p.x/cam.z,(p.y-.42)/cam.z+.42+cam.y);
  float wash=n(p*vec2(.35,.22)+.1).r;
  vec3 c=mix(low,top,smoothstep(.12,1.05,q.y+.16*(wash-.5)));
  c=mix(c,mist,.35*smoothstep(.45,.8,n(q*vec2(.42,.9)+vec2(T*.0025,.3)).g)*(1.-smoothstep(.5,1.,q.y)));
  // the sun, and the light around it
  vec2 s=q-vec2(sun.x+cam.x*.02,sun.y);float d=length(s)/sun.z;
  c+=sunc*sun.w*(.42*exp(-d*.75)+.16*exp(-d*.22));
  float disc=smoothstep(1.012,.985,d+.012*(n(s*1.3).g-.5));
  vec3 dc=mix(sunc,sunc*vec3(.93,.86,.8),smoothstep(-.9,.9,-s.y/sun.z))*(.94+.1*n(s*1.7).r);c=mix(c,dc,disc*cl_(sun.w*1.4)*(1.-.5*smoothstep(.2,.9,-s.y/sun.z)));
  // long light through the haze
  float a=atan(s.x,s.y+.0001);float ry=n(vec2(a*.33+T*.0015,.4)).r*n(vec2(a*.9-T*.002,.7)).g;c+=sunc*rays*smoothstep(.2,.75,ry)*exp(-d*.30)*.42*smoothstep(.98,1.5,d);
  // seven rows of mountains. Dark along the ridge, and gone further down
  for(int i=0;i<7;i++){float f=float(i)/6.;if(f<far)continue;
    float par=mix(.03,.8,f*f),x=q.x*mix(.42,.2,f)+cam.x*par*.25+f*2.71;
    float big=n(vec2(x*.55,.11+f*.37)).b,mid=n(vec2(x*1.6,.53+f*.29)).r,fine=n(vec2(x*7.,.2+f*.7)).g;
    float hh=mix(.50,.02,f)+tall*mix(.62,.34,f)*pow(smoothstep(.28,.92,big*.72+mid*.38),1.9)+.05*(mid-.5)+.022*(fine-.5);
float pk=0.;if(peak.y>0.&&i==3){float dx=abs(q.x-peak.x)/peak.z,r1=n(vec2(q.x*1.5,.71)).b-.45,r2=n(vec2(q.x*4.6,.33)).b-.5,off=smoothstep(.0,.16,dx);float P=peak.y*(.34*exp(-dx*dx*.9)+.36*exp(-dx*dx*7.)+.30*exp(-pow(dx,1.5)*17.))+off*(.17*r1+.075*r2)*exp(-dx*dx*1.2)+.012*(fine-.5);if(P>hh){hh=P;pk=1.;}}
    float e=hh-q.y,soft=mix(.006,.0022,f)/cam.z;float m=smoothstep(-soft,soft,e);
    float cut=n(vec2(q.x*3.2+x*1.6-e*.7+.35*mid,q.y*1.1+f*3.)).b,grit=n(vec2(q.x*9.+f,q.y*4.-e*3.)).g;
    float k=exp(-max(e,0.)/mix(.085,.24,f))*(.5+.85*cut)+.33*smoothstep(.42,.8,cut)*exp(-max(e,0.)/mix(.16,.5,f));k*=.78+.45*grit;
    if(pk>0.){float w1=n(vec2(q.x*5.+e*.25,q.y*.9+.2)).b,w2=n(vec2(q.x*2.1-e*.5,q.y*.55+.6)).b;k=(.30+.95*smoothstep(.30,.72,w1*.6+w2*.5))*(.35+.75*grit)*exp(-max(e,0.)/.62)+.5*exp(-max(e,0.)/.03);k*=1.7;}
    vec3 tone=mix(mist,mix(mix(ink,low,.62),ink,smoothstep(0.,1.,f*1.05)),cl_(k*mix(.55,1.15,f)));
    tone+=gold*vec3(1.,.72,.3)*exp(-abs(e-.0035)/.0022)*(.25+.75*f)*m*.7;
    // light from behind lies on the edge that looks at the sun
    tone+=sunc*sun.w*.38*exp(-max(e,0.)/.012)*exp(-length(vec2(q.x-sun.x,hh-sun.y))*2.2)*(1.-f*.5);
    c=mix(c,tone,m);
    float fog=smoothstep(.34,.78,n(vec2(q.x*.34+cam.x*par*.2+T*.0035*(1.+f),q.y*.75-f*.41)).r);fog*=smoothstep(hh+.05,hh-.30,q.y);c=mix(c,mist,cl_(fog*haze*mix(1.,.72,f)));
  }
  // clouds, from above: lit where they are round, and blue underneath
  if(sea>.001)for(int i=0;i<6;i++){float f=float(i)/5.;float x=q.x*mix(1.1,.42,f)+cam.x*mix(.12,1.2,f*f)*.5+f*5.3;
    float b=n(vec2(x*.36+T*.002,.2+f*.31)).b,b2=n(vec2(x*1.05-T*.003,.6+f*.17)).b,b3=n(vec2(x*3.2,.1+f*.6)).r;
    float hh=mix(.40,-.03,f)+.17*b+.075*b2+.022*b3-.10;float e=hh-q.y,m=smoothstep(-.012,.02,e+.014*b3);
    float body=n(vec2(x*.9+e*.6,q.y*1.5+f)).b;float lit=exp(-max(e,0.)/.055)*(.55+.6*b2)+.35*body*exp(-max(e,0.)/.2);
    vec3 cc=mix(mix(ink,mist,.42+.16*day),mix(mist,sunc,.5),cl_(lit));c=mix(c,mix(cc,low,(1.-f)*.45),m*sea);}
  c+=(hash(gl_FragCoord.xy+T)-.5)*.012;
  gl_FragColor=vec4(c,1.);}`.replace(/cl_\(/g,'sat(').replace('void main(){','float sat(float x){return clamp(x,0.,1.);}\nvoid main(){');
/* the paper itself lies still: it is worked out once for every size of the picture, and only looked up after that. r, g, b: three roughnesses, coarse to fine and one for the people */
const PAPER=HEAD+`
// the paper is one small sheet, laid many times. So that nobody sees where it begins again, every place looks at two places of it, and which two changes slowly. As light and as rough as the sheet itself
vec4 own(vec2 q,float k){float i=floor(k),f=k-i;return .5+(mix(n(q+vec2(.37,.71)*i),n(q+vec2(.37,.71)*(i+1.)),f)-.5)/sqrt(f*f+(1.-f)*(1.-f));}
void main(){float asp=R.x/R.y;vec2 p=vec2((v.x-.5)*asp,v.y);float which=9.*n(p*.23+.31).r;
  gl_FragColor=vec4((vec3(own(p*3.1,which).r,own(p*11.,which+.5).g,own(p*5.,which+.25).r)+.5)*.5,1.);}`;
/* the second pass, full size: paper, the wet stroke, the people, what floats in front of them, and the print */
const COMP=HEAD+`
uniform sampler2D B,F,P;uniform vec4 crop,ring,rim,veil;uniform vec3 paper,mist,ringc,sunc,glowc;uniform vec2 sun;uniform float land,open_,wob,fore,rain,bleed,vig,grain,mute,glow,halo,over,wipe,between,soft;uniform vec2 heart;
float sat(float x){return clamp(x,0.,1.);}
void main(){
  float asp=R.x/R.y;vec2 p=vec2((v.x-.5)*asp,v.y);
  vec3 leaf=texture2D(P,v).rgb*2.-.5;float pulp=leaf.g;
  vec3 sheet=paper*(.955+.07*leaf.r+.05*(pulp-.5)+.03*(n(p*vec2(38.,6.)).a-.5));
  // ring: x, y, radius, how much of it is painted
  vec2 rp=p-ring.xy;float L=length(rp),ang=atan(rp.x,rp.y)/6.2831853+.035;ang=fract(ang);float at=ang;
  float hw=ring.z*.135*(.62+.45*smoothstep(0.,.10,at))*(1.-.44*smoothstep(.35,1.,at));
  float wv=(n(vec2(at*1.2,.3)).r-.5)*.07+(n(vec2(at*5.,.8)).g-.5)*.02;float u=(L-ring.z*(1.+wv*.35))/hw;
  float edge=(n(rp*2.6/ring.z*.35+.2).g-.5)*.34+(n(rp*9./ring.z*.35).r-.5)*.16;
  float hair=n(vec2(u*.62+at*.12,at*.55)).r*.6+n(vec2(u*1.9+at*.2,at*.9)).g*.4;
  float dry=smoothstep(.30,.97,at)*.74+.10*abs(u)-.13;
  float body=smoothstep(1.03,.90,abs(u)+edge*.55)*smoothstep(dry-.10,dry+.13,hair)*step(at,ring.w*.972)*smoothstep(0.,.006,at);
  float front=ring.w*.972-at;body*=smoothstep(0.,.004,front);
  float wet=smoothstep(0.,.25,front)*bleed;float spread=smoothstep(1.+.85*wet,.86,abs(u)+edge*1.9)*(1.-smoothstep(.45,.9,at))*step(at,ring.w*.97)*wet;
  float inkA=max(body*(.90+.10*n(rp*4.).r-.13*smoothstep(.2,.85,n(rp*vec2(3.,3.)+.4).g)),spread*.34*(.6+.6*n(rp*7.).g));
  // drops that flew off the brush
  vec2 cell=floor(rp/ring.z*7.),in_=fract(rp/ring.z*7.)-.5;float h1=hash(cell+3.);float dr=length(in_-(vec2(hash(cell),hash(cell+9.))-.5)*.6);float far_=abs(L/ring.z-1.);
  if(h1>.86&&far_>.15&&far_<.62)inkA=max(inkA,.85*smoothstep(.02+.10*pow(hash(cell+5.),3.),.0,dr-.012)*step(at,ring.w*.9));
  vec2 bv=crop.x>0.?(v-.5)*crop.xy+.5+crop.zw:v;vec3 world=texture2D(B,bv).rgb;
  // open_: the picture seeps in from inside the ring
  float inside=open_>0.?smoothstep(open_*1.35+.02,open_*1.35-.16,L/ring.z+.42*(n(rp*.9/ring.z+.1).r-.5)+.12*(n(rp*4./ring.z).g-.5)):0.;
  // a film that is still smaller than the window ends in rags, like ink on paper, and round it lies the sheet
  float w=max(soft>0.?land*smoothstep(0.,soft*.55,min(min(bv.x,1.-bv.x),min(bv.y,1.-bv.y))-soft*(.9*n(bv*1.9+.3).r+.55*n(bv*6.3).g-.5)):land,inside);
  vec3 c=mix(sheet,world*(.965+.045*leaf.r+.035*(pulp-.5)),w);
  // mist that stands between the mountains and the yard
  if(between>0.){float b=n(vec2(p.x*.34-T*.006,p.y*.7+.55)).r*.62+n(vec2(p.x*.8+T*.008,p.y*1.2+.1)).g*.46;c=mix(c,mist,sat(between*smoothstep(.28,.74,b)*smoothstep(.16,.34,p.y)*smoothstep(.86,.42,p.y)));}
  // light that comes out of something: a book
  if(glow>0.){vec2 g=p-heart;float d=length(g),a=atan(g.x,g.y);float ry=pow(n(vec2(a*.42+T*.006,T*.004)).r,2.2)*1.5+pow(n(vec2(a*1.15-T*.009,.5)).g,3.)*1.6;float up=smoothstep(-.25,.5,g.y/max(d,.001));
    c+=glowc*glow*(ry*up*exp(-d*1.15)*1.25+.85*exp(-d*3.6)+.18*exp(-d*1.2));}
  c=mix(c,ringc,inkA*step(.001,ring.w)*(1.-halo));c+=ringc*inkA*halo;
  // the people. Their outlines tremble a little, like a line that was drawn by hand
  vec2 j=(vec2(n(p*2.2+floor(T*7.)*.13).r,n(p*2.2+.5+floor(T*7.)*.17).g)-.5)*wob/R;
  vec4 f=texture2D(F,v+j);float lum=.9+.2*leaf.b;
  c=c*(1.-f.a)+f.rgb*mix(1.,lum,.55);
  vec2 to=normalize(sun-p+.0001);float ed=sat(f.a-texture2D(F,v+j+to*rim.w*vec2(1.,1.)/R).a);c+=rim.rgb*ed*f.a*(.55+.9*exp(-length(sun-p)*1.4));
  float gl=sat(f.a-texture2D(F,v+j+normalize(heart-p+.0001)*rim.w*1.6/R).a);if(glow>0.)c+=glowc*glow*(gl*.9+f.a*.32*exp(-length(p-heart)*2.6));
  // over: for a moment the stroke still lies above everything
  c=mix(c,ringc,inkA*step(.001,ring.w)*over);
  // mist in front of them
  float fm=smoothstep(.36,.80,n(vec2(p.x*.42+T*.009,p.y*.8+.2)).r*.65+n(vec2(p.x*.9-T*.012,p.y*1.4)).g*.45)*smoothstep(.62,.0,p.y);c=mix(c,mist,sat(fm*fore));
  if(rain>0.){for(int i=0;i<3;i++){float k=float(i);vec2 r=vec2(p.x*(16.+k*13.)-p.y*(3.+k*2.4),p.y*(1.3+k*.5)+T*(3.6-k*.55));vec2 id=floor(r);vec2 fr=fract(vec2(r.x,r.y+hash(vec2(id.x,k))*7.));float on_=step(.62,hash(vec2(id.x,floor(r.y+hash(vec2(id.x,k))*7.)+k*17.)));
      c+=vec3(.80,.90,.92)*rain*on_*smoothstep(.035+.012*k,.0,abs(fr.x-.5))*smoothstep(0.,.35,fr.y)*smoothstep(1.,.75,fr.y)*(.42-.10*k);}}
  // veil: a color that comes over everything like water over paper
  if(veil.w>0.){float nn=n(p*vec2(.55,.7)+.3).r*.75+n(p*3.).g*.25;nn=mix(nn,nn*.22+.80*(wipe>0.?v.x:1.-v.x),abs(wipe));c=mix(c,veil.rgb,smoothstep(nn-.10,nn+.10,veil.w*1.25-.12));}
  float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g)*vec3(1.,.985,.95),mute);
  vec2 vv=v-.5;c*=1.-vig*smoothstep(.18,.95,dot(vv,vv)*2.6);
  c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.22);c+=(hash(gl_FragCoord.xy*.7+fract(T)*91.)-.5)*grain;
  gl_FragColor=vec4(c,1.);}`;

// comp: another second pass. more: names of further sheets that it reads, each one a canvas in u
function light(cv,comp=COMP,more=[]){
  let gl=null;try{gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})}catch{}if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){const m=gl.getShaderInfoLog(o);console.error('Film: '+m);throw Error(m)}return o};
  const prog=f=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VERT));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const at={},c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<c;i++){const u=gl.getActiveUniform(p,i);at[u.name]=[gl.getUniformLocation(p,u.name),u.type]}return{p,at}};
  // the graphics card may take everything away again (too many pages, a sleeping computer). Then all of this is made once more
  let A,C,D,pt,pb,pw=0,ph=0,nt,bt,ft,st,tf,shown,fb,mt,was,bw=0,bh=0,scale=.62,lost=false;
  const make=()=>{A=prog(LAND);C=prog(comp);D=C.at.P&&prog(PAPER);bw=bh=pw=ph=0;was={};
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const tex=(wrap,min)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,min);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t};
  nt=tex(gl.REPEAT,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,noise());
  bt=tex(gl.CLAMP_TO_EDGE,gl.LINEAR);ft=tex(gl.CLAMP_TO_EDGE,gl.LINEAR);st=tex(gl.CLAMP_TO_EDGE,gl.LINEAR);shown=null;tf=null;fb=gl.createFramebuffer();if(D){pt=tex(gl.CLAMP_TO_EDGE,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);pb=gl.createFramebuffer()}mt=more.map(()=>tex(gl.CLAMP_TO_EDGE,gl.LINEAR))};
  try{make()}catch{return null}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=performance.now()||1});cv.addEventListener('webglcontextrestored',()=>{try{make();lost=false}catch(e){}});
  const set=(P,u)=>{gl.useProgram(P.p);for(const k in P.at){const[l,t]=P.at[k];let x=u[k];if(t===gl.SAMPLER_2D){gl.uniform1i(l,{N:0,B:1,F:2,P:3+more.length}[k]??3+more.indexOf(k));continue}if(x==null)x=0;if(typeof x==='string')x=rgb(x);t===gl.FLOAT?gl.uniform1f(l,+x):t===gl.FLOAT_VEC2?gl.uniform2f(l,x[0]||0,x[1]||0):t===gl.FLOAT_VEC3?gl.uniform3f(l,x[0]||0,x[1]||0,x[2]||0):gl.uniform4f(l,x[0]||0,x[1]||0,x[2]||0,x[3]||0)}};
  return{get lost(){return lost},slower(){scale=Math.max(.3,scale*.72);bw=0},quicker(){scale=Math.min(.62,scale/.72);bw=0},
    // the first picture of a film costs a graphics card more than all the later ones: so it can be handed over before it is needed
    warm(m){if(lost)return;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,st);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);shown=null},
    // five small spots of the film's picture that lies on the card now, as a word: to see whether it is really another one than before
    taste(m){const mw=m&&(m.videoWidth||m.displayWidth),mh=mw&&(m.videoHeight||m.displayHeight);if(lost||!mw)return null;gl.bindFramebuffer(gl.FRAMEBUFFER,tf||=gl.createFramebuffer());gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,st,0);let s=null;if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE){const a=new Uint8Array(256);s='';for(let k=1;k<6;k++){gl.readPixels(mw*k/6|0,mh*(.2+.12*k)|0,8,8,gl.RGBA,gl.UNSIGNED_BYTE,a);s+=a.join()}}gl.bindFramebuffer(gl.FRAMEBUFFER,null);return s},
    draw(people,u){if(lost)return;const W=cv.width,H=cv.height;
      const w=Math.max(2,W*scale|0),h=Math.max(2,H*scale|0);if(w!==bw||h!==bh){bw=w;bh=h;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,bt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,bt,0)}
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,nt);
      if(D){gl.activeTexture(gl.TEXTURE3+more.length);gl.bindTexture(gl.TEXTURE_2D,pt);if(W!==pw||H!==ph){pw=W;ph=H;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,pb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,pt,0);gl.viewport(0,0,W,H);
        // while it is written, it must not be read
        gl.bindTexture(gl.TEXTURE_2D,null);set(D,{R:[W,H]});gl.drawArrays(gl.TRIANGLES,0,3);gl.bindTexture(gl.TEXTURE_2D,pt)}}
      // show: a picture or a film that takes the place of the painted world. Paper, grain and people come over it as always. at: how far it is moved, and how much nearer (less than 1: it does not fill the window yet), and where its middle lies then, in parts of the window. While a film looks for its place, its last picture stays
      const m=u.show,mw=m&&(m.videoWidth||m.naturalWidth||m.displayWidth||m.width),a=mw?mw/(m.videoHeight||m.naturalHeight||m.displayHeight||m.height):1,b=W/H,z0=u.at?.[2]||1,cx=Math.min(1,b/a)/z0,cy=Math.min(1,a/b)/z0,by=(x,c)=>Math.max(-1,Math.min(1,x||0))*(1-c)/2,crop=mw?[cx,cy,by(u.at?.[0],cx)-(u.at?.[3]||0)*cx,by(u.at?.[1],cy)-(u.at?.[4]||0)*cy]:[0,0,0,0],soft=mw&&z0<1?Math.min(.20,.55*(1-z0)):0;
      if(mw){if(m!==shown||m.videoWidth&&m.readyState>1){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,st);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);shown=m}}
      else if(u.land>0||u.open_>0){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,bw,bh);set(A,{...u,R:[bw,bh]});gl.drawArrays(gl.TRIANGLES,0,3)}
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mw?st:bt);
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,ft);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,people);more.forEach((k,i)=>{if(!u[k]||u[k]===was[k]&&!u[k].fresh)return;was[k]=u[k];gl.activeTexture(gl.TEXTURE3+i);gl.bindTexture(gl.TEXTURE_2D,mt[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,u[k])});gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
      more.forEach((k,i)=>{gl.activeTexture(gl.TEXTURE3+i);gl.bindTexture(gl.TEXTURE_2D,mt[i])});
      const z=u.cam?.[2]||1,q=u.sun||[0,0];set(C,{...u,crop,soft,R:[W,H],sun:[(q[0]+(u.cam?.[0]||0)*.02)*z,(q[1]-.42-(u.cam?.[1]||0))*z+.42]});gl.drawArrays(gl.TRIANGLES,0,3)},
    end(){gl.getExtension('WEBGL_lose_context')?.loseContext()}}}

/* ================= cloth ================= */
/* a ribbon in the wind. from: where it is tied. dir: where the wind blows to. The back of the cloth is darker */
function ribbon(g,from,t,{len=70,wide=6,dir=[-1,-.08],amp=1,c='#d93526',dark='#8d1a12',seed=0,n=34,speed=5,taper=false}={}){const L=Math.hypot(...dir)||1,d=[dir[0]/L,dir[1]/L],pts=[];for(let i=0;i<=n;i++){const u=i/n,s=Math.sin(t*speed-u*7.500+seed)*amp*len*.12*u**.8+Math.sin(t*speed*.57-u*4+seed*2)*amp*len*.09*u+u*u*len*.10*(1-Math.min(1,amp*.5));pts.push([from[0]+d[0]*u*len-d[1]*s,from[1]+d[1]*u*len+d[0]*s*(d[0]<0?-1:1)+u*u*len*.05])}
  const e=pts.map((q,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=i/n,turn=Math.cos(t*speed*.8-u*7.500+seed*1.300),W=wide*(taper?(1-u)**.7:(1-.3*u)*(.5+.5*Math.sqrt(Math.abs(turn))));return{l:[q[0]-(b[1]-a[1])/l*W/2,q[1]+(b[0]-a[0])/l*W/2],r:[q[0]+(b[1]-a[1])/l*W/2,q[1]-(b[0]-a[0])/l*W/2],turn}});
  const all=()=>{g.beginPath();g.moveTo(...e[0].l);for(const q of e)g.lineTo(...q.l);for(let i=n;i>=0;i--)g.lineTo(...e[i].r)};g.fillStyle=c;all();g.fill();if(!taper){g.fillStyle=dark;for(let i=0;i<n;i++)if(e[i].turn+e[i+1].turn<0){g.beginPath();g.moveTo(...e[i].l);g.lineTo(...e[i+1].l);g.lineTo(...e[i+1].r);g.lineTo(...e[i].r);g.fill();g.strokeStyle=dark;g.lineWidth=.3;g.stroke()}}
  return pts}
const shade=(c,k)=>'#'+rgb(c).map(v=>Math.round(cl(k<0?v*(1+k):v+(1-v)*k)*255).toString(16).padStart(2,'0')).join('');
return{light,ribbon,shade,rgb,HEAD}
})();

"use strict";
/* The film score of chapter zero, and its sounds. Everything is made in code, but for the music of the last shot: that is played by real instruments, and lies in a file of its own (see load).
   One tune runs through it. It leaps up a fifth, climbs, and hangs on a high note that wants to come down:
     A4 E5 . D5 E5 | G5 A5 C6 .     (all that anybody has copied)
     A5 G5 . E5 D5 | E5 C5 A4 .     (the landing)
   Nobody hears the landing before the mountain. The yard is interrupted, the flight gets stuck on the high note,
   the empty book breaks off just before it. A drop of ink falls, and the drums run faster and faster,
   up the mountain, till the cloud tears open. That is the fullest moment of all: from there the tune comes down, to the note it began with: a ring.
   Score.tick(T) on every frame, T = seconds of the film. No ticks, or a T that stands still: silence within half a second.
   Score.stop(s) fades out and frees everything. The next tick starts afresh, at whatever T it comes */
const Score=(()=>{
const{min,max,abs,exp,sin,cos,sqrt,PI}=Math,TAU=PI*2,SR=32000,AHEAD=.2;
const STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=n=>typeof n==='number'?n:12*(+n.at(-1)+1)+STEP[n[0]]-(n[1]==='b'),hz=m=>440*2**((m-69)/12);
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,wild=()=>rnd()*2-1;
let S=null;   // the running performance
const I0=72.3,FULL=89.5,TUNE=69.2;   // the last shot begins, the film ends, the recording begins
let LEN=FULL,OLD=null;   // OLD: the second at which the painted last shot has taken the place of the filmed one, see painted()
let FIN=null,WITH=false,asked=null;   // the recording, whether the score as it is now written counts on it, and the errand for it
let PIECE=null;   // another piece than the opening: {len,hall,fade,beds,compose}, see parting.js
const set=(p,v,t)=>p.setValueAtTime(v,t),ease=(p,v,t,c)=>p.setTargetAtTime(v,t,c),lin=(p,v,t)=>p.linearRampToValueAtTime(v,t),glide=(p,v,t)=>p.exponentialRampToValueAtTime(v,t);

/* ---- raw material, made once and kept: strings, drums, noise, the hall ---- */
const made={},table=(k,f)=>made[k]??=f();
const buffer=(secs,ch,f,sr=SR)=>{const b=S.ac.createBuffer(ch,secs*sr|0,sr);for(let c=0;c<ch;c++)f(b.getChannelData(c),c);return b};
// a plucked string: a wave runs round a delay line and loses a little brightness on every lap (Karplus and Strong).
// at: the notes that are made; the others are bent from these. pos: where it is plucked
const KIND={qin:{at:[31,38,45,54,64],pos:.15,bright:.42,ring:5.5,dull:3.2,nail:.10,knock:.16},zheng:{at:[45,54,63,72,81],pos:.12,bright:.62,ring:3.6,dull:4.2,nail:.10,knock:.05},pipa:{at:[50,60,70,80],pos:.09,bright:.62,ring:1.5,dull:9,nail:.22,knock:.2}};
const string=(kind,m)=>table(kind+m,()=>{const o=KIND[kind],f=hz(m);return buffer(min(o.ring*.62,3),1,d=>{const n=d.length;
  for(const[det,lev]of[[1,.6],[1.0011,.4]]){   // two strings a hair apart: the shimmer
    const P=SR/(f*det),x=min(.249,o.dull/f/.169),s=.5-sqrt(.25-x),D=Math.floor(P-s-.3),c=P-s-D,ap=(1-c)/(1+c),g=10**(-3/(f*o.ring)),line=new Float32Array(D);
    let y=0,mean=0;for(let i=0;i<D;i++){y+=((i<P*o.pos?1:-o.pos/(1-o.pos))+wild()*o.nail-y)*o.bright;line[i]=y;mean+=y/D}for(let i=0;i<D;i++)line[i]-=mean;
    let p=0,a=0,b=0;for(let i=0,j=0;i<n;i++){const v=line[j],w=g*((1-s)*v+s*p),u=ap*w+a-ap*b;p=v;a=w;b=u;line[j]=u;if(++j>=D)j=0;d[i]+=v*lev}}
  for(let i=0;i<SR*.06;i++){const t=i/SR;d[i]+=o.knock*exp(-t*70)*(sin(TAU*170*t)+.6*sin(TAU*410*t))}
  let e=0;const k=SR*.25|0;for(let i=0;i<k;i++)e+=d[i]*d[i];e=.2/sqrt(e/k);for(let i=0;i<n;i++)d[i]*=e*min(1,i/24,(n-i)/3000)})});
const HITS={
  drum:()=>buffer(1.3,1,d=>{let a=0,b=0,c=0,y=0;for(let i=0;i<d.length;i++){const t=i/SR,f=64*(1+.95*exp(-t*26))/SR*TAU;a+=f;b+=f*1.59;c+=f*2.3;y+=(wild()-y)*.16;d[i]=min(1,i/40,(d.length-i)/2000)*(.8*sin(a)*exp(-t*4.4)+.3*sin(b)*exp(-t*8)+.24*sin(c)*exp(-t*12)+1.3*y*exp(-t*48))}}),
  block:()=>buffer(.3,1,d=>{for(let i=0;i<d.length;i++){const t=i/SR;d[i]=min(1,i/16)*(.6*sin(TAU*840*t)*exp(-t*40)+.35*sin(TAU*1390*t)*exp(-t*58)+.12*wild()*exp(-t*300))}}),
  gong:()=>buffer(3.4,1,d=>{for(const[r,a,l,on]of[[1,.5,.9,0],[1.012,.35,1,0],[1.52,.3,1.2,.01],[2.03,.34,1.5,.03],[2.47,.24,1.9,.05],[2.96,.2,2.2,.07],[3.51,.16,2.7,.09],[4.27,.12,3.3,.11]]){const w=TAU*196*r/SR,c=2*cos(w);let y1=-sin(w),y2=-sin(2*w);for(let i=0;i<d.length;i++){const y=c*y1-y2,t=i/SR;y2=y1;y1=y;d[i]+=y*a*exp(-t*l)*min(1,(t+.004)/(on+.004),(d.length-i)/3000)*.6}}}),
  hiss:()=>buffer(2.7,2,d=>{for(let i=0;i<d.length;i++)d[i]=wild()*.6}),
  // crumbs of noise: leaves, paper, drops
  crumbs:()=>buffer(2.3,2,d=>{let y=0,e=0,a=0;for(let i=0;i<d.length;i++){if(rnd()<.012)e=rnd()**2.5*2.6;e*=.965;a+=(e-a)*.16;y+=(wild()*a-y)*.45;d[i]=y}})};
const hit=k=>table(k,HITS[k]);
// the hall: dense noise that fades, and gets darker on the way
const hall=sr=>table('hall'+sr,()=>buffer(2.3,2,(d,c)=>{let y=0,z=0;for(let i=0;i<d.length;i++){const t=i/sr;y+=(wild()-y)*(.5*exp(-t*1.9)+.05);z+=(y-z)*.02;d[i]=t<.012+c*.004?0:(y-z)*exp(-t*2.9)*min(1,(d.length-i)/4000)*(1+1.2*exp(-t*22))}},sr));
const WARM=[...Object.keys(HITS).map(k=>()=>hit(k)),...Object.keys(KIND).flatMap(k=>KIND[k].at.map(m=>()=>string(k,m)))];

/* ---- small parts ---- */
const gain=v=>{const g=S.ac.createGain();g.gain.value=v;return g},osc=f=>{const o=S.ac.createOscillator();o.frequency.value=f;return o};
const filt=(type,f,q=.7,db=0)=>{const b=S.ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.gain.value=db;return b};
const tape=(k,rate=1,b=hit(k))=>{const s=S.ac.createBufferSource();s.buffer=b;s.loop=k==='hiss'||k==='crumbs';s.playbackRate.value=rate;return s};
const place=(node,pan,to)=>{const p=S.ac.createStereoPanner?.();if(!p)return void node.connect(S.bus[to]);p.pan.value=max(-1,min(1,pan));node.connect(p).connect(S.bus[to]);return p.pan};
const run=(s,a,b,off=0)=>{const me=S.live;me.add(s);s.onended=()=>{me.delete(s);s.disconnect()};s.buffer?s.start(a,off):s.start(a);if(b)s.stop(b);return s};
const now=t=>max(t,S.ac.currentTime+.002),wave=k=>S.waves[k]??=S.ac.createPeriodicWave(new Float32Array(VOICE[k].wave.length+1),new Float32Array([0,...VOICE[k].wave]));

/* ---- instruments. to: which bus, see begin() ---- */
function pluck(kind,n,t,v,{pan=kind==='zheng'?-.25:kind==='pipa'?.25:0,to='m',slide=0,vib=0,len=0}={}){
  if(v<.03||S.live.size>100&&v<.2)return;t=now(t);const m=midi(n),b=KIND[kind].at.reduce((a,x)=>abs(x-m)<abs(a-m)?x:a),r=2**((m-b)/12),s=tape('',r,string(kind,b)),g=gain(v*.55),p=s.playbackRate;
  if(slide){set(p,r*2**(slide/12),t);set(p,r*2**(slide/12),t+.06);glide(p,r,t+.22)}
  if(vib){const o=osc(4.7),d=gain(0),q=d.gain;set(q,0,t+.25);lin(q,r*.009,t+.7);lin(q,0,t+2);o.connect(d).connect(p);run(o,t,t+2.1)}
  if(len)ease(g.gain,0,t+len,.045);s.connect(filt('lowpass',900+5200*min(1,v*1.4))).connect(g);place(g,pan,to);run(s,t,len?t+len+.4:t+s.buffer.duration/r)}
// blown or bowed. A phrase is one breath: the notes flow into each other
const VOICE={
  xiao:{wave:[1,.2,.13,.035,.02,.008],air:.20,lp:7,on:.09,off:.16,dip:.62,hold:.74,glide:.045,vib:[4.8,17,.35],lev:.21},
  dizi:{wave:[1,.5,.36,.24,.17,.10,.06,.03],air:.10,lp:7,on:.035,off:.07,dip:.6,hold:.8,glide:.022,vib:[5.6,15,.25],lev:.22},
  reed:{wave:[.5,.8,1,.85,.7,.45,.32,.2,.13,.08,.05],air:.03,lp:6,on:.018,off:.05,dip:.3,hold:.85,glide:.03,vib:[6.2,28,.2],peak:[1150,1.4,6],lev:.115},
  bow:{wave:[1,.8,.66,.6,.42,.36,.27,.2,.16,.12,.09,.06,.04],air:.05,lp:5,on:.10,off:.14,dip:.72,hold:.92,glide:.075,vib:[5.4,22,.22],peak:[900,1,4],lev:.16},
  strings:{wave:[1,.6,.42,.33,.25,.19,.14,.11,.08,.06,.04],air:.02,lp:5,on:.09,off:.12,dip:.75,hold:.95,glide:.05,vib:[5.1,11,.2],det:[-9,8],lev:.12}};
// marks: ^ grace note from above, / slides up into it, ~ more vibrato, . short, > strong, , dies away, _ long slide from the note before
// rise: so many seconds till the first note is all there. lead: this one can be taken back, see painted()
function voice(k,list,t,v,st,{pan=.1,to='m',bend,rise=0,lead}={}){
  const K=VOICE[k],t0=now(t),L=list.map(([m,a,d,x])=>({f:hz(m),a:t+a*st,d:d*st,x})).filter(n=>n.a+n.d>t0+.08);if(!L.length)return;
  const amp=gain(0),A=amp.gain,lp=filt('lowpass',L[0].f*K.lp,.5),bp=filt('bandpass',L[0].f*2,2),hg=gain(0),vg=gain(0),V=vg.gain,h=tape('hiss'),lfo=osc(K.vib[0]),lev=gain(K.lev);
  const o=(K.det||[0]).map(c=>{const o=osc(9);o.setPeriodicWave(wave(k));o.detune.value=c;o.connect(amp);vg.connect(o.detune);return o});
  lfo.connect(vg).connect(gain(v*.006)).connect(A);h.connect(bp).connect(hg).connect(amp);(K.peak?amp.connect(filt('peaking',...K.peak)):amp).connect(lp).connect(lev);place(lev,pan,to);if(lead)S.lead=lev;
  let open=false,last=0;set(V,0,max(t0,L[0].a));
  L.forEach((n,i)=>{const a=max(t0,n.a),z=n.a+n.d,nx=L[i+1],end=!nx||nx.a>z+.02,has=c=>n.x.includes(c),p=v*(has('>')?1.3:1),up=a+(rise&&!i?min(rise,n.d*.95):min(K.on,n.d*.4));
    open?lin(A,p*K.dip,a):set(A,0,a);lin(A,p,up);
    if(has('.')){lin(A,p*.7,up+(z-up)*.35);lin(A,0,up+(z-up)*.62);open=false}
    else{lin(A,p*(has(',')?.3:K.hold),max(up+.005,z-(end?K.off:.02)));open=!end;if(end)lin(A,0,z+.04)}
    for(const{frequency:f}of o){if(has('^')){set(f,n.f*1.122,a);set(f,n.f*1.122,a+.05);glide(f,n.f,a+.08)}
      else if(has('/')||!last){set(f,n.f*(has('/')?.89:.975),a);glide(f,n.f,a+min(n.d*.5,has('/')?.17:.07))}
      else{set(f,last,a);glide(f,n.f,a+(has('_')?min(.3,n.d*.6):K.glide))}}
    last=n.f;ease(lp.frequency,min(9000,n.f*K.lp),a,.03);ease(bp.frequency,n.f*2,a,.02);
    set(hg.gain,K.air*2.4,a);lin(hg.gain,K.air,a+.1);   // a puff at the start
    if(n.d>.5){set(V,0,a+min(K.vib[2],n.d*.4));lin(V,K.vib[1]*(has('~')?1.6:1),a+min(K.vib[2]+.5,n.d*.8));lin(V,0,z)}});
  if(bend)for(const{detune:q}of o){const c=q.value;bend.forEach(([x,y],i)=>(i?lin:set)(q,c+y,now(t+x*st)))}
  const a=max(t0,L[0].a),z=L.at(-1).a+L.at(-1).d+.08;for(const s of[...o,h,lfo])run(s,a,z)}
// many strings together. trem: they tremble. sway: [how fast, how far] the chord rocks. sag: when it begins to sink
function pad(notes,t,len,v,{on=.35,off=.5,lp=1100,to='h',trem=0,sway=[5.3,5],sag=0,low=.86,grow=1}={}){
  const a=now(t),z=t+len,e=z+off;if(z<a+.15)return;const g=gain(0),A=g.gain,lfo=osc(sway[0]),lg=gain(sway[1]);lfo.connect(lg);
  set(A,0,a);lin(A,v*.045,a+min(on,(z-a)*.6));lin(A,v*.045*grow,z);lin(A,0,e);
  let into=g;if(trem){const q=osc(trem);into=gain(.62);q.connect(gain(.38)).connect(into.gain);into.connect(g);run(q,a,e+.05)}
  const side=[0,1].map(()=>{const f=filt('lowpass',lp,.4);if(grow>1)lin(f.frequency,lp*min(2.6,grow),z);f.connect(into);return f});
  notes.forEach((n,i)=>{const f=hz(midi(n));for(const s of[0,1]){const f1=f*(s?1.0032:.9968),o=osc(f1);o.setPeriodicWave(wave('strings'));lg.connect(o.detune);if(sag){set(o.frequency,f1,now(t+sag));glide(o.frequency,f*low,e)}o.connect(gain(f<130?1.5:f>500?.7:1)).connect(side[(i+s)%2]);run(o,a,e+.05)}});
  place(g,0,to);run(lfo,a,e+.05)}
const beat=(k,t,v,{rate=1,pan=0,to='m',up=0,len=0}={})=>{t=now(t);const s=tape(k,rate),g=gain(v);if(up){set(s.playbackRate,rate,t);lin(s.playbackRate,rate*up,t+.35)}s.connect(g);place(g,pan,to);if(len)ease(g.gain,0,t+len,.09);run(s,t,len?t+len+.7:0)};
const drum=(t,v,o)=>beat('drum',t,v*.75,o),tok=(t,v,o)=>beat('block',t,v*.95,o),gong=(t,v,o)=>beat('gong',t,v*.4,o);
// one plain tone, straight or sliding: a whistle, a bird, a lamp, a singing bowl
function tone(t,len,f0,f1,v,{to='m',pan=0,peak=.12,mid}={}){t=now(t);const o=osc(f0),f=o.frequency,g=gain(0),A=g.gain;set(f,f0,t);if(mid)glide(f,mid,t+len*.5);glide(f,f1,t+len);set(A,0,t);lin(A,v,t+len*peak);lin(A,v*(peak<.05?.25:.6),t+len*(peak<.05?.4:.7));lin(A,0,t+len);o.connect(g);place(g,pan,to);run(o,t,t+len+.02)}
const bowl=(t,len,v,m=57)=>{for(const[r,a]of[[1,1],[1.0035,.7],[1.5,.4],[2.99,.12]])tone(t,len,hz(m)*r,hz(m)*r,v*a,{to:'h',pan:r>1?.2:-.2,peak:.42})};
const bird=(t,v,pan)=>[[0,.09,2500,3500,3100],[.13,.07,3000,2900,2600],[.23,.12,2700,3700,3300]].forEach(([x,l,a,mid,b])=>tone(t+x,l,a,b,v,{pan,to:'h',mid}));
const cricket=(t,v)=>{for(let i=0;i<4;i++)tone(t+i*.034,.022,3900,3820,v*(.6+.13*i),{pan:.45,to:'f',peak:.3})};

/* ---- things that move: noise in a moving filter ---- */
function air(t,len,f0,f1,v,{q=.9,p0=0,p1=p0,k='hiss',peak=.4,to='f',type='bandpass'}={}){t=now(t);const s=tape(k),f=filt(type,f0,q),g=gain(0),A=g.gain;set(f.frequency,f0,t);glide(f.frequency,f1,t+len);
  set(A,0,t);lin(A,v,t+max(.003,len*peak));lin(A,v*.28,t+len*(peak+(1-peak)*.5));lin(A,0,t+len);s.connect(f).connect(g);const p=place(g,p0,to);if(p&&p1!==p0){set(p,p0,t);lin(p,p1,t+len)}run(s,t,t+len+.02,rnd()*1.8)}
const CR={k:'crumbs'},broom=(t,d,v=1)=>{air(t-.12,.36,1300,2500,.42*v,{...CR,p0:.1*d,p1:.4*d,peak:.35});air(t-.12,.34,1700,3000,.09*v,{p0:.1*d,p1:.4*d,peak:.35})};
const punch=(t,v)=>{drum(t,.40*v,{rate:1.55,to:'f'});air(t-.05,.13,500,1500,.16*v,{peak:.5});air(t+.012,.05,2200,900,.24*v,{peak:.06});for(const p of[-.4,.35])air(t+.015+.01*rnd(),.17,p>0?760:690,p>0?700:620,.24*v,{q:5,p0:p,peak:.12})};
const step=(t,v,pan=0,wet)=>{air(t,.075,170,80,1.1*v,{type:'lowpass',peak:.08,p0:pan});air(t,.06,wet?1500:2300,900,(wet?.3:.2)*v,{...CR,p0:pan,peak:.1})};
const page=(t,v,d=1)=>{air(t-.02,.30,900,2900,.42*v,{...CR,p0:.35*d,p1:-.35*d,peak:.3});air(t,.22,600,1900,.085*v,{p0:.35*d,p1:-.35*d,peak:.4});air(t+.19,.05,420,200,.22*v,{type:'lowpass',peak:.1,p0:-.3*d})};
const whoosh=(t,len,v,p0=-.6,p1=.6,f=600)=>air(t,len,f*.6,f*2.6,v,{q:1.1,p0,p1,peak:.5});
// a fan opens rib by rib. snap: it shuts, and that is one sound
const fan=(t,snap)=>{for(let i=0;i<9;i++)air(t+i*(snap?.004:.016),.03,1500+i*110,1200+i*90,.10+.03*i,{peak:.06,p0:.2});if(snap)tok(t+.03,.55,{rate:1.5,to:'f',pan:.2})};
// one stroke of a wet brush, once round, loudest where the hand is fastest
function brush(t,len,v){t=now(t);for(const[k,f,q,w]of[['crumbs',1150,.9,1.1],['hiss',480,1.4,.34],['hiss',2100,1,.045]]){const s=tape(k,.8),b=filt('bandpass',f,q),g=gain(0),p=place(s.connect(b).connect(g),0,'f');set(g.gain,0,t);
  for(let i=1;i<=24;i++){const x=i/24,a=TAU*.96*x*x*(3-2*x)-1.8,at=t+len*x;lin(g.gain,i<24?v*w*(4*x*(1-x))**1.3*(.4+.25*rnd()):0,at);lin(b.frequency,f*(1-.35*sin(a)),at);p&&lin(p,.55*cos(a),at)}run(s,t,t+len+.03)}}

/* ---- sounds that lie under a whole scene. They follow the film, not the clock ---- */
const loop=(k,rate,out,...chain)=>{const s=tape(k,rate);chain.reduce((n,c)=>n.connect(c),s).connect(out);return run(s,S.ac.currentTime,0,rnd()*1.5)};
const rock=(p,f,d)=>{const o=osc(f);o.connect(gain(d)).connect(p);return run(o,S.ac.currentTime)};
const BEDS={
  // a grey hiss far away, patter on leaves, now and then a heavy drop on the straw hat. It is the last to go
  // not above the clouds: there it is dry
  rain:{is:at=>at==null?[[I0+1.4,0],[I0+2.6,.30],[I0+6.4,.22],[I0+7.5,0]]:[[.3,0],[2,.30],[3.4,.45],[5.5,.42],[6.8,.24],[9.7,.28],[11.2,.45],[11.8,1.1]].map(([t,v])=>[at+t,v]),of:o=>{const w=gain(.05);return[loop('hiss',.9,o,filt('highpass',500),filt('lowpass',2900,.3),w),rock(w.gain,.11,.014),loop('crumbs',.8,o,filt('bandpass',1900,.6),gain(.42)),loop('crumbs',.22,o,filt('bandpass',560,1.6),gain(.8))]}},
  wind:{is:at=>[[17.3,0],[17.8,.8],[18.4,.5],[20.1,.7],[20.5,0],[43.2,0],[44.5,.4],[52,.35],[53,.65],[56.8,.45],[59.3,0],[69,0],[70.2,.30],...(at==null?[[I0,.28],[I0+1.2,.22],[I0+3,.30],[I0+5,.48],[I0+6.95,1],[I0+7.4,.62],[I0+8.2,.50],[I0+8.3,.45],[I0+8.58,.45],[I0+8.68,.9],[I0+9.7,.32],[I0+11,.34],[I0+12.3,.55],[I0+13.9,.45],[I0+16.6,.32],[FULL-.15,0]]:[[I0,.38],[I0+1.6,.38],[I0+3.4,.55],[I0+5.62,.8],[I0+6.62,1],[I0+7.82,.5],[I0+12.1,.35]])],of:o=>{const f=filt('bandpass',360,1.5),w=gain(.16);return[loop('hiss',.7,o,f,w),rock(f.frequency,.19,130),rock(w.gain,.31,.05)]}},
  // the river, only while we are over it
  water:{is:at=>at==null?[[I0+2.2,0],[I0+3.1,.55],[I0+4.2,.85],[I0+4.75,.35],[I0+5.5,0]]:[[0,0],[1,0]],of:o=>{const w=gain(.20),f=filt('bandpass',520,.8);return[loop('crumbs',.55,o,f,w),rock(f.frequency,.9,210),rock(w.gain,1.7,.12),loop('hiss',.6,o,filt('lowpass',420,.3),gain(.07))]}},
  paper:{is:[[23.2,0],[24.2,.6],[25.8,1],[26.12,.22],[29,.12],[30.6,.4],[34,.5],[36.2,.2],[36.85,.12],[36.95,0]],of:o=>{const w=gain(.2);return[loop('crumbs',1.05,o,filt('bandpass',1900,.6),w),rock(w.gain,7.3,.11),rock(w.gain,3.1,.07)]}}};
// how much hall there is: when a joke needs silence the hall is silent too
const HALL=[[0,1],[21.1,1],[21.35,.1],[21.7,1],[36.8,1],[36.92,.08],[37.5,.8],[63.9,1],[64.2,.2],[67.5,.2],[67.6,0],[68,0],[68.1,.9],[69.5,.85],[71,1],[I0+6.3,.8],[I0+6.62,1]],FADE=()=>OLD==null?[[0,1],[LEN+9,1]]:[[0,1],[LEN-.9,1],[LEN-.3,.35],[LEN-.04,0]];
const level=(p,T)=>{if(p.call)p=p(OLD);const i=p.findIndex(q=>q[0]>T);if(i<1)return p.at(i)[1];const[a,x]=p[i-1],[b,y]=p[i];return x+(y-x)*(T-a)/(b-a)};

/* ---- the score: a list of [second, what to do, how long it sounds]. All times count from the cuts of the film ---- */
let ev=null;
function compose(){
  WITH=!!FIN&&!PIECE&&OLD==null;ev=[];const at=(t,f,len=0)=>ev.push([t,f,len]),many=(n,f)=>{for(let i=0;i<n;i++)f(i)},A=0,B=6.2,C=14.1,D=23.4,E=29.4,F=39,G=52.6,H=59.6,I=OLD??I0,h={to:'h'},d={to:'d'},g={to:'g'};
  // "note:beats marks", "-" is a rest, "+" together. b: seconds in a beat, or a function from beats to seconds
  const line=(s,t,b,f)=>{let x=0;const T=b.call?b:x=>t+x*b;for(const w of s.split(' ')){if(w==='|')continue;const[,n,d,m]=/^([^:]+):([\d.]*\d)(.*)$/.exec(w);if(n!=='-')f(n,T(x),T(x+ +d)-T(x),m);x+=+d}return T(x)};
  const strum=(k,s,t,b,v,o={})=>line(s,t,b,(n,x,d,m)=>at(x,q=>n.split('+').forEach((e,i)=>pluck(k,e,q+i*.011,v*(m.includes('>')?1.35:1),{...o,slide:m.includes('/')?-2:0,vib:m.includes('~'),len:m.includes('.')?min(.22,d*.6):o.len}))));
  const sing=(k,s,t,b,v,o)=>{const a=[],t0=b.call?b(0):t,e=line(s,t,b,(n,x,d,m)=>a.push([midi(n),x-t0,d,m]));at(t0,(q,st)=>voice(k,a,q,v,st,o),e-t0)};
  const chord=(s,t,len,v,o)=>at(t,(q,st)=>pad(s.split(' '),q,len*st,v,o),len);
  const ladder=(lo,hi)=>{const a=[];for(let m=midi(lo);m<=midi(hi);m++)if([0,2,4,7,9].includes(m%12))a.push(m);return a};
  const gliss=(lo,hi,t,secs,v,down,o)=>{const a=ladder(lo,hi);if(down)a.reverse();a.forEach((m,i)=>{const x=i/(a.length-1);at(t+secs*x**.85,q=>pluck('zheng',m,q,v*(.5+.5*x),{pan:(down?-1:1)*(x-.5)*.9,...h,...o}))})};
  const roll=(t,secs,n,v0,v1,o)=>many(n,i=>at(t+secs*i/n,q=>drum(q,v0+(v1-v0)*(i/n)**1.6,{rate:1.15,...o}))),hits=(T,a,o)=>a.forEach(([x,v])=>at(T(x),q=>drum(q,v,o)));
  const up=(s,n=1)=>s.replace(/([A-G])(\d)/g,(_,c,o)=>c+(+o+n));

  /* I. The mountain, filmed. The music is the recording; here are only the sounds, and they stay behind it. The seconds count from the first picture of that film */
  const filmed=I=>{
    const on=(t,f,len)=>at(I+t,f,len),flap=(t,v,p)=>on(t,q=>{air(q,.075,1500,700,.16*v,{...CR,peak:.3,p0:p});air(q,.07,360,200,.07*v,{type:'lowpass',peak:.3,p0:p})});
    // the ink runs out over the page
    on(.067,q=>air(q,.12,900,480,.06,{...CR,peak:.08,p0:.1}));on(.10,q=>brush(q,1.1,.07),1.1);
    // the moth leaves the shoulder; at the end it comes to the hat, sits down, opens its wings once more and shuts them
    many(8,i=>flap(1.28+.115*i,.8*(1-i/10),-.05-.04*i));many(6,i=>flap(9.75+.11*i,1.1+.2*i,.45-.06*i));flap(10.58,1.5,.1);flap(11.2,1.8,.1);
    on(1.35,q=>air(q,.7,300,700,.05,{...CR,peak:.5,p0:.1,p1:-.2}));
    // what passes close by: reeds, the boat, the eaves, the walls on both sides, the bridge
    for(const[t,v,p]of[[3.8,.10,-.3],[4.45,.13,-.8],[4.68,.20,.8],[5.05,.18,-.9],[5.5,.24,.9],[5.95,.30,.8],[6.3,.28,-.8],[6.62,.34,.9]])on(t-.17,q=>whoosh(q,.36,.36*v,p*.3,p,480));
    on(6.88,q=>{whoosh(q,.42,.66,-.1,.15,420);air(q+.06,.34,240,90,.80,{type:'lowpass',peak:.42})});for(const[x,v,p]of[[7.0,.17,-.3],[7.06,.11,.25],[7.15,.07,-.1]])on(x,q=>tok(q,v,{rate:.62,to:'f',pan:p}));
    // out of the cloud: the air opens. Then far back, over everything
    on(8.6,q=>{air(q,1.5,700,2600,.17,{peak:.03,q:.5});air(q,1.1,260,110,.34,{type:'lowpass',peak:.04})},1.5);
    on(10.02,q=>air(q-.05,.36,1300,2500,.13,{...CR,peak:.35,p0:.05,p1:.2}));on(11.3,q=>air(q,1.9,900,420,.09,{peak:.4,q:.6}),1.9);
    // four characters, one ring, and the small letters below
    for(const[x,l]of[[12.40,.24],[12.68,.24],[12.96,.24],[13.23,.26]])on(x,q=>air(q,l,1300,2500,.62,{...CR,peak:.35,p0:-.45+.35*(x-12.4),p1:-.35+.35*(x-12.4)}));on(12.52,q=>brush(q,1.35,.62),1.35);
    many(9,i=>on(12.98+.1*i,q=>air(q,.055,2000,2900,.26,{...CR,peak:.4,p0:-.45+.05*i})))};
  if(PIECE){PIECE.compose({at,many,line,strum,sing,chord,ladder,gliss,roll,hits,up,pluck,pad,drum,tok,gong,tone,bowl,bird,cricket,air,punch,step,page,whoosh,fan,brush,hz,midi,rnd});ev.sort((a,b)=>a[0]-b[0]);return}
  /* A. A brush goes round once. A bowl begins to sing, and a flute has the first idea of a tune */
  at(A+.5,(q,st)=>brush(q,2.3*st,.85),2.3);at(A+.9,(q,st)=>bowl(q,5*st,.05),5);
  at(A+2.9,q=>{drum(q,.5);pluck('qin','D2',q+.01,.6);pluck('qin','A2',q+.16,.4)});
  sing('xiao','A4:.7/ E5:1.12~ D5:.32 E5:.85~',A+3.25,1,.5,{...h,pan:0});gliss('C4','C6',B-.40,.38,.20);

  /* B. The yard. Four quick beats are one punch, and the broom keeps time like a brush on a drum */
  strum('qin','C3:2 G2:2 | A2:2 E3:2 | C3:2 G2:2 | F2:2 C3:2 | G2:2 D3:2 | A2:1',B,.375,.56,{len:.42});
  ['E4+G4','C4+E4','E4+G4','C4+A4','D4+G4'].forEach((n,j)=>strum('pipa',`-:1 ${n}:2. ${n}:1.`,B+1.5*j,.375,.24,{...d,pan:.3}));
  const YARD='-:3 D5:.5. C5:.5. | A4:1. E5:1.5^ D5:.5. E5:1. | G5:1.> E5:.5. D5:.5. C5:1. D5:1 | A4:1. E5:1.5^ D5:.5. E5:1. | G5:1.> A5:1.^ C6:1.9';
  sing('dizi',YARD,B,.375,.52);strum('zheng',YARD,B,.375,.24,{len:.3});
  many(6,k=>{at(B+k*1.5,q=>punch(q,.85));if(k<5)for(const[x,v,r]of[[1.5,.20,1.2],[2.5,.13,1.2],[3,.24,.9]])at(B+(k*4+x)*.375,q=>tok(q,v,{rate:r,...d,pan:-.35}))});
  many(11,k=>at(B+.748*k,q=>broom(q,k%2?1:-1)));

  /* C. Question and answer have as many notes as syllables. The answer never changes */
  const ask=(t,s,k='dizi')=>{sing(k,s,t,.14,.55,d);strum('pipa',s,t,.14,.34,{...d,len:.2})},floor=(t,s)=>{strum('qin',s,t,.21,.95,{...d,len:.75});at(t+.21*(s.split(' ').length-1),q=>tok(q,.36,{rate:.72,...d,pan:-.1}))};
  ask(C+.26,'A4:1. E5:2^ D5:.7. E5:1. G5:1.6/');floor(C+1.4,'E3:1/ D3:1 A2:3~');
  ask(C+3.54,'A5:1. E6:2~ D6:.7. E6:1. G6:1.4~','xiao');floor(C+4.56,'E3:1/ D3:1 A2:3~');
  ask(C+6.54,'A4:1.2.> E5:2.2/>');floor(C+7.56,'D3:1/ A2:4~');
  for(const[x,n]of[[0,'D3'],[2.62,'A2'],[3.3,'F3'],[5.5,'C3'],[6.3,'G2'],[8.65,'D3']])strum('qin',n+':1.',C+x,.375,.42,d);
  for(const x of[3,6,9])at(C+x,q=>punch(q,.4));
  [2.24,2.99,5.24,5.98,8.23,8.98].forEach((x,i)=>at(C+x,q=>broom(q,i%2?-1:1,.85)));
  at(C+3.12,q=>whoosh(q,.6,.16,-.7,.7,900));gliss('E5','E6',C+3.25,.34,.15,1);at(C+6.12,q=>whoosh(q,.6,.15,.7,-.7,900));gliss('G4','A5',C+6.22,.28,.18,0,{len:.4});
  at(C+8.42,q=>bird(q,.026,.4));at(C+8.95,q=>bird(q,.032,.4));

  /* D. It rains paper: every leaf is a falling note */
  chord('F3 A3 C4 E4',D,1.5,.55,{on:.9});chord('G3 B3 D4 G4',D+1.5,1.17,.75,{on:.5,off:.12,grow:1.7});
  {const a=ladder('E4','G6');for(let t=D+.04,i=0;t<D+2.6;i++){const j=i,m=a[a.length-1-(i*3+(i>>2))%9],x=(t-D)/2.6;at(t,q=>pluck('zheng',m,q,.24+.22*x,{pan:sin(j*2.4)*.7,...h}));t+=.26-.16*x}}
  many(5,k=>at(D+.3+k*.36,q=>whoosh(q,.5,.06+.012*k,sin(k*2)*.8,sin(k*2+1.4)*.8,800)));
  at(D+1.7,q=>{air(q,1.02,320,2300,.30,{p0:.35,p1:0,peak:.93,q:1.1});air(q,1,900,2600,.5,{...CR,peak:.94,p0:.35,p1:0})},1);
  at(D+2.7,q=>{drum(q,.45,{rate:1.4});air(q,.10,1900,700,.7,{peak:.04});air(q+.01,.25,1200,2400,.4,{...CR,peak:.1});tok(q,.3,{rate:.9})});
  // a cheap fanfare: the tune as an advertisement, with a stamp in the middle
  for(const[s,t]of[['A4:.5. E5:.5. E5:.5. D5:.5. E5:1.',D+2.88],['G5:.5. A5:.5. C6:1.5~',D+4.25]]){sing('reed',s,t,.32,.46,{pan:.15});strum('pipa',s,t,.32,.30)}
  at(D+3.9,q=>{drum(q,.8,{rate:1.25});tok(q,.35,{rate:.6});gong(q,.42,{rate:2.5,up:1.05,pan:.2,len:.35});air(q,.06,900,300,.6,{peak:.05})});at(D+4.57,q=>gong(q,.15,{rate:4,pan:.4}));
  many(12,i=>at(D+5.4+.068*i,q=>tok(q,.05+.02*i,{rate:1+.03*i,...d,pan:.1})));

  /* E. Quickbrush. His tune is ours, with a wink, and the others copy it on top of each other */
  const b=.3594,bt=x=>E+1.105+x*b;
  at(E+.25,q=>{tone(q,.09,260,1150,.30,{peak:.1,...d});air(q,.05,1500,600,.5,{peak:.05});drum(q,.7,{rate:1.35});pluck('pipa','A3',q+.05,.6,{slide:-9});air(q+.02,.45,1100,2600,.5,{...CR,peak:.15})});at(E+.8,q=>fan(q));
  strum('qin','E2:1 | A2:2> E2:2 A2:2 E2:2 | C3:2 G2:2 | D3:2 G2:1.5',bt(-1),b,.66,{len:.26});strum('pipa','C4+E4:2. C4+E4:2. C4+E4:2. C4+E4:2. | E4+G4:2. E4+G4:2. | D4+G4:2.',bt(1),b,.28,{...d,pan:.35});
  many(10,x=>{at(bt(x+.5),q=>tok(q,.17,{rate:1.35,pan:-.4,...d}));if(x%2===0)at(bt(x),q=>drum(q,.28+.025*x,{rate:1.7}))});
  const WINK='A4:.5. | E5:.75/ D5:.25. E5:.5. G5:.5. E5:1.';
  sing('reed',WINK,bt(-.5),b,.8,{pan:-.15});sing('reed',WINK,bt(5.5),b,.5,{pan:-.35});sing('dizi',up(WINK),bt(4.5),b,.30,{pan:.5});
  strum('pipa',up(WINK),bt(3.5),b,.48,{pan:.45});strum('zheng',up(WINK),bt(6.5),b,.42,{pan:-.5});strum('pipa',WINK,bt(7),b,.4,{pan:.3});
  for(const k of['reed','dizi'])sing(k,'G5:.5.> A5:.5.> C6:.5.>',bt(8.5),b,.5,{pan:k==='reed'?-.2:.3});at(bt(10),q=>{tok(q,.6,{rate:.8});drum(q,.45,{rate:1.4})});
  // feet: they come from the left and go off to the right
  many(34,i=>{const x=i/34;at(E+1.3+1.8*x+.03*rnd(),q=>step(q,.10+.2*sin(PI*min(1,x*.7+.2)),.95*x-.9))});many(38,i=>{const x=i/38;at(E+4.7+1.9*x+.03*rnd(),q=>step(q,.27*(1-x)**.8+.03,.05+.95*x))});
  strum('zheng','A4:.9 | E5:1.5/ D5:.5 E5:1~',E+4.95,.42,.46,{len:.7});many(4,k=>at(E+4.99+.5*k,q=>broom(q,k%2?1:-1,.9)));
  many(2,k=>at(E+1.9+.5*k,q=>whoosh(q,.5,.2,k?.7:-.7,k?-.7:.7,650)));
  // he drops the broom and runs up the scale, and the last note is a fan that shuts
  at(E+6.8,q=>{tok(q,.3,{rate:.85,to:'f'});tok(q+.13,.16,{rate:.95,to:'f'})});ladder('G4','A5').forEach((m,i)=>at(E+6.84+.1*i,q=>{pluck('pipa',m,q,.32+.03*i,{len:.05,...d,pan:-.4+.08*i})}));many(4,i=>at(E+6.84+.185*i,q=>step(q,.32,-.35+.15*i)));
  at(E+7.5,q=>fan(q,1));at(E+7.9,q=>tok(q,.6,{rate:.66,to:'f'}));
  sing('reed','E4:.8.> Eb4:.8.> D4:2.6~>',E+8.05,.25,.62,{pan:-.1,...d,bend:[[.4,0],[.6,0],[1.05,-320]]});
  gliss('C4','G6',F-.62,.6,.34);at(F-.8,q=>air(q,.82,900,4200,.20,{peak:.96,to:'m'}),.8);roll(F-.6,.6,8,.12,.5);

  /* F. Everybody can fly. Four chords, the last one hangs in the air, and so does the tune */
  const u=.525,fl=x=>F+x*u,wide={off:.25,on:.08,lp:1900,to:'m'};
  chord('F2 C3 A3 C4 E4 A4',F,2*u,1.35,wide);chord('E2 C3 G3 C4 E4 G4',fl(2),2*u,1.3,wide);chord('D2 A2 F3 C4 D4 F4',fl(4),2*u,1.35,wide);chord('G2 D3 G3 C4 D4 G4',fl(6),2*u+.5,1.4,{...wide,off:.5,sag:2*u});
  sing('dizi','A4:1 E5:1.5^ D5:.5 E5:1 | G5:1 A5:1 C6:5.2~,',F,u,.92,{pan:.1,bend:[[4.2,0],[4.6,0],[5.1,-125],[5.3,45],[5.45,0],[5.8,-20]]});
  sing('strings','A4:1 E5:1.5 D5:.5 E5:1 | G5:1 A5:1 C6:2',F,u,1.05,{pan:-.2,...h});sing('bow','F4:1 C5:1.5 G4:.5 C5:1 | D5:1 F5:1 G5:2',F,u,.8,{pan:-.1});
  line('F3:1 C4:1 F4:1 A4:1 C5:1 A4:1 F4:1 C4:1 | E3:1 C4:1 E4:1 G4:1 C5:1 G4:1 E4:1 C4:1 | D3:1 A3:1 D4:1 F4:1 A4:1 C5:1 D5:1 F5:1 | G3:1 D4:1 G4:1 C5:1 D5:1 G5:1 C6:1 D6:1',F,u/4,(n,x)=>at(x,q=>pluck('zheng',n,q,.62+.05*wild(),{pan:(midi(n)-52)/68-.35})));
  strum('qin','F2:2 E2:2 D2:2 G2:2',F,u,.95);strum('pipa','-:.5 A4+C5:1. A4+C5:1. G4+C5:1. G4+C5:1. A4+D5:1. A4+D5:1. G4+D5:1.',F,u,.34,{pan:.4});
  hits(fl,[[0,1.1],[1.5,.42],[2,.65],[3.5,.42],[4,.85],[5.5,.45],[6,1],[6.75,.35],[7,.45],[7.5,.5]]);
  for(const[x,v]of[[0,.12],[6,.09]])at(fl(x),q=>{air(q,1.6,5000,2600,v,{peak:.01,to:'m',q:.5});gong(q,v*3.4,{rate:.75})});at(fl(5.2),q=>air(q,.8*u,1500,4200,.10,{peak:.95,to:'m'}));
  many(6,k=>at(F+.2+.62*k,q=>whoosh(q,.6,.16,k%2?-.9:.9,k%2?.5:-.5,500)));
  // and now nobody comes down: the needle sticks, the chord gets seasick
  const bad=F+4.2,sick={on:1,lp:640,sway:[.75,38]};
  [[0,'G5 A5 C6'],[.52,'G5 A5 C6'],[1.06,'A5 C6'],[1.5,'C6'],[1.9,'C6'],[2.5,'C6']].forEach(([x,s],j)=>s.split(' ').forEach((n,i)=>at(bad+x+i*(.14+.012*j),q=>pluck('zheng',n,q,.42-.035*j,{slide:j>1?.7:0,len:.3}))));
  chord('G2 D3 C4 D4',bad+.7,3.2,.6,sick);chord('G2 Db3 C4 D4',bad+4.2,3,.5,sick);
  // a count goes down for ever without getting anywhere: while a note falls, another one has begun an octave above it
  many(33,i=>{const t=bad+1.2+.2*i;const pc=[76,74,72,69,67][i%5],v=min(1,.5+i*.05);at(t,q=>{for(const o of[12,0,-12,-24])pluck('pipa',pc+o,q,.30*exp(-(((pc+o-68)/10)**2))*v,{len:.11,...d,pan:.35*sin(i*.7)});tok(q,.10*v,{rate:1.3,...d,pan:-.3})})});
  many(8,j=>at(bad+1.2+.8*j,q=>{pluck('qin',j%2?'Db3':'G2',q,.55,{len:.13,...d});pluck('qin',j%2?'C3':'D3',q+.4,.34,{len:.10,...d})}));
  // two of them try to land, and spring up again
  sing('dizi','C6:.34 A5:.30 G5:.34 C6:.6_~,',F+7.3,1,.36,{pan:.35});sing('dizi','C6:.24 A5:.22 G5:.22 E5:.36 C6:.5_~,',F+9.9,1,.35,{pan:-.3});
  at(F+11.9,q=>{tone(q,.68,1500,330,.075,{peak:.1,pan:.15,mid:1180});air(q,.68,1500,500,.07,{peak:.8})});at(F+12.6,q=>{drum(q,.4,{rate:1.6,to:'f',len:.2});tok(q,.75,{rate:.66,to:'f'});});at(F+13.2,q=>{tok(q,.28,{rate:.8,to:'f'});tok(q+.11,.12,{rate:.86,to:'f'})});

  /* G. The empty yard. One flute, one string, and a lot of air */
  many(7,k=>at(G+.16+.314*k,q=>step(q,.2*(1-k/8),.15-.05*k)));
  strum('qin','A2:.6 E3:.6 C4:1.1 | F2:.55 C3:1',G+.5,1,.6,h);sing('xiao','A4:.85/ E5:1.4~ D5:.45 E5:.75~',G+.8,1,.40,{...h,pan:0});
  // the note: the tune's first two sounds, as a question
  at(G+4.2,q=>{pluck('zheng','A5',q,.27,{...h,pan:-.1});pluck('zheng','E6',q+.42,.23,{...h,pan:.15});pluck('qin','D2',q+.02,.45,h)});chord('D3 A3 E4',G+4.2,1.5,.42,{on:.8,off:.8,lp:800});

  /* H. The greatest manual in the world. Everything points at one high note, and there the light goes out */
  hits(x=>H+x,[[0,.42],[.24,.22],[.8,.5],[1.04,.26],[1.6,.6],[1.84,.34]],g);const T=H+2.35,shine={on:.12,off:.1,trem:11.5,...g};
  chord('D2 A2 D3 A3',H,1.35,.8,{...shine,on:.5,lp:600,grow:1.7});chord('D2 A2 D3 F3 C4',H+1.3,1.07,1.4,{...shine,lp:900,grow:1.6});chord('F2 C3 A3 C4 E4',T,1.27,1.7,{...shine,lp:1300,grow:1.35});chord('G2 D3 G3 B3 D4 G4',H+3.6,.75,1.75,{...g,on:.05,off:.26,lp:2300,sag:.75,low:.5});
  const glory='A4:1 E5:.65 D5:.25 E5:.35> G5:.4> A5:.6>',fall={...g,bend:[[0,0],[3,0],[3.26,-1300]]};sing('strings',glory,H+1.35,1,.85,{...fall,pan:-.15});sing('dizi',glory,H+1.35,1,.66,fall);sing('bow',up(glory,-1),H+1.35,1,.7,{...fall,pan:.1});
  gliss('F3','E6',T,1.22,.5,0,g);roll(H+2.7,.88,11,.12,.55,g);many(8,i=>at(H+3.6+.094*i,q=>pluck('zheng',['G5','B5','D6'][i%3],q,.34,{...g,pan:(i%3-1)*.5})));
  at(H+2.8,q=>air(q,.8,1200,4600,.14,{peak:.96,...g}),.8);at(T-.03,q=>air(q,.5,300,900,.3,{...CR,peak:.5}));at(H+3.6,q=>{drum(q,.95,g);gong(q,.55,{rate:.8,...g});air(q,.7,5000,3200,.10,{peak:.01,...g,q:.5})});
  at(H+4.35,q=>{const p=S.bus.g.gain;set(p,1,q);lin(p,.5,q+.17);lin(p,0,q+.26);air(q+.2,.3,620,190,.34,{type:'lowpass',peak:.12});air(q+.2,.18,1300,500,.06,{peak:.15})});
  // nothing. The same note again: still nothing. Then the pages fly
  strum('qin','A3:.6. A3:.5.',H+5.17,1,.46,d);
  [4.85,5.45,6,6.18,6.34,6.48,6.61,6.74].forEach((x,i)=>at(H+x,q=>{page(q,i<2?1:.62+.05*i,i%2?-1:1);if(i>1)pluck('pipa',[57,60,62,64,67,69][i-2],q+.03,.24+.03*i,{len:.09,...d})}));
  many(12,i=>at(H+6.82+.0924*i,q=>{const v=i<6?1:.5;air(q,.085,i%2?1500:2100,i%2?2100:1500,.42*v,{...CR,peak:.3,p0:i%2?.12:-.12});air(q,.07,500,900,.09*v,{peak:.3});if(i<6){pluck('pipa',i%2?'B4':'A4',q,.20+.03*i,{len:.05,...d});tok(q,.10+.015*i,{rate:1.1,...d})}}));
  many(9,i=>at(H+7.3+.066*i,q=>{air(q,.05,1700,2500,.10,{peak:.4,p0:.5-.05*i});pluck('zheng',i%2?'C6':'A5',q,.10+.004*i,{len:.03,...d,pan:.5-.05*i})}));
  // everything at once, and then a hand on it
  const X=H+8.5;at(X,q=>{drum(q,1.15,{len:.5});drum(q+.012,.6,{rate:.8,len:.4});gong(q,1.15,{rate:.55,len:.55});gong(q,.45,{rate:1.13,len:.5});for(const[k,n,v]of[['qin','D2',1],['pipa','Ab4',.6],['pipa','D5',.55]])pluck(k,n,q,v,{len:.45});air(q,.5,2600,900,.22,{peak:.02,to:'m'})});
  chord('D2 Ab2 D3 F3 B3 F4',X,.34,2.4,{on:.012,off:.28,lp:2400,to:'m'});sing('reed','B4:.3> Ab4:.75~',X,1,1,{pan:-.1,...d,bend:[[.3,0],[.5,0],[1.05,-420]]});
  // one cricket has seen it all. The gong does not stop, it goes over into a low string, and that into the wind
  at(X+.02,q=>gong(q,.62,{rate:.55,to:'h'}),4);for(const[x,v]of[[1.3,.035],[1.72,.03]])at(X+x,q=>cricket(q,v));
  if(!WITH)chord('D2 A2 D3',H+9.4,I0+2.4-H-9.4,.56,{to:'m',on:.5,off:1.4,lp:420});
  // the book is held out to us, and the page comes nearer, till there is nothing else. As at the very beginning: a bowl sings
  at(H+10.12,q=>page(q,.42,-1));if(!WITH)at(H+9.9,(q,st)=>bowl(q,3.4*st,.050),3.4);
  // the moth goes round the hat and down on to the page. Its wings beat as fast as a heart, and the last of these beats is the ink. After it they are still; the drum of the way up takes the beat over when the mountain stands there
  many(6,i=>{const k=6-i,t=I0+.067-.52*k,u=i/5;at(t,q=>{for(const[x,v]of[[0,1],[.075,.7],[.15,.45]]){air(q+x,.085,1500,700,(.20+.16*u)*v,{...CR,peak:.3,p0:-.25+.4*u+x,to:'f'});air(q+x,.075,360,190,(.10+.10*u)*v,{type:'lowpass',peak:.3,p0:-.2+.3*u})}
  })});
  // and a flute takes a breath while the book is still in the hand. That is where the recording begins. Without it: one long note of the flute, until the painted mountain is there
  if(WITH){at(TUNE,recording,FIN.duration);filmed(I0)}else if(OLD==null)sing('xiao','A4:3',I0-2.4,1,.53,{...h,pan:0,rise:2,lead:true});else{
  /* I. The painted mountain. One step is one beat. Then the tune broadens, and for once it lands */
  const M=x=>x<0?I+1.025+.683*x:level([[0,I+1.025],[4,I+3.757],[6,I+5.15],[8,I+6.7],[16,I+11.58],[20,I+14],[21,I+15]],x);
  many(11,k=>at(I+.342+.683*k,q=>step(q,min(.10+.05*k,.36*(1-k/13)),-.35+.03*k,1)));at(I+1.4,q=>air(q,2.6,140,55,.28,{type:'lowpass',peak:.25,p0:.5,p1:.2}));
  sing('xiao','A4:2.2 E5:1.5~ D5:.5 E5:1~ | G5:1 A5:1 C6:2~',0,x=>M(x-1.2),.60,{...h,pan:0,rise:1.2});sing('bow','-:4 | D4:1 F4:1 G4:1.95',0,M,.62,{...h,pan:-.25});
  const LAND='-:8 | A5:1 G5:1.5 E5:.5 D5:1 | E5:1 C5:.95';sing('strings',LAND,0,M,1.1,{...h,pan:-.2});sing('strings',up(LAND,-1),0,M,.6,{...h,pan:.3});sing('dizi',LAND,0,M,.62,{pan:.15});sing('bow','-:8 | C5:1 E5:1.5 C5:.5 B4:1 | C5:1 A4:1 E4:2',0,M,.75,{pan:-.1});sing('xiao','-:13 | C5:1 A4:3~',0,M,.7,{...h,pan:0});
  strum('qin','-:3 C2:1 | F2:2 G2:2 | C2:2 B1:2 | A1:1 F2:1 D2:2',0,M,.85,h);
  ['D3 A3 C4 E4 A4 E4','C3 G3 A3 E4 A4 E4','F3 C4 F4 A4 C5 A4','G3 D4 G4 C5 G4 D4','C3 G3 C4 E4 G4 C5','B2 G3 B3 D4 G4 D4','A2 E3 A3 F3 C4 F4','D3 A3 D4 E4 A4'].forEach((s,j)=>s.split(' ').forEach((n,i)=>j*2+i/3<1.3||at(M(j*2+i/3),q=>pluck('zheng',n,q,[.22,.34,.52,.66,.95,.9,.7,.45][j]*(i?.85:1.1),{pan:.12*i-.45,to:j<4?'h':'m'}))));
  [['F3 A3 C4 G4',4,2,1,1000],['G2 D3 G3 C4',6,1,1.3,1100],['G2 D3 G3 B3 D4',7,1,1.4,1300,1.4],['C2 C3 G3 C4 E4 G4',8,2,1.9,1800],['B2 G3 B3 D4 G4',10,2,1.65,1600],['A2 E3 A3 C4 E4',12,1,1.25,1300],['F2 C3 A3 C4',13,1,1.1,1100],['D2 A2 E3 A3',14,3,.8,800]].forEach(([s,x,n,v,lp,grow])=>chord(s,M(x),M(x+n)-M(x),v,{on:x<8?.35:.1,off:x===7?.12:.35,lp,grow,to:x>7&&x<12?'m':'h'}));
  roll(M(7),M(8)-M(7),9,.10,.6);hits(M,[[8,1],[9.5,.35],[10,.5],[12,.6],[13,.35],[14,.42]]);at(M(8),q=>{gong(q,.6,{rate:.5});air(q,1.8,4600,2400,.10,{peak:.01,to:'m',q:.5})});at(M(7),q=>air(q,.62,1200,4200,.12,{peak:.95,to:'m'}));
  at(I+6,(q,st)=>brush(q,2.2*st,.8),2.2);at(I+6,(q,st)=>bowl(q,5.5*st,.035,69),5);
  // eight lights go up the mountain
  ladder('E5','A6').forEach((m,i)=>at(I+7.4+.28*i,q=>{pluck('zheng',m,q,.9,{pan:.05*i});tone(q,1.4,hz(m)*1.004,hz(m)*1.004,.13,{...h,peak:.008,pan:.05*i})}));
  // and the question once more: the ring stays open
  at(I+10.95,q=>pluck('zheng','A5',q,.26,{...h,pan:-.1}));at(I+11.3,q=>pluck('zheng','E6',q,.24,{...h,pan:.15}));
  }
  ev.sort((a,b)=>a[0]-b[0])}

/* ---- the performance ---- */
function begin(ac,T){
  if(!ev)compose();const n=ac.currentTime;
  S={ac,live:new Set(),waves:{},bus:{},beds:{},k:1,seen:n,mark:[n,T],off:n-T,warm:0};
  const mix=gain(1),tame=ac.createDynamicsCompressor(),cap=ac.createWaveShaper(),wet=S.wet=gain(level(PIECE?.hall||HALL,T)),room=ac.createConvolver(),me=S;S.fade=gain(level(PIECE?.fade||FADE(),T));S.life=gain(0);
  tame.threshold.value=-15;tame.knee.value=12;tame.ratio.value=2.6;tame.attack.value=.008;tame.release.value=.22;
  // the last guard: a straight line up to .7, and then a soft bend that never gets to 1
  cap.curve=Float32Array.from({length:2049},(_,i)=>{const x=i/1024-1,a=abs(x);return Math.sign(x)*(a<.7?a:.7+.16*Math.tanh((a-.7)/.16))});
  mix.connect(tame).connect(gain(.62)).connect(cap).connect(S.fade).connect(S.life).connect(ac.destination);room.buffer=hall(ac.sampleRate);room.connect(wet).connect(mix);
  for(const[k,dry,far]of[['m',.95,.30],['h',.62,.62],['d',1,.07],['g',.95,.34],['f',1.25,.13]]){const b=S.bus[k]=gain(1);b.connect(gain(dry)).connect(mix);b.connect(gain(far)).connect(room)}
  // what is already sounding comes in late, but it comes in
  S.i=0;while(S.i<ev.length&&ev[S.i][0]<T-.01){const[t,f,len]=ev[S.i++];if(t+len>T+.4)play(f,S.off+t)}
  S.dog=setInterval(()=>{if(S===me&&ac.currentTime-me.seen>1)end(.05)},500)}
// nothing can start before the beginning of time; the instruments themselves skip what is over
const play=(f,t)=>{try{f(max(0,t),S.k)}catch{}};
/* the recording: "Imperial China Cinematic" by Shane Ivers, shortened to fit the picture (WuxiaSource/film3d/music/real/imperial/cut.py). It goes past everything that shapes the other sounds, straight to the last knob: it has been mixed already.
   It begins wherever the film is now. a: where its second 0 lies on the clock of the sound; r: how fast it runs */
function recording(){const s=S,n=s.ac.currentTime+.005,a=s.off+TUNE,w=max(n,a),into=w-a;if(!FIN||into>FIN.duration-.1)return;
  const b=s.ac.createBufferSource(),g=gain(1);b.buffer=FIN;b.connect(g).connect(s.fade);if(into>.02){set(g.gain,0,w);lin(g.gain,1,w+.08)}run(b,w,0,into);s.tune={b,g,a,r:1,n,n0:n}}
function hush(secs){const u=S?.tune;if(!u)return;S.tune=null;const t=S.ac.currentTime;u.g.gain.cancelScheduledValues(t);ease(u.g.gain,0,t,secs/4);try{u.b.stop(t+secs*1.5)}catch{}}
// film and recording drift apart when a machine is busy. A little: it runs a hair faster or slower, which nobody hears. A lot, or in the first moments: it takes up the thread again where the film is
function follow(s,n){const u=s.tune;if(!u)return;u.a+=(n-u.n)*(1-u.r);u.n=n;const d=s.off+TUNE-u.a;if(n<u.a)return;
  const age=n-u.n0;if(abs(d)>(age>.4&&age<1.6?.04:.22)){hush(.1);recording()}else{const r=abs(d)>.022?1-.005*Math.sign(d):abs(d)<.006?1:u.r;if(r!==u.r){u.r=r;u.b.playbackRate.setValueAtTime(r,n)}}}
// fetches the recording. It has to be there a second before it is needed: later it is of no use, and the film takes the painted mountain with its own music
function load(src){return asked??=fetch(src).then(q=>q.ok?q.arrayBuffer():Promise.reject()).then(b=>new OfflineAudioContext(2,48000,48000).decodeAudioData(b)).then(b=>{
  if(S&&!PIECE&&was>TUNE-1)return void(asked=null);if(asked==='no')return;FIN=b;if(PIECE||OLD!=null)return;anew()}).catch(()=>{asked=null})}
const anew=()=>{ev=null;if(S){compose();S.i=0;while(S.i<ev.length&&ev[S.i][0]<was+AHEAD)S.i++}};
// ring: for so many seconds the recording goes on alone, and only the wind and the like go
let rest=0;
function end(secs,ring=0){const s=S;if(!s)return;S=null;clearInterval(s.dog);try{const p=s.life.gain,t=s.ac.currentTime;p.cancelScheduledValues(t);if(ring){rest=performance.now()+ring*1000;ease(p,1,t,.02);ease(p,0,t+ring,.06);for(const k in s.beds)ease(s.beds[k].o.gain,0,t,.4);document.addEventListener('sound',()=>{if(!J.loud()&&ring){rest=0;const n=s.ac.currentTime;p.cancelScheduledValues(n);ease(p,0,n,.05)}},{once:true})}else ease(p,0,t,max(.004,secs/5))}catch{}
  setTimeout(()=>{for(const x of s.live)try{x.onended=null;x.stop();x.disconnect()}catch{}s.live.clear();for(const b of[...Object.values(s.bus),s.life,s.wet])b.disconnect()},secs*1000+120)}
let was=-1;
function tick(T){
  const before=was;was=T;if(!J.loud()||!(T>=0))return end(.03);
  // what the recording still has left when the film is over is heard to its end, just as it is in the file: another recording may be longer or shorter, and nothing has to be changed here
  if(T>=LEN){const r=S?.tune&&OLD==null&&T<LEN+1?min(8,FIN.duration-LEN+TUNE):0;return r>.2?end(r+.4,r):end(.03)}
  const ac=J.audio();if(!ac||ac.state!=='running')return;
  const n=ac.currentTime,jump=T<before-.001||T-before>=.6;
  if(S&&(S.ac!==ac||jump||n-S.seen>1))end(.08);
  if(before<0||jump||T<=before)return;     // it stands still or has just jumped
  if(!S)begin(ac,T);const s=S,p=s.life.gain;
  // no news for .3 s: the sound closes by itself, without a timer
  s.seen=n;p.cancelScheduledValues(n);ease(p,1,n,.02);ease(p,0,n+.3,.035);
  // k: how slowly the film really runs. off: where its second 0 lies on the clock of the sound
  if(n-s.mark[0]>.5){const r=max(.25,min(1.2,(T-s.mark[1])/(n-s.mark[0])));s.k=abs(r-1)<.05?1:1/r;s.mark=[n,T]}
  s.off+=(T-before)*(s.k-1);const e=n-T-min(.12,ac.outputLatency||0)-s.off;s.off+=abs(e)>.2?e:e*(abs(e)>.035?.3:.04);follow(s,n);
  while(s.i<ev.length&&ev[s.i][0]<T+AHEAD){const[t,f]=ev[s.i++];play(f,s.off+t+(t-T)*(s.k-1))}
  for(const k in BEDS){const v=PIECE?PIECE.beds[k]?level(PIECE.beds[k],T):0:level(BEDS[k].is,T);let h=s.beds[k];if(v>.004&&!h){const o=gain(0);o.connect(s.bus.f);h=s.beds[k]={o,all:BEDS[k].of(o),v:0}}
    if(h&&abs(h.v-v)>.006){h.v=v;ease(h.o.gain,v,n,.04)}if(h&&v<=.004){ease(h.o.gain,0,n,.05);for(const x of h.all)x.stop(n+.4);delete s.beds[k]}}
  ease(s.wet.gain,level(PIECE?.hall||HALL,T),n,.02);if(PIECE||T>LEN-1.4)ease(s.fade.gain,level(PIECE?.fade||FADE(),T),n,.03);
  if(s.warm<WARM.length)WARM[s.warm++]()}   // one piece of raw material per frame
return{tick,load,
  // the film has not come in time: then its music is not begun at all
  spare(){if(PIECE||OLD!=null||S?.tune)return;FIN=null;asked='no';anew()},
  // is the music of the filmed last shot there?
  // seconds which the recording still rings when the film is over
  get ring(){return max(0,(rest-performance.now())/1000)},
  get ready(){return S&&!PIECE?WITH:!!FIN},stop:(seconds=.6)=>{end(seconds);was=-1;if(!PIECE){OLD=FIN=asked=ev=null;LEN=FULL}},use(p){if(p===PIECE)return;end(.3);was=-1;ev=null;PIECE=p;OLD=null;LEN=p?p.len:FULL},
  // the filmed last shot could not be shown: from second t on the painted one runs, and its music with it
  painted(t){if(PIECE||OLD!=null)return;hush(.5);OLD=t;LEN=t+12.1;ev=null;if(S){if(S.lead)ease(S.lead.gain,0,S.ac.currentTime+.25,.3);compose();S.i=0;while(S.i<ev.length&&ev[S.i][0]<t+.02)S.i++}},get LEN(){return LEN}};
})();

"use strict";
/* Chapter zero: the opening, a good minute, cut like a film. It ends where chapter one begins, in the rain.
   The student's own courier plays the main part (J.look), always under the straw hat, so that it can be anybody.
   film.js paints the world (paper, ink, mountains, clouds, light); the people and things are drawn here, on a sheet that is laid into that world.
   Every picture depends on the time only, so any moment can be drawn by itself:
   Prologue.play({music,hush})   plays it, and is done when it is over or skipped
   Prologue.at(t)                stops it at second t (for whoever builds and tests)
   Whoever wants less motion gets the same story as a row of still pictures, with a button for the next one. */
const Prologue=(()=>{
const{$,pluck,PENTA,still}=J,INK='#0b2230',PALE='#fbeecb',WHITE='#fffaf0',RED='#d93526',GOLD='#d9a441',ZH='"Ma Shan Zheng","Kaiti SC",STKaiti,serif',BOKU='"Yuji Boku","Palatino Linotype",serif',SANS='"Alegreya Sans",sans-serif',TAU=Math.PI*2;
// the cuts. Every picture counts its own seconds from here
const A=0,B=6.200,C=14.100,D=23.400,E=29.400,F=39,G=52.600,H=59.600,I=72.300,LEN=89.500;   // I is the film from film3d
/* ---- small helpers ---- */
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,on=(t,a,b)=>cl((t-a)/(b-a)),ease=k=>k*k*(3-2*k),out=k=>1-(1-k)**3,back=k=>1+2.7*(k-1)**3+1.7*(k-1)**2;
const span=(t,a,b,f=.4)=>Math.min(on(t,a,a+f),1-on(t,b-f,b)),rnd=k=>{const v=Math.sin(k*127.1+11.7)*43758.5453;return v-Math.floor(v)};
const hue=(a,b,k)=>{const p=Film.rgb(a),q=Film.rgb(b);return p.map((v,i)=>mix(v,q[i],k))},hex=(a,b,k)=>'#'+hue(a,b,k).map(v=>Math.round(cl(v)*255).toString(16).padStart(2,'0')).join('');
let g,w=0,h=0,s=1,gy=0,tall=false,cam={x:0,y:0,z:1},U={};
const view=(x,y,z,at)=>{cam={x,y,z};gy=h*at},px=x=>w/2+(x-cam.x)*s*cam.z,py=y=>gy+(y-cam.y)*s*cam.z,toX=x=>(x-w/2)/h,toY=y=>1-y/h;
const world=f=>{g.save();g.translate(w/2,gy);g.scale(s*cam.z,s*cam.z);g.translate(-cam.x,-cam.y);f();g.restore()};
// what can be seen, in units of the picture
const seen=()=>({l:cam.x-w/2/s/cam.z,r:cam.x+w/2/s/cam.z,t:cam.y-gy/s/cam.z,b:cam.y+(h-gy)/s/cam.z});
const kept=new Map(),path=d=>{let p=kept.get(d);if(!p){p=new Path2D(d);if(kept.size>1200)kept.clear();kept.set(d,p)}return p};
let PEN=1;   // how broad the pen is. Where the eye comes very near, the lines would grow into beams
const line=(d,c,l=2,cap='round')=>{g.strokeStyle=c;g.lineWidth=l*PEN;g.lineCap=cap;g.lineJoin='round';g.stroke(typeof d==='string'?path(d):d)};
const fill=(d,c)=>{g.fillStyle=c;g.fill(typeof d==='string'?path(d):d)},shape=(d,c,l=1.6)=>{fill(d,c);line(d,INK,l)};
const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()},oval=(x,y,a,b,c,q=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,q,0,TAU);g.fill()};
const text=(t,x,y,size,c,font=ZH,align='center')=>{g.font=`${font===SANS?'800 ':''}${size}px ${font}`;g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)};
const put=(x,y,k,f,{flip=1,rot=0,a=1}={})=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(k*flip,k);g.globalAlpha*=a;f();g.restore()};
const fade=(a,f)=>{if(a<=0)return;g.save();g.globalAlpha*=a;f();g.restore()};
const down=(y0,y1,...c)=>{const q=g.createLinearGradient(0,y0,0,y1);c.forEach((x,i)=>q.addColorStop(i/(c.length-1),x));return q};
// something that is painted once and then only laid down. W, H in units, q: how fine
const sheet=(W,H,q,f)=>{const c=document.createElement('canvas');c.width=W*q;c.height=H*q;const old=g;g=c.getContext('2d');g.scale(q,q);f();g=old;return{c,W,H}},lay=(o,x,y,W=o.W,H=o.H)=>g.drawImage(o.c,x,y,W,H);

/* ---- the people come out of the same drawings as in the game ---- */
// a fist: out in no time, and slowly back
const punch=t=>{const q=t%1.500;return q<.10?ease(q/.10):q<.42?1:1-ease(on(q,.42,.72))};
const color=c=>{const m=/var\((--[\w-]+),\s*([^)]+)\)/.exec(c||'');return m?getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim()||m[2]:c};
function read(svg){const out=[],walk=(n,st)=>{for(const e of n.children){const a=k=>e.getAttribute(k),css=k=>(new RegExp(`(?:^|;)\\s*${k}\\s*:\\s*([^;]+)`).exec(a('style')||'')||[])[1],q={cls:a('class')||'',id:a('id'),fill:color(css('fill')||a('fill')||(st.fill??'#000')),stroke:color(css('stroke')||a('stroke')||(st.stroke??'none')),w:+(a('stroke-width')||st.w||1)};
  if(e.tagName==='g')walk(e,q);else if(e.tagName==='path'&&a('d'))out.push({...q,p:new Path2D(a('d')),d:a('d')});else if(e.tagName==='circle'){const p=new Path2D();p.arc(+a('cx')||0,+a('cy')||0,+a('r'),0,TAU);out.push({...q,p,d:''})}else if(e.tagName==='text')out.push({...q,t:e.textContent,x:+a('x')||0,y:+a('y')||0,size:+a('font-size')||12})}};
  walk(new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${svg}</svg>`,'image/svg+xml').documentElement,{});return out}
const ops=l=>{for(const o of l){if(o.t){g.font=`${o.size}px ${ZH}`;g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=o.fill;g.fillText(o.t,o.x,o.y);continue}if(o.fill!=='none'){g.fillStyle=o.fill;g.fill(o.p)}if(o.stroke!=='none'){g.strokeStyle=o.stroke;g.lineWidth=o.w*PEN;g.lineCap='round';g.lineJoin='round';g.stroke(o.p)}}};
let P={},look={};
// red belongs to the courier alone. The master is all grey, like his stone
const GREY={hat:'#8f9a97',robe:'#c3cdce',sash:'#4d6672'},grey=o=>/^M-20 -44L0/.test(o.d)?{...o,fill:GREY.hat}:/^M-20 -44l-3/.test(o.d)?{...o,stroke:GREY.hat}:/^M0 -62L-7/.test(o.d)?{...o,stroke:'#46514f'}:/^M-3 -34C/.test(o.d)?{...o,stroke:'#6d8590'}:/^M-9.500 -23/.test(o.d)?{...o,fill:GREY.sash}:o.fill==='#e6dabb'?{...o,fill:GREY.robe}:o.stroke==='#e6dabb'?{...o,stroke:GREY.robe}:o;
function cast(){look={scarf:J.look.scarf,hat:J.look.hat,fig:J.look.fig};const F=Paint.FOLK,no=look.fig==='b'?'fa':'fb',all=read(F.hero).filter(o=>o.cls!==no&&o.id!=='legA'&&o.id!=='legB'),i=all.findIndex(o=>/^M-19 -43/.test(o.d));
  // without the letter-carrier's pack, without the arm (it moves), and without a face: the hat sits low
  P={hat:all.slice(i,i+2),hero:all.slice(0,i).filter(o=>!/^M-13 -13L9|^M5 -49l9|^M6 -32L15/.test(o.d)&&!(o.d===''&&(o.fill==='#eec093'&&o.stroke==='none'||o.fill===INK))),master:read(F.noon).map(grey)}}
/* the finer hand, for the game, where the two stand close to people with folds in their sleeves. The shapes stay the same */
const inside=(d,f)=>{g.save();g.clip(path(d));f();g.restore()},thin=(d,c,a,l=.6)=>{g.globalAlpha*=a;line(d,c,l);g.globalAlpha/=a},wash=(d,c,a)=>{g.globalAlpha*=a;fill(d,c);g.globalAlpha/=a};
// straw or lacquer: ribs from the point to the brim, and rings around it. x,y: point, W: half as wide as the brim, H: how deep, q: how much the brim hangs
const ribs=(y,W,H,q,n,o)=>Array.from({length:n},(_,i)=>{const f=(i+.5+(rnd(i+o*31)-.5)*.6)/n*2-1,e=.10+.25*rnd(i*3+o),z=1-.10*rnd(i*5+o);return`M${(f*W*e).toFixed(2)} ${(y+H*e+q*(1-f*f)*e).toFixed(2)}L${(f*W*z).toFixed(2)} ${(y+H*z+q*(1-f*f)*z).toFixed(2)}`}).join(''),
  rings=(y,W,H,q,at)=>at.map(f=>`M${-W*f} ${y+H*f}Q0 ${(y+H*f+q*f*2).toFixed(2)} ${W*f} ${y+H*f}`).join('');
const STRAW=[ribs(-61,19,18,3.500,30,1),ribs(-61,19,18,3.500,26,2),rings(-61,19,18,3.500,[.30,.52,.74,.93])],HATP='M-19 -43L0 -61L19 -43Q0 -36 -19 -43Z';
function fineHat(){const own=look.hat&&look.hat!=='#d9a441',D=own?Film.shade(look.hat,-.62):'#4a2a04',H=own?Film.shade(look.hat,.42):'#ffe08a';inside(HATP,()=>{thin(STRAW[0],D,.34,.5);thin(STRAW[1],H,.42,.5);thin(STRAW[2],D,.40,.6);wash('M2 -62Q5 -48 8.500 -35H24V-62Z','#3b2207',.24);wash('M-20 -40.500Q0 -33.500 20 -40.500V-34H-20Z','#3b2207',.30);wash('M-2 -60Q-9 -50 -16.500 -44Q-9 -47 -4 -49.500Z','#fff6d8',.24)});line('M19 -43Q0 -36 -19 -43',INK,2.200)}
function fineRobe(){const b=look.fig==='b',R=(P.hero.find(o=>o.d&&/^M-1[26] -[57]/.test(o.d)&&o.fill)||{}).d;if(!R)return;
  inside(R,()=>{wash('M-10 -37H11V-31.500Q3 -28.500 -9 -32.500Z','#37505c',.40);wash('M4 -36Q3.500 -26 5.500 -18Q7.500 -9 6 1H22V-36Z','#6e8b96',.30);wash('M8.500 -30Q8 -20 11 -13Q12.500 -6 11 1H22V-30Z','#4c6a78',.28);wash('M-18 -4.500Q-11 -8.500 -6 -5.500Q0 -9 5 -5.500Q11 -8.500 18 -5V3H-18Z','#8b7750',.30)});
  thin(b?'M-10.500 -5.500Q-8.500 -12 -7 -18.500M-13 -7Q-10.500 -12 -8.500 -16.500M10.500 -5Q9 -12 7.500 -18M1 -4.500Q1.500 -11 1 -18M-4.500 -28L-6 -23.500':'M-8.500 -6.500Q-7.500 -12 -7 -17M8.500 -6.500Q8 -12 7.500 -17M2 -5Q2.500 -11 1.500 -17M-7 -25Q-5.500 -28 -5.500 -32M5.500 -24.500L4 -28.500',INK,.62,.85);
  line(b?'M6.500 -34Q8 -18 16 -5':'M7 -34L12 -7',INK,2.300);thin(b?'M-8.500 -20.300H8.700':'M-9.900 -18.300H9.300',INK,.55,1);thin(b?'M-8 -25.500H8':'M-9 -22.600H9','#ffffff',.28,.8)}
/* the courier. legs: how far along the step is. broom: its angle. arm: where the hand is. hop: how far the hat has jumped. wind: how strong */
function hero(x,y,k,t,{flip=1,rot=0,a=1,legs=null,broom=null,arm=[16,-24],arm2=null,wind=.6,hop=0,tilt=0,book=null,tail=36,snow=0,fine=0,gaze=0}={}){put(x,y,k,()=>{
  const sw=legs==null?0:Math.sin(legs)*6;
  Film.ribbon(g,[-3,-34],t,{len:tail,wide:5.600,c:look.scarf,dark:Film.shade(look.scarf,-.35),dir:[-1,mix(.55,-.16,cl(wind))],amp:.35+wind*.6,n:18,speed:3.500+wind*2.500});Film.ribbon(g,[-4,-33],t+.8,{len:tail*.74,wide:5,c:Film.shade(look.scarf,-.12),dark:Film.shade(look.scarf,-.42),dir:[-1,mix(.8,.05,cl(wind))],amp:.4+wind*.6,seed:3,n:16,speed:3.500+wind*2.500});
  line(`M-3 -10L${-5+sw} 0`,INK,5);line(`M3 -10L${5-sw} 0`,INK,5);if(legs!=null)g.translate(0,-Math.abs(Math.cos(legs))*1.4);
  ops(P.hero);if(fine)fineRobe();book?.();
  if(broom!=null){g.save();g.translate(arm[0],arm[1]);g.rotate(broom);line('M0 -30V22','#5f3d1c',3.200);line('M-.6 -30V22','#a9773c',1.200);fill('M-2.500 20H2.500L10 37Q0 33 -10 37Z','#c9973f');line('M-2 22L-6 35M-1 22L-2.500 35M0 22V34.500M1 22L3 35M2 22L6.500 35','#7a4a22',.9);line('M-3.500 22H3.500M-4 25H4',look.scarf,1.800);g.restore()}
  for(const h of[arm2,arm])if(h){line(`M5 -32L${h[0]-1.500} ${h[1]-1}`,INK,7.600);line(`M5 -32L${h[0]-1.500} ${h[1]-1}`,'#fdf5df',5.600);if(fine){thin(`M6.500 -29.300L${h[0]-2} ${h[1]+1.200}`,'#6e8b96',.42,2);thin(`M8.500 -31.500q1.500 2 .6 4M${h[0]-4.200} ${h[1]-4.200}q1.600 1.800 1.200 4.400`,INK,.7,.8)}disc(h[0],h[1],3.400,INK);disc(h[0],h[1],2.600,'#eec093');if(fine)thin(`M${h[0]+.2} ${h[1]-.9}h1.700M${h[0]+.2} ${h[1]+.5}h1.600`,INK,.5,.55)}
  if(hop>.5){fill('M-9 -37Q-11 -51 0 -51.500T9 -37Q8 -33 5 -34.500Q3 -37 0 -33.500Q-3 -37 -5 -33.500Q-8 -33 -9 -37Z',INK);disc(-1,-53,4.200,INK);line('M-4 -50.300H3',look.scarf,2)}
  g.save();g.translate(gaze,2.400-hop);if(fine){g.translate(0,-41);g.rotate(tilt);g.translate(0,41)}else g.rotate(tilt);ops(P.hat);if(fine)fineHat();if(snow>0){g.globalAlpha*=snow;fill('M-15 -46Q-8 -52 -4 -57Q0 -65 4 -57Q8 -52 15 -46Q8 -48.500 5 -45Q0 -48 -5 -45Q-8 -48.500 -15 -46Z',WHITE)}g.restore()},{flip,rot,a})}
/* Quickbrush: quick, helpful, a little vain. Like the courier he never shows his face: a red hat, and a fan with his name on it. On his back a brush, where others carry a sword.
   He is built from the same few shapes as the courier, because the two are going to be friends.
   fan: 0 shut, 1 open. cover: 1 the fan is before his face. bow: how deep. nod: the hat tips. wind: how much everything flies. He looks to the right */
const GOWN='#2b5070',CAP='#c8371f',QHAT='M-21 .500Q-9 -5.500 -1.500 -15.500Q0 -17.500 1.500 -15.500Q9 -5.500 21 .500Q0 7.500 -21 .500Z';let LACQ=null;
function quickbrush(x,y,k,t,{flip=1,rot=0,fan=0,cover=0,bow=0,nod=0,wind=.6,a=1,fine=0,empty=0,torn=0,gaze=0,back=null,arms=null}={}){put(x,y,k,()=>{
  const v=Math.sin(t*2.400)*2.600*wind,u=Math.sin(t*3.300+1)*1.800*wind,W0=wind*4;
  const lean=f=>{g.save();g.translate(0,-22);g.rotate(bow*.5);g.translate(0,22);f();g.restore()};
  line('M4 -3Q8 -4 11 -1.200H3',INK,3);
  lean(()=>{
    if(back)back();else{g.save();g.translate(-2,-30);g.rotate(-.62);line('M0 27V-24',INK,4.800);line('M0 26V-24','#a9773c',2.200);shape('M-3 -23.500H3V-28.500H-3Z',GOLD,1.200);shape('M-3.200 -28.500Q-6 -36 .800 -48Q5.600 -36 3.200 -28.500Z','#16202c',1.500);line('M-1 -31Q-2 -36 .600 -42','#6d8296',1.300);g.restore()}
    Film.ribbon(g,[-4,-43],t+.3,{len:30,wide:7,c:'#141b26',dark:'#141b26',dir:[-1,mix(2.400,.62,cl(wind))],amp:.25+wind*.35,n:14,taper:true,speed:3.200})});
  // one long line from the shoulders down to the train that the wind takes along
  const B=`M-7 -42Q-9.500 -30 -10.500 -21Q${-12-v*.3} -10 ${-20-v-W0} ${-3-Math.abs(v)*.6-W0*.4}Q${-13-v*.6} ${1.200+u*.3} -3 -1Q6 1.400 13.500 -1.500Q11 -13 9.500 -21Q9.500 -31 7 -42Q0 -45.500 -7 -42Z`;
  shape(B,GOWN,1.700);g.save();g.clip(path(B));fill(`M-12 -46L-7 -21Q${-8-v*.3} -8 ${-15-v-W0*.6} 4H-44V-46Z`,'#203d57');fill(`M${-30-v-W0} 4L${-12-v*.9-W0*.8} 4L${-19-v-W0} -10Z`,'#f7efdc');if(fine){wash('M-9 -45H9V-37.500Q0 -34 -9 -38.500Z','#0b1c2a',.42);wash(`M3 -21Q6 -10 4 4H18V-24Z`,'#132a3e',.38);wash(`M-12 -21Q${-13-v*.3} -10 ${-21-v-W0} -3L${-16-v} 3Q-10 -8 -8.500 -21Z`,'#8fb3cc',.20);thin(`M-6.500 -18Q${-8-v*.3} -9 ${-12-v*.7} -2.500M-3 -18Q-4 -9 ${-7-v*.4} -1.500M4.500 -18Q6.500 -9 7 -1.500M1 -18Q1.500 -10 .500 -1M7.500 -18Q10 -10 10.500 -2M-6 -40Q-7.500 -33 -7.500 -27M5.500 -30L6.500 -26`,'#07131f',.75,.9)}g.restore();line(B,INK,fine?1.500:1.700);if(fine)line('M7 -42Q9.500 -31 9.500 -21Q11 -13 13.500 -1.500',INK,2.400);
  line(`M2 -24Q3.500 -11 ${6-v*.15} -1.500`,'#f7efdc',2.400);line(`M.600 -24Q1.600 -11 ${3.600-v*.15} -1`,INK,1.200);
  lean(()=>{if(bow>.02)shape('M-7 -42Q-9.500 -31 -10 -21H9.500Q9.500 -31 7 -42Q0 -45.500 -7 -42Z',GOWN,1.700);
    line('M-3.500 -43L2.400 -30.500L6.200 -42.500',WHITE,3);line('M5.500 -42L.800 -27',INK,1.200)});
  shape('M-10.600 -24.500H9.700L10 -19.500H-11Z','#c9392b',1.300);
  lean(()=>{
    disc(.5+gaze*.8,-45,8,INK);disc(.5+gaze*.8,-45,6.700,'#eec093');
    const H=[mix(18.500,8,cover),mix(-30,-27.500,cover)+Math.sin(t*5)*.7*fan],q=mix(mix(1,.42,fan),-.16,cover)+Math.sin(t*5)*.09*fan,w1=v*.7;
    const TR=1-.8*torn,sl=()=>{if(torn>.02){line(`M6 -33L${H[0]} ${H[1]+1}`,INK,5.400);line(`M6 -33L${H[0]} ${H[1]+1}`,'#eec093',3.600);const e=1-.62*torn,X=mix(5,H[0],e),Y=mix(-33,H[1],e),b=`M3 -41Q10 -41 ${mix(9,X,.6)} -38L${X+1.5} ${Y-3.5}L${X-.5} ${Y-1}L${X+2} ${Y+1}L${X-1} ${Y+3}L${X+.5} ${Y+5+6*TR}L${X-3} ${Y+3+7*TR}L${X-4.500-w1*TR} ${Y+7+10*TR}L${X-7-w1*TR} ${Y+4+8*TR}Q${X-8} ${Y+7*TR} 4 -29Z`;shape(b,'#3b6a90',1.500);thin(`M5.500 -37Q8 -34 7 -30M${X-2} ${Y-2}Q${X-4} ${Y+2} ${X-5} ${Y+4+4*TR}`,'#07131f',.6,.8);return}shape(`M3 -41Q10 -41 ${mix(14,11.500,cover)} -35L${H[0]} ${H[1]-3}L${H[0]+1.500} ${H[1]+2.500}Q${H[0]-1-w1} ${H[1]+10} ${H[0]-7-w1} ${H[1]+17}Q${H[0]-9} ${H[1]+7} 4 -29Z`,'#3b6a90',1.600);if(fine)thin(`M5.500 -37Q8 -33 7 -29.500M${H[0]-3} ${H[1]-3.500}Q${H[0]-3.500} ${H[1]+3} ${H[0]-6-w1} ${H[1]+11}M${H[0]-6.500} ${H[1]-4.500}Q${H[0]-6} ${H[1]+2} ${H[0]-7.500-w1*.8} ${H[1]+9}`,'#07131f',.65,.85);line(`M${H[0]+.600} ${H[1]+3.500}Q${H[0]-2-w1} ${H[1]+10} ${H[0]-6.500-w1} ${H[1]+14.500}`,'#f7efdc',2.200)};
    if(arms)arms();else if(cover<.5){if(!empty)fanAt(H,q,fan);sl();disc(H[0],H[1],3.300,INK);disc(H[0],H[1],2.400,'#eec093')}
    g.save();g.translate(.5+gaze*1.5,-48);g.rotate(.07+nod*.30+Math.sin(t*1.700)*.03);for(const e of[0,1])Film.ribbon(g,[-15,-.500],t+e*.7,{len:27-e*7,wide:3.200,c:'#d9a441',dark:'#96682a',dir:[-1,mix(1.300,.12,cl(wind))+e*.25],amp:.4+wind*.5,n:14,seed:e*2,speed:4});
    shape('M-21 .500Q-9 -5.500 -1.500 -15.500Q0 -17.500 1.500 -15.500Q9 -5.500 21 .500Q0 7.500 -21 .500Z',CAP,1.700);g.save();g.clip(path('M-21 .500Q-9 -5.500 -1.500 -15.500Q0 -17.500 1.500 -15.500Q9 -5.500 21 .500Q0 7.500 -21 .500Z'));fill('M2 -18Q6 -4 7 6H26V-6Z','#a42a17');g.restore();if(fine){LACQ??=[ribs(-15.500,21,16,3.500,26,5),ribs(-15.500,21,16,3.500,22,6),rings(-15.500,21,16,3.500,[.34,.58,.82])];inside(QHAT,()=>{thin(LACQ[0],'#3a0a04',.42,.5);thin(LACQ[1],'#ff9a6a',.34,.5);thin(LACQ[2],'#3a0a04',.40,.6);wash('M-22 2.500Q0 9 22 2.500V9H-22Z','#3a0a04',.35);wash('M-1.500 -14Q-9 -5 -18 -.500Q-10 -2.500 -4.500 -5Z','#ffd9b8',.26)});line('M21 .500Q0 7.500 -21 .500',INK,2.200)}line('M-.800 -15.500L-8 2.800M.800 -15.500L8 2.800','#0b223088',1.200);disc(0,-16.600,2.300,INK);disc(0,-16.600,1.300,GOLD);g.restore();
    if(!arms&&cover>=.5){sl();if(!empty)fanAt(H,q,fan);disc(H[0],H[1],3.300,INK);disc(H[0],H[1],2.400,'#eec093')}})},{flip,rot,a})}
function fanAt([x,y],q,k){g.save();g.translate(x,y);g.rotate(q);const A=mix(.05,1.220,k),R=19;if(k<.06){line('M0 5V-18',INK,4);line('M0 4V-17','#c9a063',2)}else{const p=new Path2D();p.arc(0,0,R,-Math.PI/2-A,-Math.PI/2+A);p.arc(0,0,7,-Math.PI/2+A,-Math.PI/2-A,true);p.closePath();for(let i=0;i<=8;i++){const e=-A+A*i/4;line(`M0 0L${(Math.sin(e)*8).toFixed(2)} ${(-Math.cos(e)*8).toFixed(2)}`,'#8a5d2a',1.100)}g.fillStyle='#fffaf0';g.fill(p);g.save();g.clip(p);for(let i=1;i<8;i+=2){const e=-A+A*(i+.5)/4;g.beginPath();g.moveTo(0,0);g.arc(0,0,R,-Math.PI/2+e-A/8,-Math.PI/2+e+A/8);g.fillStyle='#ece2c8';g.fill()}g.restore();line(p,INK,1.500);if(k>.7){const m=g.getTransform();g.save();g.scale(m.a*m.d-m.b*m.c<0?-1:1,1);text('快',0,-12.800,11.500,'#c9291b');g.restore()}}g.restore()}
/* somebody from the school. pose: 'low' the stance, 'hit' the same with a fist, 'run', 'fly' */
const ROBES=['#2f7a68','#b8752f','#6d4a8d','#1c6a94','#a4231a','#46585a','#c08a3a'];
function pupil(x,y,k,n,pose,t,{flip=1,rot=0,a=1,sheet=false}={}){const c=ROBES[n%7],K=pose==='hit'?1:+pose||0;put(x,y,k,()=>{
  if(pose==='fly'){line('M-10 8L5 15L-5 25',INK,5.500);line('M-12 10L-35 17',INK,5.500);const f=Math.sin(t*9+n)*4;shape(`M-13 3Q-30 ${-2+f} -48 ${10+f}Q-31 ${10-f} -11 15Z`,c,1.300);shape('M12 -9Q17 -2 8 3L-9 15Q-18 13 -16 4L2 -11Q8 -14 12 -9Z',c);
    line('M9 -7L29 -13',INK,7);line('M9 -7L28 -12.700',c,4.600);disc(31,-13.500,3,'#eec093');line('M31 -13.500L38 -16','#eec093',2.200);line('M2 -7L-12 -21',INK,7);line('M2 -7L-11.500 -20.500',c,4.600);disc(-13,-22.500,2.900,'#eec093');
    disc(14,-19,7.500,'#eec093');line('M21.500 -19A7.500 7.500 0 1 1 21.400 -19.600',INK,1.200);fill('M6 -18Q3 -28 13 -28.500T22 -20Q18 -24 14 -23.500T6 -18Z',INK);disc(9,-30,3.300,INK);disc(18,-18.500,1.200,INK);return}
  const r=pose==='run';if(r){const q=Math.sin(t*17+n)*8;line(`M-3 -11L${-3+q} 0`,INK,5.500);line(`M3 -11L${3-q} 0`,INK,5.500);g.rotate(.14)}
  else line('M-4 -17L-15 -13L-13 0M4 -17L15 -13L13 0',INK,6.500);
  shape(r?'M-12 -6L-8 -36Q0 -41 8 -36L12 -6Q0 -1 -12 -6Z':'M-12 -12L-8 -37Q0 -42 8 -37L12 -12Q0 -7 -12 -12Z',c);line('M-9 -22H9',INK,3);
  const hand=r?[[-15,-27+Math.sin(t*17+n)*5],[18,-31-Math.sin(t*17+n)*5]]:[[mix(-15,-11,K),mix(-25,-24,K)],[mix(15,28,K),mix(-25,-34,K)]];
  hand.forEach(([a,b],i)=>{const m=i?[7,-34]:[-7,-34];line(`M${m[0]} ${m[1]}L${a} ${b}`,INK,7);line(`M${m[0]} ${m[1]}L${a} ${b}`,c,4.600);disc(a,b,3.300,'#eec093')});
  disc(0,-46,8,'#eec093');line('M8 -46A8 8 0 1 1 7.900 -46.800',INK,1.300);fill('M-9 -46Q-10 -57 0 -57T9 -46Q4 -52 0 -51T-9 -46Z',INK);disc(0,-58,3.600,INK);disc(2,-45,1.200,INK);disc(6,-45,1.200,INK);
  if(sheet){g.save();g.translate(hand[1][0]+3,hand[1][1]-5);g.rotate(-.2);shape('M-6 -8H6V8H-6Z',WHITE,1.200);line('M-3 -4H3M-3 0H3M-3 4H1',RED,1);g.restore()}},{flip,rot,a})}

// what somebody says, on a slip of paper with a tail. at: where the mouth is
function speech(t,x,y,k,{c=INK,bg=WHITE,size=19,side=1,wide=230}={}){if(k<=0)return;const f=Math.max(size,16.500/s/cam.z);g.save();g.globalAlpha=cl(k*3);g.translate(x,y);const q=back(cl(k));g.scale(q,q);g.font=`800 ${f}px ${SANS}`;const rows=[''];for(const u of t.split(' ')){const l=rows.at(-1),m=l?l+' '+u:u;if(l&&g.measureText(m).width>Math.max(wide,wide*f/size*.8))rows.push(u);else rows[rows.length-1]=m}
  const W=Math.max(...rows.map(r=>g.measureText(r).width))+f*1.100,H=rows.length*f*1.180+f*.7,v=seen(),X0=cl(x+side*W*.36-W/2,v.l+8,v.r-W-8)-x,Y0=-H-16;
  const d=new Path2D();d.roundRect(X0,Y0,W,H,5);fill(d,bg);line(d,INK,2);fill(`M${cl(-6,X0+6,X0+W-18)} ${Y0+H-1.500}L0 -2L${cl(8,X0+18,X0+W-6)} ${Y0+H-1.500}Z`,bg);line(`M${cl(-6,X0+6,X0+W-18)} ${Y0+H}L0 -2L${cl(8,X0+18,X0+W-6)} ${Y0+H}`,INK,2);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;rows.forEach((r,i)=>g.fillText(r,X0+W/2,Y0+f*.35+f*1.180*(i+.53)));g.restore()}
/* ==== the scenery: ink and colour on rice paper ====
   What is rich is painted once, on sheets. In every frame the sheets are only laid down.
   Nothing here is drawn after a model: it is all noise, washes and many small strokes. */
const leafy=(x,y,r,k,c)=>{g.save();g.translate(x,y);g.rotate(k);fill(`M${-r} 0Q${-r*.2} ${-r*.75} ${r} 0Q${-r*.2} ${r*.75} ${-r} 0Z`,c);g.restore()};
const LEAF=[['#7a2a1a','#c4502a','#e08a35','#f2bd5a'],['#8fa3a8','#c9d6d6','#eef3ef','#ffffff'],['#a5667a','#d895a1','#eec0c7','#faeae7']],BARK='#33231c';
const sm=(a,b,x)=>ease(cl((x-a)/(b-a))),cloth=(W,H)=>{const c=document.createElement('canvas');c.width=Math.max(1,W|0);c.height=Math.max(1,H|0);return c};
// give the memory back at once, and not whenever the browser gets to it
const drop=(...o)=>o.forEach(c=>c.width=c.height=0);

/* ---- the brush: noise, stains, wet edges ---- */
// soft noise that goes on at its edges. nz(x,y) is 0 to 1 and begins again after 1
const NN=256;let FOG=null;
function fog(){const v=new Float32Array(NN*NN);for(let o=0,p=4,a=1;o<6;o++,p*=2,a*=.55){const r=Float32Array.from({length:p*p},(_,i)=>rnd(i+o*5003)-.5);for(let y=0;y<NN;y++){const Y=y*p/NN,j=Y|0,f=ease(Y-j),A=j*p,B=(j+1)%p*p;for(let x=0;x<NN;x++){const X=x*p/NN,i=X|0,e=ease(X-i),k=(i+1)%p;v[y*NN+x]+=a*mix(mix(r[A+i],r[A+k],e),mix(r[B+i],r[B+k],e),f)}}}return v.map(x=>cl(.5+x*.95))}
const nz=(x,y)=>{x=(x-Math.floor(x))*NN;y=(y-Math.floor(y))*NN;const i=x|0,j=y|0,k=(i+1)%NN,l=(j+1)%NN,u=x-i,v=y-j;return(FOG[j*NN+i]*(1-u)+FOG[j*NN+k]*u)*(1-v)+(FOG[l*NN+i]*(1-u)+FOG[l*NN+k]*u)*v};
// wash: thin colour. tide: colour that has dried, darker at its edge. grit: grains
const STAIN={wash:n=>cl((n-.36)*2.1),tide:n=>.32*cl((n-.54)*26)+.68*Math.exp(-(((n-.557)/.017)**2)),grit:(n,i)=>rnd(i*.731)>.9?.35+.65*rnd(i*.37):0},stains=new Map();
function stain(kind,c){const k=kind+c;let o=stains.get(k);if(!o){o=cloth(NN,NN);const q=o.getContext('2d'),d=q.createImageData(NN,NN),p=Film.rgb(c).map(v=>v*255),f=STAIN[kind];for(let i=0;i<NN*NN;i++){d.data.set(p,i*4);d.data[i*4+3]=f(FOG[i],i)*255}q.putImageData(d,0,0);stains.set(k,o)}return o}
// lay such a stain over a place. k: how large, ky: how long, a: how strong
function tone(kind,c,a,[x,y,W,H],k=1,{ky=k,op='source-over',rot=0}={}){g.save();g.beginPath();g.rect(x,y,W,H);g.clip();g.globalAlpha*=a;g.globalCompositeOperation=op;g.rotate(rot);g.scale(k,ky);g.fillStyle=g.createPattern(stain(kind,c),'repeat');const R=(Math.abs(x)+Math.abs(y)+W+H)*1.200;rot?g.fillRect(-R/k,-R/ky,2*R/k,2*R/ky):g.fillRect(x/k,y/ky,W/k,H/ky);g.restore()}
const glowAt=(x,y,r,c,a=1,ky=1)=>{g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(1,ky);const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,c);q.addColorStop(.5,c+'66');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);g.restore()};
// out of focus: smaller, smaller, and back again (not every browser has ctx.filter)
function blurred(o,n=3){const to=(c,k)=>{const d=cloth(c.width*k,c.height*k),q=d.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,d.width,d.height);return d};let c=o.c;for(let i=1;i<2*n;i++){const d=to(c,i<=n?.5:2);drop(c);c=d}return{c,W:o.W,H:o.H}}
// a stone with four corners, none of them quite sharp anymore
function slab(p,cut,k){const q=new Path2D();for(let i=0;i<4;i++){const a=p[(i+3)%4],b=p[i],c=p[(i+1)%4],e=cut*(rnd(k+i*3)>.86?2.600:.4+.9*rnd(k+i)),to=(o)=>{const d=Math.hypot(o[0]-b[0],o[1]-b[1])||1,m=Math.min(.4,e/d);return[mix(b[0],o[0],m),mix(b[1],o[1],m)]},u=to(a),v=to(c);i?q.lineTo(...u):q.moveTo(...u);q.quadraticCurveTo(mix(b[0],(u[0]+v[0])/2,.35),mix(b[1],(u[1]+v[1])/2,.35),...v);
  const m=[mix(b[0],c[0],.5)+(rnd(k+i+20)-.5)*cut*.5,mix(b[1],c[1],.5)+(rnd(k+i+30)-.5)*cut*.5];q.lineTo(...m)}q.closePath();return q}

/* ---- fallen leaves. Every kind is painted once, and then strewn ---- */
const FALLEN=['#7a3c27','#8f452a','#a4502d','#b95a30','#c86634','#d57838','#df8d42','#e8a551','#f0bd66','#f6d385'],COLD=['#4e3a30','#634634','#77503a','#8a5c3e','#9a6a42','#a97c4f','#b68e5e','#c3a071','#cfb286','#dcc79f'],PETAL=['#bd8492','#d29ca6','#e0b1b8','#ecc6ca','#f4dadb','#fbecea'];
function leaves(cols,px){return cols.map(c=>[0,1,2].map(v=>{const o=cloth(px*1.300,px),old=g;g=o.getContext('2d');g.scale(px/2,px/2);g.translate(1.300,1);g.scale(1,[1,.74,.86][v]);
  const b=[.10,-.16,.02][v],d=`M-1 ${b}C-.5 ${-.62+b} .35 ${-.58-b} 1 0C.42 ${.52-b} -.45 ${.60+b} -1 ${b}Z`;g.globalAlpha=.16;g.save();g.scale(1.120,1.260);fill(d,'#1a0f14');g.scale(.94,.92);fill(d,'#1a0f14');g.restore();g.globalAlpha=1;
  line(`M-1 ${b}l-.26 ${.04+b}`,Film.shade(c,-.45),.07);fill(d,c);fill(`M-1 ${b}Q0 ${b*1.500+.06} 1 0C.42 ${.52-b} -.45 ${.60+b} -1 ${b}Z`,Film.shade(c,-.24));g.globalAlpha=.55;line(`M-1 ${b}Q0 ${b*1.500+.06} .94 0`,Film.shade(c,.42),.05);g.globalAlpha=.3;line('M-.4 .08L-.12 -.3M.05 .06L.32 -.28M-.35 .1L-.1 .36M.1 .08L.34 .3',Film.shade(c,-.5),.04);if(v===2){g.globalAlpha=.5;oval(.3,-.16,.12,.07,Film.shade(c,-.5),.4)}
  g=old;return o}))}
// strew(which,x,y,r,turn,flat): much faster than save, turn, draw, restore for every leaf
function strewer(){const m=g.getTransform(),G=g;const f=(o,x,y,r,a,k=1)=>{const c=Math.cos(a)*r,z=Math.sin(a)*r;G.setTransform(m.a*c,m.d*z*k,-m.a*z,m.d*c*k,m.a*x+m.e,m.d*y+m.f);G.drawImage(o,-1.300,-1,2.600,2)};f.end=()=>G.setTransform(m);return f}

/* ---- wood ---- */
// a limb as a row of points: x, y, half its width, and where it goes
function trace(p,l,step=2){const o=[],P=i=>p[cl(i,0,p.length-1)];for(let i=0;i<p.length-1;i++){const[a,b,c,d]=[P(i-1),P(i),P(i+1),P(i+2)],n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step));for(let j=0;j<n;j++){const k=j/n,f=v=>.5*(2*b[v]+(c[v]-a[v])*k+(2*a[v]-5*b[v]+4*c[v]-d[v])*k*k+(3*b[v]-a[v]-3*c[v]+d[v])*k**3),u=(i+k)/(p.length-1);o.push([f(0)+Math.sin(o.length*.33+i)*.6,f(1),mix(l[0],l[1],u)/2*(1+.08*Math.sin(o.length*.9+i*3)+.05*Math.sin(o.length*.31))])}}
  o.forEach((q,i)=>{const a=o[Math.max(0,i-2)],b=o[Math.min(o.length-1,i+2)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;q.push((b[0]-a[0])/d,(b[1]-a[1])/d)});return o}
function limb(p,l,c=BARK){const o=trace(p,l);for(const[x,y,r]of o)disc(x,y,r,c);return o}
// bark: strokes that run along the limb. sun: where the light comes from
function bark(o,sun=[-.75,-.66],c=['#120b0b','#5d4335','#a5805f'],seed=0){if(o.length<6)return;const mean=o.reduce((a,q)=>a+q[2],0)/o.length;if(mean<1.500)return;const n=o.length*Math.sqrt(mean)*.42;
  for(let k=0;k<n;k++){const i0=rnd(k+seed)*(o.length-5)|0,L=4+rnd(k+seed+.3)*13|0,u=(rnd(k+seed+.6)*2-1)*.86,p=new Path2D();let lit=0;for(let j=0;j<=L;j++){const q=o[Math.min(o.length-1,i0+j)],r=q[2]*(u+Math.sin(j*.7+k)*.06),x=q[0]-q[4]*r,y=q[1]+q[3]*r;j?p.lineTo(x,y):p.moveTo(x,y);if(j===2)lit=(-q[4]*sun[0]+q[3]*sun[1])*Math.sign(u)*Math.abs(u)}
    const v=lit+(rnd(k+seed+.8)-.5)*.7;g.globalAlpha=v>.45?.55:v>.05?.42:.6;line(p,c[v>.45?2:v>.05?1:0],(.5+1.300*rnd(k+seed+.1))*Math.min(1.300,.5+mean*.08))}g.globalAlpha=1}
// thin twigs, that go on from the end of a limb
function twigs(x,y,a,len,wd,n,seed,all){const b=a+(rnd(seed)-.5)*.5,X=x+Math.cos(b)*len,Y=y+Math.sin(b)*len,m=[mix(x,X,.5)-Math.sin(b)*len*.09*(rnd(seed+1)-.5)*4,mix(y,Y,.5)+Math.cos(b)*len*.07];all.push(limb([[x,y],m,[X,Y]],[wd,wd*.6]));if(n>0){twigs(X,Y,b-.28-.4*rnd(seed+2),len*.74,wd*.62,n-1,seed*2+3,all);twigs(X,Y,b+.24+.45*rnd(seed+4),len*.66,wd*.56,n-1,seed*2+7,all);if(rnd(seed+5)>.5)twigs(m[0],m[1],b+(rnd(seed+6)>.5?.8:-.8),len*.5,wd*.5,Math.min(1,n-1),seed*2+11,all)}}
// snow lies on whatever is not too steep
function snowOn(o,k=1){const up=o.map(([x,y,r,tx,ty])=>{const s0=tx<0?-1:1,f=sm(.42,.8,Math.abs(tx)),t=(.7+Math.min(4.500,r*.34))*k*f*(.55+.9*nz(x/90,y/90+.2));return[x+ty*s0*r*.72,y-tx*s0*r*.72-t*.35,t]});for(const[c,dx,dy,m]of[['#a3b8c3',.3,.45,1],['#fbfdfb',0,-.15,.94]])for(let i=1;i<up.length;i++){const[a,b]=[up[i-1],up[i]];for(let j=0;j<3;j++){const t=mix(a[2],b[2],j/3);if(t>.3)disc(mix(a[0],b[0],j/3)+dx,mix(a[1],b[1],j/3)+t*dy,t*m,c)}}}
// many small dabs of a brush: dark below, light on top, in clumps. list: x, y, half width, half height
function dabs(list,c,{n=230,r=5.500,seed=0,sun=[-.10,-.42],dim=0}={}){const all=[],col=Array.from({length:13},(_,i)=>{const v=i/12*2.999,j=v|0;return hex(c[j],c[Math.min(3,j+1)],v-j)});
  list.forEach(([x,y,a,b],j)=>{const N=n*a*b/2200;for(let i=0;i<N;i++){const k=seed+j*997+i,q=rnd(k)*TAU,d=Math.sqrt(rnd(k+.3))*(.86+.34*rnd(k+.7)),u=Math.cos(q)*d,v=Math.sin(q)*d,X=x+u*a,Y=y+v*b;all.push([X,Y,cl(.44+v*sun[1]+u*sun[0]+(nz(X/150+j*.13,Y/110+seed*.01)-.5)*1.500+(rnd(k+.5)-.5)*.34-dim),rnd(k+.9)*TAU,r*(.6+.8*rnd(k+.2))*(d>1?.75:1)])}});
  all.sort((p,q)=>p[2]-q[2]);for(const[x,y,v,q,z]of all)oval(x,y,z,z*.5,col[v*12|0],q)}

/* ---- the tree on the terrace, in three seasons ---- */
const LIMBS=[[[[455,556],[438,500],[452,440],[418,385],[424,330],[380,290]],[47,24]],[[[424,340],[470,290],[520,270],[566,225]],[20,6]],[[[380,292],[320,262],[262,268],[190,240],[120,246]],[23,5]],[[[384,296],[372,230],[400,170],[390,110]],[18,5]],[[[300,264],[272,214],[224,190]],[11,4]],[[[398,176],[446,140],[480,132]],[9,3]],[[[452,540],[478,552],[506,556],[532,568]],[26,5]],[[[446,540],[424,553],[398,556],[372,569]],[26,5]],[[[446,544],[436,560],[420,572]],[22,6]],[[[458,544],[474,562],[494,572]],[22,6]]];
const tree=se=>sheet(640,590,1.500,()=>{const L=[[388,96,92,46],[300,150,84,42],[480,130,84,40],[214,186,82,36],[566,204,64,40],[118,238,76,32],[300,236,70,28],[448,214,80,34],[190,262,60,22]],c=LEAF[se];
  // what is behind: darker, and a little lower
  if(se!==1)dabs(L.map(([x,y,a,b])=>[x+9,y+9,a*.92,b*.95]),[Film.shade(c[0],-.35),Film.shade(c[0],-.12),c[0],hex(c[0],c[1],.5)],{n:105,r:6.200,seed:50});
  const all=[];for(const[p,l]of LIMBS)all.push(limb(p,l));
  const T=[[120,246,2.900,34],[190,240,-2.400,30],[224,190,-2.500,34],[262,268,2.700,26],[390,110,-1.900,34],[390,110,-1.100,30],[480,132,-.2,34],[446,140,-1,26],[566,225,-.7,32],[566,225,.1,30],[520,270,-.2,30],[320,262,-2,30],[372,230,-2.700,34],[400,170,-.5,28],[470,290,-1.200,34]],tw=[];
  T.forEach(([x,y,a,l],i)=>{if(se===1||i%2===0)twigs(x,y,a,l,se===1?4.200:3,se===1?3:1,i*13+5,tw)});
  // the foot is in shadow, and moss grows on it
  all.forEach((o,i)=>bark(o,[-.75,-.66],['#120b0b','#5d4335',['#c08a5c','#a9a7a0','#b98f78'][se]],i*300));
  for(const[x,y,r]of[[436,470,7],[426,372,5],[446,522,6]]){g.globalAlpha=.75;oval(x,y,r*.62,r,'#160d0c',.25);g.globalAlpha=.6;line(g3(x,y,r*.9,r*1.350,.25),'#7d5f4a',1.300)}
  g.globalAlpha=1;if(se!==1)for(let k=0;k<170;k++){const q=all[0][rnd(k+3)**2*62|0],u=-1+1.300*rnd(k+8)**1.500;g.globalAlpha=.30+.35*rnd(k);disc(q[0]+u*q[2]*.92,q[1],.7+1.500*rnd(k+1),['#74793c','#93954f','#565c2e'][k%3])}g.globalAlpha=1;
  if(se===1){for(const o of[...all.slice(0,6),...tw])snowOn(o,o[0][2]>6?1.150:1.500);all.slice(6).forEach(o=>snowOn(o,1.300));for(let k=0;k<46;k++){const o=tw[rnd(k+1)*tw.length|0],q=o[o.length-1];oval(q[0],q[1]-2,4+5*rnd(k),2+2*rnd(k+2),'#b7c7cd');oval(q[0]-.4,q[1]-2.700,4+5*rnd(k),1.700+2*rnd(k+2),'#fdfefc')}
    // one leaf has not let go
    leafy(214,262,6.500,1.300,'#c4502a');line('M213 256L211 248',BARK,1);for(let k=0;k<70;k++){const a=rnd(k),x=mix(366,546,a);oval(x,574-Math.sin(a*Math.PI)*9*rnd(k+1)+3,9+6*rnd(k+2),3.500,k<24?'#a9bdc6':'#f4f8f7')}}
  else{dabs(L,c,{n:215,sun:[-.16,-.44]});g.globalAlpha=.8;for(const[x,y,a]of[[330,250,2.900],[240,262,2.800],[430,205,-.3],[372,196,-1.800],[520,250,-.6]])limb([[x,y],[x+Math.cos(a)*16,y+Math.sin(a)*12],[x+Math.cos(a)*34,y+Math.sin(a)*26]],[3.200,1.200]);g.globalAlpha=1;
    // the outermost leaves, with the light behind them
    const st=strewer(),sp=leaves(se?PETAL:FALLEN,30);for(let k=0;k<(se?150:210);k++){const a=(rnd(k)+rnd(k+1))/2,x=mix(350,562,a);st(sp[(rnd(k+4)*(se?5.900:9.900))|0][k%3],x,577-Math.sin(a*Math.PI)*10*rnd(k+2)+2*rnd(k+3),(se?3.200:4.800)+2*rnd(k+5),rnd(k+6)*TAU,.55)}st.end();
    L.forEach(([x,y,a,b],j)=>{for(let k=0;k<20;k++){const q=rnd(k+j*41)*TAU,d=1+.2*rnd(k+j);leafy(x+Math.cos(q)*a*d,y+Math.sin(q)*b*d,3.600+2.600*rnd(k),q*2,c[1+(k+j)%3])}})}
});
const g3=(x,y,a,b,q)=>{const p=new Path2D();p.ellipse(x,y,a,b,q,0,TAU);return p};
// the same tree from right above
const crown=()=>sheet(420,420,1.500,()=>{const L=[[210,210,170,165],[120,130,80,70],[300,110,85,80],[330,280,80,85],[110,300,85,75]],c=LEAF[0];dabs(L.map(q=>[q[0]+6,q[1]-6,q[2],q[3]]),['#34170f','#481d13','#5e2616','#7a2a1a'],{n:40,r:9.500,seed:9});limb([[210,214],[150,150],[96,120]],[15,4]);limb([[210,214],[290,150],[322,100]],[14,4]);limb([[210,214],[290,268],[346,300]],[14,4]);limb([[210,214],[150,276],[96,312]],[13,4]);dabs(L,c,{n:68,r:7.600,sun:[-.14,.16]})});

/* ---- the yard from right above ---- */
const COURT=1560,HEARTH=kind=>tall&&!kind?[-20,-215]:[-250,-128];
// where the pupils stand
const near1=(x,y)=>{const i=cl(Math.round(tall?(x+130)/82:(x-196)/74),0,tall?3:4),o=(i%2)*(tall?8:10),j=cl(Math.round(tall?(o-330-y)/66:(y+142-o)/78),0,3);return Math.hypot(x-(tall?-130+i*82:196+i*74),y-(tall?-330-j*66:-142+j*78)-o)};
// how far it is from here to what the broom has swept: the ring of ink from the picture before, at the same place, with the same thick and thin
function swept(x,y){const at=(Math.atan2(x,-y)/TAU+1.035)%1,d=Math.hypot(x,y)-88,hw=11.900*(.62+.45*sm(0,.10,at))*(1-.40*sm(.35,1,at))+1.500,e=(nz(at*3+(d>0?.4:0),.3)-.5)*5+(nz(at*11,d>0?.1:.8)-.5)*4;return{at,u:d/hw,gap:at>.972?30:Math.abs(d)-hw+e,d}}
const hash=(i,j,k)=>rnd(i*12.989+j*78.233+k*37.719);
function yardFloor(kind,[l,t,r,b]){const z=78,C=kind?['#d3d6c9','#b7bcb1','#c6cabd','#a5aea7']:['#e2d4ad','#c6b185','#d3c297','#b7a47d'],jt=kind?'#6b766d':'#6f5c3b',box=[l,t,r-l,b-t];g.fillStyle=jt;g.fillRect(l,t,r-l,b-t);tone('wash',kind?'#4a5650':'#3f3420',.6,box,.6);
  const dark=g.createPattern(stain('wash',kind?'#6a7876':'#7a5f38'),'repeat'),pale=g.createPattern(stain('wash','#fffbe9'),'repeat');
  for(let j=Math.floor((t+780)/z);j<=(b+780)/z;j++)for(let i=Math.floor((l+780)/z)-1;i<=(r+780)/z;i++){const k=i*31+j*77+900,x=i*z+(j&1)*z/2-780,y=j*z-780,q=n=>1.200+1.300*rnd(k+n),p=[[x+q(1),y+q(2)],[x+z-q(3),y+q(4)],[x+z-q(5),y+z-q(6)],[x+q(7),y+z-q(8)]],o=slab(p,4.500,k);
    g.fillStyle=hex(C[k%2],C[2+(k>>1)%2],rnd(k+9));g.fill(o);g.globalAlpha=.10+.42*rnd(k+3);g.fillStyle=dark;g.fill(o);g.globalAlpha=.10+.45*rnd(k+4);g.fillStyle=pale;g.fill(o);
    // the light comes from the lower left
    for(let e=0;e<16;e++){const n=k*3+e*7,u=4+rnd(n)*(z-22),l0=4+rnd(n+1)*15,o1=2.800+rnd(n+2)*1.400,lo=e&1;g.globalAlpha=(lo?.16:.26)+.34*rnd(n+3);line(e&2?`M${lo?x+z-o1:x+o1} ${y+u}l${rnd(n+4)-.5} ${l0}`:`M${x+u} ${lo?y+o1:y+z-o1}l${l0} ${rnd(n+4)-.5}`,lo?(kind?'#38443f':'#4a3a20'):'#fff8e0',.5+1.100*rnd(n+5))}
    // cracks
    if(rnd(k+5)>.70){let X=x+z*(.2+.6*rnd(k+6)),Y=y+2,d=`M${X} ${Y}`;for(let q=0;q<6;q++){X+=(rnd(k+q*3+7)-.5)*17;Y+=5+rnd(k+q+8)*9;if(Y>y+z-3)break;d+=`L${X} ${Y}`}g.globalAlpha=.5;line(d,kind?'#46524c':'#5d4a2b',.9);g.save();g.translate(-.9,.7);g.globalAlpha=.4;line(d,'#fff8e0',.7);g.restore()}}
  g.globalAlpha=1;
  // rain that has dried, dust, and moss in the joints
  tone('tide',kind?'#6d7c7c':'#80663c',kind?.36:.30,box,2.300,{op:'multiply'});tone('tide',kind?'#5b6b69':'#97794a',.24,box,1.150,{op:'multiply',rot:.6});tone('grit',kind?'#38443f':'#6a5433',.22,box,.62);tone('grit','#fffdf0',.30,box,.75,{rot:.4});
  const G=kind?['#5c6b4c','#78865f','#46543f']:['#6b7540','#8b9352','#525c30'];for(let j=Math.floor((t+780)/z);j<=(b+780)/z;j++)for(let i=Math.floor((l+780)/z)-1;i<=(r+780)/z;i++)for(let e=0;e<2;e++)for(let q=0;q<32;q++){const k=i*31+j*77+e*7+q*.37,x=i*z+(j&1)*z/2-780+(e?0:rnd(k)*z),y=j*z-780+(e?rnd(k)*z:0),m=nz(x/330,y/330+.5);if(m<.52)continue;g.globalAlpha=.35+.45*rnd(k+3);disc(x+(rnd(k+1)-.5)*5*m*1.300,y+(rnd(k+2)-.5)*5*m*1.300,(.4+1.350*rnd(k+4)**1.500)*m*1.500,G[q%3])}g.globalAlpha=1}
// what the broom has left: a pale, clean band, with the marks of the bristles in it
function broomMarks(a,n){for(let k=0;k<n;k++){const at0=rnd(k)*.93,at1=Math.min(.968,at0+.03+.16*rnd(k+1)),u=(rnd(k+2)*2-1)*.93,p=new Path2D();for(let j=0;j<=14;j++){const at=mix(at0,at1,j/14),w0=11.900*(.62+.45*sm(0,.10,at))*(1-.40*sm(.35,1,at)),R=88+u*w0+Math.sin(at*50+k)*.7,q=(at-.035)*TAU;j?p.lineTo(Math.sin(q)*R,-Math.cos(q)*R):p.moveTo(Math.sin(q)*R,-Math.cos(q)*R)}g.globalAlpha=a*(.35+.65*rnd(k+3));line(p,k%5<2?'#fff3d0':k%5<4?'#8a7348':'#4d3f26',k%5<2?1+1.800*rnd(k+4):.5+.8*rnd(k+4))}g.globalAlpha=1}
// how far it is to the way that the student comes
const toWay=(x,y)=>{const[a,b,c,d]=tall?[-150,250,-202,-88]:[60,190,-192,-88],k=cl(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2));return Math.hypot(x-mix(a,c,k),y-mix(b,d,k))};
// the way on which the old man has left
const lane=x=>{const M=HEARTH(1),u=M[0]-x;return M[1]-10-u*.42+Math.sin(u*.011)*26};
// how thick the leaves lie, 0 to 1
function thick(kind,x,y){const n=nz(x/620+.31,y/620+.62),d=Math.hypot(x,y),M=HEARTH(kind);let v;if(kind){v=cl((n-.50)*2.600)*.55+.05+.30*(1-sm(8,34,Math.abs(Math.abs(d-88)-20)));const a=lane(x);if(x<M[0])v*=.06+.94*sm(7,24,Math.abs(y-a));v*=.12+.88*sm(18,46,toWay(x,y))}else{v=mix(1.050,cl(.42+(n-.40)*2.300,.10,1),sm(120,235,d));const p=near1(x,y);v*=mix(.30,1,sm(40,115,p));if(p<60)v*=mix(.02,1,sm(22,52,p))}
  return v*sm(46,72+18*nz(x/90,y/90),Math.hypot(x-M[0],y-M[1]))}
function carpet(kind,[l,t,r,b],q){const px=Math.min(76,Math.ceil(17*q)),sp=leaves(kind?COLD:FALLEN,px),put1=strewer(),hueAt=(x,y,k)=>nz(x/380+.7,y/380+.2)*.75+k*.55-.14,pick=(v,k)=>sp[cl(v*10|0,0,9)][k*3|0];
  // three layers: old brown ones, then the many, then the last ones that fell
  const layer=(c,no,share,dark,r0,r1,room)=>{for(let j=Math.floor(t/c)-1;j<=b/c+1;j++)for(let i=Math.floor(l/c)-1;i<=r/c+1;i++){const x=(i+hash(i,j,no)*1.300)*c,y=(j+hash(i,j,no+1)*1.300)*c,v=thick(kind,x,y);if(hash(i,j,no+2)>v*share)continue;const R=mix(r0,r1,hash(i,j,no+3)),w0=swept(x,y);if(w0.gap<R*room){if(kind){if(hash(i,j,no+5)>.10)continue}else if(!(w0.at>.60&&nz(w0.u*.30+w0.at*.1,w0.at*.6)*1.050<sm(.55,1.050,w0.at)*.62&&hash(i,j,no+5)<.6))continue}put1(pick(hueAt(x,y,hash(i,j,no+4))*dark+(dark>1?.12:0),hash(i,j,no+6)),x,y,R,hash(i,j,no+7)*TAU)}};
  layer(kind?14:8.400,1,1,.55,6.500,9,.75);layer(kind?13:8.800,11,.92,.95,5,8.500,.6);
  // swept aside: a small bank on either side of the ring
  for(let k=0;k<(kind?170:760);k++){const at=rnd(k+.21)*.975,q=(at-.035)*TAU,o=rnd(k+.43)>.40?1:-1,w0=swept(Math.sin(q)*88,-Math.cos(q)*88),hw=11.900*(.62+.45*sm(0,.10,at))*(1-.40*sm(.35,1,at)),R=88+o*(hw+3.500+(rnd(k+.65)*rnd(k+.87))*(o>0?26:18)),x=Math.sin(q)*R,y=-Math.cos(q)*R;put1(pick(hueAt(x,y,rnd(k+.11))*.95+(k%3?.10:-.1),rnd(k+.33)),x,y,4.500+4*rnd(k+.55),rnd(k+.77)*TAU)}
  layer(kind?19:14.500,21,.62,1.150,5.500,8.500,.6);put1.end()}
// paper that has been read, and dropped, and walked over
function papers(q){const P=k=>sheet(38,48,q,()=>{g.translate(19,24);if(k<3){g.imageSmoothingQuality='high';g.save();g.beginPath();if(k===1)g.moveTo(-15,-20.500),g.lineTo(6,-20.500),g.lineTo(15,-11),g.lineTo(15,20.500),g.lineTo(-15,20.500);else if(k===2)g.moveTo(-15,-20.500),g.lineTo(15,-20.500),g.lineTo(15,8),g.lineTo(9,11),g.lineTo(3,8),g.lineTo(-4,13),g.lineTo(-15,10);else g.rect(-15,-20.500,30,41);g.closePath();g.clip();lay(S.flyer,-15,-20.500,30,41);g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.7;lay(S.flyer,-15,-20.500,30,41);g.restore();tone('wash','#5b6a66',.16,[-15,-21,30,42],.12,{op:'multiply'});if(k===0){g.globalAlpha=.4;oval(3,3,3.200,7,'#4a4234',.5);oval(6.300,-6.500,2.500,2.900,'#4a4234',.5)}g.restore();if(k===1)shape('M6 -20.500Q6 -13 4.500 -11.500Q10 -10 15 -11Z','#e4d8b8',.5)}
    else if(k===3){g.save();g.beginPath();g.rect(-15,-20.500,30,41);g.clip();g.fillStyle='#e9e0c6';g.fillRect(-15,-21,30,42);g.save();g.scale(-1,1);g.globalAlpha=.10;lay(S.flyer,-15,-20.500,30,41);g.restore();tone('wash','#6d7168',.35,[-15,-21,30,42],.14,{op:'multiply'});g.globalAlpha=.5;line('M-15 0H15M0 -20V20','#b3a785',.6);g.restore()}
    else{const d='M-9 -3L-6 -9L1 -10L7 -8L10 -1L8 6L2 9L-5 8L-9 4Z';fill(d,'#f1e8cf');g.save();g.clip(path(d));fill('M1 -10L10 -1L8 6L2 9L4 1Z','#c3bba2');fill('M-9 4L-2 0L2 9L-5 8Z','#d8cfb5');fill('M-6 -9L-2 0L-9 -3Z','#fffaea');g.globalAlpha=.75;fill('M3 -9L9 -4L6 1L2 -3Z',RED);fill('M-7 5L-3 3L-4 7Z',RED);g.globalAlpha=.5;line('M-6 -9L-2 0L2 9M1 -10L4 1L8 6M-2 0L4 1',INK,.5);g.restore();line(d,INK,.6)}
    if(k<4){g.globalAlpha=.5;line(k===1?'M-15 -20.500H6M15 -11V20.500H-15V-20.500':k===2?'M-15 10V-20.500H15V8L9 11L3 8L-4 13L-15 10':'M-15 -20.500H15V20.500H-15Z','#33414a',.6)}});return[0,1,2,3,4].map(P)}
function litter(kind,[l,t,r,b],q){const o=papers(q),M=HEARTH(1),one=(x,y,a,k)=>{if(x<l-30||x>r+30||y<t-30||y>b+30)return;const f=k===4?.55:1;g.save();g.translate(x,y);for(const[d,al]of[[4.200,.10],[2.800,.13],[1.300,.20]]){g.save();g.translate(d*f,-d*.8*f);g.rotate(a);g.globalAlpha=al;g.fillStyle='#16242a';k===4?g.fill(g3(0,0,9,8,0)):g.fillRect(-15,-20.500,30,k===2?31:41);g.restore()}g.rotate(a);lay(o[k],-19,-24);if(k<4){const w0=g.createLinearGradient(-15,-20,15,20);w0.addColorStop(rnd(x)*.3,'#fffdf000');w0.addColorStop(.5,'#fffdf055');w0.addColorStop(.56,'#26323a26');w0.addColorStop(1,'#26323a00');g.fillStyle=w0;g.fillRect(-15,-20.500,30,k===2?28:k===1?30:41)}g.restore()};
  // they lie in drifts, as the crowd has dropped them
  const kinds=[0,0,3,1,0,2,0,1,3,0,1,4];for(let k=0;k<330;k++){const x=(rnd(k+900)-.5)*COURT,y=(rnd(k+901.500)-.5)*COURT,d=Math.hypot(x-M[0],y-M[1]);if(d<128||x<M[0]&&Math.abs(y-lane(x))<34||toWay(x,y)<50||nz(x/520+.1,y/520+.4)<.30+.34*rnd(k+5))continue;one(x,y,rnd(k+77)*TAU,kinds[k%12])}
  for(const[x,y,a,k]of[[-88,66,.5,0],[-106,40,-.35,3],[108,-66,-.22,1],[-112,-96,1.200,2],[128,-88,.7,0],[20,104,1.900,4],[-6,-112,2.700,0],[-30,124,-.8,1],[142,60,.3,0]])one(M[0]+x,M[1]+y,a,k)}
function footprints(){const sole=(x,y,a,o,k)=>{g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=k*(.6+.4*rnd(x));g.fillStyle='#2f3a38';g.beginPath();g.ellipse(o*4.600,-1.500,2.700,5.200,o*.12,0,TAU);g.ellipse(o*4.200,5.600,2.100,2.500,0,0,TAU);g.fill();g.restore()};
  // the crowd ran, all of them the same way
  for(let k=0;k<26;k++){let x=250+rnd(k)*330,y=-190+rnd(k+1)*330,a=-1.900+(rnd(k+2)-.5)*1.500;const far=26+rnd(k+4)*24;for(let j=0;j<far;j++){a+=(rnd(k+j*.7+5)-.5)*.34-.012*Math.sin(a+1.500);x+=Math.sin(a)*21;y-=Math.cos(a)*21;const M=HEARTH(1);if(Math.hypot(x-M[0],y-M[1])<74)a+=.6;else sole(x,y,a,j%2?1:-1,.34)}}
  // and one went quietly, and took his time
  const M=HEARTH(1);let x=M[0]-50;for(let j=0;j<40;j++){const y=lane(x),a=Math.atan2(-14,-(lane(x-14)-y));sole(x,y,a,j%2?1:-1,.62);if(j%2){g.globalAlpha=.5;disc(x+Math.cos(a)*12,y+Math.sin(a)*12,1.400,'#2f3a38')}x-=14}g.globalAlpha=1}
// one piece of the yard, as fine as it has to be. soft: it fades out at its edge, over a coarser one
function yardPiece(kind,box,q,soft=0){const[l,t,r,b]=box,W=r-l,H=b-t,M=HEARTH(kind),all=[l,t,W,H];q=Math.min(q,Math.sqrt((soft?1.200e6:1.900e6)/(W*H)));
  const at=f=>()=>{g.translate(-l,-t);f()},top=sheet(W,H,q,at(()=>{carpet(kind,box,q);
    // light and shade over the whole carpet
    tone('wash',kind?'#1c2a33':'#2b1016',kind?.24:.26,all,2.600,{op:'source-atop'});tone('wash',kind?'#dfe6da':'#ffcf78',kind?.30:.34,all,2.900,{op:'source-atop',rot:1.100})}));
  const o=sheet(W,H,q,at(()=>{yardFloor(kind,box);glowAt(...M,kind?150:88,kind?'#f7f6e6':'#fff3cf',.75);
    if(!kind){glowAt(...(tall?[-7,-425]:[344,-24]),tall?250:270,'#fff6da',.62,tall?.85:.92);for(let i=0;i<2;i++){const p=new Path2D();for(let j=0;j<=90;j++){const a=j/90*.967,q0=(a-.035)*TAU,h0=11.900*(.62+.45*sm(0,.10,a))*(1-.40*sm(.35,1,a))+i*3;p.lineTo(Math.sin(q0)*(88+h0),-Math.cos(q0)*(88+h0))}for(let j=90;j>=0;j--){const a=j/90*.967,q0=(a-.035)*TAU,h0=11.900*(.62+.45*sm(0,.10,a))*(1-.40*sm(.35,1,a))+i*3;p.lineTo(Math.sin(q0)*(88-h0),-Math.cos(q0)*(88-h0))}p.closePath();g.globalAlpha=.25;fill(p,'#fff0c9')}g.globalAlpha=1;broomMarks(.30,150)}
    else{broomMarks(.16,60);footprints()}
    // where the old man sits, the stone is worn, and its foot is dark
    glowAt(M[0]+5,M[1]-4,62,'#20201c',.55);
    g.save();g.shadowColor=kind?'#0d1a22cc':'#2a1018a0';g.shadowBlur=3.200*q;g.shadowOffsetX=2.600*q;g.shadowOffsetY=-2.200*q;lay(top,l,t);g.restore();if(kind)litter(kind,box,q)}));drop(top.c);
  if(soft){const old=g;g=o.c.getContext('2d');g.globalCompositeOperation='destination-out';for(const[x0,y0,x1,y1]of[[0,0,soft,0],[W,0,W-soft,0],[0,0,0,soft],[0,H,0,H-soft]]){const e=g.createLinearGradient(x0,y0,x1,y1);e.addColorStop(0,'#000');e.addColorStop(1,'#0000');g.fillStyle=e;g.fillRect(0,0,W,H)}g=old}
  return{o,l,t}}
// what of the yard will be seen: at its widest, and from very near
function yardSeen(kind){const z=kind?(tall?.80:.95):tall?.74:.86,a=w/2/s/z,H=h/s/z,[cx,cy,at,q]=kind?(tall?[-150,-40,.5,0]:[-90,-46,.5,0]):tall?[10,-205,.52,.05]:[78,-24,.5,.10],e=Math.abs(q)*Math.max(a,H/2)+8;return[cx-a-e,cy-H*at-e,cx+a+e,cy+H*(1-at)+e]}
function yardNear(kind){const M=kind?HEARTH(1):[0,0],z=kind?(tall?3.100:3):RING()*h/(88*s),a=Math.min(340,w/2/s/z+30),H=h/s/z;return[M[0]-a,M[1]-Math.min(260,H*.5+30),M[0]+a,M[1]+Math.min(260,H*.53+30)]}
/* kind 0: a morning in autumn, with a clean ring in it. kind 1: the morning after.
   The yard is a coarse sheet with a fine one on it, where the camera comes near. Whoever lays it down asks for .c, and gets both */
const NOTHING=cloth(1,1);
function court(kind){let had=null,was=null,list=[];const make=n=>{const d=sheet2.q*s;if(had&&was===tall&&n[0]>=had[0]&&n[1]>=had[1]&&n[2]<=had[2]&&n[3]<=had[3])return;const m=yardSeen(kind);was=tall;had=n.map((x,i)=>i<2?Math.min(x,m[i]):Math.max(x,m[i]));list=[yardPiece(kind,had,d*(kind?.95:.86)*(tall?.74/.86:1)),yardPiece(kind,yardNear(kind),d*(kind?3*.75:RING()*h/(88*s)*.85),26)]};make(yardSeen(kind));
  return{W:COURT,H:COURT,get c(){const v=seen(),e=kind?0:(tall?.05:.10)*Math.max(v.r-v.l,v.b-v.t)/2;make([v.l,v.t,v.r,v.b].map((x,i)=>cl(i<2?x-e:x+e,-COURT/2,COURT/2)));for(const p of list)lay(p.o,p.l,p.t);return NOTHING}}}

/* ---- the sheet that promises everything: a cheap woodblock print, two blocks, and the red one has slipped ---- */
const flyer=()=>sheet(320,440,2.400,()=>{const all=[0,0,320,440],o=g,q=2.400;
  // paper, a little torn at its edge
  const p=new Path2D(),e=(k,a)=>a*(nz(k*.031,.37)*1.700+rnd(k)*.7);for(let k=0;k<=64;k++)p.lineTo(k*5,e(k,1.300));for(let k=0;k<=88;k++)p.lineTo(320-e(k+90,1.300),k*5);for(let k=64;k>=0;k--)p.lineTo(k*5,440-e(k+190,1.300));for(let k=88;k>=0;k--)p.lineTo(e(k+290,1.300),k*5);p.closePath();g.save();g.clip(p);
  g.fillStyle='#f4e6c4';g.fillRect(...all);tone('wash','#b98d4c',.42,all,1.900);tone('wash','#fffbea',.6,all,1.300,{rot:.7});tone('tide','#a87a3c',.16,all,2.100,{op:'multiply',rot:.3});
  for(let k=0;k<420;k++){const x=rnd(k+1)*320,y=rnd(k+2)*440,a=rnd(k+5)*3.100,l=3+9*rnd(k+3);g.globalAlpha=.10+.22*rnd(k);line(`M${x} ${y}q${Math.cos(a+.5)*l*.5} ${Math.sin(a+.5)*l*.5} ${Math.cos(a)*l} ${Math.sin(a)*l}`,k%3?'#9a7a48':'#fffdf2',.5+.5*rnd(k+4))}g.globalAlpha=1;
  // a block: painted on its own, worn where the ink did not take, then pressed on
  const press=(f,dx,dy,rot,worn,a)=>{const b=sheet(320,440,q,()=>{f();for(const[kd,al,k]of worn)tone(kd,'#000000',al,all,k,{op:'destination-out',rot:k})});g.save();g.translate(dx,dy);g.rotate(rot);g.globalCompositeOperation='multiply';g.globalAlpha=a;lay(b,0,0);g.restore();drop(b.c)};
  const fit=(t,x,y,size,most,c,font)=>{g.font=`${font===SANS?'800 ':''}${size}px ${font}`;const k=Math.min(1,most/g.measureText(t).width);text(t,x,y,size*k,c,font)};
  press(()=>{line('M13 13H307V427H13Z',RED,4);line('M20.500 20.500H299.500V419.500H20.500Z',RED,1.300);for(const[x,y,a]of[[20.500,20.500,0],[299.500,20.500,1],[299.500,419.500,2],[20.500,419.500,3]]){g.save();g.translate(x,y);g.rotate(a*TAU/4);line('M0 15H9V9H15V0',RED,1.800);g.restore()}
    g.save();g.translate(160,114);for(let k=0;k<24;k++){g.rotate(TAU/24);fill(k%2?'M-4.500 -73Q-2 -80 0 -86Q2 -80 4.500 -73Z':'M-5.500 -73Q-3 -84 0 -93Q3 -84 5.500 -73Z',RED)}g.restore();disc(160,114,69,RED);g.globalCompositeOperation='destination-out';line(g3(160,114,63.500,63.500,0),'#000',1.400);text('快',160,112,112,'#000');g.globalCompositeOperation='source-over';
    fit('A master by tomorrow!',160,266,26,252,RED,SANS);fit('No thinking needed!',160,293,26,252,RED,SANS);for(const x of[80,160,240]){fill(`M${x-32} 313H${x-14}V331H${x-32}Z`,RED)}},2.400,-1.700,.006,[['grit',.70,.42],['wash',.20,.55],['tide',.30,.9]],.97);
  press(()=>{fit('THE QUICK MANUAL',160,230,40,250,INK,BOKU);g.lineJoin='round';g.lineWidth=3.600;g.strokeStyle='#081a26';g.strokeText('THE QUICK MANUAL',160,230);line('M34 249.500H286M34 252.500H286',INK,1);
    const at=(x,f)=>{g.save();g.translate(0,9);f();g.restore()};
    for(const[x,d,n,hx,hy]of[[80,'M80 336V352L72 366M80 352L88 366M66 344L80 340L94 344',1,80,327],[160,'M160 340V353L146 356L144 366M160 353L174 356L176 366M160 343L184 340M160 344L146 350',2,160,331],[240,'M248 334L234 346L218 350M234 346L226 356M246 336L264 328M244 338L230 332',3,252,325]]){line(`M${x-32} 313H${x+32}V379H${x-32}Z`,INK,1.700);at(x,()=>{line(d,INK,4.300);disc(hx,hy,6.600,INK)})}
    // the wind under the third one
    line('M213 370q8 -4 15 0M233 372q8 -4 15 0',INK,1.200);},0,0,-.002,[['grit',.34,.34],['wash',.08,.4]],1);
  for(const[x,n]of[[80,1],[160,2],[240,3]])text(String(n),x-20.500,320.500,15,'#fbf0d6',SANS);
  // drops of ink, and a thumb
  for(let k=0;k<30;k++){g.globalAlpha=.75;disc(rnd(k+31)*320,rnd(k+47)*440,.35+1.500*rnd(k+3)**4,k%3?INK:'#a8281b')}g.globalAlpha=.20;for(let k=1;k<7;k++)line(g3(277,386,k*1.700,k*2.300,.5),'#a8281b',.8);g.globalAlpha=1;
  // folded twice, carried in a sleeve
  const fold=(x0,y0,x1,y1,dx,dy)=>{const d=g.createLinearGradient(x0-dx*13,y0-dy*13,x0+dx*13,y0+dy*13);d.addColorStop(0,'#6b4a2000');d.addColorStop(.49,'#6b4a2030');d.addColorStop(.51,'#fffdf0'+(dx?'66':'99'));d.addColorStop(1,'#fffdf000');g.fillStyle=d;g.fillRect(...all);for(let k=0;k<60;k++){const u=rnd(k+dx*7),l=.01+.03*rnd(k+3);g.globalAlpha=.5*rnd(k+9);line(`M${mix(x0,x1,u)+(rnd(k)-.5)*dx*2} ${mix(y0,y1,u)+(rnd(k)-.5)*dy*2}L${mix(x0,x1,u+l)} ${mix(y0,y1,u+l)}`,k%2?'#fffdf0':'#8a6a3a',.8)}g.globalAlpha=1};fold(0,211.500,320,210,0,1);fold(159,0,161.500,440,1,0);
  // worn corners: rubbed, and one of them bent
  for(const[x,y]of[[0,0],[320,0],[0,440],[320,440],[160,211]])glowAt(x,y,x===160?20:46,x===160?'#fffbea':'#a47a42',x===160?.8:.42);
  
  const v=g.createLinearGradient(0,0,320,440);v.addColorStop(0,'#fffbe844');v.addColorStop(.5,'#fffbe800');v.addColorStop(1,'#5b3a1a2e');g.fillStyle=v;g.fillRect(...all);g.restore();g.globalAlpha=.5;line(p,'#8b6a3a',1);g.globalAlpha=1;
  g.globalCompositeOperation='destination-out';fill('M288 -2L322 31V-2Z','#000');g.globalCompositeOperation='source-over';g.globalAlpha=.25;fill('M288 0L320 31Q306 35 293 30Q286 16 288 0Z','#3b2612');g.globalAlpha=1;fill('M288 0L320 31Q306 32 296 26Q289 14 288 0Z',down(0,31,'#fdf5dc','#d8c08e'));line('M288 0L320 31Q306 32 296 26Q289 14 288 0Z','#8b6a3a',.8)});

/* ---- roofs ---- */
// rows of tiles. at(u,v): the point of the roof that is u along the ridge, and v on the way from the ridge to the eaves
function tiles(at,n,m,c,{seed=0,sun=.2,hi='#fff',ha=.35}={}){g.save();g.lineCap='butt';for(let i=0;i<n;i++){const u=(i+.5)/n;for(let j=m-1;j>=0;j--){const v0=j/m,v1=Math.min(1.030,(j+1.250)/m),a=at(u,v0),b=at(u,v1),a1=at(u+1/n,v0),b1=at(u+1/n,v1),W0=Math.abs(a1[0]-a[0]),W1=Math.abs(b1[0]-b[0]),k=seed+i*37+j*11;const quad=(l,r)=>{const p=new Path2D();p.moveTo(a[0]+W0*l,a[1]);p.lineTo(a[0]+W0*r,a[1]);p.lineTo(b[0]+W1*r,b[1]);p.quadraticCurveTo(b[0]+W1*(l+r)/2,b[1]+W1*.22,b[0]+W1*l,b[1]);p.closePath();return p};
    g.globalAlpha=1;g.fillStyle=c(v0,rnd(k),i,j);g.fill(quad(-.36,.36));g.globalAlpha=ha*(.35+.65*rnd(k+3));g.fillStyle=hi;g.fill(quad(sun-.09,sun+.07));g.globalAlpha=.34;g.fillStyle='#050d14';g.fill(quad(-.36,-.20));g.globalAlpha=.6;const p=new Path2D();p.moveTo(b[0]-W1*.36,b[1]);p.quadraticCurveTo(b[0],b[1]+W1*.24,b[0]+W1*.36,b[1]);line(p,'#07131b',.8,'butt')}}g.restore()}
/* the hall of the school, 300 wide and 132 high to the eaves. Its foot is in the middle of the sheet, at 215,240 */
const ROOFC=[['#54767c','#274754','#8a7a55'],['#5d747e','#2c4552','#8fa1a6'],['#557d7b','#27504f','#7c8a5a']];
const hallOf=se=>sheet(430,262,2.200,()=>{g.translate(215,240);const W=300,Hh=132,l=-W/2,r=W/2,e=-Hh,bw=(W-28)/7,eave=x=>{const t=Math.min(1,(196-Math.abs(x))/60);return e+18-16*(1-t)**2};
  // the terrace on which it stands
  g.fillStyle=down(-4,16,'#8f8a78','#5d5c54');g.fillRect(l-20,-4,W+40,20);
  g.fillStyle=down(e,0,'#180e0e','#3c2219');g.fillRect(l+8,e,W-16,Hh);
  // windows: paper, and a lamp somewhere behind it
  for(let k=0;k<7;k++){const a=l+14+k*bw+3,b=bw-6,y0=e+27,y1=-30,lit=[.78,1,.92,0,1,.62,.86][k]*(se===1?1.080:1);g.fillStyle='#3a1d14';g.fillRect(a-1,e+20,b+2,Hh-20);
    if(k===3){g.fillStyle=down(e+20,0,'#0d0a0c','#1d1211','#4a2716');g.fillRect(a-1,e+20,b+2,Hh-20);glowAt(a+b*.5,-20,30,'#ffb65a',.55);
      // far inside hangs a picture: one round stroke
      g.globalAlpha=.55;fill(`M${a+b/2-9} -86H${a+b/2+9}V-52H${a+b/2-9}Z`,'#c9a878');line(g3(a+b/2,-70,5,5,0),'#2a1a14',1.700);g.globalAlpha=1;for(const x of[a-1,a+b-5]){fill(`M${x} ${e+20}h6V0h-6Z`,'#4a2318');line(`M${x+3} ${e+34}V-34`,'#d98a42',1.100)}continue}
    g.save();g.beginPath();g.rect(a,y0,b,y1-y0);g.clip();g.fillStyle=down(y0,y1,'#b9702c','#e39b45','#f0b45c');g.fillRect(a,y0,b,y1-y0);glowAt(a+b*(.35+.3*rnd(k)),y1-24,44,'#ffd98a',lit);glowAt(a+b*(.35+.3*rnd(k)),y1-20,19,'#fff0c0',.75*lit);tone('wash','#7a3d14',.42,[a,y0,b,y1-y0],.33,{op:'multiply'});if(lit<.8){g.globalAlpha=.75-lit*.6;g.fillStyle='#6b3a1c';g.fillRect(a,y0,b,y1-y0);g.globalAlpha=1}
    // somebody is in
    if(k===5){g.globalAlpha=.42;fill(`M${a+9} ${y1}Q${a+8} ${y1-13} ${a+13} ${y1-17}L${a+12} ${y1-25}L${a+15.500} ${y1-22}H${a+18.500}L${a+22} ${y1-25}L${a+21.500} ${y1-17}Q${a+27} ${y1-11} ${a+25} ${y1}Z`,'#4a1f10');line(`M${a+25} ${y1-2}q6 -2 4 -9`,'#4a1f10',2.200);g.globalAlpha=1}g.restore();
    // the lattice: two wings, each with a frame
    const c='#43201a',hi='#8a4a30';for(const x0 of[a,a+b/2]){const w0=b/2;g.globalAlpha=.9;for(let j=1;j<4;j++)line(`M${x0+w0*j/4} ${y0+15}V${y1}`,c,.8);for(let j=0;j<9;j++)line(`M${x0} ${y0+15+j*7}H${x0+w0}`,c,.8);for(let j=1;j<4;j++)line(`M${x0+w0*j/4} ${y0}V${y0+10}`,c,.8);line(`M${x0} ${y0+5}H${x0+w0}`,c,.8);g.globalAlpha=1;line(`M${x0+.8} ${y0}H${x0+w0-.8}V${y1}H${x0+.8}Z`,c,2.200);line(`M${x0} ${y0+12.500}H${x0+w0}`,c,3);g.globalAlpha=.6;line(`M${x0+w0-1.700} ${y0+16}V${y1-1}`,hi,.6);g.globalAlpha=1;
      fill(`M${x0} ${y1}H${x0+w0}V0H${x0}Z`,'#5a2a1d');shape(`M${x0+2.500} ${y1+4}H${x0+w0-2.500}V-6H${x0+2.500}Z`,'#6e3625',.7);g.globalAlpha=.5;line(`M${x0+3} ${y1+4.800}H${x0+w0-3}`,'#b9704a',.7);g.globalAlpha=1}}
  tone('wash','#1b0d0c',.55,[l+8,-34,W-16,34],.5,{ky:.16});
  // pillars: red once
  for(let k=0;k<8;k++){const x=l+14+k*bw,q=g.createLinearGradient(x-4,0,x+4,0);q.addColorStop(0,'#4a1812');q.addColorStop(.35,'#8d3524');q.addColorStop(.7,'#b4553a');q.addColorStop(1,'#6a2519');g.fillStyle=q;g.fillRect(x-3.700,e+14,7.400,Hh-14);line(`M${x-3.700} ${e+14}V0M${x+3.700} ${e+14}V0`,'#1a0d0d',.8);for(let j=0;j<26;j++){const y=e+30+rnd(j+k*9)*100,z=(y-e)/Hh;g.globalAlpha=.5*z;line(`M${x-3+6*rnd(j+k)} ${y}v${3+8*rnd(j+2)}`,j%3?'#d9a27c':'#2a120f',.6)}g.globalAlpha=1;shape(`M${x-5} -7Q${x-6.500} -3 ${x-5.500} 0H${x+5.500}Q${x+6.500} -3 ${x+5} -7Z`,'#a39c86',.9)}
  // the painted beam, and the wooden arms that carry the roof
  g.fillStyle='#24413f';g.fillRect(l+9,e+18,W-18,7.500);for(let k=0;k<28;k++){const x=l+14+k*(W-28)/28;fill(`M${x} ${e+18.800}h9.700v5.800h-9.700Z`,['#3c6a62','#8d3a28','#2f5866','#9c7a3a'][k%4]);line(`M${x+2.200} ${e+21.700}h5.300`,'#d9b46a',.8)}line(`M${l+9} ${e+25.700}H${r-9}`,'#120b0b',1.200);
  // under the eaves it is dark
  const u=g.createLinearGradient(0,e+16,0,e+66);u.addColorStop(0,'#0b0a10ee');u.addColorStop(.22,'#0e0b10aa');u.addColorStop(.6,'#140e1248');u.addColorStop(1,'#140e1200');g.fillStyle=u;g.fillRect(l+8,e+14,W-16,52);
  for(let k=0;k<33;k++){const x=-184+k*11.500,y=eave(x)+3.400;disc(x,y,2.700,'#0f1a1d');disc(x,y,1.900,'#41655c');disc(x+.4,y-.4,.8,'#a9b58c')}
  // the roof
  const d=`M${l-46} ${e+2}Q${l-10} ${e-4} ${l+W*.16} ${e-62}H${r-W*.16}Q${r+10} ${e-4} ${r+46} ${e+2}Q${r+16} ${e+18} ${r-14} ${e+18}H${l+14}Q${l-16} ${e+18} ${l-46} ${e+2}Z`,box=[l-50,e-64,W+100,86],C=ROOFC[se];
  const at=(a,v)=>{const q=[[mix(l+W*.16,r-W*.16,a),e-62],[mix(l+W*.045,r-W*.045,a),e-14],[mix(l-50,r+50,a),e+20]],k=1-v;return[0,1].map(i=>k*k*q[0][i]+2*k*v*q[1][i]+v*v*q[2][i])};
  fill(d,'#0c1d26');g.save();g.clip(path(d));
  tiles(at,36,12,(v,k,i,j)=>{const b=hex(C[0],C[1],cl(v*.85+(k-.5)*.42+.10));return k>.94?hex(b,C[2],.65):k<.05?hex(b,'#0a161c',.55):b},{hi:se===1?'#dfe9ec':'#ffe2ae',ha:.42,sun:.17,seed:se*7});
  tone('wash','#081a22',.55,box,.55,{op:'multiply'});tone('tide',C[2],.34,box,.42,{rot:.3});tone('wash',se===1?'#dfe8ea':'#ffd59a',.20,box,.8,{rot:1.200});
  const q=g.createLinearGradient(l-46,0,r+46,0);q.addColorStop(0,'#05141c88');q.addColorStop(.45,'#05141c22');q.addColorStop(.8,se===1?'#eef4f422':'#ffcf8a3a');q.addColorStop(1,se===1?'#eef4f433':'#ffcf8a55');g.fillStyle=q;g.fillRect(...box);const q2=down(e-64,e+20,se===1?'#ffffff33':'#ffe9bd55','#ffffff00','#04101844');g.fillStyle=q2;g.fillRect(...box);
  if(se===2)for(let k=0;k<70;k++){const x=mix(-180,180,rnd(k)),y=e+16-rnd(k+2)**2*62;g.globalAlpha=.8;disc(x,y,.7+1.300*rnd(k+1),['#6f7f45','#8a9a55'][k%2])}g.globalAlpha=1;
  // snow has slid, and lies thick where it stopped
  if(se===1){const v0=i=>.80+.13*(nz(i*.023,.41)-.5)*2+.035*Math.sin(i*2.300),p=new Path2D();p.moveTo(-220,e-70);p.lineTo(220,e-70);for(let i=0;i<=144;i++){const a=1-i/144,b=at(a,v0(i));p.lineTo(b[0],b[1])}p.closePath();g.save();g.translate(0,2.200);fill(p,'#6f8794');g.restore();fill(p,'#eef3f2');g.save();g.clip(p);for(let i=0;i<=36;i++){g.globalAlpha=.30+.3*rnd(i);const p1=new Path2D();for(let j=0;j<=12;j++)p1.lineTo(...at(i/36,j/12));line(p1,'#a5bac4',1.700);g.globalAlpha=.8;g.save();g.translate(1.700,0);line(p1,'#ffffff',1.500);g.restore()}g.globalAlpha=1;tone('wash','#8fa9b6',.55,box,.7);tone('tide','#9db4bf',.35,box,.5);g.restore()}
  g.restore();line(d,INK,1.500);
  // the last tiles, one round, one pointed
  for(let k=0;k<35;k++){const x=-187+k*11,y=eave(x)-1;fill(`M${x+2} ${y-1.500}Q${x+5.500} ${y+6.500} ${x+9} ${y-1.500}Z`,'#16303a');disc(x,y,3.300,'#0a1a22');disc(x,y,2.500,hex(C[0],C[1],.35));disc(x+.5,y-.5,1,se===1?'#e6eef0':'#d9b778')}
  // the ridges that run down to the corners, and the small beasts on them
  for(const m of[-1,1]){g.save();g.scale(m,1);const p=`M${r-W*.16-2} ${e-60}Q${r+8} ${e-6} ${r+44} ${e+1}`;line(p,'#08161d',8.500);line(p,hex(C[0],C[1],m<0?.75:.35),6);g.save();g.translate(.8,-1.500);g.globalAlpha=.6;line(p,m<0?'#7d989c':se===1?'#f2f6f6':'#ffe0a6',1.400);g.restore();line(`M${r+42} ${e+1}Q${r+53} ${e} ${r+57} ${e-9}`,'#08161d',5.500);line(`M${r+42} ${e+1}Q${r+52} ${e-.5} ${r+56} ${e-8}`,hex(C[0],C[1],.4),3);
    for(let i=0;i<3;i++){const a=.62+i*.13,k=1-a,x=k*k*(r-W*.16)+2*k*a*(r+8)+a*a*(r+44),y=k*k*(e-60)+2*k*a*(e-6)+a*a*(e+1);fill(`M${x-3} ${y-1}Q${x-3.500} ${y-7} ${x} ${y-7.500}L${x+3.200} ${y-10}L${x+3.800} ${y-6}Q${x+2} ${y-4} ${x+3} ${y-1}Z`,'#0d2029')}
    if(se===1){const o=[];for(let i=0;i<=130;i++){const a=i/130,k=1-a;o.push([k*k*(r-W*.16)+2*k*a*(r+8)+a*a*(r+44),k*k*(e-60)+2*k*a*(e-6)+a*a*(e+1)])}for(const[x,y]of o){const t=1.500+2.200*nz(x/60,.2);disc(x,y-2.500,t+.6,'#a9bdc6')}for(const[x,y]of o){const t=1.500+2.200*nz(x/60,.2);disc(x,y-3.600,t,'#fbfdfb')}}g.restore()}
  // the ridge
  const x0=l+W*.16,x1=r-W*.16;shape(`M${x0-6} ${e-57}V${e-71}H${x1+6}V${e-57}Z`,hex(C[0],C[1],.8),1.500);for(let k=0;k<34;k++){const x=x0-2+k*(x1-x0+4)/33;g.globalAlpha=.8;line(`M${x-3} ${e-60}q3 -6 6 0`,'#0b1d26',.9);g.globalAlpha=.45;line(`M${x-3} ${e-61}q3 -6 6 0`,'#9fb7b3',.6)}g.globalAlpha=1;line(`M${x0-7} ${e-71}H${x1+7}`,'#08161d',4.500);line(`M${x0-7} ${e-71.800}H${x1+7}`,hex(C[0],'#ffffff',.25),2.200);line(`M${x0-6} ${e-57}H${x1+6}`,'#08161d',2);
  for(const m of[-1,1]){g.save();g.scale(m,1);shape(`M${x1-8} ${e-57}Q${x1-7} ${e-71} ${x1+1} ${e-75}Q${x1+5} ${e-85} ${x1-5} ${e-89}Q${x1+11} ${e-92} ${x1+13} ${e-79}Q${x1+14} ${e-68} ${x1+9} ${e-57}Z`,hex(C[0],C[1],.6),1.500);g.globalAlpha=.6;line(`M${x1+1} ${e-60}Q${x1+3} ${e-70} ${x1+9} ${e-74}M${x1+4} ${e-59}Q${x1+6} ${e-67} ${x1+11} ${e-70}`,'#b9cbc2',.9);g.restore()}g.globalAlpha=1;
  if(se===1){for(const[c,o]of[['#a9bdc6',.5],['#fbfdfb',-.7]])for(let k=0;k<=240;k++){const x=mix(x0-4,x1+4,k/240);disc(x,e-72.500+o,1.700+2.600*nz(x/140,.6),c)}for(let k=0;k<20;k++){const x=-172+k*18+rnd(k)*9,y=eave(x)+1.500,z=3+8*rnd(k+3);fill(`M${x-1.300} ${y}L${x} ${y+z}L${x+1.300} ${y}Z`,'#e4eff3')}}
  // leaves that the wind has carried up there
  if(se!==1){const sp=leaves(se?PETAL:FALLEN,24),st=strewer();for(let k=0;k<(se?90:64);k++){const a=rnd(k*3+1),v=rnd(k+7)>.45?.88+.13*rnd(k+5):rnd(k+4)*.9,b=at(cl(a*a*.6+.36+(rnd(k+9)-.5)*.3),v);st(sp[(se?1:4)+(rnd(k+2)*(se?4.900:5.900)|0)][k%3],b[0],b[1]-.6,(se?2:3)+1.600*rnd(k),rnd(k+8)*TAU,.6)}st.end()}
  // the board
  glowAt(0,e+34,70,'#0a0608',.7,.42);line(`M-34 ${e-20}V${e-10}M34 ${e-20}V${e-10}`,'#0a0f14',2.600);const bd=`M-47 ${e-12.500}H47V${e+30.500}H-47Z`;shape(bd,'#2c120d',2);g.fillStyle=down(e-12,e+30,'#6b2e1b','#43190f','#541f13');g.fillRect(-45,e-10.500,90,39);g.save();g.clip(path(bd));for(let k=0;k<34;k++){g.globalAlpha=.10+.22*rnd(k);const y=e-10+rnd(k+3)*38;line(`M${-45+rnd(k+1)*50} ${y}q${12+20*rnd(k)} ${rnd(k+5)*2-1} ${26+30*rnd(k+2)} 0`,k%2?'#1a0a08':'#a95f38',.7)}g.restore();g.globalAlpha=1;
  line(`M-43 ${e-8.500}H43V${e+26.500}H-43Z`,'#8a5f22',2.600);line(`M-43 ${e-9}H43V${e+26}H-43Z`,'#efc56a',1.300);for(const x of[-43,43])for(const y of[e-8.500,e+26.500])disc(x,y,2.100,'#efc56a');
  text('武馆',.9,e+10.600,33,'#1a0805');text('武馆',0,e+9.300,33,'#f8dc98');g.globalAlpha=.55;text('武馆',-.3,e+8.700,33,'#fff2c4');g.globalAlpha=1;
  if(se===1){for(const[c,o]of[['#a9bdc6',.6],['#fbfdfb',-.4]])for(let k=0;k<=120;k++){const x=-46+k*.767;disc(x,e-13.500+o,1.200+2*nz(x/70,.9),c)}}});
// a lantern. It hangs from 20,0
const lampOf=se=>sheet(40,64,3,()=>{glowAt(20,27,20,'#ff9a4a',.6);line('M20 0V13','#1a1210',1.200);const b='M20 13Q34 14 34 27Q34 40 20 41Q6 40 6 27Q6 14 20 13Z',q=g.createRadialGradient(21,29,1,20,27,16);q.addColorStop(0,'#ffe6a6');q.addColorStop(.35,'#ff9a4e');q.addColorStop(.75,'#d43c24');q.addColorStop(1,'#8f2015');fill(b,q);g.globalAlpha=.55;line('M20 13Q10 27 20 41M20 13Q30 27 20 41M20 13V41','#7a1a10',.8);g.globalAlpha=1;line(b,INK,1.300);shape('M13.500 11.500H26.500V15H13.500Z','#d9a441',.9);shape('M14 39.500H26V42.500H14Z','#d9a441',.9);line('M20 43V48M17.500 48L16.500 59M19.200 48L18.800 61M20.800 48L21.200 61M22.500 48L23.500 59','#c9301f',1.200);if(se===1){oval(20,11.800,8,2.200,'#a9bdc6');oval(20,10.800,7.600,2.200,'#fbfdfb')}});

/* ---- the terrace: worn slabs, a balustrade, and behind it only air ---- */
const MISTC=['#f6dfb0','#eef2ee','#f6e6d6'],mistOf=se=>{const W=512,Hh=72,o=cloth(W,Hh),q=o.getContext('2d'),d=q.createImageData(W,Hh),c=Film.rgb(MISTC[se]).map(v=>v*255);for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,v=y/Hh,n=nz(x/W*2,v*.42+.1)*.65+nz(x/W*3+.2,v*1.100+.5)*.35;d.data.set(c,i);d.data[i+3]=255*cl(sm(0,1,v)*1.250*(.30+1.350*(n-.30)))*(1-sm(.93,1,v))}q.putImageData(d,0,0);return{c:o,p:q.createPattern(o,'repeat-x')}};
const ledgeBox=()=>{const a=w/2/s+8;return[-30-a,-94,50+a,tall?-32+.24*h/s:-26+.17*h/s]};
function ledge(se,box=ledgeBox()){const[l,t,r,b]=box,W=r-l,H=b-t,q=Math.min(2,sheet2.q*s*1.050,Math.sqrt(1.050e6/(W*H))),T=tall?205:300,all=[l,-34,W,b+34],SX=150;
  const X=(a,y)=>20+(a-20)*(y+190)/156,row=k=>-34+k*k*2.300+k*5,C=[['#cdb98c','#a8946a','#bda97c'],['#c3cac8','#9facaf','#b2bcbb'],['#cfc09a','#a99d7a','#bcae88']][se];
  return{l,t,box,tall,o:sheet(W,H,q,()=>{g.translate(-l,-t);g.fillStyle='#6a5a40';g.fillRect(l,-34,W,b+36);
    const dark=g.createPattern(stain('wash',se===1?'#51636c':'#5f4a34'),'repeat'),pale=g.createPattern(stain('wash','#fffbe9'),'repeat');
    for(let k=0;row(k)<b;k++){const y0=row(k),y1=row(k+1);for(let i=Math.floor((l-120)/46)-8;i<(r+120)/46+8;i++){const a=20+i*46+(k&1)*23,g0=.8+k*.12,p=[[X(a,y0)+g0,y0+g0*.5],[X(a+46,y0)-g0,y0+g0*.5],[X(a+46,y1)-g0,y1-g0*.5],[X(a,y1)+g0,y1-g0*.5]];if(p[1][0]<l-8&&p[2][0]<l-8||p[0][0]>r+8&&p[3][0]>r+8)continue;const n=k*59+i*17+400,o=slab(p,1.500+k*.7,n);
      g.globalAlpha=1;g.fillStyle=hex(C[0],C[1+(n&1)],rnd(n));g.fill(o);g.globalAlpha=.15+.45*rnd(n+3);g.fillStyle=dark;g.fill(o);g.globalAlpha=.10+.4*rnd(n+4);g.fillStyle=pale;g.fill(o);g.globalAlpha=.65;line(`M${p[0][0]+2} ${p[0][1]+.7}H${p[1][0]-2}`,'#fff6da',.7+k*.12);g.globalAlpha=.35;line(`M${p[3][0]+2} ${p[3][1]-.6}H${p[2][0]-2}`,'#35281a',.8+k*.12);
      if(rnd(n+6)>.72&&k>1){let x=mix(p[0][0],p[1][0],.2+.6*rnd(n+7)),y=y0+1,d=`M${x} ${y}`;while(y<y1-2){x+=(rnd(x+y)-.5)*14;y+=2+k*rnd(x)*1.800;d+=`L${x} ${Math.min(y,y1-1)}`}g.globalAlpha=.45;line(d,'#4a3a26',.9)}}}g.globalAlpha=1;
    tone('tide',se===1?'#5a6a72':'#6a5236',.35,all,1.500,{ky:.4,op:'multiply'});tone('grit','#4a3a28',.20,all,.5,{ky:.3});tone('grit','#fffdf0',.25,all,.6,{ky:.3,rot:.02});
    // light from over there: it comes low through the balustrade, and lies in stripes on the stone
    const lit=[['#ffd894',.75],['#ffffff',.35],['#ffe6bd',.65]][se];g.save();g.beginPath();g.rect(l,-34,W,b+40);g.clip();glowAt(SX,-34,300,lit[0],lit[1],.55);glowAt(SX,-34,120,'#fffbe6',lit[1]*.7,.7);g.restore();
    const sh=se===1?'#4a5f6e':'#3d2a3a',fan=(x,y)=>SX+(x-SX)*(1+(y+32)/170),L0=Math.min(b,78);g.save();g.globalCompositeOperation='multiply';for(let x=Math.floor(l/96)*96-96;x<r+192;x+=96){const p=(a,c,y0,y1)=>{const o=new Path2D();o.moveTo(fan(a,y0),y0);o.lineTo(fan(c,y0),y0);o.lineTo(fan(c,y1),y1);o.lineTo(fan(a,y1),y1);o.closePath();return o};g.globalAlpha=se===1?.35:.55;const q0=down(-34,L0,sh,sh+'aa',sh+'00');fill(p(x-7,x+7,-33,L0),q0);g.globalAlpha*=.75;for(let k=1;k<6;k++)fill(p(x+3+k*15.200,x+7+k*15.200,-33,-8),down(-34,-6,sh,sh+'66'));fill(p(x+7,x+89,-26,-23),sh+'88');fill(p(x+7,x+89,-7,1.500),sh+'66')}g.restore();
    // under the tree
    glowAt(T+2,17,72,'#1f140f',.62,.26);if(tall){g.globalAlpha=1;for(let k=0;k<90;k++){const a=rnd(k)*TAU,d=.75+.5*rnd(k+1);oval(T+4+Math.cos(a)*50*d,18+Math.sin(a)*9*d,3+4*rnd(k+2),1.500+1.500*rnd(k+3),se===1?['#e8eeee','#c9d5d8'][k%2]:['#5f6636','#767d43','#4a5230'][k%3])}}
    if(se===1){const n=(x,y)=>nz(x/420+.2,y/120+.3)+.55*sm(150,330,Math.abs(x+20))+.5*sm(6,-34,y)*sm(.0,1,1)*.55;for(let y=-33;y<b+4;y+=2.200)for(let x=l;x<r+6;x+=5){const v=n(x,y)+(hash(x|0,y|0,1)-.5)*.10;if(v>.66){g.globalAlpha=1;oval(x+hash(x|0,y|0,2)*5,y+.9,5.500,1.900,'#b4c5cd')}}for(let y=-34;y<b+4;y+=2.200)for(let x=l;x<r+6;x+=5){const v=n(x,y)+(hash(x|0,y|0,1)-.5)*.10;if(v>.68)oval(x+hash(x|0,y|0,2)*5,y,5.600,1.900,v>.95?'#fbfdfb':'#eef3f3')}tone('wash','#8fa6b4',.40,all,.9,{ky:.35});
      // where the broom went
      for(let k=0;k<46;k++){const x=mix(-190,130,rnd(k)),y=mix(-20,b,rnd(k+1));g.globalAlpha=.5*rnd(k+2);line(`M${x} ${y}q16 ${3+2*rnd(k)} 34 0`,'#f6f9f8',1+rnd(k+4))}g.globalAlpha=1}
    else{const sp=leaves(se?PETAL:FALLEN,Math.min(60,Math.ceil(16*q))),st=strewer(),n=se?620:560;for(let k=0;k<n;k++){const e=rnd(k+.3),y=k%5<2?-33+7*rnd(k+1)**2:mix(-33,b+3,rnd(k+1)**1.200),x=k%4===0?T+(rnd(k)+rnd(k+2)-1)*170:mix(l,r,rnd(k));if(k%5>1&&Math.abs(x+40)<130&&e<.82)continue;const z=(se?.62:1)*(3.400+2.600*rnd(k+4))*(1+(y+34)/150);st(sp[cl(((se?.2:.22)+.75*rnd(k+5))*(se?6:10)|0,0,(se?5:9))][k%3],x,y,z,rnd(k+6)*TAU,.46)}st.end()}
    // the balustrade. The light is behind it, so what we see of it is in the shade
    const st0=[['#a39c86','#6d6a5f'],['#a7b0b0','#6f7c80'],['#a8a48f','#70706a']][se],top=se===1?'#ffffff':'#fff0c4';g.fillStyle=down(-37,-29,st0[0],st0[1]);g.fillRect(l,-37,W,8);line(`M${l} -29H${r}M${l} -37H${r}`,'#26272a',1);
    const bar=(d,y0,y1)=>{fill(d,down(y0,y1,st0[0],st0[1]));line(d,'#1f262b',1.100)};
    for(let x=Math.floor(l/96)*96;x<r+96;x+=96){
      bar(`M${x+7} -45H${x+89}V-39H${x+7}Z`,-46,-38);for(let k=1;k<6;k++){const X=x+k*15.200+4.800;bar(`M${X-2} -57Q${X-4.200} -50 ${X-1.800} -45H${X+1.800}Q${X+4.200} -50 ${X+2} -57Z`,-58,-44)}
      bar(`M${x+7} -64Q${x+48} -65.500 ${x+89} -64V-57H${x+7}Z`,-65,-55);g.globalAlpha=.9;line(`M${x+8} -63.400Q${x+48} -64.900 ${x+88} -63.400M${x+8} -44.300H${x+88}`,top,1);g.globalAlpha=1;
      bar(`M${x-7} -30V-69H${x+7}V-30Z`,-72,-30);g.globalAlpha=.55;line(`M${x-3.800} -36V-63H${x+3.800}V-36Z`,'#33383a',.9);g.globalAlpha=.7;line(`M${x-3} -35.300H${x+4.500}V-62.500`,top,.6);g.globalAlpha=1;bar(`M${x-8.500} -73H${x+8.500}V-69H${x-8.500}Z`,-74,-68);bar(`M${x-6} -73Q${x-10.500} -80 ${x} -89Q${x+10.500} -80 ${x+6} -73Z`,-90,-70);g.globalAlpha=.6;line(`M${x} -88Q${x-4} -80 ${x-2} -73.500M${x} -88Q${x+4} -80 ${x+2} -73.500`,'#33383a',.8);g.globalAlpha=.9;line(`M${x+(x<SX?1:-1)*.5} -88Q${x+(x<SX?9:-9)} -80 ${x+(x<SX?5.500:-5.500)} -74`,top,1.100);line(`M${x+(x<SX?6.200:-6.200)} -68V-38`,top,1);g.globalAlpha=1}
    g.save();g.globalCompositeOperation='source-atop';const rl=[l,-92,W,63];tone('wash','#26302f',.42,rl,.42,{op:'source-atop'});tone('tide','#3d4438',.30,rl,.35,{op:'source-atop',rot:.8});tone('grit','#23282a',.30,rl,.4,{op:'source-atop'});g.restore();
    if(se!==1)for(let k=0;k<W*.8;k++){const x=l+rnd(k)*W,y=-30-rnd(k+1)**3*22;if(nz(x/300,.3)<.52)continue;g.globalAlpha=.6;disc(x,y,.6+1.200*rnd(k+2),['#6d7540','#8c9455','#4f5930'][k%3])}g.globalAlpha=1;
    if(se===1){const cap0=(x0,x1,y,m)=>{for(const[c,o]of[['#a9bdc6',.7],['#fbfdfb',0]])for(let x=x0;x<=x1;x+=.8){const e=Math.min(1,(x-x0+1)/4,(x1-x+1)/4);disc(x,y+o-e,(1+m*nz(x/110,.7))*e+.2,c)}};for(let x=Math.floor(l/96)*96;x<r+96;x+=96){cap0(x+8,x+88,-64,3);cap0(x+8,x+88,-45,1.300);cap0(x-8.500,x+8.500,-73,1);oval(x,-84.500,6.300,4.500,'#a9bdc6');oval(x,-85.800,5.900,4.500,'#fbfdfb')}}})}}
/* a stone to sit on: rock, washed by many years of rain. Its middle is at 45,44 of the sheet */
let NOW=0;const seatOf=se=>sheet(90,60,3.400,()=>{g.translate(45,44);const p='M-33 -25L-27 -32.500Q-11 -36.500 4 -35L26 -33.500Q34 -30 34 -24L32.500 -9L35 1Q10 6.500 -12 5L-34.500 2.500Q-36 -6 -32 -11Z',b=[-40,-38,80,46];fill(p,'#6f7d7a');g.save();g.clip(path(p));
  fill('M-34 -25L-27 -33Q-11 -37 4 -35L26 -34L35 -25Q24 -20 13 -20.500L-9 -22Q-24 -21 -34 -25Z','#c3c9b8');fill('M-37 -26Q-24 -21 -9 -22L-15 8H-38Z','#66756f');fill('M-9 -22L13 -20.500L19 8H-15Z','#8a9890');fill('M13 -20.500Q24 -20 37 -26V8H19Z','#54645f');g.globalAlpha=.55;fill('M-31 -12L-20 -9L-14 7H-37Z','#4d5c58');fill('M15 -9L34 -12V8H19Z','#435350');fill('M-6 -21L6 -20.500L2 -11L-8 -9Z','#a7b3a6');g.globalAlpha=1;
  tone('wash','#25353a',.55,b,.24,{op:'multiply'});tone('tide','#2f4043',.42,b,.21,{rot:.5});tone('wash','#fff6da',.30,b,.2,{rot:.8});tone('grit','#1f2c30',.45,b,.2);
  g.globalAlpha=.7;line('M-9 -21.500L-13 -8L-15 5M13 -20L15.500 -9L19 4M15.500 -9L33 -12M-31 -11L-20 -8.500L-13.500 -8M4 -20.500L1 -11L4 -5','#22302f',.9);g.globalAlpha=.5;line('M-8 -20.500L-12 -8M14.200 -19L16.500 -9.500M-20 -7.500L-14 -7','#dfe3d2',.7);g.globalAlpha=.85;line('M-33 -24.500Q-24 -20.500 -9 -21.500L13 -20Q24 -19.500 34 -24.500','#ecebd8',1);g.globalAlpha=.8;for(let k=0;k<60;k++){const x=-35+rnd(k)*70;disc(x,4.500-rnd(k+1)**3*11,.6+1.200*rnd(k+2),['#6d7540','#8c9455','#4f5930'][k%3])}g.globalAlpha=1;g.restore();line(p,INK,1.700);if(se===1){fill('M-33 -30Q-34 -36 -22 -36.500Q0 -40 24 -35.500Q34 -34 32 -28Q26 -25.500 20 -27.500Q8 -25 -4 -27Q-20 -24 -33 -30Z','#fbfdfb');g.globalAlpha=.7;line('M-31 -29Q-20 -25 -4 -27.500Q8 -25.500 20 -28Q26 -26 31 -28.500','#9fb4be',1.500);g.globalAlpha=1}});
const seat=()=>lay(S.seat[NOW],-45,-44);
function terrace(t,se,{back=null}={}){const v=seen(),T=tall?205:300,hx=tall?-150:-270;NOW=se;const d=S.ledge[se];if(d.tall!==tall||v.l<d.box[0]||v.r>d.box[2]||v.b>d.box[3]){const m=ledgeBox();S.ledge[se]=ledge(se,[Math.min(m[0],v.l-10),-94,Math.max(m[2],v.r+10),Math.max(m[3],v.b+10)])}
  // mist, that drifts by
  const drift=(y,H,d,a)=>fade(a,()=>{g.translate(t*d,y);g.scale(2,H/72);g.fillStyle=S.mist[se].p;g.fillRect((v.l-t*d)/2,0,(v.r-v.l)/2,72)});
  world(()=>{drift(-196,150,5,.85);lay(S.hall[se],hx-215,-34-240);for(const m of[-1,1])put(hx+m*88,-34-115,.86,()=>lay(S.lamp[se],-20,0),{rot:Math.sin(t*1.300+m)*.05});drift(-150,122,-8,.72);
    lay(S.ledge[se].o,S.ledge[se].l,S.ledge[se].t);drift(-74,54,11,.42);
    back?.();lay(S.tree[se],T-452*1.060,-560*1.060+16,640*1.060,590*1.060)})}
function air(t,se,n=34){const v=seen(),c=LEAF[se];world(()=>{for(let k=0;k<n;k++){const p=(t*(.10+.08*rnd(k+3))+rnd(k))%1,d=.6+rnd(k+9)*1.300,x=mix(v.l-60,v.r+60,(rnd(k+7)+t*.02*d)%1)+Math.sin(t*1.300+k)*26,y=mix(v.t-20,v.b+20,p);se===1?disc(x,y,(1.400+2*rnd(k+2))*d,WHITE):leafy(x,y,(se?4:6.500)*d,t*2+k,c[1+k%3])}})}
/* right before the eye: a twig that reaches in from the corner, out of focus */
const twig=se=>blurred(sheet(480,330,1,()=>{const C=[['#20191d','#3d2420','#5b2d20','#8a4526'],['#26343d','#33454f','#e8eef0','#ffffff'],['#2a2229','#6b3a4c','#a8647a','#dba0ae']][se],l=[[[-20,16],[70,40],[160,50],[250,84],[322,96]],[[70,40],[120,86],[150,140],[158,190]],[[176,52],[250,34],[330,38],[392,22]],[[-20,60],[24,110],[40,170],[34,226]],[[250,84],[286,122],[300,156]]];
  l.forEach((p,i)=>{const o=limb(p,[[17,4],[8,3],[8,2.500],[10,3],[5,2]][i],C[0]);if(se===1)snowOn(o,.9)});
  const at=[[322,96,.35],[300,156,1.200],[158,190,1.500],[150,140,2.500],[128,96,.4],[34,226,1.700],[40,170,.6],[24,120,2.600],[250,84,2],[210,64,1.900],[330,38,.5],[392,22,.1],[290,34,1.700],[250,36,.9],[284,120,2.700],[90,48,2.200],[110,46,1.100],[-4,80,1.200],[180,56,2.500],[60,40,1.300],[352,32,1.500],[156,166,.5]];
  if(se===1)at.slice(0,9).forEach(([x,y,a],k)=>k%3===0&&leafy(x+8,y+14,13,a,'#4a3a38'));else at.forEach(([x,y,a],k)=>{const r=(se?13:21)+(se?7:9)*rnd(k);if(se)for(let j=0;j<5;j++)leafy(x+Math.cos(j*1.260+k)*r*.55,y+8+Math.sin(j*1.260+k)*r*.55,r*.62,j*1.260+k,C[1+(k+j)%3]);else leafy(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8,r,a+Math.PI,C[1+(k*2)%3])})}),3);
const nearLeaves=(t,a=.9)=>fade(a,()=>{const q=tall?w*.92:Math.min(w*.40,h*.80);g.save();g.translate(-q*.03,-q*.03);g.rotate(Math.sin(t*.7)*.012+Math.sin(t*1.900)*.004);lay(S.near[NOW],0,0,q,q*330/480);g.restore();NOW=2});

/* ---- a pine at the wayside, 100 high, its foot at 0,0. seed: every one is a little different ---- */
const pineOf=k=>sheet(130,124,3.200,()=>{g.translate(65,114);const R=i=>rnd(i+k*53),bend=(R(1)-.5)*16,o=limb([[0,2],[-3+bend*.3,-30],[bend*.9,-62],[bend*.4+2,-100]],[7.500,1.600],'#0b181f');bark(o,[-.4,-.9],['#050c10','#20363c','#4d6a6b'],k*70);limb([[0,2],[-7,3]],[5,1.500],'#0b181f');limb([[0,2],[8,3]],[5,1.500],'#0b181f');
  const n=7;for(let i=0;i<n;i++){const y=-34-i*9.800-4*R(i+4),m=(i+k)%2?1:-1,W0=(41-i*4.700)*(.8+.35*R(i+9)),cx=bend*sm(0,-62,y)*.8+m*W0*.36;limb([[bend*sm(0,-62,y)*.8,y+6],[cx,y+2],[cx+m*W0*.75,y+4]],[2.600,.8],'#0b181f');
    // a bough: a cloud of needles, dark below, and light above
    for(let j=0;j<W0*1.100;j++){const u=R(j+i*17+.1)*2-1,v=R(j+i*17+.6);g.globalAlpha=.55;oval(cx+u*W0*.92,y+2-(1-u*u)*v*8+Math.abs(u)*3,6+3*R(j+.4),2.600+1.500*R(j+.8),j%3?'#0c1f27':'#16343b',u*.25)}
    for(let j=0;j<W0*5;j++){const u=(R(j+i*91)*2-1),v=R(j+i*91+.4),x=cx+u*W0,yy=y+3-(1-u*u)*v*10+Math.abs(u)*3,L=2.600+2.600*R(j+.7),a=-Math.PI/2+u*1.050+(R(j+i*7+.2)-.5)*1.100,c=v+(R(j+.9)-.5)*.5;g.globalAlpha=.55+.4*R(j+3);line(`M${x} ${yy}l${Math.cos(a)*L} ${Math.sin(a)*L}`,c>.86?'#6f9084':c>.55?'#2f5250':c>.25?'#173740':'#0a1a21',.9)}}
  g.globalAlpha=1});
const pineTree=(seed=0)=>{const k=Math.abs(seed*7|0)%4;g.save();if(seed&2)g.scale(-1,1);lay(S.pine[k],-65,-114);g.restore()};

/* ---- the ridge of a roof, high above the clouds. W: half of its width. bad: 0 in the evening sun, 1 at night ---- */
const ridge=(W,bad)=>sheet(2*W+176,150,Math.min(2,sheet2.q*s*1.050),()=>{g.translate(W+88,84);const C=bad?['#24404c','#0b1c26','#6f8f98']:['#4a4a55','#23303d','#ffb868'],body=`M${-W-70} 40Q${-W+10} 12 ${-W*.62} -34H${W*.62}Q${W-10} 12 ${W+70} 40V90H${-W-70}Z`,box=[-W-88,-84,2*W+176,150];
  fill(body,'#071219');g.save();g.clip(path(body));tiles((u,v)=>{const k=u*2-1,m=1-v;return[m*m*k*W*.62+2*m*v*k*W*.80+v*v*k*(W+74),-36+v*108]},Math.round(W/6.600),7,(v,k)=>{const b=hex(C[0],C[1],cl(v*1.300+(k-.5)*.45));return k>.93?hex(b,C[2],.28):b},{hi:C[2],ha:bad?.32:.62,sun:.0,seed:3});tone('wash','#04101a',.6,box,.6,{op:'multiply'});tone('tide',C[2],.20,box,.5);g.fillStyle=down(-36,20,C[2]+(bad?'22':'55'),C[2]+'00');g.fillRect(-W-88,-36,2*W+176,56);g.restore();line(body,'#050d13',2);
  // the ridge: rows of flat tiles, and a band with a pattern
  const r0=W*.64,rd=`M${-r0-8} -27V-42H${r0+8}V-27Z`;shape(rd,hex(C[0],C[1],.5),1.800);for(let k=0;k*13<2*r0;k++){const x=-r0+k*13+3;g.globalAlpha=.85;line(`M${x} -30q5 -9 10 0M${x+2.500} -30q2.500 -4.500 5 0`,'#061118',1.200);g.globalAlpha=.4;line(`M${x} -31.200q5 -9 10 0`,C[2],.7)}g.globalAlpha=1;
  for(let j=0;j<2;j++)for(let k=-1;k*19<2*r0+16;k++){const x=-r0-6+k*19+(j?9:0),n=k*7+j*3+60;g.fillStyle=hex(C[0],C[1],.15+.7*rnd(n));g.fillRect(Math.max(-r0-9,x),-46.500+j*3.600,Math.min(18.400,r0+9-x),3.200)}line(`M${-r0-9} -46.800H${r0+9}M${-r0-9} -27H${r0+9}`,'#050d13',1.500);g.globalAlpha=bad?.55:.95;for(let k=0;k<26;k++){const x=mix(-r0-6,r0-10,rnd(k)),m=8+26*rnd(k+1);line(`M${x} -47.600H${Math.min(r0+8,x+m)}`,C[2],.8+1.100*rnd(k+2))}g.globalAlpha=1;tone('grit','#050d13',.5,[-r0-9,-47,2*r0+18,20],.35);
  for(const m of[-1,1]){g.save();g.scale(m,1);const x=r0;shape(`M${x-10} -26Q${x-9} -46 ${x+3} -51Q${x+9} -64 ${x-5} -70Q${x+18} -76 ${x+22} -57Q${x+23} -40 ${x+15} -26Z`,hex(C[0],C[1],.45),1.900);g.globalAlpha=.7;line(`M${x-2} -29Q${x+1} -43 ${x+13} -49M${x+4} -28Q${x+7} -38 ${x+17} -42M${x+10} -28Q${x+12} -34 ${x+19} -36`,C[2],1);disc(x+7,-52,1.700,'#050d13');g.globalAlpha=bad?.6:1;line(`M${x-3} -70.500Q${x+16} -74.500 ${x+20.500} -57`,C[2],1.300);g.restore()}g.globalAlpha=1});
function roofTop(W,bad){const k='roof'+W;S[k]||=[ridge(W,0),ridge(W,1)];lay(S[k][0],-W-88,-84);if(bad>0)fade(bad,()=>lay(S[k][1],-W-88,-84))}

let S={},HAZE=null;
function stage(){if(S.court)return;FOG||=fog();const three=f=>[0,1,2].map(i=>f(i));S.flyer=flyer();Object.assign(S,{tree:three(tree),crown:crown(),hall:three(hallOf),lamp:three(lampOf),mist:three(mistOf),seat:three(seatOf),near:three(twig),pine:[0,1,2,3].map(pineOf),after:court(1)});S.ledge=three(ledge);const W=tall?150:230;S['roof'+W]=[ridge(W,0),ridge(W,1)];HAZE=cloth(1,1);S.court=court(0);
  // everything is laid down once, very small, so that the graphics card has it before the first picture needs it
  const old=g,q=cloth(4,4);g=q.getContext('2d');cam={x:0,y:0,z:1e3};(function all(o){if(Array.isArray(o))o.forEach(all);else if(o){const c=o.o||o;lay(c,0,0,1,1)}})(Object.values(S));g.getImageData(0,0,1,1);g=old;cam={x:0,y:0,z:1};
  stains.clear()}
// shadows. They lie on the ground as one, so they are painted on a sheet of their own first
function shadows(f,c='#1d2a3a',a=.4){const Q=HAZE,old=g;if(Q.width!==old.canvas.width||Q.height!==old.canvas.height){Q.width=old.canvas.width;Q.height=old.canvas.height}g=Q.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,Q.width,Q.height);g.setTransform(old.getTransform());f();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,Q.width,Q.height);g=old;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=a;g.drawImage(Q,0,0);g.restore()}
const lying=(x,y,to,long,f)=>{g.save();g.translate(x,y);g.rotate(to);g.scale(1,long);f();g.restore()};

/* ---- people from right above. They look to the right ---- */
const cap=(r,c)=>{const q=g.createRadialGradient(-r*.25,-r*.3,1,0,0,r);q.addColorStop(0,Film.shade(c,.35));q.addColorStop(.55,c);q.addColorStop(1,Film.shade(c,-.28));disc(0,0,r+1,INK);disc(0,0,r,q);g.strokeStyle=INK;g.globalAlpha*=.45;g.lineWidth=.9;for(let k=0;k<12;k++){g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(k*TAU/12)*r,Math.sin(k*TAU/12)*r);g.stroke()}g.globalAlpha/=.45;disc(0,0,2,INK)};
const sleeve=(a,b,c,l=7)=>{line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`,INK,l+2);line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`,c,l);disc(b[0],b[1],3.800,INK);disc(b[0],b[1],2.900,'#eec093')};
function above(x,y,q,n,hit){put(x,y,1,()=>{const c=ROBES[n%7];oval(3,-15,7,4,INK,-.2);oval(3,15,7,4,INK,.2);g.beginPath();g.ellipse(-1,0,12.500,18,0,0,TAU);g.fillStyle=c;g.fill();line(g2(-1,0,12.500,18),INK,1.700);sleeve([0,-13],[mix(9,-9,hit),mix(-15,-17,hit)],c);sleeve([0,13],[mix(9,31,hit),mix(15,5,hit)],c);disc(1,0,9,INK);oval(6.500,0,3.200,5.500,'#eec093');disc(-1.500,0,8.200,'#1a1f2b');disc(-4,0,4.200,INK);oval(-3,-2,2.600,1.500,'#4a5468',-.6)},{rot:q})}
const g2=(x,y,a,b)=>{const p=new Path2D();p.ellipse(x,y,a,b,0,0,TAU);return p};
function heroAbove(x,y,q,t,{broom=0,legs=null,sweep=true}={}){put(x,y,1,()=>{const f=legs==null?0:Math.sin(legs)*7;oval(f,-6,7,4,INK);oval(-f,6,7,4,INK);
  Film.ribbon(g,[-5,2],t,{len:54,wide:6.500,c:look.scarf,dark:Film.shade(look.scarf,-.35),dir:[-1,.25],amp:.7,n:18,speed:3.500});g.fillStyle='#fdf5df';const b=g2(0,0,13,17);g.fill(b);line(b,INK,1.700);
  if(sweep){const e=[24,2+Math.sin(broom)*7],a=Math.sin(broom)*.55;g.save();g.translate(...e);g.rotate(a);line('M-14 0H26','#5f3d1c',3.600);line('M-14 -.8H26','#a9773c',1.300);fill('M24 -3L46 -13Q42 0 46 13L24 3Z','#c9973f');line('M26 -2L44 -10M26 -1L44 -4M26 0H43M26 1L44 5M26 2L44 10','#7a4a22',1);line('M27 -4V4',look.scarf,2.200);g.restore();sleeve([2,-13],[13,-1+Math.sin(broom)*3],'#fdf5df');sleeve([2,13],[25,3+Math.sin(broom)*7],'#fdf5df')}else{sleeve([2,-13],[8+f,-15],'#fdf5df');sleeve([2,13],[8-f,15],'#fdf5df')}
  g.save();g.rotate(-.4);cap(20,look.hat);g.restore()},{rot:q})}
const OLD=()=>GREY.hat;
function stoneAbove(x,y,t,{master=true,book=0}={}){put(x,y,1,()=>{const p=g2(0,0,40,38);g.fillStyle='#8c9a94';g.fill(p);line(p,INK,2);oval(-6,-5,30,27,'#a3afa6');g.globalAlpha*=.4;line('M-24 14Q-8 24 14 20M10 -26Q24 -20 28 -6',INK,1.200);g.globalAlpha/=.4;
  if(master){const b=g2(0,0,17,22);g.fillStyle=GREY.robe;g.fill(b);line(b,INK,1.700);sleeve([4,-15],[17,-6],GREY.robe);sleeve([4,15],[17,6],GREY.robe);cap(22,OLD())}
  put(master?28:-8,master?-18:-16,1,()=>{disc(0,0,8.500,INK);disc(0,0,7.300,WHITE);disc(0,0,5.200,'#8a5d2a');oval(-1.500,-1.500,2,1.200,'#d9b27a');for(let j=0;j<3;j++){const p=(t*.32+j/3)%1;g.save();g.globalAlpha*=(1-p)*.5*Math.min(1,p*5);disc(Math.sin(t+j*2)*5-p*16,-p*30,3+p*11,'#ffffff');g.restore()}})})}

const ROW=[[-196,-8],[-150,-8],[-104,-8],[-218,14],[-172,14],[-126,14]];
const sweep=t=>{const q=Math.sin(t*4.200);return{broom:-.5+q*.42,arm:[15+q*2.500,-25],rot:q*.035}};
const oldMan=(x,y,k,o={})=>{oval(x+6,y+2,44,7,'#2a1c1040');put(x,y+4,1.150,seat);put(x-4,y-32,k,()=>{ops(P.master);if(o.snow)fade(o.snow,()=>fill('M-16 -50Q-8 -58 -3 -64Q0 -72 4 -64Q9 -57 17 -50Q9 -53 5 -48.500Q0 -52 -6 -48.500Q-10 -53 -16 -50Z',WHITE));o.on?.()},{flip:-1,rot:o.rot||0})};
const under=(x,y,r)=>oval(x+5,y+2,r,r*.17,'#2a1c1048');

/* ================= the pictures ================= */
const DAWN={top:'#6f9aa3',low:'#f8d89b',mist:'#f7e2b6',ink:'#1f3640',sunc:'#ff9d52',sun:[.30,.60,.085,.95],rays:.75,haze:.9,rim:[.95,.55,.24,3]},SNOW={top:'#93a9b4',low:'#e4e6df',mist:'#eef0ea',ink:'#33454f',sunc:'#ffe9c9',sun:[.30,.64,.07,.35],rays:.1,haze:1.300,rim:[.35,.36,.36,3]},BLOOM={top:'#8fb9b4',low:'#fbe3c8',mist:'#fbe9d6',ink:'#2c4a48',sunc:'#ffc08a',sun:[.30,.66,.075,.8],rays:.55,haze:1,rim:[.75,.5,.36,3]},TIMES=[DAWN,SNOW,BLOOM];
const veil=(t,at,c,half=.42)=>{const k=1-Math.abs(t-at)/half;if(k>0)U.veil=[...Film.rgb(c),ease(cl(k))]};
const RING=()=>tall?Math.min(.27,w/h*.37):.27,RY=.53;

/* one stroke, and that is a zero */
function zero(t){const r=RING();U.land=0;U.ring=[0,RY,r,ease(on(t,.500,2.800))];U.vig=.5;
  const a=span(t,2.900,6,.6);const z=r*h*.30;fade(a,()=>{text('Chapter',w/2,h*(1-RY)-z*.55,z,INK,BOKU);text('zero',w/2,h*(1-RY)+z*.55,z,INK,BOKU)})}
/* the same ring, from right above: somebody has swept it */
function fromAbove(t){const r=RING(),z0=r*h/(88*s),k=ease(tall?on(t,.700,4.400):on(t,1.600,7)),z1=tall?.74:.86;view(mix(0,tall?10:78,k),mix(0,tall?-205:-24,k),z0*(z1/z0)**k,mix(1-RY,tall?.52:.5,k));U.land=0;U.ring=[toX(px(0)),toY(py(0)),88*s*cam.z/h,1];U.over=1-ease(on(t,1.300,2.900));U.vig=.6;U.wob=1.500;U.rim=[0,0,0,2];
  const open=ease(on(t,0,1.600)),turn=mix(0,tall?.05:-.10,k);
  g.save();world(()=>{g.rotate(turn);lay(S.court,-COURT/2,-COURT/2);const hit=punch(t),M=tall?[-20,-215]:[-250,-128],ps=[];for(let i=0;i<(tall?4:5);i++)for(let j=0;j<4;j++)ps.push(tall?[-130+i*82,-330-j*66+(i%2)*8]:[196+i*74,-142+j*78+(i%2)*10]);
    const at=mix(.90,.985,on(t,0,7.700)),an=(at-.035)*TAU,hx=Math.sin(an)*88,hy=-Math.cos(an)*88,face=an,SH=.95,L=1.550;
    shadows(()=>{ps.forEach(([x,y],k)=>lying(x,y,SH,L,()=>pupil(0,0,1.150,k,hit,t)));lying(hx,hy,SH,L,()=>hero(0,0,1.150,t,{...sweep(t),wind:.5}));lying(...M,SH,L,()=>put(0,0,1.150,()=>{oval(0,-6,34,14,INK);g.translate(0,-14);ops(P.master)}))},'#1d2a3a',.32);
    ps.forEach(([x,y],k)=>above(x,y,tall?Math.PI/2+.05:Math.PI+.05,k,hit));stoneAbove(...M,t);for(let q=0;q<9;q++)leafy(hx+Math.cos(face)*52+rnd(q)*24-12,hy+Math.sin(face)*52+rnd(q+5)*24-12,6,q+Math.sin(t*4.200+q)*.5,LEAF[0][1+q%3]);heroAbove(hx,hy,face,t,{broom:t*4.200});
    g.save();g.translate(tall?-302:-478,tall?-395:-372);g.rotate(Math.sin(t*.8)*.015);fade(.3,()=>{g.save();g.globalCompositeOperation='multiply';lay(S.crown,-190,-250,450,450);g.restore()});lay(S.crown,-230,-230,460,460);g.restore()});
  air(t,0,16);
  // it opens from within the ring, like water that finds its way into paper
  if(open<1){const X=w/2,Y=h*(1-RY),R=open*Math.hypot(w,h)*.75;g.globalCompositeOperation='destination-in';const q=g.createRadialGradient(X,Y,R*.55,X,Y,R+1);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,w,h)}g.restore();if(t>7.300)veil(t+B,C,'#f0ead8')}

/* the same question, all year long */
// mountains from the same rock as the last shot, pale, for behind the yard. As long as the picture is not there, the old ones are painted
// a picture is fetched by the page itself: then the graphics card may have it, also where the page stands in a frame. From a disk nothing can be fetched, and the painted things stay
const got=(name,then)=>{const i=new Image();i.onload=()=>{URL.revokeObjectURL(i.src);then?.()};if(/^http/.test(location.protocol))fetch(name).then(q=>q.ok?q.blob():Promise.reject()).then(b=>i.src=URL.createObjectURL(b)).catch(()=>{});return i};
const BACKS={},back_=n=>BACKS[n+tall]||=got(`back-${n}${tall?'-tall':''}.jpg`),behind=(n,x=0,y=0,z=1)=>{const i=back_(n);if(i.complete&&i.naturalWidth)Object.assign(U,{show:i,at:[x,y,z],between:.55})};
function seasons(t){const cut=[3.300,6.300],se=t<cut[0]?0:t<cut[1]?1:2,u=se?t-cut[se-1]:t,len=[3.300,3,3][se];Object.assign(U,TIMES[se]);U.fore=.35;if(se)behind(['','snow','spring'][se],mix(-.12,.12,t/9.300));
  view(mix(-26,tall?24:18,ease(t/9.300)),tall?-40:-34,mix(1,1.100,t/9.300),tall?.76:.83);U.cam=[t*.012,.0,1+.012*t];U.tall=.55;
  const q=u/len,ask=q>.07&&q<.42,H0=tall?-62:-40,T=tall?120:176;
  terrace(t,se,{back:()=>{if(se!==1||1)for(let k=0;k<(tall?3:6);k++){const[x,y]=ROW[k];under(x-50,y,18);pupil(x-(tall?-30:50),y,1.350,k,punch(t),t)}}});
  world(()=>{const sigh=q>.40&&q<.56?.05:0;oldMan(T,10,2,{rot:sigh,snow:se===1?1:0,on:()=>{if(se===2)put(3,-63,.42,()=>{g.translate(0,Math.sin(t*7)>.6?-3:0);shape('M-12 0Q-14 -14 0 -15Q12 -14 14 -2Q4 6 -12 0Z','#1c6a94',2.400);disc(10,-14,7.500,INK);disc(10,-14,6,'#2f86b5');disc(12,-15,1.500,INK);shape('M16 -15L23 -13L16 -11Z',GOLD,1.400);line('M-12 -4L-24 -9',INK,4)})}});
    under(H0,18,36);hero(H0,18,2.200,t,{...(ask?{broom:-.12,arm:[15,-27],rot:.05}:sweep(t)),wind:se===1?.9:.45,snow:se===1?1:0});});
  air(t,se,se===1?90:34);nearLeaves(t,se===1?.55:.8);
  world(()=>{speech(['Tell me the secret of kung\u00a0fu!','Tell me the secret of kung\u00a0fu!','Tell me!'][se],H0+16,-128,on(q,.08,.14)*(q<.94?1:0),{side:tall?-.35:se<2?-.48:-1});speech(['First the floor.','First the floor.','The floor.'][se],T-14,tall?-176:-150,on(q,.42,.48)*(q<.96?1:0),{side:tall?-1:-.3})});
  // the broom sweeps the season away, from the left to the right
  for(const[i,c]of[[0,'#e4eaec'],[1,'#f3dcd6']])if(Math.abs(t-cut[i])<.42){veil(t,cut[i],c);U.wipe=t<cut[i]?1:-1}veil(t,0,'#f0ead8')}

/* it rains paper. We look straight up */
function paperRain(t){Object.assign(U,{top:'#9cc3bf',low:'#fbe6c4',mist:'#fdf0dc',sunc:'#ffd9a0',sun:[0,.60,.12,1],rays:.8,far:1.100,haze:0,vig:.45,rim:[.9,.7,.4,4]});U.cam=[0,.1,1];
  const X=w/2,Y=h*.40,all=[];for(let k=0;k<270;k++){const sp=.16+.10*rnd(k),b=rnd(k+4)*4.900-2.900,p=(t-b)*sp*1.900;if(p<0||p>1)continue;const z=1/mix(5,.40,p**.85),a=rnd(k+1)*TAU,d=.15+2.300*Math.sqrt(rnd(k+2));all.push([z,X+Math.cos(a)*d*Math.max(w,h)*.5*z,Y+Math.sin(a)*d*Math.max(w*.7,h)*.6*z+p*p*h*.10,k,p])}all.sort((a,b)=>a[0]-b[0]);
  for(const[z,x,y,k,p]of all){g.save();g.translate(x,y);g.rotate(k+Math.sin(t*1.200+k)*.6);const c=Math.cos(t*2.200+k*1.700),q=h*.105*z;g.scale(1,.22+.78*Math.abs(c));g.globalAlpha=cl(p*6)*cl(z*2.600);if(z>.45)lay(S.flyer,-q,-q*1.375,q*2,q*2.750);else{g.fillStyle='#fff8e6';g.fillRect(-q,-q*1.375,q*2,q*2.750);disc(0,-q*.6,q*.42,RED)}if(c<0){g.fillStyle='#5a4a3066';g.fillRect(-q,-q*1.375,q*2,q*2.750)}g.restore()}
  // two of them sweep past, right before the eye
  for(const[a,x0,x1,r]of[[.150,-.25,1.300,.5],[.700,1.250,-.35,-.7]]){const p=on(t,a,a+.850);if(p>0&&p<1){const q=h*.36;g.save();g.translate(mix(x0,x1,p)*w,h*(.30+.42*p));g.rotate(r+p*1.600*Math.sign(r));g.scale(1,.45+.4*Math.sin(p*5));g.globalAlpha=.94;lay(S.flyer,-q,-q*1.375,q*2,q*2.750);g.restore()}}
  // one of them comes right to us
  const k=on(t,1.700,2.700);if(k>0){const e=out(k),S0=Math.min(h*.94,w*1.240),q=mix(.05,1,e)*(1+.05*on(t,2.700,5.100));fade(on(t,2.300,2.900)*.42,()=>{g.fillStyle='#1b2a33';g.fillRect(0,0,w,h)});g.save();g.translate(mix(w*.60,w*.5,e),mix(h*.25,h*.5,e)+Math.sin(t*2)*h*.006);g.rotate(mix(-2.600,-.035,e)+Math.sin(t*1.600)*.012);g.scale(q,q*mix(.3,1,ease(k)));const W0=S0*320/440;g.fillStyle='#0b223055';g.fillRect(-W0/2+S0*.02,-S0/2+S0*.025,W0,S0);lay(S.flyer,-W0/2,-S0/2,W0,S0);const b=g.createLinearGradient(-W0/2,-S0/2,W0/2,S0/2);b.addColorStop(0,'#fff6');b.addColorStop(.35,'#fff0');b.addColorStop(.7,'#0000');b.addColorStop(1,'#0002');g.fillStyle=b;g.fillRect(-W0/2,-S0/2,W0,S0);
    // the small print, and it is stamped on last
    const m=on(t,3.900,4.050);if(m>0){const z=S0/440;g.save();g.translate(W0*.02,S0*.405);g.rotate(-.07);const e=mix(2.600,1,out(m));g.scale(e*z,e*z);g.globalAlpha=m*.93;g.strokeStyle='#c22a1c';g.lineWidth=3.200;g.strokeRect(-141,-20,282,40);g.lineWidth=1.200;g.strokeRect(-136,-15,272,30);text('Landing sold separately.',0,1.500,23.500,'#c22a1c',SANS);g.restore()}g.restore()}
  veil(t+D,E,'#fff6e0',.3)}

/* and the sheet unfolds, and has a hat on */
function quickly(t){Object.assign(U,BLOOM);U.fore=.3;U.tall=.55;behind('spring',mix(-.12,.12,t/9.600));const push=ease(on(t,0,9.600));view(mix(tall?20:30,tall?30:44,push),tall?-40:-34,mix(1.100,1,push),tall?.76:.83);U.cam=[.10,0,1.100];const Q=tall?60:66,T=tall?178:226,up=on(t,.250,.750),n=tall?5:7,H0=tall?-92:-104;
  terrace(t,2);world(()=>{oldMan(T,10,2,{rot:t>.8&&t<7.5?.03:0});
    under(Q,8,52);for(let k=0;k<5;k++)put(Q+(k%2?6:-5)+(k%3)*2,9-k*8.500,1,()=>shape('M-32 -8H32V0H-32Z',['#fffaf0','#c9392b','#f3e4c0'][k%3],1.500));
    if(up>0){const say=t>.950&&t<3.200,end=ease(on(t,7.450,7.700)),turn=t<5?-Math.cos(on(t,4.250,4.430)*Math.PI):Math.cos(on(t,6.700,6.880)*Math.PI);put(Q,-34,1,()=>{g.scale(mix(.3,1,out(up)),mix(.04,1,back(up)));quickbrush(0,0,2.450,t,{flip:Math.abs(turn)<.12?.12:turn,fan:ease(on(t,.800,.980))*(1-end),cover:say?.0+ease(on(t,2.900,3.200)):t>3.200?1-end:0,nod:say?.35*Math.sin(t*9)*Math.sin(t*3):end*.5,bow:end*(.62+.10*Math.exp(-Math.max(0,t-7.800)*5)*Math.sin(Math.max(0,t-7.800)*16)+.04*Math.sin(t*2)),wind:mix(1.300,.55,on(t,.4,2))})})}
    if(up<1)lay(S.flyer,Q-34,-130-70*(1-up),68,94*(1-up*.8));
    for(let k=0;k<n;k++){const go=1.300+k*.11,x0=-420-k*36,x1=Q-96+rnd(k+3)*150,a=out(on(t,go,go+1.500)),lv=4.700+k*.09,b=on(t,lv,lv+2.100)**1.500,X=mix(mix(x0,x1,a),x1+900,b),y=1+(k%3)*7,hop=a>=1&&!b?Math.abs(Math.sin(t*9+k*2))*18:0;if(t<go||b>=1)continue;under(X,y,24);pupil(X,y-hop,1.850,k,'run',t,{sheet:t>4.100})}
    if(t>1.300&&t<7.200)for(let k=0;k<22;k++){const p=(t*1.100+rnd(k))%1;fade((1-p)*.45*span(t,1.300,7.200,.5),()=>disc(mix(-260,300,rnd(k+2))+p*46,14-p*30,7+p*16,'#f6e8c6'))}
    const run=ease(on(t,6.800,7.500)),spin=on(t,1.900,2.900);under(mix(H0,Q-70,run),20,36);
    if(t<6.800)hero(H0,20,2.200,t,spin>0&&spin<1?{broom:-.4+spin*TAU*2,arm:[15,-26],flip:Math.cos(spin*TAU*2)>0?1:-1,wind:1}:t<1.900||t>4.900?sweep(t*(t>4.900?1.500:.7)):{broom:-.12,arm:[15,-27],rot:.03});else hero(mix(H0,Q-70,run),20,2.200,t,{legs:run<1?t*17:null,rot:run<1?.12:0,arm:run<1?[17,-28]:[17,-33],wind:1,tilt:t>7.900?-.16*Math.exp(-(t-7.900)*4)*Math.cos((t-7.900)*17):0});
    // the broom takes its time to fall over
    if(t>=6.800){const q=on(t,6.800,7.250),e=q*q;put(H0+33,19,2.200,()=>{g.rotate(mix(-.12,-1.500,e)+(q>=1?.10*Math.exp(-(t-7.250)*9)*Math.abs(Math.sin((t-7.250)*18)):0));g.translate(0,-37);line('M0 -30V22','#5f3d1c',3.200);line('M-.6 -30V22','#a9773c',1.200);fill('M-2.500 20H2.500L10 37Q0 33 -10 37Z','#c9973f');line('M-2 22L-6 35M-1 22L-2.500 35M0 22V34.500M1 22L3 35M2 22L6.500 35','#7a4a22',.9);line('M-3.500 22H3.500M-4 25H4',look.scarf,1.800)})}
    if(t>4.700&&t<6.850){const p=on(t,6,6.700);leafy(H0+58+p*110,16-Math.sin(p*3)*50,9,p*9+t,'#c4502a')}});
  air(t,2,30);nearLeaves(t,.7);const v=seen();for(let k=0;k<22;k++){const p=(t*(.13+.09*rnd(k))+rnd(k+3))%1;if(t-p/(.13+.09*rnd(k))>4.300||p>.58&&Math.abs(rnd(k+5)-.62)<.26)continue;const z=.7+1.600*rnd(k+6);g.save();g.translate(rnd(k+5)*w+Math.sin(t*1.500+k)*30*s,mix(-.15,1.150,p)*h);g.rotate(Math.sin(t*1.700+k)*.7+k);g.scale(s*z,s*z*(.25+.75*Math.abs(Math.cos(t*2.300+k))));lay(S.flyer,-10,-14,20,28);g.restore()}
  world(()=>{speech('Why think, when you can copy?',Q-6,-196,on(t,.950,1.200)*(t<4.200?1:0),{side:tall?-.8:-.2,size:21,wide:260});speech('Just this one leaf...',H0+14,-126,on(t,4.700,4.900)*(t<6.850?1:0),{side:tall?.3:-1});speech('Sold out, esteemed host!',Q-24,-176,on(t,7.600,7.750),{side:tall?-.8:-.2,size:21})});
  veil(t,0,'#fff6e0',.3)}

/* first the day on which everything works, and then the one after it */
const SKY={top:'#23465e',low:'#f3a550',mist:'#fbd9a2',ink:'#3a4256',sunc:'#ffd183',sun:[0,.56,.27,1.150],sea:1,rays:.95,rim:[1.150,.72,.30,4]},WRONG={top:'#07131f',low:'#3b5b66',mist:'#90a7a6',ink:'#0e2230',sunc:'#dbe8dc',sun:[0,.60,.25,.55],sea:1,rays:.25,rim:[.62,.74,.76,4]};
// where they hang, far enough from each other
const HANG=[[[.07,.20],[.09,.62],0,[.31,.13],[.40,.34],0,[.50,.11],[.62,.24],[.93,.15],0,[.94,.60],[.29,.64],[.55,.52],[.83,.13],[.42,.60]],[[.13,.10],[.12,.60],0,[.44,.17],[.88,.50],0,[.90,.13],[.16,.27],[.46,.50],0,[.60,.07]]];
const TALK=[[2,[.17,.44,1.200],[.24,.40,1]],[5,[.80,.40,1.350],[.72,.27,1.100]],[9,[.66,.62,1],[.74,.56,.9]]];
function flight(t){const bad=ease(on(t,4.200,4.900)),air_=Math.min(t,4.200);for(const k of['top','low','mist','ink','sunc'])U[k]=hue(SKY[k],WRONG[k],bad);U.sun=SKY.sun.map((v,i)=>mix(v,WRONG.sun[i],bad));if(tall)U.sun[2]*=.72;U.rim=SKY.rim.map((v,i)=>mix(v,WRONG.rim[i],bad));U.sea=1;U.far=1.100;U.rays=mix(.95,.25,bad);U.day=1-bad;U.fore=.15;U.vig=.5;U.cam=[mix(t*.10,.6,on(t,4.200,8)),mix(-.05,.06,out(on(t,0,3))),1];
  const X=w/2,Y=h*.42,N=tall?11:15,all=[];
  for(let k=0;k<N;k++){const p=((air_*(.22+.04*rnd(k))+(k*.618%1)*1.300)%1.300),z=mix(3.400,.20,out(cl(p/1.200))),from=-1.150+.75*rnd(k+5),fx=X+from*w*.42*z+(1-z/3.400)*(rnd(k+8)-.35)*w*.62,fy=Y+(.42+.4*rnd(k+6))*h*.34*z-(1-z/3.400)*rnd(k+7)*h*.26-Math.sin(p*3+k)*h*.03+(t>4.200?Math.sin((t-4.200)*30)*2*s*Math.exp(-(t-4.200)*4):0);
    // later, everybody hangs where the move has left them
    const who=TALK.findIndex(q=>q[0]===k),me=TALK[who]?.[tall?2:1],z2=me?me[2]:.34+.85*rnd(k+31),hang=(tall?HANG[1]:HANG[0])[k]||[.5,.1],hx=w*(me?me[0]:hang[0])+Math.sin(t*.8+k*2)*10*s,hy=h*(me?me[1]:hang[1])+Math.sin(t*1.200+k)*9*s,q=ease(on(t,4.600+rnd(k)*.4,5.700+rnd(k)*.6));all.push([mix(z,z2,q),mix(fx,hx,q),mix(fy,hy,q),k,q,p])}
  all.sort((a,b)=>a[0]-b[0]);for(const[z,x,y,k,q,p]of all){const m=cl(1-z*1.300)*.62;g.save();if(q<1&&z>.3)fade((1-q)*.5*(1-on(t,4.200,4.500)),()=>{const L=150*s*z,G0=g.createLinearGradient(x-L,y+L*.42,x,y);G0.addColorStop(0,'#fff3c800');G0.addColorStop(1,'#fff3c8');g.strokeStyle=G0;g.lineCap='round';for(let j=0;j<3;j++){g.lineWidth=(1.500+j)*s*z*.7;g.beginPath();g.moveTo(x-L,y+L*.42+(j-1)*13*s*z);g.lineTo(x-20*s*z,y+(j-1)*13*s*z);g.stroke()}});
    pupil(x,y,1.500*s*z,k,'fly',t*(1+q*1.500),{flip:q>.5&&k%3===0?-1:1,rot:mix(-.34+Math.sin(t*3+k)*.10,-.34+(t-4.600)*(k%2?.9:-1.100)*(.6+rnd(k))+k*1.300,q),a:1-m*.55});g.restore()}
  // a roof, a broom, and the only one who has not read the manual
  view(0,-150,1,.5);const hy=h*.985;g.save();g.translate(w/2,hy);g.scale(s,s);const W=tall?150:230;
  roofTop(W,bad);const FISH=t>8&&t<11.600;
  hero(tall?-6:-20,-42,1.900,t,{broom:FISH?-2.350:-.12,arm:FISH?[12,-46]:[15,-27],rot:FISH?Math.sin(t*9)*.05:-.07,tilt:t>12.600?.20*Math.exp(-(t-12.600)*4)*Math.cos((t-12.600)*18):0,wind:mix(1,.35,bad),tail:44});
  // one shoe comes down after all
  if(t>11.900){const X=tall?-6:-20,p=on(t,11.900,12.600),q=on(t,12.600,13.200),y=p<1?mix(-460,-166,p*p):mix(-166,-46,q*q)-Math.sin(q*Math.PI)*34,x=p<1?X+4:X+4+q*74;g.save();g.translate(x,y);g.rotate(p<1?p*9:9+q*6.850);g.scale(2,2);shape('M-9 -4Q-10 5 0 5H10Q13 0 6 -2L2 -6Z','#c9392b',1.300);line('M-8 3.500H11','#fffaf0',1.500);g.restore()}g.restore();
  const b=[[7.300,9.800,()=>'Which page is the landing on?',1],[9.900,12.300,()=>'There is only one page!',2]];for(const[a,z,f,i]of b)if(t>a&&t<z){const[,l,p]=TALK[i],[x,y,q]=tall?p:l;g.save();g.translate(w*x+Math.sin(t*.8+TALK[i][0]*2)*10*s,h*y+Math.sin(t*1.200+TALK[i][0])*9*s-46*s*q);g.scale(s,s);speechAt(f(),on(t,a,a+.2),x>.5?-.5:.3,w*x);g.restore()}
  if(t<.3)U.veil=[...Film.rgb('#fff3cc'),1.150*(1-ease(on(t,0,.3)))];veil(t+F,G,'#d9dfd2',.6)}
// speech at a place of the screen, and not of the world
function speechAt(q,k,side,X){const keep=cam;cam={x:0,y:0,z:1};const v=seen;speech(q,0,0,k,{side,near:X});cam=keep}

/* the yard once more, from above. It has never been so large */
function gone(t){const k=ease(on(t,1.500,4.200)),M=[-250,-128],z1=h<460?4:3.100;view(mix(tall?-150:-90,M[0]+(tall?0:4),k),mix(tall?-40:-46,M[1]+2,k),(tall?.80:.95)*(z1/(tall?.80:.95))**k,.5);U.land=0;U.vig=.56;U.mute=.22;U.wob=1.200;U.fore=.0;
  world(()=>{g.rotate(0);lay(S.after,-COURT/2,-COURT/2);const e=out(on(t,0,2.700)),hx=mix(tall?-150:60,M[0]+(tall?48:58),e),hy=mix(tall?250:190,M[1]+40,e),q=Math.atan2(M[1]-hy,M[0]-hx),SH=1.050;
    shadows(()=>{lying(hx,hy,SH,2,()=>hero(0,0,1.150,t,{legs:e<1?t*10:null,wind:.3}));lying(...M,SH,1,()=>oval(0,-8,38,30,INK))},'#24323a',.32);stoneAbove(...M,t,{master:false});
    put(M[0]+10,M[1]+4,1,()=>{g.rotate(-.12);fade(.35,()=>{g.fillStyle=INK;g.fillRect(-9,-18,28,38)});shape('M-12 -20H13V17H-12Z','#a4231a',1.300);line('M-9.500 -17.500H10.500V14.500H-9.500Z',GOLD,.6);shape('M3 -15H9V6H3Z','#fbeecb',.7);[...'天下第一秘笈'].forEach((c,i)=>text(c,6,-12.800+i*3.350,3.500,INK))});
    put(M[0]-6,M[1]+21,1,()=>{g.rotate(.07);fade(.3,()=>{g.fillStyle=INK;g.fillRect(-30,-5,64,17)});shape('M-33 -7.500H33V8.500H-33Z','#fffaf0',.8);text('See you at the summit.',0,.8,5.300,INK,BOKU)});
    heroAbove(hx,hy,q,t,{legs:e<1?t*10:null,sweep:false})});
  for(let k=0;k<5;k++){const p=(t*.06+rnd(k+2))%1;leafy(mix(-.1,1.100,p)*w,h*(rnd(k)+.1*Math.sin(t+k)),7*s,t+k,LEAF[0][1+k%3])}veil(t,0,'#d9dfd2',.6)}

/* the greatest manual in the world */
const sleeveBig=(m)=>{g.save();g.scale(m,1);shape('M380 300Q270 236 214 196Q150 150 116 92L158 60Q204 104 268 128Q350 158 470 190V300Z','#fdf5df',3);line('M124 98L162 66',look.scarf,7);shape('M126 88Q100 78 92 54Q88 40 100 38Q104 26 116 30Q124 20 134 30Q146 26 148 40Q160 52 152 70Z','#eec093',2.600);line('M100 40Q108 52 112 58M116 31Q122 44 126 50M134 31Q137 42 139 48',INK,1.700);g.restore()};
const PRESS='#c24a35';   // the red lines of the empty pages
// ruled: with those lines
function openBook(o,turn,lit,ruled){const W0=136,Hh=178,T0=-Hh/2;const cover=k=>{g.save();g.scale(k,1);shape(`M0 ${T0-5}H${W0+7}V${Hh/2+5}H0Z`,'#a4231a',3);if(k>0){g.save();g.globalAlpha*=.22;for(let i=0;i<8;i++)for(let j=0;j<10;j++)line(`M${9+i*17} ${T0+9+j*17}l6 -6l6 6l-6 6z`,'#ffd98a',1);g.restore();line(`M9 ${T0+4}H${W0-2}V${Hh/2-4}H9Z`,GOLD,2.400);line(`M13 ${T0+8}H${W0-6}V${Hh/2-8}H13Z`,GOLD,.9);shape(`M${W0-52} ${T0+16}H${W0-16}V${T0+136}H${W0-52}Z`,'#fbeecb',1.800);[...'天下第一秘笈'].forEach((z,i)=>text(z,W0-34,T0+28+i*19.200,20,INK));['The','Greatest','Manual','in the','World'].forEach((z,i)=>text(z,47,T0+66+i*17,13.500,'#f6d58c',BOKU))}g.restore()};
  const page=(k,bow=0)=>{g.save();const X=x=>x*k;const d=`M0 ${T0+3}C${X(W0*.28)} ${T0-9-bow} ${X(W0*.7)} ${T0-5-bow} ${X(W0)} ${T0+2-bow*.7}V${Hh/2-4-bow*.7}C${X(W0*.7)} ${Hh/2-12-bow} ${X(W0*.28)} ${Hh/2-14-bow} 0 ${Hh/2-3}Z`;const q=g.createLinearGradient(0,0,X(W0)||1,0);q.addColorStop(0,lit?'#e8c98a':'#c9b88f');q.addColorStop(.16,lit?'#fff0c4':'#f1e6cb');q.addColorStop(1,lit?'#fff6dc':'#fbf3de');fill(d,q);if(lit){const e=g.createRadialGradient(0,-10,8,0,-10,150);e.addColorStop(0,'#ffffff');e.addColorStop(.45,'#fff3b8');e.addColorStop(1,'#ffc95ccc');fill(d,e)}if(ruled&&Math.abs(k)>.12)fade(lit?.55:1,()=>{for(const[a,l]of[[10,2.600],[15,1]])line(`M${X(a)} ${T0+a+2-bow*.15}C${X(38)} ${T0+a-9-bow} ${X(95)} ${T0+a-6-bow} ${X(136-a)} ${T0+a+1-bow*.7}V${85-a-bow*.7}C${X(95)} ${77-a-bow} ${X(38)} ${75-a-bow} ${X(a)} ${86-a-bow*.15}Z`,PRESS,l)});line(d,lit?'#b9781f':INK,1.900);g.restore()};
  g.save();g.translate(-W0/2*(1-o),0);if(o<=0){shape(`M5 ${T0+2}H${W0+13}V${Hh/2+12}H5Z`,'#5a160f',2.400);cover(1)}else{shape(`M-3 ${T0-5}H${W0+8}V${Hh/2+6}H-3Z`,'#7a1a12',2.800);if(o>.5)cover(-(o*2-1));for(let j=3;j>0;j--){g.save();g.translate(j*1.600,j*1.600);page(1);g.restore()}page(1);if(o>.5&&turn>0){for(let j=2;j>0;j--){g.save();g.translate(-j*1.500,j*1.500);page(-1);g.restore()}page(-1)}else if(o>.5)page(-(o*2-1));if(o<=.5)cover(1-o*2);if(turn>0){const k=turn%1;if(k>.01&&Math.abs(k-.5)>.03)page(Math.cos(k*Math.PI),Math.sin(k*Math.PI)*22);if(turn>2){const j=(turn+.4)%1;if(Math.abs(j-.5)>.03)page(Math.cos(j*Math.PI),Math.sin(j*Math.PI)*22)}}line(`M0 ${T0+3}V${Hh/2-3}`,INK,1.800)}g.restore()}
// the two hands at the lower corners of the book. o: how far it is open
const holding=(t,o,still=0)=>{for(const m of[-1,1]){const e=m>0?mix(68,136,o):o>.5?mix(34,136,o*2-1):mix(68,34,o*2);g.save();g.translate(m*(e-108),18+Math.sin(t*2.100+m)*(1-still));sleeveBig(m);g.restore()}};
/* From the scream into the mountain, in one breath. The eye goes nearer all the time, first slowly, then faster, and never stops: when it is right over the page the ink opens there, and the film goes on with the same speed.
   Nobody turns the book round for us: hands would have to cross for that, and it never looked right. The pages look at the hero all the time, so at SEE we look at them with the hero's eyes, over the same two hands as before.
   The moth, the only thing that was in the book, leads us there: it flies round the hat, the hat follows it, and it comes down over the open pages, on to the right one, and shuts its wings. What is left of it then is one black stroke.
   The film itself stands still from .5 to 1.4 s after the ink has fallen: so the eye must still be going nearer then, or the picture seems to be stuck.
   PUSH: from, fastest, the film alone. near: how far the eye is on its way, 0 to 1, in logarithms. It moves already when we come */
const SEE=10.450,PUSH=[SEE,I-H,I-H+2.300],PAGE=[3.900*(6+72*.17),40-3.900*25],LEAF_=3.900*.17,BOOK=[3.900*6,40-3.900*22],near=t=>{const[a,b,c]=PUSH,x=on(t,a,b),y=on(t,b,c),v=.16,A=(b-a)*(v+(1-v)/3),B=(c-b)/2;return((b-a)*(v*x+(1-v)*x**3/3)+(c-b)*(y-y**3+y**4/2))/(A+B)};
// where the ink of the film begins, from its middle, in heights of the film; and how the stroke lies
const SPOT=[[.151,-.013,.750],[.040,.028,-.500]];
// the middle of the page is open: there one sees the paper of the film, and later its ink. The opening has no edge
let HOLE=null;const hole=()=>{if(HOLE)return HOLE;const n=64,c=HOLE=cloth(n,n),q=c.getContext('2d'),d=q.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const e=v=>sm(0,.22,Math.min(v+.5,n-.5-v)/n);d.data[(y*n+x)*4+3]=255*e(x)*e(y)}q.putImageData(d,0,0);return c};
// the hero with the book, from the moth on. t: seconds since the scene with the book began. Gives how large the film is by now, and where its middle lies
function reading(t,inked=false){early();const cry=t>8.500,q=cry?t-8.500:0,sh=cry?Math.max(0,1-q*1.300):0,shake=t>6.800&&t<8,eyes=t>=SEE,k=near(t);
  view(Math.sin(t*70)*6*sh,-88+Math.cos(t*83)*5*sh,(tall?1.050:1.250)*(cry?mix(1.180,1.020,out(on(q,0,.5))):mix(1,1.080,on(t,0,1.900)))*(1+.05*on(t,9.200,SEE)**2),.60);
  const zh=cam.z;if(eyes)view(BOOK[0],BOOK[1]-10*LEAF_,(tall?1.140:1.600)/LEAF_,.50);
  const z0=cam.z,z1=Math.max(w/66,h/84)/s/LEAF_,F=Math.max(h,w/(high()?2/3:2)),S=(z0/z1)**(1-k),e=1-ease(on(t,PUSH[0],PUSH[1]+.3)),[X0,Y0]=PAGE;
  if(eyes){const z=z1*S;view(X0-(X0-cam.x)*e*z0/z,Y0-(Y0-cam.y)*e*z0/z,z,.50)}
  PEN=(cam.z/z0)**-.55*(eyes?LEAF_**.55:1);const bare=ease(on(t,11.300,12.500)),go=on(t,10.500,12.700);U.vig=mix(.6,.35,go);U.mute=.18*(1-go);U.fore=.25*(1-go);if(bare>0)U.land=1-bare;
  U.heart=eyes?[0,.5]:[toX(px(8)),toY(py(-52))];const a=SPOT[+high()],LX=X0+a[0]*F/s/z1,LY=Y0+a[1]*F/s/z1;
  const hop=cry?Math.max(0,Math.sin(on(q,0,.62)*Math.PI))*5:0,jig=shake?Math.sin(t*34)*5:0;
  // the moth. First out of the book and up; then round the hat, behind it, and down on to the page
  const wing=(x,y,k,f,a=0,o=1,wet=0,big=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);if(o>0)fade(o,()=>{g.save();g.scale(big,big);for(const m of[-1,1])shape(`M0 0L${10*m*f} -8L${8*m*f} 4Z`,'#f3ecd8',.9);g.restore()});line(`M0 -4V5`,wet?'#10181c':INK,mix(2.200,4.600/PEN,wet));g.restore()};
  const m=on(t,7.300,8.900),free=[mix(60,tall?96:132,ease(m))+Math.sin(t*3)*20*m,mix(-50,-150,ease(m))+Math.sin(t*4.300)*12],way=[[9.300,tall?92:124,-168],[9.850,38,-222],[10.400,-62,-190],[10.900,tall?-78:-92,-112]],
    // the same place of the window, seen from the other side: there it goes on, over the empty pages
    here=([x,y])=>[BOOK[0]+x*zh/z0,BOOK[1]-10*LEAF_+((y+88)*zh+.1*h/s)/z0];
  const along=(t,way)=>{let i=0;while(i<way.length-2&&t>way[i+1][0])i++;const A=way[i],B=way[i+1],P=way[i-1]||A,N=way[i+2]||B,d=B[0]-A[0],u=cl((t-A[0])/d),v=j=>{const a=i?(B[j]-P[j])/(B[0]-P[0]):0,b=way[i+2]?(N[j]-A[j])/(N[0]-A[0]):0;return A[j]*(2*u**3-3*u*u+1)+a*d*(u**3-2*u*u+u)+B[j]*(3*u*u-2*u**3)+b*d*(u**3-u*u)};return[v(1),v(2)]};
  if(eyes){const p=here(along(SEE,way)),q=here(along(SEE+.1,way));way.splice(0,way.length,[SEE-.1,2*p[0]-q[0],2*p[1]-q[1]],[SEE,...p],[10.780,-24,-34],[11.120,26,-20],[11.480,88,-34],[11.800,104,-84],[12.080,LX+11,LY-17],[12.340,LX,LY])}
  const back_side=t>9.700&&t<10.750&&!eyes,fly=()=>{if(t<=7.300)return;const j=ease(on(t,8.900,9.500)),A=along(Math.max(t,9.300),way),B=along(Math.max(t,9.300)+.03,way),calm=1-on(t,11.700,12.250),x=mix(free[0],A[0],j)+Math.sin(t*9)*4*j*calm,y=mix(free[1],A[1],j)+Math.sin(t*13)*5*j*calm,low=ease(on(t,11.550,12.340)),k=mix(eyes?2.500*zh/z0+.55*Math.sin(Math.PI*on(t,SEE,12.050)):2.500,(high()?.0100:.0128)*F/s/z1,low);
    // its shadow is on the page before it is
    const near_=on(t,11.500,12.340);if(eyes&&t<12.760){const r=mix(26,3.500,near_),o=mix(.10,.34,near_)*(1-on(t,12.560,12.760)),X=x-22*(1-near_),Y=y+30*(1-near_),G=g.createRadialGradient(X,Y,0,X,Y,r);G.addColorStop(0,`rgba(40,46,48,${o})`);G.addColorStop(1,'rgba(40,46,48,0)');g.fillStyle=G;g.fillRect(X-r,Y-r,2*r,2*r)}
    const shut=ease(on(t,12.340,12.620)),f=t<12.340?mix(.24,1,Math.abs(Math.sin(t*22))):mix(.9,.06,shut),wet=ease(on(t,12.520,12.766)),turn=t<9.500?0:mix(cl(Math.atan2(B[0]-A[0],A[1]-B[1]),-1,1)*.35*calm,a[2],low);wing(x,y,k,f,turn,1-on(t,12.560,12.680),wet,1+.7*low)};
  const sway=ease(on(t,9.200,9.600))*cl(along(cl(t,9.300,10.900),way)[0]/90,-1,1);
  world(()=>{if(eyes){const calm=1-ease(on(t,11.300,12.200));g.save();g.translate(BOOK[0],BOOK[1]+Math.sin(t*2)*.8*calm);g.scale(LEAF_,LEAF_);openBook(1,1e-9,false,true);holding(t,1,1-calm);g.restore()}else{ // the stones of the yard, and the empty seat
    fade(1,()=>{const v=seen(),lit=t>4,Y=34,q=down(Y,v.b,...(lit?['#c3bfa8','#8b8a78']:['#23404b','#0b1b25']));g.fillStyle=q;g.fillRect(v.l,Y,v.r-v.l,Math.max(0,v.b-Y+2));const e=lit?'#6f6f61':'#0a1a24';line(`M${v.l} ${Y}H${v.r}`,e,2);fade(.5,()=>{for(const y of[46,64,92,134])line(`M${v.l} ${y}H${v.r}`,e,1.500);for(let k=-9;k<=9;k++)line(`M${k*70} ${Y}L${k*70*2.300} ${Y+130}`,e,1.500)});
      fade(.35,()=>oval(-196,52,88,9,INK));put(-200,48,1.900,seat);fade(.35,()=>oval(0,40,150,14,INK))});
    if(back_side)fly();
    hero(0,40,3.900,t,{arm:[13,-23],arm2:[7,-20],wind:t<1.900?mix(.4,1.150,on(t,0,1.800)):cry?mix(1.400,.05,on(q,.3,1.200)):.2,hop,tail:42,tilt:cry?.04*Math.sin(q*20)*sh+.07*sway:0,book:()=>{g.save();g.translate(14,-27+(shake?jig*.25-3:cry?4:0));if(shake)g.rotate(Math.PI+jig*.03);else g.rotate(cry?.42:-.05);if(t<1.900){shape('M-9 -12H10V11H-9Z','#a4231a',1.100);line('M-7 -10H8V9H-7Z',GOLD,.7);shape('M3 -8H6.500V4H3Z','#fbeecb',.6)}else{shape('M-1 -11L15 -14V8L-1 11L-17 8V-14Z','#a4231a',1.100);shape('M-1 -12.500L14 -15.500V-13L-1 -10L-16 -13V-15.500Z','#fff6dc',.8);line('M-1 -11V11','#5a160f',1.200)}g.restore()}})}
    const o=ease(on(t,11.700,12.550));if(o>0){g.save();g.globalCompositeOperation='destination-out';g.globalAlpha=o;g.drawImage(hole(),X0-54*LEAF_,Y0-73*LEAF_,108*LEAF_,146*LEAF_);g.restore()}
    if(!back_side&&!inked)fly()});
  if(cry&&t<10.500){const k=back(on(q,0,.24)),z=Math.min(w*.20,h*.19);g.save();g.translate(w/2+Math.sin(t*61)*9*sh,h*(tall?.16:.15));g.rotate(-.035);g.scale(k,k);g.globalAlpha=1-ease(on(t,9.750,10.350));g.lineJoin='round';g.font=`${z}px ${BOKU}`;g.textAlign='center';g.textBaseline='middle';const f=Math.min(1,w*.84/g.measureText('EMPTY?!').width);g.scale(f,f);g.lineWidth=z*.16;g.strokeStyle='#fffaf0';g.strokeText('EMPTY?!',0,0);g.fillStyle=RED;g.fillText('EMPTY?!',0,0);g.restore()}
  PEN=1;return{S,x:px(X0)/w-.5,y:.5-py(Y0)/h,spot:[px(LX),py(LY)]}}
function book(t){const near=t>1.900&&t<6.800,glow=t<1.900?ease(on(t,.3,1.900))*.55:mix(.55,1.150,ease(on(t,2.400,3.600)))*(1-ease(on(t,4.350,4.600)));Object.assign(U,glow>.02||t<4.300?{top:'#0a1c28',low:'#29414a',mist:'#3d545a',ink:'#0c1f2a',sunc:'#ffdf9e'}:{top:'#9fb0aa',low:'#d9d4bd',mist:'#dcd8c4',ink:'#51615f',sunc:'#fff4d8',mute:.18});if(t>=4.300&&glow<=.02)behind('grey',mix(-.10,.10,on(t,4.300,13)));U.sun=[0,.8,.05,0];U.haze=1.200;U.tall=.35;U.vig=.6;U.glow=glow;U.fore=.25;U.rim=[0,0,0,4];
  if(near){const k=ease(on(t,1.900,4.500));view(0,-4,(tall?1:1.420)*mix(1,1.120,k),.50);U.heart=[0,.52];const o=ease(on(t,2.350,3.500)),turn=t<4.800?0:t<6?ease((t-4.800)%.6/.6)+Math.floor((t-4.800)/.6):2+(t-6)**1.150*7;
    world(()=>{g.save();g.translate(0,6+Math.sin(t*2)*1.200);put(0,0,1,()=>openBook(o,t<4.800?0:Math.max(.001,turn),glow>.1,true));holding(t,o);g.restore()})}
  else reading(t);
  const f=1-on(t,0,.5);if(f>0)U.veil=[...Film.rgb('#0a1c28'),ease(f)];}

/* rain, and a very high mountain. The same picture is the cover of the game: then t stands still, V.n is the clock and V.lit says how many lights are on */
function leave(t,V=null){const n=V?V.n:t;const k=ease(on(t,1.200,8.600)),zl=mix(1.550,.86,k),cy=mix(-.10,.10,k);Object.assign(U,{top:'#143142',low:'#7f9e97',mist:'#b4c6bb',ink:'#0f2732',sunc:'#f3e2b2',haze:1.150,tall:.27,rain:.85*on(t,.2,1.200),fore:.55,vig:.55,rays:0,rim:[.42,.50,.48,3]});const mx=tall?.03:V?.48:.20,my=tall?.80:.95;U.peak=[mx,my,tall?.42:.66,1];U.cam=[mix(-.2,.1,k),cy,zl];
  const X=(mx+U.cam[0]*.02)*zl,Y=(my-.42-cy)*zl+.42,r=.075;U.sun=[mx,(Y+r*.62-.42)/zl+.42+cy,r*.72/zl,.62*on(t,1,5)];U.ring=[X,Y+r*.62,r,ease(on(t,6,8.200))];U.ringc='#fbeecb';U.halo=.75;U.bleed=.2;
  g.save();fade(on(t,5.200,6.500)*(.75+.25*Math.sin(n*5)),()=>{const x=w/2+X*h,y=h*(1-Y)+h*.012,q=g.createRadialGradient(x,y,0,x,y,h*.05);q.addColorStop(0,'#ffe2a0');q.addColorStop(.12,'#ffcf7acc');q.addColorStop(1,'#ffcf7a00');g.fillStyle=q;g.fillRect(x-h*.06,y-h*.06,h*.12,h*.12)});
  // eight lights along the way up. Nobody says yet what they are
  for(let i=0;i<8;i++){const u=(i+.6)/8.6,o=V?+(i<V.lit):ease(on(t,7.400+i*.28,7.900+i*.28));if(!o)continue;const X1=(mx+U.cam[0]*.02+(i%2?1:-1)*(1-u)**1.200*(tall?.055:.085))*zl,Y1=(mix(.40,my-.03,u)-.42-cy)*zl+.42,x=w/2+X1*h,y=h*(1-Y1),R=h*mix(.024,.014,u)*(.9+.1*Math.sin(n*6+i*2)),q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'#fff0c0');q.addColorStop(.14,'#ffc861dd');q.addColorStop(1,'#ffb04700');fade(o,()=>{g.fillStyle=q;g.fillRect(x-R,y-R,R*2,R*2)})}g.restore();
  const z=mix(1.750,tall?.60:.52,k);view(mix(-150,0,k),mix(-66,-60,k),z,mix(.66,.80,k));
  world(()=>{const v=seen(),G0=y=>y;const hill=x=>Math.sin(x*.006+1)*14+Math.sin(x*.017)*5;
    for(const[x,m,a]of[[-640,2.200,.9],[-470,1.700,.8],[250,1.900,.8],[430,2.500,.9],[610,2,.85],[-300,1.200,.6],[120,1.150,.55]])fade(a,()=>put(x,hill(x)+10,m,()=>pineTree(x)));
    const p=new Path2D();p.moveTo(v.l,v.b+4);for(let x=v.l;x<=v.r+12;x+=12)p.lineTo(x,hill(x));p.lineTo(v.r,v.b+4);p.closePath();g.fillStyle=down(-20,v.b,'#40605c','#182f35');g.fill(p);const e=new Path2D();for(let x=v.l;x<=v.r+12;x+=12)x===v.l?e.moveTo(x,hill(x)):e.lineTo(x,hill(x));g.save();g.clip(p);const box=[v.l,-30,v.r-v.l,v.b+34];tone('wash','#0b1f26',.62,box,1.300);tone('wash','#7fa092',.30,box,.55,{ky:.16});tone('grit','#c4d8c6',.30,box,.5);
      // the wet road, and puddles in which it rains
      for(const[o,a,c,l]of[[7,.34,'#b9cfc0',7],[14,.20,'#0b1f26',4],[19,.16,'#b9cfc0',2]]){const q=new Path2D();for(let x=v.l;x<=v.r+12;x+=12)x===v.l?q.moveTo(x,hill(x)+o):q.lineTo(x,hill(x)+o);fade(a,()=>line(q,c,l))}
      for(let i=0;i<13;i++){const x=-760+i*118+rnd(i+40)*50,y=hill(x)+22+rnd(i+41)*52,R=(20+rnd(i+42)*26)*(1+y*.004);oval(x,y+1.500,R+2,R*.17+1.500,'#0b1c23aa');oval(x,y,R,R*.17,'#8fb0ab');fade(.5,()=>oval(x-R*.2,y-R*.04,R*.5,R*.06,'#e6efe6'));for(let j=0;j<2;j++){const k=(n*1.300+rnd(i*3+j))%1,u=x+(rnd(i+j*7+Math.floor(n*1.300+rnd(i*3+j)))-.5)*R;g.strokeStyle='#f2f7ef';g.lineWidth=1.100;g.globalAlpha=(1-k)*.8;g.beginPath();g.ellipse(u,y,2+k*R*.36,(2+k*R*.36)*.19,0,0,TAU);g.stroke();g.globalAlpha=1}}
      for(let i=0;i<16;i++){const x=-740+i*97+rnd(i+60)*60,y=hill(x)+12+rnd(i+61)*40,R=4+rnd(i+62)*8;fill(`M${x-R} ${y}Q${x-R} ${y-R*.9} ${x} ${y-R}T${x+R} ${y}Q${x} ${y+R*.3} ${x-R} ${y}Z`,'#22393c');line(`M${x-R*.7} ${y-R*.5}Q${x-R*.2} ${y-R*.95} ${x+R*.4} ${y-R*.8}`,'#a9c0a8',1.100)}g.restore();line(e,'#a9c0a8',2);
    // grass, along the edge and right before the eye
    const blade=(x,y,l,b,c,wd)=>{const u=b+Math.sin(n*2.600+x*.05)*l*.16;fill(`M${x-wd} ${y}Q${x+u*.25} ${y-l*.6} ${x+u} ${y-l}Q${x+u*.4+wd} ${y-l*.5} ${x+wd} ${y}Z`,c)};
    for(let i=0;i<150;i++){const c=Math.floor(i/6),x=-780+c*63+rnd(c+80)*46+(i%6-2.500)*3.400,l=9+rnd(i+81)*13;blade(x,hill(x)+3,l,-(3+rnd(i+82)*8),i%3?'#1f3a3d':'#4f726a',1.100)}
    g.globalAlpha=.94;for(let i=0;i<90;i++){const c=Math.floor(i/9),x=v.l+(c+.2+rnd(c+90)*.6)*(v.r-v.l)/10+(i%9-4)*4.600,l=(20+rnd(i+91)*34)*Math.min(1.200,1.300/cam.z);blade(x,v.b+5,l,-(5+rnd(i+92)*20),i%4?'#0a1a20':'#17323a',2)}g.globalAlpha=1;
    const X0=V&&!tall?250:mix(tall?-196:-300,-40,on(t,0,11)),wk=V?null:t*4.600;fade(.4,()=>oval(X0,hill(X0)+3,30,5,'#0b1c24'));hero(X0,hill(X0)+2,2,n,{legs:wk,rot:V?0:.05,arm:[12-Math.sin(wk)*4,-22],arm2:null,tilt:V?-.03:.03*Math.sin(wk*2),wind:1,tail:40});
    // rain on the straw
    for(let i=0;i<9;i++){const q=(n*3+rnd(i))%1;fade((1-q)*.8,()=>line(`M${X0+(rnd(i+5)-.5)*64} ${hill(X0)-106-q*14+Math.abs(rnd(i+5)-.5)*40}l${(rnd(i+5)-.5)*8} -4`,'#e6f0ee',1.400))}});
  if(V)return;
  const a=on(t,6.700,7.400);fade(a,()=>{const Z=tall?Math.min(w*.088,h*.07):Math.min(w*.105,h*.105);text('无字秘笈',tall?w/2:w*.30,h*(tall?.075:.20),Z*(tall?1.350:1.700),'#f6d58c');text('The Blank Manual',tall?w/2:w*.30,h*(tall?.075:.20)+Z*(tall?1.200:1.500),Z*.92,PALE,BOKU)});
  veil(t,0,'#c9d2c6',.5)}
// the last shot is a film of its own (WuxiaSource/film3d), without paper and grain: those come from film.js, the same as over every drawn shot.
// It is fetched whole while the first shots run, and played once for a moment without sound, to see whether this browser lets it. If it has not come, may not play or gets stuck,
// the painted last shot takes its place: nobody ever sits before an empty sheet. Whoever wants less motion gets one picture
let reel=null,turned=null,END=LEN;const high=()=>w/h<1.250,REELS=['ascent-wide','ascent-tall'],TUNE='ascent-tune.mp4',PAINTED=12.100,
// a phone needs a moment to get a film going, and every jump in it stops the picture for up to half a second. So the first picture of the film stands still for three seconds (film3d/lead-in). The film starts so much earlier, unseen, is put right in there, and runs already when the ink falls. After that it is left alone: if it is late all the same, the shot is late with it (late), and nobody sees a stop or a leap.
// BARE: how long it is without them. AHEAD: two pictures early, so that the ink opens in the very moment in which the wings have become a stroke. Safari loses its place in a film whenever the speed is changed, however little: there it only ever jumps
BARE=17.200,AHEAD=.033,APPLE='GestureEvent' in window;
// Safari's own player may hand on no pictures at all while its clock runs on: seen on real iPads (iPadOS 18, 2026-12-29), and nothing one does to the player helps. So on Apple's machines the game takes the pictures out of the file by itself and asks for the one of this very second: no clock but its own, no jump, no waiting. Where that cannot be had, the player plays as before.
// unpack: only for films as film3d makes them (one track, the index in front, one description, no picture that refers to a later one)
function unpack(buf){const d=new DataView(buf),word=o=>String.fromCharCode(...new Uint8Array(buf,o,4)),box=(o,e,k)=>{while(o<e-7){let n=d.getUint32(o),l=8;if(n===1){n=Number(d.getBigUint64(o+8));l=16}else if(!n)n=e-o;if(word(o+4)===k)return[o+l,o+n];o+=n}throw Error('no '+k)};
  let r=box(0,buf.byteLength,'moov');for(const k of['trak','mdia'])r=box(...r,k);const mh=box(...r,'mdhd')[0],scale=d.getUint32(mh+(d.getUint8(mh)?20:12));for(const k of['minf','stbl'])r=box(...r,k);
  const e=box(...r,'stsd')[0]+8,a=box(e+86,e+d.getUint32(e),'avcC'),hx=i=>d.getUint8(a[0]+i).toString(16).padStart(2,'0'),tab=k=>box(...r,k)[0],z=tab('stsz'),one=d.getUint32(z+4),n=d.getUint32(z+8),size=i=>one||d.getUint32(z+12+4*i),co=tab('stco'),sc=tab('stsc'),rows=d.getUint32(sc+4),off=[],at=[],key=Array(n).fill(false),ts=tab('stts'),ss=tab('stss');
  for(let c=0,q=0,i=0;c<d.getUint32(co+4);c++){while(q+1<rows&&d.getUint32(sc+8+12*(q+1))<=c+1)q++;let o=d.getUint32(co+8+4*c);for(let m=d.getUint32(sc+12+12*q);m--&&i<n;i++){off.push(o);o+=size(i)}}
  let end=0;for(let k=0;k<d.getUint32(ts+4);k++)for(let m=d.getUint32(ts+8+8*k),s=d.getUint32(ts+12+8*k);m--;end+=s)at.push(end/scale);for(let k=0;k<d.getUint32(ss+4);k++)key[d.getUint32(ss+8+4*k)-1]=true;
  return{at,key,duration:end/scale,data:i=>new Uint8Array(buf,off[i],size(i)),how:{codec:'avc1.'+hx(1)+hx(2)+hx(3),description:new Uint8Array(buf,a[0],a[1]-a[0]),codedWidth:d.getUint16(e+32),codedHeight:d.getUint16(e+34),hardwareAcceleration:'no-preference',optimizeForLatency:true}}}
// open(second): begins there. at(second): the picture of that second, or the last one before it. Eight pictures at most are ready in advance. A picture is given back only when two newer ones have been shown: Safari 18 may still be reading it. told: a new one is there
function pictures(buf,told){const f=unpack(buf),out=[],us=s=>Math.round(s*1e6),old=[];let dec=null,i=0,due=0,want=0,since=0;
  const back=()=>{while(out.length>1&&out[1].timestamp<=us(want)+4000)out.shift().close()},feed=()=>{try{while(dec&&!o.bad&&i<f.at.length&&out.length+due<8){due++;dec.decode(new EncodedVideoChunk({type:f.key[i]?'key':'delta',timestamp:us(f.at[i]),data:f.data(i)}));if(++i===f.at.length)dec.flush().catch(()=>{})}}catch(e){o.bad=true}},
  shut=()=>{const d=dec;dec=null;o.on=false;due=0;for(const p of out.splice(0))p.close();if(d&&d.state!=='closed')d.close()},
  o={cur:null,on:false,bad:false,made:0,duration:f.duration,sec:p=>p?p.timestamp/1e6:-1,
    get ready(){return out.length>0},
    open(s){shut();o.on=true;since=performance.now();o.bad=false;want=s;try{const d=dec=new VideoDecoder({output(p){if(d!==dec)return p.close();due--;o.made++;out.push(p);back();feed();told?.()},error(){if(d===dec)o.bad=true}});d.configure(f.how);i=f.at.length-1;while(i&&(f.at[i]>s+.004||!f.key[i]))i--;feed()}catch(e){o.bad=true}},
    at(s){if(!o.on||performance.now()-since>1000&&(o.cur&&s<o.sec(o.cur)-.050||i<f.at.length&&s>f.at[i]+1))o.open(s);want=s;back();if(out.length&&out[0].timestamp<=us(s)+4000){if(o.cur)old.push(o.cur);while(old.length>2)old.shift().close();o.cur=out.shift()}feed();return o.cur},
    // does this browser do it at all? One picture is asked for, and kept: it is the one with which the card gets warm
    async trial(s){if(!(await VideoDecoder.isConfigSupported(f.how)).supported)throw 0;o.open(s);const t0=performance.now();while(!out.length&&!o.bad&&performance.now()-t0<3000)await new Promise(r=>setTimeout(r,20));const p=out.shift();shut();SAW.first=Math.round(performance.now()-t0);if(!p)throw 0;return p},
    end(){shut();o.cur?.close();o.cur=null;for(const p of old.splice(0))p.close()}};return o}
const OWN=APPLE&&typeof VideoDecoder==='function'&&typeof EncodedVideoChunk==='function';
function film3d(){if(!reel||reel.tall!==high()&&!(T>=I-1&&frozen==null)){reel?.drop();reel=fetched(high())}return reel}
// somebody turns the phone in the middle of the shot: the other film is fetched meanwhile, and takes over at the same second. Never two at once, some phones cannot. Until it runs, the last picture of the first one stays
function turn(t){const q=high();if(reel.tall===q){turned?.drop();turned=null;return}if(turned?.tall!==q){turned?.drop();turned=fetched(q,true)}
  if(turned.own){const o=turned.own,p=o.at(t+turned.wait+EARLY);if(p&&Math.abs(o.sec(p)-turned.wait-t)<.050){reel.drop();reel=turned;turned=null;Object.assign(reel,{ok:true,shown:true})}return}
  if(!reel.v||!turned.here||!turned.v.readyState||!reel.seen||reel.v.readyState<2)return;
  const c=document.createElement('canvas'),o=reel.v;c.width=o.videoWidth;c.height=o.videoHeight;c.getContext('2d').drawImage(o,0,0);reel.drop();reel=turned;turned=null;Object.assign(reel,{ok:true,last:c,at:-1,since:t});reel.v.currentTime=t+.1+reel.wait;reel.v.play().catch(e=>{if(e.name==='NotAllowedError')reel&&(reel.no=true)})}
function fetched(tall,later){const name=REELS[+tall],r={tall,ok:false,seen:false,frame:9,last:null,gave:null,at:-1,since:0,lead:.045,put:null,from:0,late:0,shown:false,read:true,had:null,fresh:0,n:0,jogs:0,taste:null,tasted:0,v:null,own:null,first:null,pic:null,warm:0,drop(){},get wait(){const d=(this.own||this.v)?.duration;return d>BARE?Math.round((d-BARE)*60)/60:0},get now(){return this.v.currentTime-this.wait}};
  if(still){r.pic=got(name+'.jpg',()=>{if(box&&T>=I)draw(T)});return r}
  const halt=new AbortController();let url='',v=null;r.drop=()=>{halt.abort();r.own?.end();r.first?.close();r.first=null;if(v){v.pause();v.removeAttribute('src');v.load();v.remove()}if(url)URL.revokeObjectURL(url)};
  const player=()=>{v=r.v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.onseeked=v.onloadeddata=()=>{if(box&&T>=I&&frozen!=null)draw(T)};
  // Safari hands on the pictures of a film for certain only while the film is part of the page. So it lies there, two dots wide, and nobody sees it
  if(APPLE&&box){v.setAttribute('aria-hidden','true');v.tabIndex=-1;v.style.cssText='position:absolute;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none';box.append(v)}
  // which picture is really there: the clock of a film runs a little ahead of it
  const look=(_,m)=>{r.frame=m.mediaTime;v.requestVideoFrameCallback(look)};v.requestVideoFrameCallback?.(look)};if(!OWN)player();
  const from=src=>{if(halt.signal.aborted)return;v.src=src;v.load();r.here=true;if(later)return;v.play().then(()=>{
    // the trial. Safari does not stop a film that has not shown its first picture yet: so wait for the picture, stop, and only then go back to the start
    if(halt.signal.aborted)return;if(T>=I-r.wait-1){r.ok=true;return}
    let once=false;const rest=()=>{if(once||halt.signal.aborted)return;once=true;v.pause();setTimeout(()=>{if(halt.signal.aborted)return;if(v.paused&&T<I-r.wait-.500)v.currentTime=0;r.ok=true},60)};
    v.requestVideoFrameCallback?.(rest);setTimeout(rest,250)},()=>{})};
  if(!later)score()?.load?.(TUNE);
  if(/^http/.test(location.protocol))fetch(name+'.mp4',{signal:halt.signal}).then(q=>q.ok?q.blob():Promise.reject()).then(async b=>{
    if(OWN){let o=null;try{o=pictures(await b.arrayBuffer(),()=>{if(box&&T>=I&&frozen!=null)draw(T)});const p=later?null:await o.trial(o.duration>BARE?o.duration-BARE:0);if(halt.signal.aborted){p?.close();return o.end()}r.own=o;r.first=p;r.here=r.ok=true;return}catch(e){o?.end();if(halt.signal.aborted)return;player()}}
    from(url=URL.createObjectURL(new Blob([b],{type:'video/mp4'})))}).catch(()=>{});return r}
// how dark the edges are, second by second: above the clouds nearly not at all. (The film itself is without them, so that they fit a window of any shape)
const DARK=[[0,.35],[2,.35],[2.3,.355],[2.6,.365],[2.9,.375],[3.2,.38],[8.22,.38],[8.4,.173],[8.56,0],[99,0]],darkAt=t=>{const i=Math.max(1,DARK.findIndex(q=>q[0]>=t)),[a,x]=DARK[i-1],[b,y]=DARK[i];return mix(x,y,cl((t-a)/(b-a)))};
// no film: the stroke on the page opens all the same, and the painted mountain comes out of it. (Later on, in the middle of the flight, there is no page any more: then it comes out of white paper)
function instead(t,q){const late=!L||t-q>1.100;if(late||q>1.600){leave(q);const e=late?1-on(q,0,1.100):0;if(e>0)U.veil=[...Film.rgb(PLAIN.paper),ease(e)];return}
  const c=instead.c||=document.createElement('canvas'),old=g;c.width=sheet2.width;c.height=sheet2.height;g=c.getContext('2d');g.setTransform(sheet2.q,0,0,sheet2.q,0,0);const p=reading(t+I-H,q>.050),[x,y]=p.spot;g=old;U={...PLAIN,T:U.T};
  leave(q);const k=on(q,0,1.600),R=h*(.05+3.200*k**1.700),G=g.createRadialGradient(x,y,R*.45,x,y,R);G.addColorStop(0,'#000');G.addColorStop(1,'rgba(0,0,0,0)');g.save();g.setTransform(sheet2.q,0,0,sheet2.q,0,0);g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.fillStyle=G;g.fillRect(0,0,w,h);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-over';g.drawImage(c,0,0);g.restore();
  U.land=0;U.veil=[0,0,0,0];U.ring=[(x-w/2)/h,1-y/h,.12,0];U.halo=0;U.bleed=0;U.open_=.35+22*k**1.700;U.vig=mix(.35,U.vig,k)}
// which part of the film a window sees: the middle; at the end the eye goes over to where the title and the ring stand together, so that no window cuts one of them. The film for broad windows is 2 to 1, that for tall ones 2 to 3
function part(t,q){const b=w/h,k=ease(on(t,11,12.700)),a=q?2/3:2,x=Math.min(1,b/a),y=Math.min(1,a/b),to=(v,lo)=>v<1?cl((lo+v/2-.5)/((1-v)/2),-1,1):0;
  return[!q&&x<1?k*to(x,Math.min(.5-x/2,.115)):0,y<1?k*to(y,Math.max(.5-y/2,(q?.975:.960)-y)):0,1]}
// the ink of the film is there from its fifth picture on (before that a round drop falls); until then the moth sits on the page
const OPEN=.067,LATE=11.800,
// on a real iPad the clock of the film ran on to the end, and its picture stood still (2026-12-29). So the pictures count, and not the clock. idle: for how many seconds no new one has come, although the film runs. jog: a jump to where it should be, which makes the browser begin anew with the pictures. If that does not help either, the painted mountain comes.
idle=(r,t)=>{const v=r.v;if(!v.requestVideoFrameCallback||v.paused||v.seeking||v.readyState<2||r.had!==r.frame){if(r.jogs&&r.had!==r.frame&&t-r.put>3)r.jogs=0;r.had=r.frame;r.fresh=t;r.n=0;return 0}return ++r.n>10?t-r.fresh:0},
jog=(r,t)=>{r.jogs++;r.put=t;r.fresh=t;r.n=0;r.v.currentTime=r.from=Math.min(t+r.lead+r.wait,r.v.duration-.02)},
// and it may even say that new pictures come while the card always gets the old one. So three times the card is asked
TASTES=[.450,2.500,5.500],stale=(r,t)=>{if(!APPLE||!r.shown||!(t>TASTES[r.tasted]))return false;r.tasted++;const s=L?.taste?.(r.own?r.own.cur:r.v),old=r.taste;r.taste=s;return s!=null&&s===old};
// the pictures are our own: the one of this second is asked for, EARLY by one, as the eye sees it a moment later. If none has come for .35 s the reading is begun anew, once; if that does not help within .4 s, or nothing is there at all, the painted mountain comes. That none come at all is known before the ink falls (early)
const EARLY=.016;
function shown3d(r,t){const live=frozen==null,o=r.own,held=typeof REEL==='function'?REEL(t):null,p=o&&!held&&r.gave==null?o.at(t+r.wait+EARLY):null,s=p?o.sec(p)-r.wait:-1,lag=t-Math.max(s,0);
  if(live&&r.gave==null&&!held&&t<LATE){let dead=!L||!o&&t>OPEN||t<.5&&score()?.ready===false;if(!dead&&(o.bad||lag>(r.jogs&&!p?.050:.350))){if(!r.jogs){r.jogs++;r.put=t;o.open(t+r.wait+EARLY)}else dead=t-r.put>.4}else if(r.jogs&&t-r.put>3)r.jogs=0;if(dead||stale(r,t)){r.gave=t;END=I+t+PAINTED;o?.end();score()?.painted?.(I+t)}}
  if(r.gave!=null)return instead(t,t-r.gave);
  const m=t>=OPEN&&(held||(r.shown||s>=OPEN+.014)&&p),at=part(t,r.tall);if(m&&m===p)r.shown=r.seen=true;r.frame=s;if(t<PUSH[2]-PUSH[1]){const q=reading(t+I-H,!!m);at[2]=q.S;at.push(q.x,q.y)}
  Object.assign(U,m?{show:m,land:1,vig:darkAt(t),at}:{land:0})}
function rise(t){film3d();if(frozen==null&&(reel.v||reel.own)&&reel.gave==null&&reel.ok&&t<LEN-I-1)turn(t);const r=reel,v=r.v;if(!v&&!r.pic)return shown3d(r,t);
  if(!v){if(r.pic.naturalWidth)Object.assign(U,{show:r.pic,vig:darkAt(t),at:part(t,r.tall)});else leave(10.400);return}
  const live=frozen==null,go=live&&t<END-I-.050,held=typeof REEL==='function'?REEL(t):null;
  if(live&&r.gave==null&&!held){if(v.currentTime!==r.at){r.at=v.currentTime;r.since=t}
    const q=go?idle(r,t):0,dead=r.jogs>0&&q>(t<2?.4:.8)||stale(r,t);if(!dead&&!r.jogs&&q>(t<2?.35:.7))jog(r,t-r.late);
    // it has not begun after .4 s (so long the drop is still small), or its music has not come, or the browser refuses it now, or it stands still for a second before the title is there
    if(!L||t>(r.ok?.400:OPEN)&&t<LATE&&!(r.ok&&(r.seen||r.last||v.readyState>1))||t<.5&&score()?.ready===false||(r.no||dead)&&t<LATE||t-r.since>(r.last&&!r.seen?2:1)&&t<LATE){r.gave=t;END=I+t+PAINTED;v.pause();score()?.painted?.(I+t)}}
  if(r.gave!=null)return instead(t,t-r.gave);
  // a little early or late: a little slower or faster, which nobody sees. A jump only if it is far off
  // u: the second of the film. A film that lags behind is not chased: every jump would stop the picture. Only if it is more than .8 s late, or far ahead because somebody looked at another page meanwhile
  if(live&&r.shown&&!v.seeking&&v.readyState>1){const b=t-r.now;if(b>r.late+.08&&b<.8){r.late=b;END=LEN+b}}
  const u=t-r.late;
  if(v.readyState){const off=r.now-u,a=Math.abs(off);if(!v.seeking&&a>(go?.35:.01)&&!(go&&t-r.put<1.500)){r.put=t;r.late=0;v.currentTime=Math.min(t+(go&&!v.paused?r.lead:0)+r.wait,v.duration-.02)}
    else if(go&&!APPLE){const q=a>.08?off>0?.94:1.06:a<.02?1:v.playbackRate;if(v.playbackRate!==q)v.playbackRate=q}if(go&&v.paused)v.play().catch(e=>{if(e.name==='NotAllowedError')r.no=true});if(!go&&!v.paused)v.pause()}
  if(v.readyState>1&&(!r.last||!v.seeking&&Math.abs(r.now-u)<.35)){r.seen=true;r.last=null}
  // which picture of the film is there now. The page stays until the ink is on it, even if the film comes late
  const pic=(r.frame<=v.currentTime+.1?r.frame:v.currentTime-.034)-r.wait,m=t>=OPEN&&(held||(r.seen?(r.shown||t>1||pic>=OPEN+.014&&!v.seeking)&&v:r.last)),at=part(u,m===v||m===held?r.tall:!r.tall);
  if(m===v&&!r.shown){r.shown=true;if(live&&t-r.now>.08&&t-r.now<.8){r.late=t-r.now;END=LEN+r.late}}
  if(t<PUSH[2]-PUSH[1]){const p=reading(t+I-H,!!m);at[2]=p.S;at.push(p.x,p.y)}
  Object.assign(U,m?{show:m,land:1,vig:darkAt(u),at}:{land:0})}
// the three still seconds: the film starts, and is put right until it is with the clock. Nobody sees that. lead: how long a jump takes on this machine, learned from the last one
function early(){const r=reel,v=r?.v,t=T-I;if(r?.own&&frozen==null&&t<0&&t>-1.600){if(!r.own.on)r.own.open(r.wait);if(!r.warm&&t>-1.200)warm(r);if(!r.jogs&&t>-.700&&!r.own.ready){r.jogs++;r.put=t;r.own.open(r.wait)}}if(frozen!=null||!v||!r.ok||r.no||r.last||t>=0||v.readyState<2||t<-r.wait)return;
  if(v.paused){if(Math.abs(r.now-t)>.05&&!v.seeking)v.currentTime=t+AHEAD+r.wait;v.play().catch(e=>{if(e.name==='NotAllowedError')r.no=true});r.put??=t;r.from=v.currentTime;return}
  if(idle(r,t)>.6&&!r.jogs&&t<-.6){r.read=true;return jog(r,t+AHEAD)}
  if(v.playbackRate!==1)v.playbackRate=1;if(v.seeking||r.put!=null&&t-r.put<.300||v.currentTime-r.from<.100)return;const off=r.now-t-AHEAD;if(!r.read){r.read=true;r.lead=cl(r.lead-off,0,.6)}
  if(!r.warm&&t>-1.200)warm(r);
  if(Math.abs(off)>.020&&t<-.350-r.lead){r.put=t;r.read=false;v.currentTime=r.from=t+AHEAD+r.lead+r.wait}}
// the first picture of a film costs a graphics card three times as much as a later one, and much more on a phone. So it gets one early, in the very moment in which one shot changes to the next, where nobody can see that it takes longer; and not when the ink falls. A minute later the card has forgotten it again: so at every one of the last cuts
const CUTS=[F,G,H,H+1.900,H+6.800,H+SEE],warm=r=>{const m=r.first||r.v;r.warm++;L?.warm?.(m);if(APPLE)r.taste=L?.taste?.(m)},cut=d=>{const r=reel;if(r?.ok&&(r.first||r.v?.readyState>1)&&CUTS.some(c=>T>=c&&T-d<c))warm(r)};
const SHOTS=[[A,zero],[B,fromAbove],[C,seasons],[D,paperRain],[E,quickly],[F,flight],[G,gone],[H,book],[I,rise]];
const PLAIN={paper:'#f3e7cb',mist:'#efe6d0',ink:'#1d3038',top:'#cfd6c8',low:'#f0dfb8',sunc:'#f2b56a',ringc:'#141a20',glowc:'#ffbf52',cam:[0,0,1],sun:[0,0,.1,0],peak:[0,0,1,0],tall:.5,sea:0,gold:0,far:0,haze:.8,day:1,rays:0,land:1,open_:0,fore:0,rain:0,bleed:1,vig:.35,grain:.045,mute:0,glow:0,halo:0,heart:[0,.4],ring:[0,.5,.27,0],rim:[0,0,0,3],veil:[0,0,0,0],wob:2.200,over:0,wipe:0};
function scene(t){U={...PLAIN,T:t};cam={x:0,y:0,z:1};let i=SHOTS.length-1;while(i&&t<SHOTS[i][0])i--;const[a,f]=SHOTS[i];f(t-a);if(i===0&&t>B-.1)U.ring[3]=1}

/* ---- what is told below the picture ---- */
const TELL=[[A+2.900,A+5.900,'Everything begins with nothing.'],[B+1.100,B+4.800,'A school of kung fu. Everybody here trains.'],[B+5,B+7.500,'You sweep the floor.'],[D+.2,D+2.500,'Then, one day, it rained paper.'],[F+.3,F+4,'The next day, everybody could fly.'],[F+4.700,F+7.200,'The day after that, nobody could come down.'],[F+10.900,F+13.300,'Nobody had asked how to stop.'],
 [G+.5,G+3.600,'And your old master was gone.'],[H+.2,H+4.200,'He had left you the greatest manual in the world.'],[I+2.100,I+5.900,'Somebody on top of that mountain has some explaining to do.']],
 BY=[I+14,99,'<em>Imperial China Cinematic</em><span>music by Shane Ivers, shortened</span> <span>silvermansound.com, CC BY 4.0</span>'];   // whose music it is. Only where that recording is there; see credits.txt too
/* ---- what one hears ---- */
// music and sounds follow the same clock as the pictures (prologue-score.js). Without it the film is silent
const score=()=>typeof Score==='undefined'?null:Score;
let M={music(){},hush(){}};

/* ---- playing it ---- */
let box=null,cv=null,L=null,plain=null,sheet2=null,cap2=null,raf=0,T=0,frozen=null,done=null,watch=null,told=null,fine=1;
function size(){const W=cv.clientWidth,Hh=cv.clientHeight,d=Math.min(2,devicePixelRatio||1)*fine,q=Math.min(d,Math.sqrt(2.3e6*fine/(W*Hh||1)));w=W;h=Hh;cv.width=sheet2.width=Math.max(2,W*q|0);cv.height=sheet2.height=Math.max(2,Hh*q|0);sheet2.q=q;tall=w/h<1;s=tall?Math.min(w/430,h/560):Math.min(w/800,h/480)}
// without a graphics card: flat colors, but the same story
function flat(){const c=plain,z=U.cam?.[2]||1,at=(x,y)=>[(x+(U.cam?.[0]||0)*.02)*z,(y-.42-(U.cam?.[1]||0))*z+.42],q=v=>typeof v==='string'?v:'#'+v.map(x=>Math.round(cl(x)*255).toString(16).padStart(2,'0')).join('');c.setTransform(sheet2.q,0,0,sheet2.q,0,0);const l=c.createLinearGradient(0,0,0,h);l.addColorStop(0,q(U.land?U.top:U.paper));l.addColorStop(1,q(U.land?U.low:U.paper));c.fillStyle=l;c.fillRect(0,0,w,h);if(U.land&&U.sun[3]>0){c.fillStyle=q(U.sunc);c.beginPath();c.arc(w/2+at(...U.sun)[0]*h,h*(1-at(...U.sun)[1]),U.sun[2]*z*h,0,TAU);c.fill()}
  if(U.land&&U.peak[3]>0){const[X,Y]=at(U.peak[0],U.peak[1]),x=w/2+X*h,y=h*(1-Y),W=U.peak[2]*z*h;c.beginPath();c.moveTo(x-W,h);c.quadraticCurveTo(x-W*.22,h*.72,x-h*.012,y);c.lineTo(x+h*.012,y);c.quadraticCurveTo(x+W*.22,h*.72,x+W,h);c.closePath();const m=c.createLinearGradient(0,y,0,h);m.addColorStop(0,q(hue(hex(U.low,U.low,0),U.mist,.5)));m.addColorStop(1,q(U.low));c.fillStyle=m;c.fill()}
  if(U.ring[3]>0){c.strokeStyle=q(U.ringc);c.lineWidth=U.ring[2]*h*.2;c.beginPath();c.arc(w/2+U.ring[0]*h,h*(1-U.ring[1]),U.ring[2]*h,-1.800,-1.800+TAU*.96*U.ring[3]);c.stroke()}c.setTransform(1,0,0,1,0,0);c.drawImage(sheet2,0,0);if(U.veil[3]>0){c.globalAlpha=U.veil[3];c.fillStyle=q(U.veil.slice(0,3));c.fillRect(0,0,cv.width,cv.height);c.globalAlpha=1}}
// the card may be taken away. If it does not come back, the picture goes on without it
const onStage=()=>{if(L?.lost){cv.style.visibility='hidden';if(performance.now()-L.lost>1200){const c=cv.cloneNode();c.style.visibility='';cv.replaceWith(c);cv=c;L=null;plain=cv.getContext('2d')}}else if(cv.style.visibility)cv.style.visibility='';L?L.draw(sheet2,U):flat()};
function draw(t){g=sheet2.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,sheet2.width,sheet2.height);g.setTransform(sheet2.q,0,0,sheet2.q,0,0);scene(t);onStage();
  const q=TELL.find(q=>t>=q[0]&&t<q[1])||(t>=BY[0]&&score()?.ready?BY:null);if(q!==told){told=q;cap2.classList.toggle('on',!!q);if(q){if(q===TELL[0])for(const s of['','italic '])document.fonts?.load(s+'20px "EB Garamond"','I').catch(()=>{});cap2[q===BY?'innerHTML':'textContent']=q[2];cap2.classList.toggle('by',q===BY)}}}
function open(){front?.now();box=document.createElement('section');box.id='prologue';box.setAttribute('aria-label','Chapter zero, the opening');box.innerHTML='<canvas aria-hidden="true"></canvas><p class="tell" aria-live="polite"></p><div class="acts"><button id="psnd"></button><button id="pskip">Skip</button></div>';document.querySelector('main').append(box);cv=box.firstChild;cap2=box.children[1];told=undefined;sheet2=document.createElement('canvas');
  L=Film.light(cv);if(!L){const c=cv.cloneNode();cv.replaceWith(c);cv=c;plain=cv.getContext('2d')}
  document.body.classList.add('telling');cast();size();['snow','spring','grey'].forEach(back_);film3d();watch=new ResizeObserver(()=>{size();if(S.court)draw(T)});watch.observe(cv);$('pskip').onclick=close;const bell=()=>{const b=$('psnd');if(b)b.textContent=J.loud()?'Sound on':'Sound off'};bell();document.addEventListener('sound',bell);$('psnd').onclick=()=>{J.toggle();if(J.loud())J.audio()?.resume?.();bell()};addEventListener('keydown',key,true)}
const key=e=>{e.stopPropagation();const d=box?.querySelector('.gate:not(.is-gone)');if(d){if((e.key==='Enter'||e.key===' ')&&e.target.id!=='psnd'){e.preventDefault();d.click()}}else if(e.key==='Escape'){e.preventDefault();close()}};
// the film is over (soft): its last picture stays in front, with the title on it, until the page behind it is painted, and only then does it thin out. So nobody ever sees an empty sheet between the two. Whoever skips goes on at once
let front=null;
function close(soft){if(!box)return;const b=box,l=L,own=reel?.gave!=null;reel?.drop();turned?.drop();reel=turned=null;cancelAnimationFrame(raf);score()?.stop(T>END-1?own?1.500:3:.4);watch.disconnect();removeEventListener('keydown',key,true);M.hush(false);box=null;frozen=null;S={};document.body.classList.remove('telling');
  if(soft===true){L=null;let gone=0;b.inert=true;b.setAttribute('aria-hidden','true');b.querySelector('.acts').remove();b.style.pointerEvents='none';const end=()=>{l?.end();b.remove();if(front===f)front=null},go=()=>{if(gone++)return;b.style.transition='opacity .9s';b.style.opacity=0;setTimeout(end,950)},f=front={go,now(){gone=1;end()}};setTimeout(go,2700)}else{l?.end();b.remove()}
  const d=done;done=null;d?.();
  // where no picture is painted behind it (the map, or straight on into chapter one) there is nothing to wait for
  if(front)setTimeout(()=>{if(!vista)front?.go()},2600)}
const fonts=()=>Promise.race([Promise.all([['80px "Ma Shan Zheng"','武馆快天下第一秘笈无字'],['80px "Yuji Boku"','Chapter zero EMPTY?! The Blank Manual QUICK'],['800 20px "Alegreya Sans"','Tell me the secret of kung fu!']].map(([f,t])=>document.fonts.load(f,t).catch(()=>{}))),new Promise(r=>setTimeout(r,1800))]);
const STILLS=[[A+4.500,'Everything begins with nothing.'],[B+5.200,'A school of kung fu. Everybody here trains. You sweep the floor.'],[C+2.300,'"Tell me the secret of kung fu!" says you. "First the floor," says your old master. Every day, all year long.'],[D+1.500,'Then, one day, it rained paper.'],[D+5,'"A master by tomorrow! No thinking needed!"'],[E+8.800,'You finished the floor first. So you came too late.'],[F+3,'The next day, everybody could fly.'],[F+10.700,'The day after that, nobody could come down. They had copied every move. Nobody had asked how to stop.'],[G+6.200,'And your old master was gone. He had left you a note, and a book.'],[H+3.600,'The greatest manual in the world!'],[H+9.200,'Empty?!'],[I+15,'Somebody on top of that mountain has some explaining to do.']];
// whoever comes for the very first time finds an empty page, with nothing on it but the title. One touch has to come first, or no browser lets the film be heard. Then the ink fades, and the same empty page is where the film begins
async function gate(mine){draw(0);
  // the page itself has brought this page along (index.html, made by WuxiaSource/front): it already lies above everything, and only waits to hear that the film is ready
  if(window.First?.up){await fonts();if(box!==mine)return;stage();await new Promise(r=>setTimeout(r,60));await First.begin(()=>{if(J.loud())J.audio()?.resume?.()});return void await new Promise(r=>setTimeout(r,still?0:420))}
  const e=document.createElement('div');e.className='gate';e.innerHTML='<h1><span lang="zh" aria-hidden="true">无字秘笈</span><span>The Blank Manual<i aria-hidden="true"></i></span></h1><button class="go">Begin</button><p>First a short film. Turn your sound on.</p>';await fonts();if(box!==mine)return;box.insertBefore(e,box.querySelector('.acts'));void e.offsetWidth;e.classList.add('is-there');
  const go=new Promise(r=>e.onclick=()=>{if(J.loud())J.audio()?.resume?.();e.onclick=null;e.classList.add('is-gone');setTimeout(()=>e.remove(),900);r()});await new Promise(r=>setTimeout(r,60));if(box===mine)stage();await go;await new Promise(r=>setTimeout(r,still?0:420))}
async function play(o={}){if(box)return;uncover();if(J.loud())J.audio()?.resume?.();M={music:o.music||(()=>{}),hush:o.hush||(()=>{})};open();const mine=box;if(o.gate)await gate(mine);else await fonts();if(box!==mine)return;stage();
  const over=new Promise(r=>done=r);T=FROM;END=LEN;
  if(still&&frozen==null){M.hush(false);M.music(0);let k=0;const b=document.createElement('button');b.className='go';box.querySelector('.acts').prepend(b);const show=()=>{T=STILLS[k][0];draw(T);told=null;cap2.textContent=STILLS[k][1];cap2.className='tell on';b.textContent=k<STILLS.length-1?'Next':'Set out'};b.onclick=()=>++k<STILLS.length?show():close();watch.disconnect();watch=new ResizeObserver(()=>{size();show()});watch.observe(cv);show();b.focus();return over}
  M.hush(true);let last=0,slow=0,n=0;const tick=now=>{if(!box)return;const d=last?Math.min(.100,(now-last)/1000):0;
    // a slow machine gets a coarser picture, and not a slower film
    if(last&&frozen==null&&++n>12&&now-last<400){slow=mix(slow,now-last,.06);if(slow>42&&fine>.45&&n>30&&!document.hidden){fine*=.8;L?.slower();size();n=0;slow=0}}
    last=now;if(frozen==null){if(T<I-3.300&&T+d>=I-3.300&&!(L&&reel?.ok))score()?.spare?.();if(!GO){if(!(reel?.ok&&score()?.ready)&&performance.now()-ASKED<40000){draw(T);raf=requestAnimationFrame(tick);return}GO=true;document.body.classList.remove('waiting')}T+=d;cut(d);score()?.tick(T)}else T=frozen;draw(T);{const r=reel,x=SAW;if(T<I)Object.assign(x,{n:0,stop:0,jogs:0,gave:null,had:null,at:0});if(r){if(r.jogs>(x.j||0))x.jogs++;x.j=r.jogs;x.own=!!r.own;x.made=r.own?.made;x.bad=r.own?.bad;x.lost=!!L?.lost;x.gave=r.gave;if(r.shown&&r.gave==null&&T<END-.3){if(r.frame!==x.had){if(x.at)x.stop=Math.max(x.stop,now-x.at);x.n++;x.had=r.frame;x.at=now}else if(x.at)x.stop=Math.max(x.stop,now-x.at)}}}if(T>=END)return close(true);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return over}
/* ---- the cover: the last picture, alive, behind the title. lit: how many of the eight lights are on. Whoever wants less motion gets it once ---- */
let vista=null,want=0;
async function cover(lit=0){if(box)return;if(vista){vista.lit=lit;vista.once?.();return}const mine=vista={n:10,lit};const id=++want;await fonts();if(id!==want||vista!==mine)return;
  cv=document.createElement('canvas');cv.id='vista';cv.setAttribute('aria-hidden','true');document.querySelector('main').append(cv);sheet2=document.createElement('canvas');L=Film.light(cv);if(!L){const c=cv.cloneNode();cv.replaceWith(c);cv=c;plain=cv.getContext('2d')}
  cast();size();stage();const paint=()=>{if(vista!==mine)return;if(cv.clientWidth*cv.clientHeight<9)return;g=sheet2.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,sheet2.width,sheet2.height);g.setTransform(sheet2.q,0,0,sheet2.q,0,0);U={...PLAIN,T:mine.n};cam={x:0,y:0,z:1};leave(10.400,mine);onStage()};
  mine.watch=new ResizeObserver(()=>{size();paint()});mine.watch.observe(cv);mine.once=()=>{cast();paint()};paint();if(front)cv.style.transition='none';requestAnimationFrame(()=>{cv?.classList.add('on');front?.go()});
  // half as many frames as the film are enough for rain
  let last=0,slow=0,k=0;if(!still){const tick=now=>{if(vista!==mine)return;mine.raf=requestAnimationFrame(tick);const d=now-last;if(d<30)return;last=now;if(d<400){slow=mix(slow,d,.06);if(++k>40&&slow>55&&fine>.45&&!document.hidden){fine*=.8;L?.slower();size();k=0;slow=0}}mine.n+=Math.min(.1,d/1000);paint()};mine.raf=requestAnimationFrame(tick)}}
function uncover(){want++;const v=vista;vista=null;if(!v||!v.watch)return;cancelAnimationFrame(v.raf);v.watch.disconnect();L?.end();L=null;cv.remove()}
// the game begins: the film is not needed anymore, and neither is the memory it takes
function away(){uncover();if(!box)S={}}
// the same brushes and the same people for whoever paints the rest of the scroll. use(c): from now on everything is painted on c
const kit={get g(){return g},use(c){const old=g;g=c;FOG||=fog();return old},cast(){cast();return P},cl,mix,on,ease,out,back,span,rnd,hue,hex,path,line,fill,shape,disc,oval,text,put,fade,down,read,ops,color,hero,quickbrush,fanAt,pupil,ROBES,leafy,LEAF,BARK,sm,cloth,drop,nz,stain,tone,glowAt,blurred,slab,FALLEN,COLD,PETAL,leaves,strewer,trace,limb,bark,twigs,snowOn,dabs,g3,tiles,ROOFC,INK,PALE,WHITE,RED,GOLD,ZH,BOKU,SANS,TAU,openBook,yardFloor,sleeveBig,seatOf,pineOf,look:()=>look,
  within(v,f){const o=[w,h,s,gy,tall,cam];w=v.w;h=v.h;s=v.s;gy=v.gy;tall=v.tall;cam=v.cam;try{return f()}finally{[w,h,s,gy,tall,cam]=o}},speech};
// ring: seconds in which the last note of the film can still be heard. music.js waits for it
return{play,cover,away,LEN,get ring(){return score()?.ring||0},kit,SHOTS:SHOTS.map(q=>q[0]),at(t){frozen=t;if(!box)play();else if(S.court){T=t;draw(t)}},close};
})();
