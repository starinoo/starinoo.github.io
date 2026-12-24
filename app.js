/* Starino — okul öncesi eğitici oyunlar (v3) */
{
const $=s=>document.querySelector(s);
const app=$('#app');
const rnd=n=>Math.floor(Math.random()*n);
const pick=a=>a[rnd(a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const cap=s=>s.charAt(0).toLocaleUpperCase('tr-TR')+s.slice(1);
const low=s=>s.toLocaleLowerCase('tr-TR');
const ul=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- kalıcı veri: yalnızca bu cihazda (localStorage) ---------- */
let store={};
try{store=JSON.parse(localStorage.getItem('minikKasifler')||'{}')||{}}catch(e){store={}}
if(!Array.isArray(store.kids))store.kids=[];
if(!store.kids.length)store.kids.push(newKid('Misafir',0,3,store.stars|0));
if(!store.kids.some(k=>k.id===store.cur))store.cur=store.kids[0].id;
if(!Array.isArray(store.songs))store.songs=[];
delete store.stars;
function newKid(name,av,lvl,stars){return {id:'k'+Date.now().toString(36)+rnd(1e4),name,av,lvl,auto:true,stars:stars||0,ad:{},rc:{},it:{},days:{},tot:{}}}
const K=()=>store.kids.find(k=>k.id===store.cur)||store.kids[0];
const S={snd:store.snd!==false,n:1,col:0,shp:0,vow:0,
 tab:{sayilar:'ogren',sesler:'ogren',renkler:'ogren',sekiller:'ogren',hareket:'ogren',muzik:'calgi',sanat:'boya'},exp:{},wn:1,wv:0,wcase:'lo',wsh:0};
const G={sort:{},tm:[]};
const QZ={};
let saveT=0;
function save(){clearTimeout(saveT);saveT=setTimeout(saveNow,150)}
function saveNow(){try{store.snd=S.snd;localStorage.setItem('minikKasifler',JSON.stringify(store))}catch(e){}}
addEventListener('pagehide',saveNow);
function later(f,ms){const id=setTimeout(f,ms);G.tm.push(id);return id}
function clearT(){G.tm.forEach(clearTimeout);G.tm=[]}

/* ---------- gelişim düzeyi ---------- */
const LVN=['3 yaş','4 yaş','5 yaş','6 yaş'];
const LVAREA=['sayilar','sesler','renkler','sekiller','hareket','muzik'];
function LV(area){const k=K();const l=k.auto&&k.ad[area]?k.ad[area]:k.lvl;return Math.max(1,Math.min(4,l|0||3))}
const NOPT=area=>[2,3,3,4][LV(area)-1];
const NMAX=()=>{const r=K().rng;return r===5||r===10||r===20?r:[5,10,20,20][(K().lvl||3)-1]||5};
const ARNG=()=>K().arng===10?10:5;

/* ---------- hata defteri ve tekrar ---------- */
const DAY=864e5,BOXD=[0,DAY,3*DAY,7*DAY,14*DAY];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
let LASTLV=null;
function rec(key,lab,ok){const k=K(),area=key.split('|')[0],now=Date.now();
 const it=k.it[key]||(k.it[key]={a:0,w:0,b:0,d:0,l:lab});it.a++;it.l=lab;it.t=now;
 if(ok){it.b=Math.min(4,it.b+1);it.d=now+BOXD[it.b]}else{it.w++;it.b=0;it.d=now}
 const dk=today(),dd=k.days[dk]||(k.days[dk]={});const c=dd[area]||(dd[area]=[0,0]);c[ok?0:1]++;
 const t=k.tot[area]||(k.tot[area]=[0,0]);t[ok?0:1]++;
 const ds=Object.keys(k.days).sort();while(ds.length>90)delete k.days[ds.shift()];
 if(k.auto&&LVAREA.includes(area)){const r=k.rc[area]||(k.rc[area]=[]);r.push(ok?1:0);if(r.length>8)r.shift();
  if(r.length===8){const n=r.reduce((a,b)=>a+b,0),l=LV(area);
   if(n>=7&&l<4){k.ad[area]=l+1;k.rc[area]=[];LASTLV=[area,1]}
   else if(n<=3&&l>1){k.ad[area]=l-1;k.rc[area]=[];LASTLV=[area,-1]}}}
 save();if(LASTLV){const x=LASTLV;LASTLV=null;later(()=>lvToast(x),900)}}
const isWeak=it=>it.w>0&&it.b<3;
function dueList(area){const k=K(),now=Date.now();return Object.entries(k.it).filter(([key,it])=>isWeak(it)&&it.d<=now&&!(EM()&&key.startsWith('sesler|'))&&(!area||key.startsWith(area+'|'))).sort((a,b)=>b[1].w-a[1].w||a[1].d-b[1].d)}
/* zayıf bir konuyu %40 olasılıkla yeniden sor */
function weakPick(area,ok){if(Math.random()>.4)return null;const l=dueList(area).map(x=>x[0].slice(area.length+1)).filter(id=>!ok||ok(id));return l.length?pick(l.slice(0,4)):null}

/* ---------- konuşma: önceden kaydedilmiş doğal Türkçe ses (cihazın robot sesi hiç kullanılmaz) ---------- */
const SESP=window.SESP||{},SES=new Set(Object.keys(SESP)),PK=new Map();
/* sesler küçük paketlerde: her kayıt bir paketin içindeki bayt aralığı */
function pack(i){let p=PK.get(i);if(!p){p=fetch('ses/p'+String(i).padStart(3,'0')+'.mp3').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()});p.catch(()=>PK.delete(i));PK.set(i,p)}return p}
function bytes(h){const e=SESP[h];if(!e)return Promise.reject(new Error('no clip'));return pack(e[0]).then(b=>b.slice(e[1],e[1]+e[2]))}
function hk(t){t=low(t).replace(/\s+/g,' ').trim();let h=0x811c9dc5;for(const ch of t){const c=ch.codePointAt(0);h^=c&255;h=Math.imul(h,16777619)>>>0;h^=c>>>8;h=Math.imul(h,16777619)>>>0}return h.toString(36)}
let AC=null,NB=null,SPG=null,FXG=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();SPG=AC.createGain();SPG.gain.value=1;SPG.connect(AC.destination);FXG=AC.createGain();FXG.gain.value=.9;FXG.connect(AC.destination)}catch(e){return null}}if(AC.state!=='running'){try{AC.resume()}catch(e){}}return AC}
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
/* ilk dokunuşta ses motorunu aç (iPhone/iPad için gerekli) */
let UNL=false;
function unlock(){const c=ac();if(!c||UNL)return;try{const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0);UNL=true}catch(e){}}
['pointerdown','touchend','keydown'].forEach(ev=>addEventListener(ev,unlock,{capture:true,passive:true}));
const BUF=new Map();
function clip(h){let p=BUF.get(h);if(!p){const c=ac();p=c?bytes(h).then(b=>new Promise((res,rej)=>c.decodeAudioData(b,res,rej))):Promise.reject(new Error('no audio'));p.catch(()=>BUF.delete(h));BUF.set(h,p)}return p}
const AU=new Audio();AU.preload='auto';
let QU=[],curT='',GEN=0,SRC=null;
AU.addEventListener('ended',()=>{if(curT&&AU.dataset.g==String(GEN)){curT='';nextQ(GEN)}});
AU.addEventListener('error',()=>{if(curT&&AU.dataset.g==String(GEN)){curT='';nextQ(GEN)}});
function stopSay(){GEN++;QU=[];curT='';if(SRC){try{SRC.onended=null;SRC.stop()}catch(e){}SRC=null}try{AU.pause()}catch(e){}}
const busy=()=>!!(QU.length||curT);
let SAYX=null;
function say(...items){stopSay();items=items.flat();if(SAYX)items=SAYX(items);if(window.__said)window.__said.push([performance.now()|0,items.filter(x=>typeof x==='string').join(' | ')]);if(!S.snd){items.filter(x=>typeof x==='function').forEach(f=>f());return}ac();QU=items;nextQ(GEN)}
function nextQ(g){if(g!==GEN)return;const it=QU.shift();if(it===undefined){curT='';return}
 if(typeof it==='function'){it();nextQ(g);return}
 if(typeof it==='number'){setTimeout(()=>nextQ(g),it);return}
 const h=hk(it);
 if(!SES.has(h)){if(window.__miss)window.__miss.add(it);nextQ(g);return}
 curT=it;const nx=QU.find(x=>typeof x==='string');if(nx&&SES.has(hk(nx)))clip(hk(nx));
 clip(h).then(buf=>{if(g!==GEN)return;const c=ac();const s=c.createBufferSource();s.buffer=buf;s.connect(SPG);s.onended=()=>{if(SRC===s){SRC=null;if(g===GEN){curT='';nextQ(g)}}};SRC=s;s.start()})
 .catch(()=>{if(g!==GEN)return;const skip=()=>{if(g===GEN&&curT===it){curT='';nextQ(g)}};bytes(h).then(b=>{if(g!==GEN)return;if(AU.dataset.u)URL.revokeObjectURL(AU.dataset.u);const u=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));AU.dataset.u=u;AU.dataset.g=g;AU.src=u;const p=AU.play();if(p&&p.catch)p.catch(skip)}).catch(skip)})}
const preload=(...t)=>{if(S.snd)(SAYX?SAYX(t.flat()):t.flat()).forEach(x=>{if(typeof x==='string'&&SES.has(hk(x)))clip(hk(x))})};

/* ---------- müzik ve efekt sesleri (cihazda üretilir) ---------- */
function noiseBuf(c){if(NB)return NB;NB=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return NB}
/* çalan müziği durdurma: notalar önceden sıralandığı için ses yolu kapatılıp yenisi açılır */
let MUSEND=0,MT=[];
const musT=(t,d)=>{if(AC&&t>AC.currentTime+.35)MUSEND=Math.max(MUSEND,t+d)};
function mlater(f,ms){const id=setTimeout(()=>{MT=MT.filter(x=>x!==id);f()},ms);MT.push(id);return id}
function musStop(){const c=AC,on=MT.length||(c&&MUSEND>c.currentTime);MT.forEach(clearTimeout);MT=[];MUSEND=0;
 if(on&&c){const o=FXG,t=c.currentTime;try{o.gain.cancelScheduledValues(t);o.gain.setValueAtTime(o.gain.value,t);o.gain.linearRampToValueAtTime(0,t+.04)}catch(e){}setTimeout(()=>{try{o.disconnect()}catch(e){}},80);FXG=c.createGain();FXG.gain.value=.9;FXG.connect(c.destination)}
 document.querySelectorAll('#app .sing').forEach(b=>b.classList.remove('sing'));document.querySelectorAll('#lad .on').forEach(b=>b.classList.remove('on'));
 if(G.xy&&G.xy.play){G.xy.play=0;if(document.querySelector('#xy'))render(true)}}
function env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function osc(f,t,dur,type,vol,f2,a){const c=ac();if(!c)return;musT(t,dur);const o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur*.8);env(g,t,a||.005,vol,dur);o.connect(g);g.connect(FXG);o.start(t);o.stop(t+dur+.1)}
function nz(t,dur,ft,ff,vol,q,a){const c=ac();if(!c)return;musT(t,dur);const s=c.createBufferSource();s.buffer=noiseBuf(c);const f=c.createBiquadFilter();f.type=ft;f.frequency.value=ff;if(q)f.Q.value=q;const g=c.createGain();env(g,t,a||.003,vol,dur);s.connect(f);f.connect(g);g.connect(FXG);s.start(t,Math.random());s.stop(t+dur+.1)}
const H={
 bum:(t,v=1)=>{osc(120,t,.9,'sine',.9*v,42);osc(70,t,.7,'triangle',.35*v);nz(t,.1,'lowpass',700,.35*v)},
 rim:t=>{nz(t,.06,'bandpass',2600,.5,2);osc(340,t,.08,'triangle',.18)},
 dum:t=>{osc(98,t,.55,'sine',.85,68);nz(t,.08,'lowpass',380,.35)},
 tek:(t,v=1)=>{nz(t,.07,'bandpass',3400,.55*v,2.2);osc(640,t,.07,'sine',.16*v)},
 jing:(t,v=1)=>{[6200,7400,8600].forEach((f,i)=>nz(t+i*.012,.28,'bandpass',f,.16*v,8))},
 skin:t=>{osc(210,t,.16,'sine',.5,120);nz(t,.05,'lowpass',900,.25)},
 shk:(t,v=1)=>nz(t,.07,'highpass',4800,.42*v,0,.012),
 ting:(t,v=1)=>{[1,2.76,5.4,8.93].forEach((m,i)=>osc(1180*m,t,2.6-i*.5,'sine',.13*v/(i+1)))},
 wood:(t,f,v=1)=>{osc(f,t,.75,'sine',.36*v);osc(f*4,t,.12,'sine',.06*v);osc(f*10,t,.03,'sine',.02*v)},
 pno:(t,f,v=1,d=1.8)=>{[[1,.3],[2,.12],[3,.06],[4,.035],[5,.02]].forEach(([m,a])=>osc(f*m*(1+(Math.random()-.5)*.001),t,d/(m*.6+.4),'sine',a*v,0,.004))}
};
const F=n=>440*Math.pow(2,(n-69)/12);
const SND={
 davul:t=>{[[0,1],[.5,1],[1,1],[1.5,.8],[1.75,.8],[2.25,1]].forEach(([d,v])=>H.bum(t+d,v));[.75,1.25,2,2.5].forEach(d=>H.rim(t+d))},
 darbuka:t=>{const u=.21;'D.TTD.T.D.TTD.TK'.split('').forEach((x,i)=>{if(x==='D')H.dum(t+i*u);else if(x==='T')H.tek(t+i*u);else if(x==='K')H.tek(t+i*u,.55)})},
 tef:t=>{H.skin(t);H.jing(t);for(let i=0;i<6;i++)H.jing(t+.45+i*.07,.55);H.skin(t+1);H.jing(t+1);H.skin(t+1.5);H.jing(t+1.5);for(let i=0;i<8;i++)H.jing(t+2+i*.07,.55)},
 marakas:t=>{for(let i=0;i<12;i++)H.shk(t+i*.22,i%4===0?1:.6);H.shk(t+2.7,1)},
 ucgenzil:t=>{H.ting(t);H.ting(t+1.1,.8);H.ting(t+1.6,.9)},
 ksilofon:(t,f)=>{if(f){H.wood(t,f);return}[72,76,79,84,79,76,72].forEach((n,i)=>H.wood(t+i*.32,F(n)))},
 piyano:t=>{[72,74,76,72,76,77,79].forEach((n,i)=>H.pno(t+i*.34,F(n)));[60,64,67,72].forEach(n=>H.pno(t+2.45,F(n),.8,2.4))}
};
const SNDLEN={davul:3,darbuka:3.4,tef:2.8,marakas:3,ucgenzil:3.6,ksilofon:2.6,piyano:4.4};
function snd(k,arg,dt=0){if(!S.snd)return;const c=ac();if(!c)return;SND[k](c.currentTime+.03+dt,arg)}
function chime(ok){if(!S.snd)return;const c=ac();if(!c)return;const t=c.currentTime+.02;(ok?[523,659,784]:[392,330]).forEach((f,i)=>osc(f,t+i*.12,.3,'sine',.16))}
/* ince ve kalın ses örnekleri */
function bird(t){for(let i=0;i<7;i++){const s=t+i*.28+(i>3?.25:0);osc(2600,s,.09,'sine',.18,3600);osc(3400,s+.1,.08,'sine',.12,2700)}}
function bear(t){const c=ac();if(!c)return;musT(t+.9,.9);[0,.9].forEach(d=>{const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(95,t+d);o.frequency.linearRampToValueAtTime(70,t+d+.7);l.frequency.value=22;lg.gain.value=9;l.connect(lg);lg.connect(o.frequency);f.type='lowpass';f.frequency.value=420;env(g,t+d,.08,.55,.7);o.connect(f);f.connect(g);g.connect(FXG);o.start(t+d);l.start(t+d);o.stop(t+d+.9);l.stop(t+d+.9)})}
function motif(hi){const c=ac();if(!c||!S.snd)return;const t=c.currentTime+.05;(hi?[84,86,84,88,91,88]:[43,45,43,40,38,36]).forEach((n,i)=>{const f=F(n);if(hi)osc(f,t+i*.3,.32,'sine',.22);else{osc(f,t+i*.3,.4,'triangle',.55);osc(f*2,t+i*.3,.35,'sawtooth',.04)}})}
/* şarkı ezgisi (Daha dün annemizin) hızlı ya da yavaş */
const TUN=[[72,1],[72,1],[79,1],[79,1],[81,1],[81,1],[79,2],[77,1],[77,1],[76,1],[76,1],[74,1],[74,1],[72,2]];
function tune(fast,drum){const c=ac();if(!c||!S.snd)return 0;const t=c.currentTime+.05,u=fast?.19:.62;let x=0;
 if(drum){const n=fast?14:5,g=fast?.2:.75;for(let i=0;i<n;i++)H.bum(t+i*g,.8);return n*g}
 TUN.forEach(([n,d])=>{H.wood(t+x*u,F(n));x+=d});return x*u}
function tempo(fast){return tune(fast,rnd(2)===0)}

/* ---------- çizimler (64x64) ---------- */
const I={
telefon:()=>`<rect x="17" y="4" width="30" height="56" rx="6" fill="#26324f"/><rect x="20" y="11" width="24" height="38" rx="2" fill="#8fd0ff"/><circle cx="32" cy="54.500" r="2.500" fill="#fff"/><path d="M27 26h4l5-5v18l-5-5h-4z" fill="#1a5fb4"/><path d="M39 25c3 3 3 7 0 10" fill="none" stroke="#1a5fb4" stroke-width="2" stroke-linecap="round"/>`,
elma:(c='#e23744')=>`<path d="M32 18c-6-5-20-4-20 12 0 12 8 24 14 24 3 0 4-2 6-2s3 2 6 2c6 0 14-12 14-24 0-16-14-17-20-12z" fill="${c}"/><path d="M32 18c0-5 2-9 6-11" stroke="#6b3b12" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 14c4-6 12-6 14-4-3 5-9 7-14 4z" fill="#3fa34d"/><ellipse cx="22" cy="29" rx="4" ry="6" fill="#fff" opacity=".35"/>`,
yildiz:()=>`<path d="M32 6l7.6 16.5 18 2-13.4 12.3 3.8 17.7L32 45.6 16 54.5l3.8-17.7L6.4 24.5l18-2z" fill="#ffc21a" stroke="#e09b00" stroke-width="2" stroke-linejoin="round"/>`,
balon:(c='#e23744')=>`<path d="M32 50c-3 5 3 8 0 13" stroke="#8a8a8a" stroke-width="1.5" fill="none"/><path d="M29 45h6l-3 5z" fill="${c}"/><ellipse cx="32" cy="25" rx="17" ry="20" fill="${c}" stroke="rgba(0,0,0,.12)"/><ellipse cx="25" cy="18" rx="4" ry="7" fill="#fff" opacity=".35"/>`,
balik:()=>`<path d="M46 32l12-10v20z" fill="#0f93a3"/><path d="M8 32c8-12 26-14 40 0-14 14-32 12-40 0z" fill="#1aa6c4"/><circle cx="19" cy="29" r="3" fill="#1d1b16"/><path d="M30 23c3 4 3 14 0 18" stroke="#0e7d95" stroke-width="2" fill="none"/>`,
cicek:(c='#d1306f')=>`<path d="M32 38v22" stroke="#3f8f3a" stroke-width="4"/><path d="M32 52c-6-6-14-6-16-2 4 4 10 4 16 2z" fill="#5bb04f"/><g fill="${c}"><circle cx="32" cy="14" r="9"/><circle cx="43.4" cy="22.3" r="9"/><circle cx="39.1" cy="35.7" r="9"/><circle cx="24.9" cy="35.7" r="9"/><circle cx="20.6" cy="22.3" r="9"/></g><circle cx="32" cy="26" r="7" fill="#ffc21a"/>`,
limon:()=>`<circle cx="52" cy="22" r="4" fill="#e6b800"/><circle cx="12" cy="44" r="4" fill="#e6b800"/><ellipse cx="32" cy="33" rx="22" ry="15" fill="#ffd400" transform="rotate(-25 32 33)"/><ellipse cx="25" cy="30" rx="6" ry="3" fill="#fff" opacity=".4" transform="rotate(-25 25 30)"/>`,
gokyuzu:()=>`<rect x="4" y="8" width="56" height="48" rx="10" fill="#3d8bfd"/><g fill="#fff"><circle cx="24" cy="34" r="8"/><circle cx="34" cy="30" r="10"/><circle cx="44" cy="35" r="7"/><rect x="17" y="35" width="33" height="8" rx="4"/></g>`,
yaprak:()=>`<path d="M10 54C10 26 28 10 54 10c0 28-16 44-44 44z" fill="#2f9e44"/><path d="M10 54L44 20" stroke="#1d6e2e" stroke-width="3" stroke-linecap="round"/>`,
havuc:()=>`<path d="M26 22c-6-8-4-14 0-16 2 4 4 10 4 16zM32 22c0-10 4-14 8-14 0 6-2 10-6 14zM36 22c4-6 10-8 14-6-2 4-8 6-14 6z" fill="#3fa34d"/><path d="M20 22h24l-10 38c-1 3-3 3-4 0z" fill="#f08a24"/><path d="M25 32h6M28 42h5M30 51h3" stroke="#c76a10" stroke-width="2" stroke-linecap="round"/>`,
uzum:()=>`<path d="M32 12c0-4 2-6 5-7" stroke="#6b3b12" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M36 9c5-3 11-1 12 2-5 3-9 2-12-2z" fill="#3fa34d"/><g fill="#7d3fb0"><circle cx="22" cy="20" r="7"/><circle cx="34" cy="19" r="7"/><circle cx="46" cy="21" r="7"/><circle cx="28" cy="31" r="7"/><circle cx="40" cy="31" r="7"/><circle cx="22" cy="42" r="7"/><circle cx="34" cy="42" r="7"/><circle cx="28" cy="53" r="7"/></g><g fill="#fff" opacity=".3"><circle cx="20" cy="18" r="2"/><circle cx="32" cy="17" r="2"/><circle cx="26" cy="29" r="2"/></g>`,
ayicik:()=>`<circle cx="16" cy="18" r="8" fill="#8b5a2b"/><circle cx="48" cy="18" r="8" fill="#8b5a2b"/><circle cx="16" cy="18" r="4" fill="#c48a55"/><circle cx="48" cy="18" r="4" fill="#c48a55"/><circle cx="32" cy="36" r="21" fill="#8b5a2b"/><ellipse cx="32" cy="44" rx="10" ry="8" fill="#d9b38c"/><circle cx="24" cy="31" r="2.8" fill="#1d1b16"/><circle cx="40" cy="31" r="2.8" fill="#1d1b16"/><ellipse cx="32" cy="41" rx="4" ry="3" fill="#1d1b16"/>`,
saat:()=>`<circle cx="32" cy="32" r="26" fill="#fff" stroke="#e07a12" stroke-width="5"/><path d="M32 32V16M32 32l10 6" stroke="#1d1b16" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="32" r="3" fill="#1d1b16"/>`,
simit:()=>`<circle cx="32" cy="32" r="19" fill="none" stroke="#c98a3e" stroke-width="13"/><circle cx="32" cy="32" r="19" fill="none" stroke="#e0a85c" stroke-width="7"/><g fill="#fff8e0"><circle cx="22" cy="18" r="1.4"/><circle cx="40" cy="15" r="1.4"/><circle cx="49" cy="28" r="1.4"/><circle cx="46" cy="45" r="1.4"/><circle cx="30" cy="51" r="1.4"/><circle cx="15" cy="40" r="1.4"/><circle cx="14" cy="26" r="1.4"/></g>`,
pencere:()=>`<rect x="10" y="10" width="44" height="44" rx="3" fill="#bfe0ff" stroke="#8b5a2b" stroke-width="5"/><path d="M32 10v44M10 32h44" stroke="#8b5a2b" stroke-width="4"/>`,
ev:()=>`<path d="M8 30L32 8l24 22z" fill="#e23744"/><rect x="14" y="30" width="36" height="26" fill="#ffd84d"/><rect x="28" y="40" width="9" height="16" fill="#8b5a2b"/>`,
kapi:()=>`<rect x="16" y="6" width="32" height="52" rx="3" fill="#a0612d" stroke="#6b3b12" stroke-width="3"/><circle cx="41" cy="34" r="3" fill="#ffc21a"/><rect x="21" y="12" width="22" height="16" rx="2" fill="none" stroke="#6b3b12" stroke-width="2"/>`,
yumurta:()=>`<ellipse cx="32" cy="34" rx="18" ry="24" fill="#fff4dc" stroke="#d9c39a" stroke-width="2.5"/><ellipse cx="25" cy="26" rx="4" ry="7" fill="#fff" opacity=".7"/>`,
tas:()=>`<path d="M10 44c0-12 10-22 24-22s20 10 20 20c0 8-8 12-22 12S10 52 10 44z" fill="#8d8a84"/><path d="M14 46c4 4 12 6 20 6" stroke="#6e6b66" stroke-width="2" fill="none"/><ellipse cx="27" cy="33" rx="7" ry="3" fill="#fff" opacity=".25"/>`,
mantar:()=>`<path d="M22 14h20l-3 38H25z" fill="#c9965b"/><ellipse cx="32" cy="14" rx="10" ry="4" fill="#ddb07a"/><circle cx="28" cy="26" r="1.6" fill="#9b6b35"/><circle cx="35" cy="36" r="1.6" fill="#9b6b35"/><circle cx="30" cy="44" r="1.6" fill="#9b6b35"/>`,
kasik:()=>`<rect x="30" y="28" width="4" height="30" rx="2" fill="#a9b0b8"/><ellipse cx="32" cy="18" rx="10" ry="13" fill="#c7ccd3" stroke="#8a929c" stroke-width="2"/><ellipse cx="29" cy="14" rx="3" ry="5" fill="#fff" opacity=".6"/>`,
top:()=>`<circle cx="32" cy="32" r="22" fill="#2166c4"/><path d="M10 32a22 22 0 0 0 44 0z" fill="#ffc21a"/><path d="M10 32h44" stroke="#fff" stroke-width="4"/><ellipse cx="24" cy="22" rx="5" ry="3" fill="#fff" opacity=".4"/>`,
para:()=>`<circle cx="32" cy="32" r="20" fill="#d4a017" stroke="#a87b05" stroke-width="3"/><circle cx="32" cy="32" r="13" fill="none" stroke="#a87b05" stroke-width="1.5"/><text x="32" y="38" font-size="16" text-anchor="middle" fill="#a87b05" font-weight="800" font-family="sans-serif">1</text>`,
tahta:()=>`<rect x="10" y="20" width="44" height="28" rx="3" fill="#d39a5a"/><path d="M14 28c8-3 16 3 36 0M14 38c10 3 22-3 36 0" stroke="#a66d33" stroke-width="2" fill="none"/>`,
atas:()=>`<path d="M24 52V18a8 8 0 0 1 16 0v28a5 5 0 0 1-10 0V22" fill="none" stroke="#7d8793" stroke-width="4" stroke-linecap="round"/>`,
firkete:()=>`<path d="M27 58V14a5 5 0 0 1 10 0c0 5 4 7 0 12s4 7 0 12 4 7 0 12 2 6 0 8" fill="none" stroke="#3a3a42" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
vida:()=>`<rect x="20" y="8" width="24" height="9" rx="3" fill="#8a929c"/><path d="M27 17h10v34l-5 9-5-9z" fill="#a9b0b8"/><path d="M26 23l12 3M26 31l12 3M26 39l12 3M27 47l10 3" stroke="#6d757e" stroke-width="2"/>`,
kapak:()=>`<circle cx="32" cy="32" r="21" fill="none" stroke="#b3202a" stroke-width="5" stroke-dasharray="3.5 3"/><circle cx="32" cy="32" r="18" fill="#d33a44"/><circle cx="32" cy="32" r="12" fill="#e9555a"/>`,
folyo:()=>`<path d="M12 34l7-15 15-7 15 7 5 15-7 15-15 5-14-6z" fill="#d6dce2" stroke="#9aa3ac" stroke-width="2" stroke-linejoin="round"/><path d="M19 19l13 13 17-6M32 32l-6 17M32 32l15 11" stroke="#9aa3ac" stroke-width="1.6" fill="none"/>`,
silgi:()=>`<g transform="rotate(-12 32 32)"><rect x="8" y="22" width="48" height="22" rx="4" fill="#f4a1b5"/><rect x="32" y="22" width="24" height="22" rx="4" fill="#5b8def"/><rect x="32" y="22" width="6" height="22" fill="#5b8def"/></g>`,
seker:()=>`<path d="M16 26l16-9 16 9v18l-16 9-16-9z" fill="#fff" stroke="#b9bec7" stroke-width="2" stroke-linejoin="round"/><path d="M16 26l16 9 16-9M32 35v18" stroke="#b9bec7" stroke-width="2" fill="none"/>`,
tuz:()=>`<path d="M22 24c0-8 4-12 10-12s10 4 10 12z" fill="#a9b0b8"/><path d="M22 24h20v30a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z" fill="#eef1f5" stroke="#a9b0b8" stroke-width="2"/><g fill="#555"><circle cx="28" cy="18" r="1.4"/><circle cx="36" cy="18" r="1.4"/><circle cx="32" cy="15" r="1.4"/></g><text x="32" y="45" font-size="13" text-anchor="middle" fill="#8a929c" font-weight="800" font-family="sans-serif">TUZ</text>`,
boya:()=>`<path d="M32 6C26 20 17 29 17 40a15 15 0 0 0 30 0c0-11-9-20-15-34z" fill="#e23744"/><ellipse cx="25" cy="40" rx="3" ry="7" fill="#fff" opacity=".35"/>`,
kum:()=>`<path d="M6 52c6-16 16-26 26-26s20 10 26 26z" fill="#e3c07a"/><g fill="#c9a050"><circle cx="22" cy="44" r="1.6"/><circle cx="34" cy="36" r="1.6"/><circle cx="42" cy="46" r="1.6"/><circle cx="30" cy="48" r="1.6"/><circle cx="38" cy="41" r="1.6"/></g>`,
pirinc:()=>`<g fill="#f6efdf" stroke="#c9bb98" stroke-width="1.3"><ellipse cx="22" cy="26" rx="3.5" ry="8" transform="rotate(-30 22 26)"/><ellipse cx="34" cy="22" rx="3.5" ry="8" transform="rotate(20 34 22)"/><ellipse cx="44" cy="34" rx="3.5" ry="8" transform="rotate(60 44 34)"/><ellipse cx="26" cy="42" rx="3.5" ry="8" transform="rotate(80 26 42)"/><ellipse cx="36" cy="44" rx="3.5" ry="8" transform="rotate(-10 36 44)"/></g>`,
miknatis:()=>`<path d="M12 10h14v22a6 6 0 0 0 12 0V10h14v22a20 20 0 0 1-40 0z" fill="#e23744"/><rect x="12" y="10" width="14" height="9" fill="#cfd6dd"/><rect x="38" y="10" width="14" height="9" fill="#cfd6dd"/>`,
bardak:()=>`<path d="M16 10h32l-4 46H20z" fill="#e6f3ff" stroke="#9fb3c8" stroke-width="2.5" stroke-linejoin="round"/><path d="M18.4 30h27.2l-2.3 26H20.7z" fill="#3aa655"/>`,
filiz:()=>`<ellipse cx="32" cy="57" rx="18" ry="5" fill="#8b5a2b"/><path d="M32 56V28" stroke="#3f8f3a" stroke-width="4"/><path d="M32 34c-14 0-20-8-20-18 12 0 20 6 20 18zM32 30c0-12 8-20 22-20 0 12-8 20-22 20z" fill="#5bb04f"/>`,
ari:()=>`<ellipse cx="24" cy="20" rx="10" ry="7" fill="#d8efff" stroke="#8fb7d9" stroke-width="1.5" transform="rotate(-25 24 20)"/><ellipse cx="40" cy="19" rx="10" ry="7" fill="#d8efff" stroke="#8fb7d9" stroke-width="1.5" transform="rotate(25 40 19)"/><path d="M52 38l8 0-8 4z" fill="#1d1b16"/><ellipse cx="33" cy="38" rx="20" ry="13" fill="#ffc21a"/><path d="M28 26.5v23M38 26.5v23" stroke="#1d1b16" stroke-width="5"/><circle cx="13" cy="37" r="8" fill="#1d1b16"/><circle cx="11" cy="35" r="2" fill="#fff"/>`,
araba:()=>`<path d="M6 42c0-6 4-9 9-9l7-11c1-2 3-3 5-3h14c2 0 4 1 5 3l7 11c5 0 9 3 9 9v6H6z" fill="#e23744"/><path d="M25 23h7v10H19zM36 23h6l6 10H36z" fill="#cfeaff"/><circle cx="19" cy="48" r="7" fill="#2b2b33"/><circle cx="46" cy="48" r="7" fill="#2b2b33"/><circle cx="19" cy="48" r="2.8" fill="#cfd6dd"/><circle cx="46" cy="48" r="2.8" fill="#cfd6dd"/>`,
ekmek:()=>`<path d="M8 40c0-14 10-22 24-22s24 8 24 22v8a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="#d8954a"/><path d="M8 40c0-14 10-22 24-22s24 8 24 22" fill="#e9b26a"/><path d="M20 26l-4 8M30 23l-3 9M40 24l-2 9M48 28l-2 7" stroke="#b9772f" stroke-width="2.5" stroke-linecap="round"/>`,
ampul:()=>`<g stroke="#f0b800" stroke-width="3" stroke-linecap="round"><path d="M32 2v5M12 10l4 4M52 10l-4 4M5 28h6M53 28h6"/></g><path d="M32 12a16 16 0 0 0-9 29c2 2 3 4 3 6v3h12v-3c0-2 1-4 3-6a16 16 0 0 0-9-29z" fill="#ffe066" stroke="#e0b100" stroke-width="2"/><rect x="25" y="50" width="14" height="9" rx="2" fill="#9aa3ac"/><path d="M26 54h12" stroke="#6d757e" stroke-width="1.5"/>`,
irmak:()=>`<rect x="4" y="8" width="56" height="48" rx="10" fill="#8fd17a"/><path d="M20 8c-6 10 14 14 6 24s-14 14-8 24h18c-6-10 4-14 10-24S40 18 40 8z" fill="#3d8bfd"/><path d="M27 18c2 2 5 2 7 0M22 40c2 2 5 2 7 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`,
inek:()=>`<ellipse cx="13" cy="22" rx="9" ry="5" fill="#f2f2f2" stroke="#555" stroke-width="1.5" transform="rotate(-20 13 22)"/><ellipse cx="51" cy="22" rx="9" ry="5" fill="#f2f2f2" stroke="#555" stroke-width="1.5" transform="rotate(20 51 22)"/><path d="M22 12l-4-7M42 12l4-7" stroke="#d9c39a" stroke-width="4" stroke-linecap="round"/><rect x="16" y="10" width="32" height="38" rx="14" fill="#fff" stroke="#555" stroke-width="1.5"/><path d="M17 20c6-2 8 4 4 10s-4-1-4-4z" fill="#1d1b16"/><path d="M40 12c6 0 8 6 6 10-4 2-8-2-6-10z" fill="#1d1b16"/><circle cx="25" cy="27" r="2.5" fill="#1d1b16"/><circle cx="39" cy="27" r="2.5" fill="#1d1b16"/><ellipse cx="32" cy="46" rx="15" ry="10" fill="#f5a3b5"/><circle cx="27" cy="46" r="2.3" fill="#9b4a5c"/><circle cx="37" cy="46" r="2.3" fill="#9b4a5c"/>`,
ip:()=>`<path d="M14 16c-6 30 4 44 18 44s24-14 18-44" fill="none" stroke="#e23744" stroke-width="3.5"/><rect x="9" y="4" width="10" height="15" rx="4" fill="#2166c4"/><rect x="45" y="4" width="10" height="15" rx="4" fill="#2166c4"/>`,
otobus:()=>`<rect x="6" y="14" width="52" height="34" rx="6" fill="#ffc21a"/><rect x="10" y="19" width="10" height="10" rx="2" fill="#cfeaff"/><rect x="23" y="19" width="10" height="10" rx="2" fill="#cfeaff"/><rect x="36" y="19" width="10" height="10" rx="2" fill="#cfeaff"/><rect x="49" y="19" width="6" height="18" rx="2" fill="#cfeaff"/><rect x="6" y="34" width="52" height="4" fill="#e09b00"/><circle cx="18" cy="50" r="6" fill="#2b2b33"/><circle cx="46" cy="50" r="6" fill="#2b2b33"/>`,
ok:()=>`<path d="M12 52L50 14" stroke="#8b5a2b" stroke-width="4" stroke-linecap="round"/><path d="M58 6L40 11l13 13z" fill="#8a929c"/><path d="M12 52l-2-14 8 8zM12 52l14 2-8-8z" fill="#e23744"/>`,
ordek:()=>`<ellipse cx="34" cy="42" rx="22" ry="13" fill="#ffd400"/><circle cx="22" cy="24" r="11" fill="#ffd400"/><path d="M11 24l-8 3 8 3z" fill="#f08a24"/><circle cx="20" cy="21" r="2.2" fill="#1d1b16"/><path d="M30 40c6-6 16-6 20 0-6 4-14 4-20 0z" fill="#f0b800"/><path d="M53 36l8-6-2 10z" fill="#ffd400"/>`,
orumcek:()=>`<path d="M32 2v13" stroke="#999" stroke-width="1.2"/><g stroke="#2b2b33" stroke-width="3" fill="none" stroke-linecap="round"><path d="M24 30l-12-10-4 6M24 34l-14-2-4 6M24 38l-12 6-2 8M26 41l-8 10-2 8M40 30l12-10 4 6M40 34l14-2 4 6M40 38l12 6 2 8M38 41l8 10 2 8"/></g><circle cx="32" cy="36" r="11" fill="#3b3b45"/><circle cx="32" cy="22" r="7" fill="#3b3b45"/><circle cx="29" cy="21" r="2" fill="#fff"/><circle cx="35" cy="21" r="2" fill="#fff"/>`,
ucak:()=>`<path d="M26 30L18 10h8l14 20zM26 38l-8 16h8l14-16z" fill="#2166c4"/><path d="M6 34c0-3 3-5 6-5h38c5 0 10 3 10 5s-5 5-10 5H12c-3 0-6-2-6-5z" fill="#e8ecf1" stroke="#8a929c" stroke-width="1.5"/><path d="M8 30L4 20h6l6 10z" fill="#e23744"/><g fill="#7fb5f5"><circle cx="34" cy="34" r="2"/><circle cx="40" cy="34" r="2"/><circle cx="46" cy="34" r="2"/></g>`,
ucurtma:()=>`<path d="M32 44c-4 4 4 6 0 10s4 6 0 8" stroke="#555" stroke-width="1.5" fill="none"/><path d="M32 4L52 24 32 44 12 24z" fill="#e23744"/><path d="M32 4L52 24H32zM12 24h20v20z" fill="#ffc21a"/><path d="M32 4v40M12 24h40" stroke="#8b5a2b" stroke-width="1.5"/><path d="M30 50l-4 2 4 2zM34 56l4 2-4 2z" fill="#2166c4"/>`,
utu:()=>`<path d="M22 22c0-6 4-10 10-10h14c4 0 6 3 6 6v4" fill="none" stroke="#2b3f6b" stroke-width="5" stroke-linecap="round"/><path d="M8 46c0-14 12-24 30-24h14c2 0 4 2 4 4v20z" fill="#5b8def"/><path d="M6 46h52v6H6z" fill="#b9c0c8"/><circle cx="30" cy="36" r="3" fill="#ffc21a"/>`,
sut:()=>`<path d="M18 22l6-12h16l6 12v34a2 2 0 0 1-2 2H20a2 2 0 0 1-2-2z" fill="#fff" stroke="#9fb3c8" stroke-width="2"/><path d="M18 22h28" stroke="#9fb3c8" stroke-width="2"/><rect x="18" y="30" width="28" height="16" fill="#2f7de1"/><text x="32" y="42" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" font-family="sans-serif">SÜT</text>`,
sekerleme:()=>`<path d="M6 22l12 10-12 10zM58 22L46 32l12 10z" fill="#f27ab0"/><circle cx="32" cy="32" r="14" fill="#e23744"/><path d="M32 32c0-4 5-5 7-1.5s-1.5 8.5-7 8.5-9.5-5-8.5-10.5 7-9.5 13.5-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>`,
cips:()=>`<path d="M14 8h36l-3 6 3 4v30l-3 4 3 4H14l3-4-3-4V18l3-4z" fill="#ffc21a" stroke="#e09b00" stroke-width="2"/><ellipse cx="32" cy="30" rx="10" ry="7" fill="#e9a23b"/><text x="32" y="50" text-anchor="middle" font-size="9" font-weight="800" fill="#b5420e" font-family="sans-serif">CİPS</text>`,
gazoz:()=>`<rect x="18" y="10" width="28" height="46" rx="5" fill="#e23744"/><rect x="18" y="10" width="28" height="5" rx="2" fill="#cfd6dd"/><rect x="18" y="51" width="28" height="5" rx="2" fill="#cfd6dd"/><path d="M22 28c6 4 14 4 20 0" stroke="#fff" stroke-width="3" fill="none"/><circle cx="26" cy="38" r="1.5" fill="#fff"/><circle cx="34" cy="42" r="1.5" fill="#fff"/>`,
pasta:()=>`<path d="M8 50L56 50 56 26 8 40z" fill="#f7d9a8"/><path d="M8 40L56 26 56 33 8 47z" fill="#f27ab0"/><path d="M8 40L56 26 44 20 8 34z" fill="#fff4dc"/><circle cx="44" cy="18" r="5" fill="#e23744"/>`,
disfircasi:()=>`<g transform="rotate(-30 32 32)"><rect x="4" y="34" width="40" height="7" rx="3.5" fill="#2166c4"/><rect x="40" y="31" width="18" height="10" rx="2" fill="#fff" stroke="#9fb3c8"/><path d="M43 31v-7M47 31v-7M51 31v-7M55 31v-7" stroke="#7fc6e8" stroke-width="2.5" stroke-linecap="round"/></g>`,
tarak:()=>`<rect x="8" y="18" width="48" height="10" rx="3" fill="#7d3fb0"/><path d="M12 28v18M17 28v18M22 28v18M27 28v18M32 28v18M37 28v18M42 28v18M47 28v18M52 28v18" stroke="#7d3fb0" stroke-width="3" stroke-linecap="round"/>`,
sabun:()=>`<rect x="10" y="28" width="40" height="24" rx="10" fill="#f27ab0"/><ellipse cx="24" cy="34" rx="8" ry="3" fill="#fff" opacity=".5"/><g fill="#e6f3ff" stroke="#9fb3c8"><circle cx="46" cy="18" r="7"/><circle cx="34" cy="14" r="5"/><circle cx="54" cy="8" r="4"/></g>`,
havlu:()=>`<rect x="8" y="6" width="48" height="5" rx="2.5" fill="#8a929c"/><rect x="12" y="8" width="40" height="48" rx="4" fill="#1aa6c4"/><rect x="12" y="44" width="40" height="5" fill="#fff" opacity=".7"/><rect x="12" y="16" width="40" height="3" fill="#fff" opacity=".5"/>`,
davul:()=>`<path d="M40 4L30 22M50 8L38 22" stroke="#8b5a2b" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="4" r="3" fill="#8b5a2b"/><circle cx="50" cy="8" r="3" fill="#8b5a2b"/><path d="M10 26v20c0 5 10 9 22 9s22-4 22-9V26c0 5-10 8-22 8S10 31 10 26z" fill="#e23744"/><path d="M12 30l8 22M24 34l5 20M40 34l-5 20M52 30l-8 22" stroke="#ffc21a" stroke-width="2"/><ellipse cx="32" cy="26" rx="22" ry="8" fill="#f6efdf" stroke="#8b5a2b" stroke-width="2"/>`,
ucgenzil:()=>`<path d="M32 4v6" stroke="#e23744" stroke-width="2"/><path d="M32 10L55 52H10L27 20" fill="none" stroke="#8a929c" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M44 20L58 46" stroke="#5d6670" stroke-width="3" stroke-linecap="round"/>`,
ksilofon:()=>`${['#e23744','#f08a24','#ffcc00','#2f9e44','#1aa6c4','#2f7de1','#7d3fb0'].map((c,i)=>`<rect x="${5+i*7.8}" y="${10+i*2.5}" width="6.4" height="${42-i*5}" rx="2" fill="${c}"/>`).join('')}<path d="M40 58L58 44" stroke="#8b5a2b" stroke-width="3" stroke-linecap="round"/><circle cx="58" cy="44" r="4" fill="#e23744"/>`,
marakas:()=>`<rect x="19" y="32" width="6" height="26" rx="3" fill="#8b5a2b"/><ellipse cx="22" cy="20" rx="12" ry="14" fill="#f08a24"/><g transform="rotate(15 46 34)"><rect x="43" y="34" width="6" height="26" rx="3" fill="#8b5a2b"/></g><ellipse cx="44" cy="22" rx="12" ry="14" fill="#2f9e44" transform="rotate(15 44 22)"/><path d="M15 14c4-3 9-1 11 3" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`,
tef:()=>`<circle cx="32" cy="32" r="22" fill="#f6efdf" stroke="#a0612d" stroke-width="6"/><g fill="#d6dce2" stroke="#8a929c"><circle cx="32" cy="10" r="4.5"/><circle cx="54" cy="32" r="4.5"/><circle cx="32" cy="54" r="4.5"/><circle cx="10" cy="32" r="4.5"/></g>`,
kus:()=>`<path d="M28 50v8M34 50v8" stroke="#f08a24" stroke-width="2.5"/><path d="M12 34L2 28l4 10z" fill="#2f7de1"/><ellipse cx="30" cy="36" rx="18" ry="14" fill="#2f7de1"/><circle cx="44" cy="24" r="10" fill="#2f7de1"/><path d="M53 23l8 3-8 3z" fill="#ffc21a"/><circle cx="46" cy="22" r="2.2" fill="#1d1b16"/><path d="M14 36c6-12 20-10 22 0-8 6-16 6-22 0z" fill="#1a5fb4"/>`,
tavsan:()=>`<ellipse cx="24" cy="14" rx="5" ry="13" fill="#f2f2f2" stroke="#bbb"/><ellipse cx="38" cy="14" rx="5" ry="13" fill="#f2f2f2" stroke="#bbb"/><ellipse cx="24" cy="14" rx="2" ry="9" fill="#f5a3b5"/><ellipse cx="38" cy="14" rx="2" ry="9" fill="#f5a3b5"/><circle cx="31" cy="38" r="17" fill="#f2f2f2" stroke="#bbb"/><circle cx="25" cy="35" r="2.4" fill="#1d1b16"/><circle cx="37" cy="35" r="2.4" fill="#1d1b16"/><ellipse cx="31" cy="42" rx="3" ry="2" fill="#f27ab0"/><path d="M31 44v4M27 48h8" stroke="#888" stroke-width="1.5"/>`,
kaplumbaga:()=>`<ellipse cx="16" cy="50" rx="5" ry="3" fill="#8fd17a"/><ellipse cx="42" cy="50" rx="5" ry="3" fill="#8fd17a"/><path d="M8 40l-5 2 5 2z" fill="#8fd17a"/><circle cx="54" cy="36" r="7" fill="#8fd17a"/><circle cx="56" cy="34" r="1.6" fill="#1d1b16"/><ellipse cx="30" cy="38" rx="22" ry="14" fill="#2f9e44"/><path d="M30 24v28M18 28l6 20M42 28l-6 20M8 38h44" stroke="#1d6e2e" stroke-width="2"/>`
};
/* v13: 3 boyutlu görseller (u/i/) */
const D3={goz:'o_goz',kulak:'o_kulak',burun:'o_burun',dil:'o_dil',el:'o_el',lutfen:'s_lutfen',kalp:'e_kalp',tesekkur:'s_kalp',rica:'s_rica',ozur:'s_ozur',gunaydin:'s_gunaydin',iyigece:'s_iyigece',afiyet:'s_afiyet',bandaj:'s_bandaj',iyi:'d_iyi',kotu:'d_kotu',top:'e_top',cicek:'e_cicek',kedi:'e_kedi',elma:'e_elma',agac:'e_agac',gunes:'e_gunes'};
const i3=(f,cls='')=>`<svg viewBox="0 0 64 64" class="ic d3 ${cls}" aria-hidden="true"><image href="u/i/${f}.webp" width="64" height="64"/></svg>`;
const ic=(k,c)=>!c&&D3[k]?i3(D3[k]):`<svg viewBox="0 0 64 64" class="ic" aria-hidden="true">${I[k](c)}</svg>`;
const SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const blob=c=>`<svg viewBox="0 0 200 180" aria-hidden="true"><path d="M100 14c30 0 46 18 62 30s28 34 20 62-30 52-66 58-70-6-86-34S16 68 36 44 70 14 100 14z" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width="4"/><ellipse cx="70" cy="56" rx="16" ry="9" fill="#fff" opacity=".35"/></svg>`;
const potSvg=c=>`<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="18" width="40" height="38" rx="6" fill="#dfe4ea" stroke="#9aa3ac" stroke-width="2"/><path d="M12 24h40v4H12z" fill="#b8c0c8"/><path d="M14 30h36v20a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" fill="${c}" stroke="rgba(0,0,0,.15)"/></svg>`;
Object.assign(I,{
agac:()=>`<rect x="28" y="36" width="8" height="22" rx="2" fill="#8b5a2b"/><circle cx="20" cy="32" r="11" fill="#3fae54"/><circle cx="44" cy="32" r="11" fill="#3fae54"/><circle cx="32" cy="22" r="16" fill="#2f9e44"/><circle cx="26" cy="16" r="4" fill="#fff" opacity=".2"/>`,
armut:()=>`<path d="M32 14c-6 0-8 6-8 12 0 4-8 8-8 18 0 9 7 14 16 14s16-5 16-14c0-10-8-14-8-18 0-6-2-12-8-12z" fill="#c4d93f"/><path d="M32 14c0-4 1-7 4-9" stroke="#6b3b12" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 10c4-4 10-3 11 0-4 3-8 3-11 0z" fill="#3fa34d"/><ellipse cx="24" cy="42" rx="3.5" ry="6" fill="#fff" opacity=".35"/>`,
eldiven:()=>`<path d="M18 52V28c0-11 6-18 14-18s13 7 13 16v9l5-5c3-3 8 0 6 4l-9 14v4z" fill="#e23744"/><rect x="16" y="50" width="36" height="9" rx="3" fill="#ffc21a"/><path d="M23 21c2-4 5-6 9-6" stroke="#fff" stroke-width="2.5" opacity=".4" fill="none" stroke-linecap="round"/>`,
etek:()=>`<rect x="20" y="10" width="24" height="8" rx="2" fill="#7d3fb0"/><path d="M20 18h24l12 38H8z" fill="#d1306f"/><path d="M26 18l-6 38M32 18v38M38 18l6 38" stroke="#a8235a" stroke-width="2"/>`,
ispanak:()=>`<path d="M32 58V30" stroke="#3f8f3a" stroke-width="3"/><path d="M32 42C18 42 10 32 12 16c12 0 20 10 20 26z" fill="#2f9e44"/><path d="M32 42c14 0 22-10 20-26-12 0-20 10-20 26z" fill="#3aa655"/><path d="M32 36c-6-10-4-22 0-30 4 8 6 20 0 30z" fill="#1e7d36"/><path d="M14 18l16 22M50 18L34 40" stroke="#1d6e2e" stroke-width="1.5"/><rect x="26" y="48" width="12" height="6" rx="2" fill="#e23744"/>`,
izgara:()=>`<path d="M20 16c-2-4 2-6 0-10M32 16c-2-4 2-6 0-10M44 16c-2-4 2-6 0-10" stroke="#9aa3ac" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="23" cy="31" rx="8" ry="5" fill="#a0522d"/><ellipse cx="42" cy="31" rx="7" ry="4.5" fill="#e23744"/><rect x="10" y="22" width="44" height="20" rx="3" fill="none" stroke="#3b3b45" stroke-width="3"/><path d="M19 22v20M28 22v20M37 22v20M46 22v20" stroke="#3b3b45" stroke-width="2"/><path d="M15 44l-4 13M49 44l4 13M32 44v13" stroke="#3b3b45" stroke-width="3" stroke-linecap="round"/>`,
ihlamur:()=>`<path d="M24 20c-2-4 2-6 0-10M32 20c-2-4 2-6 0-10" stroke="#b9c0c8" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M46 30h4a6 6 0 0 1 0 12h-5" fill="none" stroke="#c9a26b" stroke-width="3"/><path d="M12 26h34v14a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14z" fill="#fff" stroke="#c9a26b" stroke-width="2.5"/><ellipse cx="29" cy="27" rx="16" ry="3" fill="#d9a441"/><path d="M8 58h46" stroke="#c9a26b" stroke-width="3" stroke-linecap="round"/><path d="M42 4c8 0 12 6 10 12-8 0-12-6-10-12z" fill="#7fb24a"/><path d="M43 5l8 10" stroke="#5a8a2a" stroke-width="1.2"/>`,
igne:()=>`<path d="M14 52L50 12" stroke="#8a929c" stroke-width="4" stroke-linecap="round"/><ellipse cx="47" cy="15" rx="2.2" ry="5" fill="#fff" stroke="#6d757e" stroke-width="1.5" transform="rotate(42 47 15)"/><path d="M47 15c8 4 6 14-2 18s-20 4-24 14" stroke="#e23744" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
incir:()=>`<path d="M32 12V5" stroke="#5a7a2a" stroke-width="3" stroke-linecap="round"/><path d="M32 12c-4 0-6 4-8 8-6 4-14 10-14 22 0 10 10 16 22 16s22-6 22-16c0-12-8-18-14-22-2-4-4-8-8-8z" fill="#6b3a7a"/><ellipse cx="22" cy="36" rx="4" ry="7" fill="#fff" opacity=".2"/><path d="M27 55c2-5 8-5 10 0" stroke="#d1306f" stroke-width="2" fill="none"/>`,
inci:()=>`<path d="M8 40c0-16 11-28 24-28s24 12 24 28z" fill="#f2c9d6" stroke="#d9a0b4" stroke-width="2"/><path d="M14 40c2-10 6-18 18-22M32 40V18M50 40c-2-10-6-18-18-22" stroke="#d9a0b4" stroke-width="1.5" fill="none"/><path d="M6 42h52c0 8-11 14-26 14S6 50 6 42z" fill="#e8a9be"/><circle cx="32" cy="42" r="8" fill="#fdfcfa" stroke="#d6d0c4" stroke-width="1.5"/><circle cx="29" cy="39" r="2.5" fill="#fff"/>`,
okul:()=>`<path d="M32 10V2" stroke="#555" stroke-width="2"/><path d="M32 2h10v6H32z" fill="#e23744"/><rect x="8" y="26" width="48" height="30" fill="#f4d58d"/><path d="M4 28L32 10l28 18z" fill="#e23744"/><rect x="27" y="40" width="10" height="16" fill="#8b5a2b"/><rect x="13" y="32" width="9" height="8" fill="#bfe0ff"/><rect x="42" y="32" width="9" height="8" fill="#bfe0ff"/><circle cx="32" cy="22" r="4" fill="#fff" stroke="#555" stroke-width="1.5"/>`,
odun:()=>`<rect x="12" y="20" width="40" height="12" rx="6" fill="#8b5a2b"/><circle cx="52" cy="26" r="6" fill="#d9a66c" stroke="#8b5a2b" stroke-width="2"/><rect x="8" y="33" width="44" height="12" rx="6" fill="#a0612d"/><circle cx="52" cy="39" r="6" fill="#e0b07a" stroke="#a0612d" stroke-width="2"/><circle cx="52" cy="39" r="2.5" fill="none" stroke="#a0612d" stroke-width="1.2"/><rect x="6" y="46" width="44" height="12" rx="6" fill="#8b5a2b"/><circle cx="50" cy="52" r="6" fill="#d9a66c" stroke="#8b5a2b" stroke-width="2"/>`,
oklava:()=>`<ellipse cx="32" cy="52" rx="24" ry="6" fill="#f6efdf" stroke="#e3d6c2" stroke-width="2"/><g transform="rotate(-20 32 32)"><rect x="14" y="25" width="36" height="14" rx="7" fill="#d9a66c"/><rect x="4" y="29" width="12" height="6" rx="3" fill="#a0612d"/><rect x="48" y="29" width="12" height="6" rx="3" fill="#a0612d"/><path d="M20 29h24" stroke="#fff" stroke-width="2" opacity=".4" stroke-linecap="round"/></g>`,
odul:()=>`<path d="M20 14h-8c0 8 4 12 9 12M44 14h8c0 8-4 12-9 12" fill="none" stroke="#e0a800" stroke-width="3.5"/><path d="M20 10h24v14c0 9-5 15-12 15s-12-6-12-15z" fill="#ffc21a"/><rect x="28" y="38" width="8" height="8" fill="#e0a800"/><rect x="20" y="46" width="24" height="9" rx="2" fill="#8b5a2b"/><path d="M32 15l2 4 4 .5-3 3 .8 4-3.8-2-3.8 2 .8-4-3-3 4-.5z" fill="#fff" opacity=".85"/>`,
onluk:()=>`<path d="M22 8h20l4 10 10 6-4 10-6-3v27H18V31l-6 3-4-10 10-6z" fill="#2166c4"/><path d="M24 8l8 10 8-10z" fill="#fff"/><path d="M32 18v40" stroke="#1a4f99" stroke-width="1.5"/><circle cx="32" cy="28" r="1.8" fill="#fff"/><circle cx="32" cy="38" r="1.8" fill="#fff"/><circle cx="32" cy="48" r="1.8" fill="#fff"/><rect x="20" y="40" width="8" height="8" rx="1" fill="none" stroke="#fff" stroke-width="1.5"/>`,
orgu:()=>`<path d="M40 4l-6 36M54 10L34 40" stroke="#8a929c" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="40" r="18" fill="#e23744"/><path d="M14 34c10 4 22 4 32-4M13 44c12 2 24 0 34-8M18 52c10-2 20-6 26-14M22 24c4 8 6 18 4 34M34 22c4 10 4 22 0 36" stroke="#b81f2c" stroke-width="1.8" fill="none"/><circle cx="40" cy="4" r="3" fill="#ffc21a"/><circle cx="54" cy="10" r="3" fill="#ffc21a"/>`,
ugur:()=>`<path d="M27 9l-4-6M37 9l4-6" stroke="#1d1b16" stroke-width="2" stroke-linecap="round"/><ellipse cx="32" cy="38" rx="20" ry="21" fill="#e23744"/><path d="M32 18v41" stroke="#1d1b16" stroke-width="2.5"/><circle cx="22" cy="30" r="4" fill="#1d1b16"/><circle cx="42" cy="30" r="4" fill="#1d1b16"/><circle cx="20" cy="44" r="3.5" fill="#1d1b16"/><circle cx="44" cy="44" r="3.5" fill="#1d1b16"/><circle cx="26" cy="53" r="3" fill="#1d1b16"/><circle cx="38" cy="53" r="3" fill="#1d1b16"/><circle cx="32" cy="16" r="8" fill="#1d1b16"/><circle cx="29" cy="14" r="1.6" fill="#fff"/><circle cx="35" cy="14" r="1.6" fill="#fff"/>`,
un:()=>`<path d="M16 18c0-6 4-8 16-8s16 2 16 8l4 34c0 4-6 6-20 6s-20-2-20-6z" fill="#f6efdf" stroke="#d9c39a" stroke-width="2"/><path d="M20 16c4 4 20 4 24 0" stroke="#c9a26b" stroke-width="3" fill="none"/><text x="32" y="44" text-anchor="middle" font-size="14" font-weight="800" fill="#b08a4a" font-family="sans-serif">UN</text>`,
uzay:()=>`<rect x="4" y="4" width="56" height="56" rx="12" fill="#1d2a5c"/><g fill="#fff"><circle cx="12" cy="14" r="1.3"/><circle cx="18" cy="24" r="1"/><circle cx="52" cy="40" r="1.3"/><circle cx="48" cy="52" r="1"/><circle cx="10" cy="40" r="1"/></g><circle cx="45" cy="19" r="8" fill="#f08a24"/><ellipse cx="45" cy="19" rx="13" ry="3" fill="none" stroke="#ffc21a" stroke-width="2" transform="rotate(-20 45 19)"/><path d="M26 48l3 8 3-8z" fill="#ffc21a"/><path d="M20 46l-4 6h8zM38 46l4 6h-8z" fill="#e23744"/><path d="M20 47l6-23c1-3 5-3 6 0l6 23z" fill="#fff"/><circle cx="29" cy="33" r="3" fill="#7fc6e8"/>`,
ucgen:()=>`<polygon points="32,8 58,54 6,54" fill="#e07a12" stroke="rgba(0,0,0,.18)" stroke-width="2" stroke-linejoin="round"/>`,
uc:()=>`<circle cx="32" cy="32" r="26" fill="#2166c4"/><text x="32" y="47" text-anchor="middle" font-size="42" font-weight="800" fill="#fff" font-family="'Baloo 2',sans-serif">3</text>`,
uniforma:()=>`<path d="M22 8h20l4 8 10 6-4 12-6-3v29H18V31l-6 3-4-12 10-6z" fill="#3b5ba8"/><path d="M25 8l7 8 7-8z" fill="#2a4580"/><path d="M32 16v44" stroke="#2a4580" stroke-width="1.5"/><path d="M38 25l5 2-1 6-4 1-4-1-1-6z" fill="#ffc21a"/><rect x="19" y="26" width="9" height="6" rx="1" fill="#2a4580"/><circle cx="32" cy="38" r="1.5" fill="#ffc21a"/><circle cx="32" cy="48" r="1.5" fill="#ffc21a"/>`,
yogurt:()=>`<path d="M44 8L34 26" stroke="#a9b0b8" stroke-width="3" stroke-linecap="round"/><path d="M14 26h36l-4 26c-1 4-3 6-7 6H25c-4 0-6-2-7-6z" fill="#fff" stroke="#9fb3c8" stroke-width="2"/><ellipse cx="32" cy="26" rx="18" ry="5" fill="#f8f8f4" stroke="#9fb3c8" stroke-width="2"/><rect x="16" y="34" width="32" height="10" fill="#2f7de1" opacity=".85"/><text x="32" y="42" text-anchor="middle" font-size="7" font-weight="800" fill="#fff" font-family="sans-serif">YOĞURT</text>`,
domates:()=>`<circle cx="32" cy="36" r="20" fill="#e23744"/><path d="M32 18l-8-4 4 6-8 2 8 2-2 6 6-4 6 4-2-6 8-2-8-2 4-6z" fill="#3fa34d"/><ellipse cx="24" cy="31" rx="4" ry="6" fill="#fff" opacity=".35"/>`,
su:()=>`<path d="M18 10h28l-4 46H22z" fill="#e6f3ff" stroke="#9fb3c8" stroke-width="2.5" stroke-linejoin="round"/><path d="M19.6 26h24.8l-2.6 30H22.2z" fill="#4aa3e8" opacity=".75"/><path d="M26 32v18" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>`,
muz:()=>`<path d="M12 18c2 22 18 36 40 30 4-1 4-5 0-5-16 2-30-8-34-26-1-3-6-3-6 1z" fill="#ffd400" stroke="#e0b100" stroke-width="2"/><path d="M10 16l2-6 5 4z" fill="#6b5a2a"/><path d="M18 22c4 12 14 20 28 22" stroke="#e0b100" stroke-width="1.5" fill="none"/>`,
peynir:()=>`<path d="M8 30l30-14 18 10v20L26 58 8 48z" fill="#fffdf2" stroke="#d9cfb0" stroke-width="2" stroke-linejoin="round"/><path d="M8 30l18 10 30-14M26 40v18" stroke="#d9cfb0" stroke-width="2" fill="none"/><circle cx="16" cy="44" r="2" fill="#efe6c8"/><circle cx="40" cy="44" r="2.5" fill="#efe6c8"/>`,
mercimek:()=>`<path d="M22 20c-2-4 2-6 0-10M30 20c-2-4 2-6 0-10" stroke="#b9c0c8" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M6 30h52c0 16-12 26-26 26S6 46 6 30z" fill="#fff" stroke="#c7cdd4" stroke-width="2"/><ellipse cx="32" cy="30" rx="26" ry="7" fill="#f08a24"/><g fill="#d06a10"><circle cx="22" cy="29" r="1.5"/><circle cx="34" cy="31" r="1.5"/><circle cx="44" cy="28" r="1.5"/></g><path d="M38 28l14-20" stroke="#a9b0b8" stroke-width="3" stroke-linecap="round"/>`,
kurufasulye:()=>`<path d="M6 30h52c0 16-12 26-26 26S6 46 6 30z" fill="#fff" stroke="#c7cdd4" stroke-width="2"/><ellipse cx="32" cy="30" rx="26" ry="7" fill="#c8402c"/><g fill="#fff4dc" stroke="#d9c39a" stroke-width="1"><ellipse cx="20" cy="29" rx="4" ry="2.5"/><ellipse cx="30" cy="31" rx="4" ry="2.5" transform="rotate(20 30 31)"/><ellipse cx="40" cy="28" rx="4" ry="2.5" transform="rotate(-15 40 28)"/><ellipse cx="47" cy="32" rx="3.5" ry="2.2"/><ellipse cx="26" cy="26.5" rx="3.5" ry="2.2" transform="rotate(-20 26 26)"/></g>`,
kizartma:()=>`<path d="M19 26l3-18 4 18M27 26l2-20 4 20M34 26l4-17 2 17M41 26l5-14 1 14" stroke="#ffc21a" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M14 24h36l-5 34H19z" fill="#e23744"/><path d="M20 34c4 4 20 4 24 0" stroke="#fff" stroke-width="3" fill="none"/>`,
sabah:()=>`<rect x="4" y="8" width="56" height="48" rx="10" fill="#ffe7b3"/><g stroke="#f0a500" stroke-width="3" stroke-linecap="round"><path d="M32 16v6M15 24l4 4M49 24l-4 4M8 38h6M50 38h6"/></g><circle cx="32" cy="42" r="13" fill="#ffc21a"/><path d="M4 42h56v4a10 10 0 0 1-10 10H14A10 10 0 0 1 4 46z" fill="#8fd17a"/>`,
tabak:()=>`<path d="M8 10v14c0 3 2 5 4 5v27" stroke="#a9b0b8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M4 10v12M12 10v12" stroke="#a9b0b8" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="34" r="22" fill="#fff" stroke="#c7cdd4" stroke-width="2"/><circle cx="37" cy="34" r="15" fill="#f6efdf"/><circle cx="32" cy="31" r="5" fill="#3fa34d"/><circle cx="42" cy="36" r="5" fill="#f08a24"/><circle cx="36" cy="40" r="4" fill="#e23744"/>`,
ay:()=>`<rect x="4" y="4" width="56" height="56" rx="12" fill="#1d2a5c"/><path d="M38 14a18 18 0 1 0 12 30A16 16 0 0 1 38 14z" fill="#ffe066"/><g fill="#fff"><path d="M16 14l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5z"/><circle cx="22" cy="46" r="1.3"/><circle cx="12" cy="34" r="1"/><circle cx="52" cy="12" r="1.2"/></g>`,
camb:()=>`<path d="M18 10h28l-4 46H22z" fill="#e6f3ff" fill-opacity=".6" stroke="#8fa6bd" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 16l-2 30" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
poset:()=>`<path d="M22 18c0-8 4-12 10-12s10 4 10 12" fill="none" stroke="#8fa6bd" stroke-width="2.5"/><path d="M14 18h36l-3 38H17z" fill="#e6f3ff" fill-opacity=".55" stroke="#8fa6bd" stroke-width="2" stroke-linejoin="round"/><path d="M22 26l-2 22" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
kitap:()=>`<rect x="14" y="8" width="36" height="48" rx="3" fill="#2166c4"/><rect x="14" y="8" width="6" height="48" fill="#1a4f99"/><rect x="25" y="16" width="19" height="10" rx="2" fill="#fff" opacity=".85"/><path d="M47 11v42" stroke="#fff" stroke-width="2"/>`,
sunger:()=>`<rect x="10" y="22" width="44" height="24" rx="5" fill="#ffd84d"/><rect x="10" y="40" width="44" height="8" rx="3" fill="#2f9e44"/><g fill="#e0b100"><circle cx="18" cy="28" r="2"/><circle cx="28" cy="32" r="2.5"/><circle cx="40" cy="27" r="2"/><circle cx="47" cy="34" r="2"/><circle cx="22" cy="36" r="1.5"/><circle cx="35" cy="37" r="1.5"/></g>`,
kagith:()=>`<path d="M18 40h-6v16h20" fill="#fff" stroke="#c7cdd4" stroke-width="2"/><rect x="18" y="12" width="28" height="42" rx="4" fill="#fff" stroke="#c7cdd4" stroke-width="2"/><ellipse cx="32" cy="12" rx="14" ry="5" fill="#f4f6f8" stroke="#c7cdd4" stroke-width="2"/><ellipse cx="32" cy="12" rx="5" ry="2" fill="#c9a26b"/><path d="M22 26h20M22 34h20" stroke="#e8ecf0" stroke-width="2"/>`,
pamuk:()=>`<g fill="#fff" stroke="#d8dde3" stroke-width="2"><circle cx="22" cy="38" r="12"/><circle cx="38" cy="32" r="13"/><circle cx="46" cy="44" r="10"/><circle cx="30" cy="46" r="9"/></g>`,
tuy:()=>`<path d="M50 8C30 10 14 26 12 50l4 2C20 30 34 16 50 8z" fill="#e6f3ff" stroke="#8fb7d9" stroke-width="1.5"/><path d="M40 16l2 8M32 22l2 9M24 30l2 9M44 12l4 4M36 20l6 2M28 28l7 2" stroke="#b9d4ea" stroke-width="1.2"/><path d="M50 8C44 24 32 40 14 52" stroke="#8fb7d9" stroke-width="2" fill="none"/><path d="M9 57l6-6" stroke="#8fb7d9" stroke-width="2.5" stroke-linecap="round"/>`,
pecete:()=>`<path d="M10 14h44v36H10z" fill="#fff" stroke="#d8dde3" stroke-width="2"/><path d="M10 14l44 36" stroke="#e8ecf0" stroke-width="2"/><path d="M16 21h9M39 43h9" stroke="#f5a3b5" stroke-width="3" stroke-linecap="round"/>`,
buz:()=>`<path d="M14 24l18-10 18 10v20L32 54 14 44z" fill="#cfeaff" stroke="#8fc3ea" stroke-width="2" stroke-linejoin="round"/><path d="M14 24l18 10 18-10M32 34v20" stroke="#8fc3ea" stroke-width="2" fill="none"/><path d="M20 28l6 3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
cikolata:()=>`<rect x="12" y="10" width="40" height="44" rx="4" fill="#6b3b12"/><path d="M12 24h40M25 10v30M39 10v30" stroke="#4e2a0b" stroke-width="2.5"/><path d="M12 38h40v12a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#e23744"/><path d="M18 46h28" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
tereyagi:()=>`<ellipse cx="32" cy="46" rx="26" ry="8" fill="#e6ecf2" stroke="#b9c0c8" stroke-width="2"/><path d="M14 34l12-8h24v14l-12 8H14z" fill="#ffe680" stroke="#e0c040" stroke-width="2" stroke-linejoin="round"/><path d="M14 34h24l12-8M38 34v14" stroke="#e0c040" stroke-width="2" fill="none"/>`,
dondurma:()=>`<path d="M22 30l10 30 10-30z" fill="#e0a85c"/><path d="M24 34l14 4M26 41l10 3M23 33l16 18" stroke="#c98a3e" stroke-width="1.5"/><circle cx="24" cy="28" r="7" fill="#f5a3b5"/><circle cx="40" cy="28" r="7" fill="#f5a3b5"/><circle cx="32" cy="22" r="12" fill="#f5a3b5"/><circle cx="32" cy="10" r="3" fill="#e23744"/>`,
portakal:()=>`<circle cx="32" cy="36" r="20" fill="#f08a24"/><path d="M32 16c0-4 2-7 5-8" stroke="#6b3b12" stroke-width="2.5" fill="none"/><path d="M34 12c5-3 10-1 11 2-4 3-8 2-11-2z" fill="#3fa34d"/><g fill="#d97410"><circle cx="24" cy="34" r="1"/><circle cx="38" cy="42" r="1"/><circle cx="30" cy="47" r="1"/><circle cx="42" cy="30" r="1"/></g><ellipse cx="24" cy="29" rx="4" ry="6" fill="#fff" opacity=".3"/>`,
kalem:()=>`<g transform="rotate(-30 32 32)"><rect x="6" y="26" width="6" height="12" rx="2" fill="#f27ab0"/><rect x="11" y="26" width="35" height="12" fill="#ffc21a"/><path d="M46 26l12 6-12 6z" fill="#f2d2a0"/><path d="M54 30l4 2-4 2z" fill="#3b3b45"/><path d="M11 30h35" stroke="#e0a800" stroke-width="2"/></g>`,
fener:()=>`<g transform="rotate(-20 32 32)"><rect x="6" y="26" width="30" height="14" rx="4" fill="#3b3b45"/><path d="M36 22h8l6-6v34l-6-6h-8z" fill="#5d6670"/><ellipse cx="50" cy="33" rx="3" ry="17" fill="#ffe066"/><rect x="14" y="23" width="7" height="3" rx="1" fill="#e23744"/></g>`,
sutrenk:()=>`<ellipse cx="32" cy="38" rx="28" ry="16" fill="#e6ecf2" stroke="#b9c0c8" stroke-width="2"/><ellipse cx="32" cy="36" rx="22" ry="11" fill="#fffdf6"/><path d="M22 34c4-6 10 2 14-4M30 40c6 2 8-6 14-2" stroke="#e23744" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M26 38c-4 2-2 6 2 4M38 32c4-4 8 0 6 3" stroke="#2f7de1" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="34" cy="36" r="3" fill="#ffcc00"/><circle cx="24" cy="32" r="2.5" fill="#2f9e44"/>`,
bulut:()=>`<path d="M16 36a10 10 0 0 1 2-20 14 14 0 0 1 26-2 10 10 0 0 1 4 22z" fill="#fff" stroke="#9fb3c8" stroke-width="2"/><g fill="#4aa3e8"><path d="M20 42c-2 4-3 6-3 7a3 3 0 0 0 6 0c0-1-1-3-3-7z"/><path d="M32 45c-2 4-3 6-3 7a3 3 0 0 0 6 0c0-1-1-3-3-7z"/><path d="M44 42c-2 4-3 6-3 7a3 3 0 0 0 6 0c0-1-1-3-3-7z"/></g>`,
biber:()=>`<path d="M22 22c0-8 4-12 10-12s10 4 10 12z" fill="#3b3b45"/><path d="M22 22h20v32a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z" fill="#eef1f5" stroke="#a9b0b8" stroke-width="2"/><g fill="#fff"><circle cx="28" cy="16" r="1.4"/><circle cx="36" cy="16" r="1.4"/><circle cx="32" cy="13" r="1.4"/></g><g fill="#2b2b2b"><circle cx="28" cy="40" r="1.5"/><circle cx="34" cy="44" r="1.5"/><circle cx="31" cy="50" r="1.5"/><circle cx="36" cy="36" r="1.2"/><circle cx="26" cy="47" r="1.2"/></g>`,
darbuka:()=>`<path d="M18 10h28c0 10-6 16-8 22l6 22H20l6-22c-2-6-8-12-8-22z" fill="#c8402c"/><path d="M22 18c6 4 14 4 20 0M27 40h10M25 48h14" stroke="#ffc21a" stroke-width="2.5" fill="none"/><ellipse cx="32" cy="54" rx="12" ry="3" fill="#8f2c1c"/><ellipse cx="32" cy="10" rx="14" ry="4" fill="#f6efdf" stroke="#8b5a2b" stroke-width="2"/>`,
piyano:()=>`<rect x="6" y="16" width="52" height="34" rx="4" fill="#2b2b33"/><rect x="10" y="30" width="44" height="16" fill="#fff"/><path d="M15.5 30v16M21 30v16M26.5 30v16M32 30v16M37.5 30v16M43 30v16M48.5 30v16" stroke="#b9c0c8" stroke-width="1"/><g fill="#2b2b33"><rect x="13.5" y="30" width="4" height="9"/><rect x="19" y="30" width="4" height="9"/><rect x="30" y="30" width="4" height="9"/><rect x="35.5" y="30" width="4" height="9"/><rect x="41" y="30" width="4" height="9"/></g><rect x="12" y="50" width="4" height="8" fill="#2b2b33"/><rect x="48" y="50" width="4" height="8" fill="#2b2b33"/>`,
klozet:()=>`<rect x="34" y="8" width="18" height="24" rx="3" fill="#fff" stroke="#9fb3c8" stroke-width="2"/><rect x="39" y="11" width="8" height="4" rx="2" fill="#2f7de1"/><path d="M10 30h40c0 12-8 18-16 18h-4l2 10H18l2-12c-6-2-10-8-10-16z" fill="#fff" stroke="#9fb3c8" stroke-width="2" stroke-linejoin="round"/><ellipse cx="30" cy="30" rx="20" ry="4" fill="#e6f3ff" stroke="#9fb3c8" stroke-width="2"/>`,
dis:()=>`<path d="M18 12c6-4 10 0 14 0s8-4 14 0c6 4 6 14 2 22-2 5-3 18-7 18-3 0-4-12-9-12s-6 12-9 12c-4 0-5-13-7-18-4-8-4-18 2-22z" fill="#fff" stroke="#9fb3c8" stroke-width="2.5"/><path d="M22 18c2-2 5-2 7 0" stroke="#cfe3f7" stroke-width="3" fill="none" stroke-linecap="round"/>`,
grafik:()=>`<path d="M10 54h46" stroke="#8a929c" stroke-width="2.5" stroke-linecap="round"/><rect x="14" y="34" width="8" height="18" rx="2" fill="#257de0"/><rect x="28" y="22" width="8" height="30" rx="2" fill="#257de0"/><rect x="42" y="12" width="8" height="40" rx="2" fill="#257de0"/>`
});
const AV=[['ayicik','#8b5a2b','Ayıcık'],['tavsan','#d1306f','Tavşan'],['kaplumbaga','#1e9a50','Kaplumbağa'],['kus','#2166c4','Kuş'],['balik','#0f93a3','Balık'],['ordek','#d4a017','Ördek'],['inek','#5d584e','İnek'],['ari','#e07a12','Arı']];
const avSvg=i=>{const a=AV[i]||AV[0];return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="${a[1]}" opacity=".18"/>${I[a[0]]()}</svg>`};
/* v4: renk nesneleri için yeni resimler */
Object.assign(I,{
cilek:()=>`<path d="M32 59C19 51 9 38 12 26c2-7 9-10 20-10s18 3 20 10c3 12-7 25-20 33z" fill="#e23744"/><ellipse cx="21" cy="32" rx="3" ry="7" fill="#fff" opacity=".2"/><g fill="#ffd84d">${[[23,27],[32,25],[41,27],[27,36],[37,36],[23,44],[32,45],[41,44],[32,53]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.5" ry="2.3"/>`).join('')}</g><path d="M19 15c4 3 9 4 13 4s9-1 13-4l-3 8-6-3-4 4-4-4-6 3z" fill="#2f9e44"/><path d="M32 18V8" stroke="#2f9e44" stroke-width="3" stroke-linecap="round"/>`,
civciv:()=>`<path d="M26 55v6M35 55v6M23 61h6M32 61h6" stroke="#f08a24" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="30" cy="42" rx="19" ry="15" fill="#ffcc00"/><circle cx="38" cy="22" r="12" fill="#ffd633"/><path d="M49 20l8 3-8 4z" fill="#f08a24"/><circle cx="41" cy="19" r="2.3" fill="#1d1b16"/><circle cx="42" cy="18" r=".8" fill="#fff"/><path d="M16 40c4 7 13 7 17 0" fill="none" stroke="#e0a800" stroke-width="3" stroke-linecap="round"/><path d="M36 11c0-4 4-6 7-4" stroke="#e0a800" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="44" cy="26" r="2.4" fill="#f59ab8" opacity=".7"/>`,
gunes:()=>`<g stroke="#ffb000" stroke-width="4" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return `<path d="M${(32+20*c).toFixed(1)} ${(32+20*s).toFixed(1)}L${(32+28*c).toFixed(1)} ${(32+28*s).toFixed(1)}"/>`}).join('')}</g><circle cx="32" cy="32" r="16" fill="#ffcc00"/><circle cx="26.5" cy="30" r="2" fill="#8a5a00"/><circle cx="37.5" cy="30" r="2" fill="#8a5a00"/><path d="M25 36c4 5 10 5 14 0" stroke="#8a5a00" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
deniz:()=>`<rect x="4" y="6" width="56" height="52" rx="10" fill="#e3f2ff"/><path d="M33 8v20" stroke="#8b5a2b" stroke-width="2"/><path d="M34 9l12 17H34z" fill="#fff" stroke="#9fb3c8" stroke-width="1.5" stroke-linejoin="round"/><path d="M22 28h24l-4 6H26z" fill="#e23744"/><path d="M4 33c7-6 13-6 18 0s12 6 18 0 13-6 20 0v15a10 10 0 0 1-10 10H14A10 10 0 0 1 4 48z" fill="#2f7de1"/><path d="M8 44c5-4 10-4 14 0s10 4 14 0 10-4 14 0" stroke="#8cc0ff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
balina:()=>`<path d="M27 17c0-5-3-8-6-11M27 17c0-5 3-8 6-11M27 17V9" stroke="#7fb8ff" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M6 38c0-12 10-20 23-20 12 0 20 7 22 16l7-8c2-2 5-1 4 2l-3 12 3 11c1 3-2 4-4 2l-7-7c-3 9-12 15-24 15C14 61 6 51 6 38z" fill="#2f7de1"/><path d="M9 45c6 8 18 11 30 8" stroke="#a9d0ff" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="18" cy="35" r="2.5" fill="#0d2a52"/><path d="M11 42c3 2 6 2 9 0" stroke="#0d2a52" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
kurbaga:()=>`<ellipse cx="14" cy="55" rx="9" ry="4.5" fill="#3aa655"/><ellipse cx="50" cy="55" rx="9" ry="4.5" fill="#3aa655"/><ellipse cx="32" cy="42" rx="23" ry="16" fill="#2f9e44"/><circle cx="20" cy="24" r="9.5" fill="#3aa655"/><circle cx="44" cy="24" r="9.5" fill="#3aa655"/><circle cx="20" cy="24" r="5.5" fill="#fff"/><circle cx="44" cy="24" r="5.5" fill="#fff"/><circle cx="21" cy="25" r="2.8" fill="#1d1b16"/><circle cx="43" cy="25" r="2.8" fill="#1d1b16"/><path d="M20 40c6 7 18 7 24 0" stroke="#1e6b30" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="15" cy="40" r="2.6" fill="#f59ab8" opacity=".55"/><circle cx="49" cy="40" r="2.6" fill="#f59ab8" opacity=".55"/>`,
balkabagi:()=>`<path d="M32 18c-2-6 0-10 4-13" stroke="#5a7a2a" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="19" cy="39" rx="13" ry="18" fill="#e06a14"/><ellipse cx="45" cy="39" rx="13" ry="18" fill="#e06a14"/><ellipse cx="32" cy="39" rx="13" ry="19.5" fill="#f08a24"/><path d="M26 22c-3 6-3 28 0 34M38 22c3 6 3 28 0 34" stroke="#d0661a" stroke-width="1.8" fill="none"/><path d="M37 14c6-4 12-2 14 2-6 2-10 2-14-2z" fill="#3aa655"/>`,
tilki:()=>`<path d="M8 10l15 15h18l15-15v24c0 14-11 25-24 25S8 48 8 34z" fill="#f08a24"/><path d="M12 17l8 8h-8zM52 17l-8 8h8z" fill="#9a4a0c"/><path d="M12 38c7 0 13 4 20 17 7-13 13-17 20-17-3 11-10 20-20 20s-17-9-20-20z" fill="#fff"/><circle cx="23" cy="34" r="2.7" fill="#1d1b16"/><circle cx="41" cy="34" r="2.7" fill="#1d1b16"/><ellipse cx="32" cy="52" rx="4" ry="3" fill="#1d1b16"/>`,
patlican:()=>`<path d="M41 17c11 6 13 21 5 33S22 64 15 56s2-16 10-22c7-5 8-13 16-17z" fill="#6a2c91"/><path d="M36 25c-6 5-10 11-14 18" stroke="#a46ad6" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M34 18c5-5 12-5 17 0-3 5-9 6-13 3z" fill="#3aa655"/><path d="M43 16c1-5 4-9 8-11" stroke="#3a8f3a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
menekse:()=>`<path d="M32 40v21" stroke="#3a8f3a" stroke-width="3"/><path d="M32 53c-6-6-14-4-16 0 6 4 12 4 16 0zM32 49c6-6 14-4 16 0-6 4-12 4-16 0z" fill="#3aa655"/><g fill="#7d3fb0">${[0,72,144,216,288].map(a=>`<ellipse cx="32" cy="15" rx="8" ry="11" transform="rotate(${a} 32 27)"/>`).join('')}</g><g fill="#a46ad6">${[0,72,144,216,288].map(a=>`<ellipse cx="32" cy="18" rx="3.5" ry="6" transform="rotate(${a} 32 27)"/>`).join('')}</g><circle cx="32" cy="27" r="5" fill="#ffcc00"/>`,
pamukseker:()=>`<rect x="30.5" y="34" width="3" height="27" rx="1.5" fill="#d8c49a"/><g fill="#f59ab8"><circle cx="21" cy="24" r="11"/><circle cx="35" cy="15" r="12"/><circle cx="43" cy="28" r="11"/><circle cx="29" cy="35" r="10"/><circle cx="32" cy="25" r="12"/></g><g fill="#fbc8da"><circle cx="30" cy="16" r="4"/><circle cx="20" cy="25" r="3"/><circle cx="41" cy="24" r="3.4"/><circle cx="31" cy="31" r="2.6"/></g>`
});
Object.assign(I,{
kelebek:()=>`<path d="M31 31C24 14 8 9 7 20c-1 10 10 14 24 13z" fill="#7d3fb0"/><path d="M33 31c7-17 23-22 24-11 1 10-10 14-24 13z" fill="#7d3fb0"/><path d="M31 35c-12 0-20 8-16 16 4 7 14 2 16-12z" fill="#f27ab0"/><path d="M33 35c12 0 20 8 16 16-4 7-14 2-16-12z" fill="#f27ab0"/><circle cx="16" cy="21" r="3.5" fill="#ffcc00"/><circle cx="48" cy="21" r="3.5" fill="#ffcc00"/><rect x="30" y="20" width="4" height="31" rx="2" fill="#3b2a1a"/><path d="M31 21c-2-6-5-9-8-10M33 21c2-6 5-9 8-10" stroke="#3b2a1a" stroke-width="2" fill="none" stroke-linecap="round"/>`,
hamur:()=>`<path d="M9 50c6-10 16-10 22-2s16 8 25-2" stroke="#e23744" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="18" cy="24" r="9" fill="#2f7de1"/><circle cx="40" cy="19" r="8" fill="#ffcc00"/><circle cx="49" cy="36" r="6" fill="#2f9e44"/><circle cx="15" cy="21" r="2.5" fill="#fff" opacity=".35"/>`
});
/* v6: alan simgeleri (sade, tutarlı çizim) */
const ICN={
 sayilar:`<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="6" width="4" height="36" rx="2" fill="#2166c4"/><rect x="39" y="6" width="4" height="36" rx="2" fill="#2166c4"/><path d="M9 14h30M9 24h30M9 34h30" stroke="#2166c4" stroke-opacity=".35" stroke-width="2"/>${[[14,'#2166c4'],[21,'#2166c4'],[28,'#2166c4']].map(([x,c])=>`<circle cx="${x}" cy="14" r="3.8" fill="${c}"/>`).join('')}${[14,21].map(x=>`<circle cx="${x}" cy="24" r="3.8" fill="#e23744"/>`).join('')}${[14,21,28,35].map(x=>`<circle cx="${x}" cy="34" r="3.8" fill="#f5a524"/>`).join('')}</svg>`,
 sesler:`<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="6" width="25" height="29" rx="8" fill="#e23744"/><text x="15.5" y="29" text-anchor="middle" font-family="Lexend,Nunito,sans-serif" font-weight="600" font-size="22" fill="#fff">A</text><rect x="21" y="16" width="24" height="26" rx="8" fill="#2166c4"/><text x="33" y="36" text-anchor="middle" font-family="Lexend,Nunito,sans-serif" font-weight="600" font-size="22" fill="#fff">a</text></svg>`,
 renkler:`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="17.5" cy="18" r="11.5" fill="#e23744" fill-opacity=".9"/><circle cx="30.5" cy="18" r="11.5" fill="#ffc83d" fill-opacity=".85"/><circle cx="24" cy="30" r="11.5" fill="#2f7de1" fill-opacity=".8"/></svg>`,
 sekiller:`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="14" cy="15" r="9" fill="#e23744"/><rect x="26" y="6" width="17" height="17" rx="4" fill="#2166c4"/><path d="M24 27.5L35.5 43h-23z" fill="#f5a524" stroke="#f5a524" stroke-width="3" stroke-linejoin="round"/></svg>`,
 deneyler:`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 5h14" stroke="#1e9a50" stroke-width="3.5" stroke-linecap="round"/><path d="M20 6v12L9.5 36.5C7.6 40 10 43 13.8 43h20.4c3.8 0 6.2-3 4.3-6.5L28 18V6" fill="none" stroke="#1e9a50" stroke-width="3.5" stroke-linejoin="round"/><path d="M14.2 30h19.6l3.4 6.4c1 1.9-.3 3.6-2.4 3.6H13.2c-2.1 0-3.4-1.7-2.4-3.6z" fill="#1e9a50"/><circle cx="21" cy="24" r="2.2" fill="#1e9a50"/><circle cx="26" cy="20" r="1.6" fill="#1e9a50"/></svg>`,
 sanat:`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 38c5-7 11-2 16-8s9-9 14-6" fill="none" stroke="#b5338a" stroke-opacity=".45" stroke-width="6" stroke-linecap="round"/><path d="M41 6L27 21" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round"/><path d="M26.5 19l4.5 4.5-3 3-4.5-4.5z" fill="#9aa3ac"/><path d="M23.5 22.5l3 3c-1.5 4-5 6.5-10 6.5 0-5 2.5-8.5 7-9.5z" fill="#b5338a"/></svg>`,
 hareket:`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="9" r="5.5" fill="#7d3fb0"/><path d="M24 18v12M24 19l-9-7M24 19l9-7M24 30l-7 11M24 30l7 11" fill="none" stroke="#7d3fb0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 muzik:`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 33V11l20-5v22" fill="none" stroke="#0f93a3" stroke-width="3.5" stroke-linejoin="round"/><path d="M17 11l20-5v6l-20 5z" fill="#0f93a3"/><ellipse cx="12" cy="34" rx="6" ry="4.6" transform="rotate(-20 12 34)" fill="#0f93a3"/><ellipse cx="32" cy="29" rx="6" ry="4.6" transform="rotate(-20 32 29)" fill="#0f93a3"/></svg>`,
 veli:`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="18" cy="11" r="6" fill="#6b5fb5"/><rect x="10" y="19" width="16" height="23" rx="8" fill="#6b5fb5"/><circle cx="34" cy="20" r="4.5" fill="#e07a12"/><rect x="28" y="27" width="12" height="15" rx="6" fill="#e07a12"/></svg>`,
 profil:`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="16" r="8" fill="#2166c4"/><path d="M9 42c1-9 7-14 15-14s14 5 15 14z" fill="#2166c4"/></svg>`,
 ilerleme:`<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="26" width="8" height="15" rx="3" fill="#2166c4" fill-opacity=".45"/><rect x="20" y="17" width="8" height="24" rx="3" fill="#2166c4" fill-opacity=".7"/><rect x="33" y="8" width="8" height="33" rx="3" fill="#2166c4"/></svg>`,
 tekrar:`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M38 20a14 14 0 1 0 1 9" fill="none" stroke="#1e9a50" stroke-width="4.5" stroke-linecap="round"/><path d="M40 9v12H28" fill="none" stroke="#1e9a50" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};
ICN.bilim=ICN.deneyler;
const CHEV=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
/* çocuğun resmi: fotoğraf varsa fotoğraf, yoksa hayvan resmi */
const okPh=p=>typeof p==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p);
const avHtml=k=>k&&okPh(k.ph)?`<img class="avph" src="${k.ph}" alt="">`:avSvg(k?k.av:0);
/* ---------- v8: yeni resimler (hayvanlar, taşıtlar, hava, giysi, vücut, güvenlik, geri dönüşüm) ---------- */
const E2=(x,y)=>`<circle cx="${x}" cy="${y}" r="2.3" fill="#1d1b16"/>`;
Object.assign(I,{
 /* hayvanlar */
 koyun:()=>`<path d="M22 50v9M42 50v9" stroke="#3b3b45" stroke-width="4" stroke-linecap="round"/><g fill="#fff" stroke="#c9c2b6" stroke-width="1.5">${[[18,34],[26,26],[36,25],[45,31],[46,41],[37,47],[26,47],[17,43]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9"/>`).join('')}<circle cx="31" cy="37" r="11" stroke="none"/></g><ellipse cx="14" cy="30" rx="8" ry="9" fill="#3b3b45"/><ellipse cx="8" cy="26" rx="4" ry="2.4" fill="#3b3b45" transform="rotate(-30 8 26)"/><circle cx="12" cy="29" r="1.8" fill="#fff"/>`,
 tavuk:()=>`<path d="M28 50v8M36 50v8M24 58h8M34 58h8" stroke="#f08a24" stroke-width="2.5" stroke-linecap="round"/><path d="M50 22c8 2 10 12 6 18" fill="none" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/><ellipse cx="34" cy="38" rx="18" ry="14" fill="#fff" stroke="#d9cfc0" stroke-width="1.5"/><circle cx="20" cy="22" r="9" fill="#fff" stroke="#d9cfc0" stroke-width="1.5"/><path d="M15 13c2-4 6-4 6 0 2-4 6-3 5 1" fill="#e23744"/><path d="M11 22l-7 3 7 2z" fill="#f5a524"/><path d="M14 27c-1 4 1 6 3 5" fill="#e23744"/>${E2(18,21)}<path d="M30 36c6-6 14-4 16 2-6 4-12 4-16-2z" fill="#ece4d6"/>`,
 at:()=>`<path d="M20 44v14M28 46v12M42 46v12M48 44v14" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round"/><ellipse cx="34" cy="40" rx="18" ry="10" fill="#a8693a"/><path d="M14 40L8 14c0-4 8-8 12-4l8 22z" fill="#a8693a"/><path d="M9 14l-2 8 6 2" fill="#a8693a"/><path d="M12 8l2-5 3 6" fill="#a8693a"/><path d="M16 10c6 2 10 10 12 20" fill="none" stroke="#3b2414" stroke-width="4" stroke-linecap="round"/><path d="M52 38c6 2 8 10 6 16" fill="none" stroke="#3b2414" stroke-width="4" stroke-linecap="round"/>${E2(13,16)}`,
 keci:()=>`<path d="M22 46v12M30 47v11M40 47v11M46 46v12" stroke="#7b7268" stroke-width="4" stroke-linecap="round"/><ellipse cx="34" cy="40" rx="16" ry="10" fill="#efe8dc" stroke="#c9bfae" stroke-width="1.5"/><path d="M12 14c-2-6 2-10 6-8M20 12c0-6 5-8 8-5" fill="none" stroke="#a08b6a" stroke-width="3" stroke-linecap="round"/><path d="M10 18c0-6 12-6 14 0l2 14c-2 8-14 8-16 0z" fill="#efe8dc" stroke="#c9bfae" stroke-width="1.5"/><path d="M14 33l3 9 3-9" fill="#efe8dc" stroke="#c9bfae" stroke-width="1.5"/>${E2(14,22)}${E2(21,22)}`,
 kedi:()=>`<path d="M48 46c10-2 12-14 6-20" fill="none" stroke="#f08a24" stroke-width="5" stroke-linecap="round"/><ellipse cx="34" cy="46" rx="15" ry="12" fill="#f5a524"/><path d="M16 14l4 12 10-6zM48 14l-4 12-10-6z" fill="#f5a524"/><circle cx="32" cy="28" r="14" fill="#f5a524"/><path d="M19 17l3 7 5-3zM45 17l-3 7-5-3z" fill="#f5a3b5"/>${E2(27,27)}${E2(37,27)}<path d="M30 32l2 2 2-2z" fill="#e23744"/><path d="M14 31h8M14 35l8-2M50 31h-8M50 35l-8-2" stroke="#8a5a20" stroke-width="1.2"/><path d="M26 22l2 3M32 20v3M38 22l-2 3" stroke="#d9771a" stroke-width="2" stroke-linecap="round"/>`,
 kopek:()=>`<path d="M50 40c8-4 8-12 4-16" fill="none" stroke="#c8925a" stroke-width="5" stroke-linecap="round"/><ellipse cx="36" cy="46" rx="15" ry="11" fill="#e2b07a"/><path d="M30 56v4M42 56v4" stroke="#c8925a" stroke-width="5" stroke-linecap="round"/><circle cx="28" cy="28" r="14" fill="#e2b07a"/><ellipse cx="15" cy="30" rx="6" ry="11" fill="#8b5a2b" transform="rotate(15 15 30)"/><ellipse cx="41" cy="30" rx="6" ry="11" fill="#8b5a2b" transform="rotate(-15 41 30)"/>${E2(23,26)}${E2(33,26)}<ellipse cx="28" cy="34" rx="5" ry="4" fill="#fff3e0"/><ellipse cx="28" cy="32" rx="3" ry="2.2" fill="#1d1b16"/><path d="M28 36q0 4 3 4" fill="none" stroke="#e23744" stroke-width="2"/>`,
 ayi:()=>`<circle cx="15" cy="15" r="8" fill="#7a4a24"/><circle cx="49" cy="15" r="8" fill="#7a4a24"/><circle cx="15" cy="15" r="4" fill="#c08a5a"/><circle cx="49" cy="15" r="4" fill="#c08a5a"/><circle cx="32" cy="34" r="24" fill="#7a4a24"/><ellipse cx="32" cy="42" rx="11" ry="9" fill="#c08a5a"/>${E2(24,30)}${E2(40,30)}<ellipse cx="32" cy="38" rx="4" ry="3" fill="#1d1b16"/><path d="M28 45q4 3 8 0" fill="none" stroke="#1d1b16" stroke-width="2" stroke-linecap="round"/>`,
 sincap:()=>`<path d="M40 56C62 54 62 22 48 12c-8-6-16 2-10 10 6 8 10 18 2 30z" fill="#c8682a"/><path d="M46 18c6 6 8 18 2 28" fill="none" stroke="#e8955a" stroke-width="3"/><ellipse cx="28" cy="44" rx="12" ry="13" fill="#d9773a"/><circle cx="24" cy="24" r="10" fill="#d9773a"/><path d="M19 15l1-7 5 6zM28 14l3-6 2 7z" fill="#d9773a"/>${E2(21,23)}<circle cx="15" cy="27" r="2" fill="#1d1b16"/><ellipse cx="28" cy="46" rx="7" ry="8" fill="#f2c9a0"/><circle cx="20" cy="38" r="4.5" fill="#8b5a2b"/><path d="M18 34l2-2 2 2" stroke="#5a3a1a" stroke-width="1.5" fill="none"/>`,
 baykus:()=>`<path d="M24 58v-6M40 58v-6" stroke="#f5a524" stroke-width="3" stroke-linecap="round"/><ellipse cx="32" cy="36" rx="20" ry="22" fill="#8b6a4a"/><path d="M14 18l6 8M50 18l-6 8" stroke="#8b6a4a" stroke-width="6" stroke-linecap="round"/><ellipse cx="32" cy="44" rx="12" ry="12" fill="#d9c3a0"/><circle cx="24" cy="28" r="8" fill="#fff"/><circle cx="40" cy="28" r="8" fill="#fff"/><circle cx="24" cy="28" r="4" fill="#1d1b16"/><circle cx="40" cy="28" r="4" fill="#1d1b16"/><path d="M29 34l3 5 3-5z" fill="#f5a524"/><path d="M26 46l2 2 2-2M34 46l2 2 2-2M30 51l2 2 2-2" stroke="#a08360" stroke-width="1.5" fill="none"/>`,
 kirpi:()=>`<g fill="#6b4a30">${Array.from({length:9},(_,i)=>{const a=Math.PI*(1.05+i*0.11),x=34+22*Math.cos(a),y=40+20*Math.sin(a);return `<path d="M${34+10*Math.cos(a)} ${40+10*Math.sin(a)}L${x.toFixed(1)} ${y.toFixed(1)}L${(34+12*Math.cos(a+.15)).toFixed(1)} ${(40+12*Math.sin(a+.15)).toFixed(1)}z" stroke="#6b4a30" stroke-width="4" stroke-linejoin="round"/>`}).join('')}</g><ellipse cx="36" cy="42" rx="20" ry="13" fill="#6b4a30"/><path d="M18 44c-2-6 2-10 8-10s10 6 8 12z" fill="#e8c9a0"/><path d="M10 46l8-6 2 8z" fill="#e8c9a0"/><circle cx="9" cy="45" r="2.4" fill="#1d1b16"/>${E2(19,41)}<path d="M26 54v4M44 54v4" stroke="#5a3a20" stroke-width="3" stroke-linecap="round"/>`,
 yunus:()=>`<path d="M6 40C10 20 34 12 52 22l8-6-2 10c2 4 2 8 0 12-12-4-30 0-38 10l2-8C14 40 10 42 6 40z" fill="#3b8fd1"/><path d="M14 38c10-6 26-8 42-4" fill="none" stroke="#bfe0f7" stroke-width="4"/><path d="M30 18l6-10 4 12z" fill="#3b8fd1"/><path d="M28 44l-4 10 10-6z" fill="#3b8fd1"/>${E2(14,30)}<path d="M6 40l-4-1" stroke="#3b8fd1" stroke-width="3" stroke-linecap="round"/>`,
 ahtapot:()=>`<g fill="none" stroke="#d1407a" stroke-width="5" stroke-linecap="round">${[[14,40,6,56],[20,44,14,60],[28,46,26,60],[36,46,38,60],[44,44,50,60],[50,40,58,56]].map(([a,b,c,d])=>`<path d="M${a} ${b}q${(c-a)/2-6} ${(d-b)/2} ${c-a} ${d-b}"/>`).join('')}</g><ellipse cx="32" cy="28" rx="20" ry="20" fill="#e2558c"/><circle cx="25" cy="28" r="4" fill="#fff"/><circle cx="39" cy="28" r="4" fill="#fff"/>${E2(25,29)}${E2(39,29)}<path d="M28 36q4 3 8 0" fill="none" stroke="#9c1f52" stroke-width="2"/><circle cx="20" cy="16" r="2.5" fill="#f5a3c5"/><circle cx="40" cy="14" r="2" fill="#f5a3c5"/>`,
 yengec:()=>`<g stroke="#d9462a" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M18 40l-10 6M18 44l-8 10M46 40l10 6M46 44l8 10M24 30l-8-12M40 30l8-12"/></g><path d="M8 14a6 6 0 1 1 10 4l-4-2z" fill="#e2553a"/><path d="M56 14a6 6 0 1 0-10 4l4-2z" fill="#e2553a"/><ellipse cx="32" cy="38" rx="18" ry="12" fill="#e2553a"/><path d="M26 28v-6M38 28v-6" stroke="#d9462a" stroke-width="2.5"/><circle cx="26" cy="21" r="3" fill="#fff"/><circle cx="38" cy="21" r="3" fill="#fff"/>${E2(26,21)}${E2(38,21)}<path d="M28 42q4 3 8 0" fill="none" stroke="#9c2f1a" stroke-width="2"/>`,
 penguen:()=>`<path d="M22 58h8M34 58h8" stroke="#f5a524" stroke-width="4" stroke-linecap="round"/><ellipse cx="32" cy="36" rx="17" ry="22" fill="#26303f"/><ellipse cx="32" cy="40" rx="11" ry="16" fill="#fff"/><path d="M15 32c-6 6-6 14-2 18M49 32c6 6 6 14 2 18" stroke="#26303f" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="27" cy="24" r="2.4" fill="#fff"/><circle cx="37" cy="24" r="2.4" fill="#fff"/>${E2(27,24)}${E2(37,24)}<path d="M28 29l4 5 4-5z" fill="#f5a524"/>`,
 kutupayisi:()=>`<circle cx="15" cy="16" r="7" fill="#f4f6f8" stroke="#c9d3dc" stroke-width="1.5"/><circle cx="49" cy="16" r="7" fill="#f4f6f8" stroke="#c9d3dc" stroke-width="1.5"/><circle cx="32" cy="34" r="23" fill="#f4f6f8" stroke="#c9d3dc" stroke-width="1.5"/><ellipse cx="32" cy="42" rx="10" ry="8" fill="#fff" stroke="#dde4ea"/>${E2(24,30)}${E2(40,30)}<ellipse cx="32" cy="38" rx="4" ry="3" fill="#1d1b16"/><path d="M28 45q4 3 8 0" fill="none" stroke="#1d1b16" stroke-width="2" stroke-linecap="round"/><path d="M4 58h56" stroke="#9fd3ef" stroke-width="5" stroke-linecap="round"/>`,
 fok:()=>`<path d="M8 52c4-22 18-36 34-34 10 2 14 10 10 18-4 8-14 10-22 12-8 2-14 6-22 4z" fill="#8c98a4"/><path d="M48 50l12 2-8 6zM30 50l-8 10 12-6z" fill="#76828e"/><circle cx="42" cy="22" r="10" fill="#8c98a4"/>${E2(40,20)}${E2(47,21)}<circle cx="50" cy="25" r="2.4" fill="#1d1b16"/><path d="M48 27l8-1M48 28l7 3" stroke="#555" stroke-width="1"/><circle cx="48" cy="6" r="5" fill="#e23744"/><circle cx="48" cy="6" r="5" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3"/>`,
 dinozor:()=>`<path d="M14 46c-8 2-12 8-12 12 8 0 14-4 18-8" fill="#5bb05a"/><ellipse cx="30" cy="42" rx="16" ry="12" fill="#5bb05a"/><path d="M40 36c4-14 6-24 14-26 6-2 8 6 4 8-4 2-8 4-8 10v12z" fill="#5bb05a"/>${E2(54,13)}<path d="M22 52v8M36 52v8" stroke="#3f8a3e" stroke-width="5" stroke-linecap="round"/><g fill="#f5a524">${[[18,32],[24,29],[30,28],[36,29]].map(([x,y])=>`<path d="M${x-3} ${y+2}l3-6 3 6z"/>`).join('')}</g><circle cx="26" cy="42" r="2.5" fill="#3f8a3e"/><circle cx="33" cy="46" r="2" fill="#3f8a3e"/>`,
 tirtil:()=>`<path d="M6 50c10-2 50-2 54 0" stroke="#7bc96f" stroke-width="5" stroke-linecap="round"/>${[[14,'#9ed36a'],[22,'#8bc95a'],[30,'#9ed36a'],[38,'#8bc95a'],[46,'#9ed36a']].map(([x,c],i)=>`<circle cx="${x}" cy="${40-(i%2)*3}" r="7" fill="${c}"/>`).join('')}<circle cx="52" cy="32" r="9" fill="#8bc95a"/><path d="M50 23l-3-7M56 24l3-7" stroke="#3f8a3e" stroke-width="2" stroke-linecap="round"/>${E2(51,30)}${E2(57,31)}<path d="M51 36q3 2 6 0" fill="none" stroke="#2f6a2e" stroke-width="1.5"/>`,
 koza:()=>`<path d="M32 4v8" stroke="#8b5a2b" stroke-width="3"/><path d="M8 6h48" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round"/><ellipse cx="32" cy="36" rx="12" ry="24" fill="#c9b27a"/><path d="M22 24c6 3 14 3 20 0M21 34c7 3 15 3 22 0M22 44c6 3 14 3 20 0" stroke="#a8915a" stroke-width="2" fill="none"/>`,
 findik:()=>`<path d="M14 30c0-14 8-22 18-22s18 8 18 22c0 14-8 26-18 26S14 44 14 30z" fill="#b5713a"/><path d="M14 26c4-10 10-16 18-16s14 6 18 16c-6-4-12-5-18-5s-12 1-18 5z" fill="#7a4a24"/><path d="M24 34c2 8 4 12 8 14" stroke="#d9955a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
 /* taşıtlar */
 tren:()=>`<path d="M2 58h60" stroke="#8a929c" stroke-width="3"/><rect x="6" y="18" width="34" height="32" rx="5" fill="#e23744"/><rect x="40" y="28" width="18" height="22" rx="4" fill="#c0303b"/><rect x="11" y="23" width="11" height="10" rx="2" fill="#cfe8ff"/><rect x="25" y="23" width="11" height="10" rx="2" fill="#cfe8ff"/><rect x="46" y="12" width="7" height="16" fill="#3b3b45"/><circle cx="50" cy="8" r="4" fill="#d5dbe1"/><circle cx="14" cy="52" r="5" fill="#3b3b45"/><circle cx="30" cy="52" r="5" fill="#3b3b45"/><circle cx="49" cy="52" r="5" fill="#3b3b45"/><path d="M6 40h52" stroke="#ffc21a" stroke-width="3"/>`,
 bisiklet:()=>`<circle cx="16" cy="42" r="12" fill="none" stroke="#3b3b45" stroke-width="3.5"/><circle cx="48" cy="42" r="12" fill="none" stroke="#3b3b45" stroke-width="3.5"/><path d="M16 42l10-18h18l4 18M26 24l8 18 10-18M34 42h-18M24 18h8M42 18l2 6h6" fill="none" stroke="#1e9a50" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="34" cy="42" r="3" fill="#3b3b45"/>`,
 gemi:()=>`<path d="M4 40h56l-8 14H12z" fill="#2166c4"/><rect x="14" y="26" width="34" height="14" rx="2" fill="#fff" stroke="#c9d3dc"/><rect x="20" y="16" width="20" height="10" rx="2" fill="#fff" stroke="#c9d3dc"/><rect x="34" y="6" width="7" height="12" fill="#e23744"/>${[18,26,34,42].map(x=>`<circle cx="${x+2}" cy="33" r="2.5" fill="#7fb6e8"/>`).join('')}<path d="M2 58c6-3 10-3 15 0s10 3 15 0 10-3 15 0 10 3 15 0" fill="none" stroke="#5aa9e6" stroke-width="2.5"/>`,
 yelkenli:()=>`<path d="M32 6v40" stroke="#8b5a2b" stroke-width="3"/><path d="M34 8c12 8 18 22 18 34H34z" fill="#fff" stroke="#c9d3dc" stroke-width="1.5"/><path d="M30 14c-8 8-14 18-16 28h16z" fill="#ffc21a"/><path d="M8 46h48l-6 8H14z" fill="#d9462a"/><path d="M2 59c6-3 10-3 15 0s10 3 15 0 10-3 15 0 10 3 15 0" fill="none" stroke="#5aa9e6" stroke-width="2.5"/>`,
 helikopter:()=>`<path d="M8 12h48M32 12v8" stroke="#3b3b45" stroke-width="3" stroke-linecap="round"/><path d="M14 34c0-8 8-14 18-14 12 0 18 8 18 16v6H22c-4 0-8-4-8-8z" fill="#f5a524"/><path d="M34 24h12c2 4 3 7 3 10H34z" fill="#cfe8ff"/><path d="M14 34L2 30v8l12 2" fill="#f5a524"/><path d="M2 28v12" stroke="#3b3b45" stroke-width="3" stroke-linecap="round"/><path d="M22 50h30M28 42v8M44 42v8" stroke="#3b3b45" stroke-width="3" stroke-linecap="round"/>`,
 hbalon:()=>`<path d="M32 4C18 4 10 14 10 24c0 10 10 18 16 24h12c6-6 16-14 16-24C54 14 46 4 32 4z" fill="#e23744"/><path d="M32 4c-6 0-10 10-10 20s4 18 6 24M32 4c6 0 10 10 10 20s-4 18-6 24" fill="none" stroke="#ffc21a" stroke-width="4"/><path d="M26 48l2 6M38 48l-2 6" stroke="#8b5a2b" stroke-width="1.5"/><rect x="26" y="54" width="12" height="8" rx="2" fill="#a8693a"/>`,
 ambulans:()=>`<rect x="4" y="18" width="38" height="28" rx="4" fill="#fff" stroke="#c9d3dc" stroke-width="2"/><path d="M42 26h10l8 10v10H42z" fill="#fff" stroke="#c9d3dc" stroke-width="2"/><path d="M45 29h7l5 7H45z" fill="#cfe8ff"/><path d="M4 38h56" stroke="#e23744" stroke-width="4"/><path d="M20 22v12M14 28h12" stroke="#e23744" stroke-width="5"/><rect x="18" y="12" width="10" height="6" rx="2" fill="#2f7de1"/><circle cx="16" cy="48" r="6" fill="#3b3b45"/><circle cx="48" cy="48" r="6" fill="#3b3b45"/>`,
 itfaiye:()=>`<rect x="4" y="22" width="38" height="24" rx="3" fill="#e23744"/><path d="M42 24h10l8 10v12H42z" fill="#e23744"/><path d="M45 27h7l5 7H45z" fill="#cfe8ff"/><path d="M6 18l34-8M6 14l34-8" stroke="#c9d3dc" stroke-width="2.5"/><path d="M10 16l2 6M20 13l2 6M30 11l2 6" stroke="#c9d3dc" stroke-width="2"/><rect x="8" y="30" width="30" height="5" fill="#ffc21a"/><circle cx="16" cy="48" r="6" fill="#3b3b45"/><circle cx="48" cy="48" r="6" fill="#3b3b45"/>`,
 polis:()=>`<path d="M10 34l6-12h26l8 12z" fill="#fff" stroke="#c9d3dc" stroke-width="2"/><path d="M19 24h9v9h-12zM31 24h9l6 9H31z" fill="#cfe8ff"/><rect x="4" y="32" width="56" height="14" rx="5" fill="#2166c4"/><path d="M4 39h56" stroke="#fff" stroke-width="3"/><rect x="24" y="16" width="7" height="6" rx="2" fill="#e23744"/><rect x="31" y="16" width="7" height="6" rx="2" fill="#2f7de1"/><circle cx="16" cy="48" r="6" fill="#3b3b45"/><circle cx="48" cy="48" r="6" fill="#3b3b45"/>`,
 kamyon:()=>`<rect x="4" y="16" width="34" height="30" rx="3" fill="#f5a524"/><path d="M38 24h12l10 12v10H38z" fill="#2f7de1"/><path d="M41 27h8l7 9H41z" fill="#cfe8ff"/><circle cx="14" cy="48" r="6" fill="#3b3b45"/><circle cx="48" cy="48" r="6" fill="#3b3b45"/>`,
 roket:()=>`<path d="M32 4c10 8 14 20 12 34H20C18 24 22 12 32 4z" fill="#f4f6f8" stroke="#c9d3dc" stroke-width="2"/><circle cx="32" cy="22" r="6" fill="#7fb6e8" stroke="#2166c4" stroke-width="2"/><path d="M20 30l-8 12h10zM44 30l8 12H42z" fill="#e23744"/><path d="M24 40c2 8 5 14 8 18 3-4 6-10 8-18z" fill="#f5a524"/><path d="M28 40c1 5 2 8 4 11 2-3 3-6 4-11z" fill="#ffd84d"/>`,
 /* hava durumu */
 yagmur:()=>`<path d="M14 32a10 10 0 0 1 2-20 14 14 0 0 1 27-2 10 10 0 0 1 5 22z" fill="#d5dde6" stroke="#9aa8b6" stroke-width="2"/><g stroke="#2f7de1" stroke-width="3.5" stroke-linecap="round"><path d="M18 40l-3 8M30 40l-3 8M42 40l-3 8M24 50l-3 8M36 50l-3 8"/></g>`,
 kar:()=>`<g stroke="#5aa9e6" stroke-width="4" stroke-linecap="round" fill="none">${[0,60,120].map(a=>`<path d="M32 6v52" transform="rotate(${a} 32 32)"/><path d="M26 12l6 6 6-6M26 52l6-6 6 6" transform="rotate(${a} 32 32)"/>`).join('')}</g>`,
 ruzgar:()=>`<g fill="none" stroke="#5aa9e6" stroke-width="4" stroke-linecap="round"><path d="M6 24h32a7 7 0 1 0-7-7"/><path d="M6 36h44a7 7 0 1 1-7 7"/><path d="M6 48h22"/></g><path d="M44 14c6 0 10 4 10 8" stroke="#2f9e44" stroke-width="3" fill="none"/>`,
 simsek:()=>`<path d="M12 30a10 10 0 0 1 2-20 14 14 0 0 1 27-2 10 10 0 0 1 5 22z" fill="#6b7785"/><path d="M30 28l-8 16h8l-4 16 14-20h-8l6-12z" fill="#ffc21a"/>`,
 bulutlu:()=>`<circle cx="22" cy="22" r="12" fill="#ffc21a"/><g stroke="#ffc21a" stroke-width="3" stroke-linecap="round"><path d="M22 4v4M6 22h4M10 10l3 3M34 10l-3 3"/></g><path d="M20 50a10 10 0 0 1 2-20 14 14 0 0 1 26-2 10 10 0 0 1 4 22z" fill="#fff" stroke="#9aa8b6" stroke-width="2"/>`,
 /* giysiler ve mevsim nesneleri */
 mont:()=>`<path d="M22 8l10 6 10-6 14 8 4 22-8 2v20H12V40l-8-2 4-22z" fill="#2f7de1"/><path d="M32 14v46" stroke="#1a5fb4" stroke-width="2.5"/><path d="M22 8c0 6 4 10 10 10s10-4 10-10" fill="#9fc6f0"/><circle cx="28" cy="28" r="1.8" fill="#fff"/><circle cx="28" cy="38" r="1.8" fill="#fff"/><circle cx="28" cy="48" r="1.8" fill="#fff"/><path d="M14 44h8M42 44h8" stroke="#1a5fb4" stroke-width="2"/>`,
 atki:()=>`<path d="M10 18c8-6 36-6 44 0v10c-8-5-36-5-44 0z" fill="#e23744"/><path d="M38 24l4 30h-12l2-28z" fill="#e23744"/><path d="M30 54h12M31 50h10" stroke="#ffc21a" stroke-width="2"/><path d="M12 20c8-4 32-4 40 0M34 30l6 0M34 40h7" stroke="#ffc21a" stroke-width="2"/><path d="M31 58v4M35 58v4M39 58v4" stroke="#e23744" stroke-width="2"/>`,
 bere:()=>`<circle cx="32" cy="12" r="6" fill="#fff" stroke="#d9cfc0"/><path d="M10 44c0-16 10-28 22-28s22 12 22 28z" fill="#7d3fb0"/><rect x="8" y="42" width="48" height="12" rx="5" fill="#5a2a86"/><path d="M18 30c6-4 22-4 28 0" stroke="#b07ad9" stroke-width="2" fill="none"/>`,
 sort:()=>`<path d="M12 12h40l4 40H36l-4-22-4 22H8z" fill="#f5a524"/><path d="M12 18h40" stroke="#d9861a" stroke-width="3"/><path d="M32 12v14" stroke="#d9861a" stroke-width="2"/>`,
 gozluk:()=>`<path d="M4 26h56" stroke="#3b3b45" stroke-width="3"/><rect x="6" y="24" width="22" height="16" rx="7" fill="#26303f"/><rect x="36" y="24" width="22" height="16" rx="7" fill="#26303f"/><path d="M10 28l6 0M40 28h6" stroke="#7fb6e8" stroke-width="2.5" stroke-linecap="round"/><path d="M28 30q4-4 8 0" fill="none" stroke="#3b3b45" stroke-width="3"/>`,
 semsiye:()=>`<path d="M32 30v24c0 4-6 4-6 0" fill="none" stroke="#3b3b45" stroke-width="3.5" stroke-linecap="round"/><path d="M4 32C6 16 18 8 32 8s26 8 28 24c-4-4-8-4-10 0-3-4-8-4-10 0-2-4-6-4-8 0-2-4-6-4-8 0-2-4-7-4-10 0-2-4-6-4-10 0z" fill="#e23744"/><path d="M32 8c-6 6-8 16-8 24M32 8c6 6 8 16 8 24" fill="none" stroke="#b8202d" stroke-width="2"/>`,
 cizme:()=>`<path d="M14 6h20v34l18 6c4 2 6 6 6 12H14z" fill="#ffc21a"/><path d="M14 52h44" stroke="#d99a00" stroke-width="4"/><path d="M14 12h20" stroke="#d99a00" stroke-width="3"/>`,
 kardanadam:()=>`<circle cx="32" cy="46" r="16" fill="#fff" stroke="#b9c7d4" stroke-width="2"/><circle cx="32" cy="22" r="11" fill="#fff" stroke="#b9c7d4" stroke-width="2"/><rect x="22" y="4" width="20" height="8" rx="2" fill="#26303f"/><rect x="18" y="11" width="28" height="3" rx="1.5" fill="#26303f"/>${E2(28,20)}${E2(36,20)}<path d="M32 23l9 2-9 2z" fill="#f08a24"/><path d="M22 32c6 3 14 3 20 0" stroke="#e23744" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="32" cy="42" r="2" fill="#26303f"/><circle cx="32" cy="50" r="2" fill="#26303f"/><path d="M16 40l-10-8M48 40l10-8" stroke="#8b5a2b" stroke-width="2.5" stroke-linecap="round"/>`,
 karpuz:()=>`<path d="M4 22a28 28 0 0 0 56 0z" fill="#2f9e44"/><path d="M8 22a24 24 0 0 0 48 0z" fill="#e8f5d0"/><path d="M11 22a21 21 0 0 0 42 0z" fill="#ef4b5c"/>${[[20,28],[28,34],[36,34],[44,28],[32,28],[24,40],[40,40]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.6" fill="#1d1b16"/>`).join('')}`,
 nar:()=>`<circle cx="32" cy="36" r="22" fill="#c0263a"/><path d="M26 14l2-8 4 5 4-5 2 8z" fill="#9c1f30"/><path d="M20 26c4-6 10-8 16-6" stroke="#e86a7a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
 lale:()=>`<path d="M32 30v28" stroke="#2f9e44" stroke-width="4"/><path d="M32 50c-10-4-14-12-14-20 8 2 12 10 14 20zM32 46c8-4 12-10 12-16-6 2-10 8-12 16z" fill="#2f9e44"/><path d="M18 10l7 8 7-12 7 12 7-8v12c0 8-6 12-14 12s-14-4-14-12z" fill="#e23744"/>`,
 yaprakd:()=>`<path d="M10 54C10 26 28 10 54 10c0 28-16 44-44 44z" fill="#f08a24"/><path d="M10 54L44 20" stroke="#b85a10" stroke-width="3"/><path d="M24 40l-4-12M32 32l-2-12M24 40l12 2M32 32l12 0" stroke="#b85a10" stroke-width="2"/>`,
 /* duyu organları */
 goz:()=>`<path d="M4 32s10-16 28-16 28 16 28 16-10 16-28 16S4 32 4 32z" fill="#fff" stroke="#3b3b45" stroke-width="2.5"/><circle cx="32" cy="32" r="11" fill="#5b8a3a"/><circle cx="32" cy="32" r="5" fill="#1d1b16"/><circle cx="35" cy="29" r="2" fill="#fff"/><path d="M12 18l3 4M22 13l1 5M32 11v5M42 13l-1 5M52 18l-3 4" stroke="#3b3b45" stroke-width="2.5" stroke-linecap="round"/>`,
 kulak:()=>`<path d="M20 26c0-12 8-20 18-20s16 8 16 18c0 8-4 12-8 16s-4 10-6 14-8 6-12 2" fill="#f2c094" stroke="#c98a5a" stroke-width="2.5"/><path d="M28 26c0-6 4-10 10-10s8 4 8 8c0 6-6 6-8 10" fill="none" stroke="#c98a5a" stroke-width="3" stroke-linecap="round"/><path d="M6 24c-2 4-2 10 0 14M12 28c-1 2-1 5 0 7" stroke="#5aa9e6" stroke-width="2.5" stroke-linecap="round" fill="none"/>`,
 burun:()=>`<path d="M32 6c-4 14-10 24-14 32-4 8 2 14 8 12 2 4 10 4 12 0 6 2 12-4 8-12-4-8-10-18-14-32z" fill="#f2c094" stroke="#c98a5a" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="25" cy="46" rx="3" ry="2.2" fill="#a8693a"/><ellipse cx="39" cy="46" rx="3" ry="2.2" fill="#a8693a"/><path d="M54 18c4 2 6 6 4 10M50 10c6 2 10 8 8 14" stroke="#e2558c" stroke-width="2" fill="none" stroke-linecap="round"/>`,
 dil:()=>`<path d="M6 26c8-8 18-10 26-6 8-4 18-2 26 6-6 18-18 26-26 26S12 44 6 26z" fill="#e23744"/><path d="M12 28c10 2 30 2 40 0-2 4-6 6-10 6H22c-4 0-8-2-10-6z" fill="#fff"/><path d="M20 38c4 10 20 10 24 0-4-4-20-4-24 0z" fill="#f27ab0"/><path d="M32 38v8" stroke="#d1407a" stroke-width="2"/>`,
 el:()=>`<path d="M20 60V36l-6-10c-2-4 2-8 6-4l6 8V10c0-4 6-4 6 0v18-22c0-4 6-4 6 0v22-18c0-4 6-4 6 0v20-12c0-4 6-4 6 0v22c0 12-6 20-14 22v4z" fill="#f2c094" stroke="#c98a5a" stroke-width="2.5" stroke-linejoin="round"/>`,
 /* güvenlik */
 priz:()=>`<rect x="8" y="8" width="48" height="48" rx="10" fill="#f4f6f8" stroke="#b9c7d4" stroke-width="2.5"/><circle cx="32" cy="32" r="16" fill="#fff" stroke="#c9d3dc" stroke-width="2"/><circle cx="25" cy="32" r="3.5" fill="#3b3b45"/><circle cx="39" cy="32" r="3.5" fill="#3b3b45"/><path d="M50 14l-6 10h6l-6 10" stroke="#f5a524" stroke-width="3" fill="none" stroke-linejoin="round"/>`,
 ocak:()=>`<rect x="6" y="20" width="52" height="38" rx="4" fill="#d5dbe1"/><rect x="6" y="20" width="52" height="8" fill="#b9c3cd"/><rect x="12" y="32" width="40" height="20" rx="3" fill="#3b3b45"/><path d="M14 14c2-4-2-6 0-10M26 14c2-4-2-6 0-10M38 14c2-4-2-6 0-10" stroke="#e23744" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="16" cy="24" r="2" fill="#e23744"/><circle cx="26" cy="24" r="2" fill="#555"/>`,
 bicak:()=>`<g transform="rotate(-40 32 32)"><path d="M28 4c8 0 10 6 10 30H28z" fill="#d5dbe1" stroke="#9aa8b6" stroke-width="2"/><rect x="26" y="34" width="12" height="24" rx="4" fill="#8b5a2b"/></g>`,
 ilac:()=>`<rect x="14" y="16" width="36" height="42" rx="6" fill="#fff" stroke="#b9c7d4" stroke-width="2"/><rect x="18" y="6" width="28" height="10" rx="3" fill="#e23744"/><path d="M32 26v18M23 35h18" stroke="#e23744" stroke-width="5"/><rect x="42" y="44" width="16" height="8" rx="4" fill="#2f7de1" transform="rotate(-30 50 48)"/>`,
 kask:()=>`<path d="M8 40c0-16 10-26 24-26s24 10 24 26z" fill="#2f9e44"/><path d="M20 18c2 6 2 14 0 22M32 14v26M44 18c-2 6-2 14 0 22" stroke="#1e7a34" stroke-width="3"/><rect x="6" y="38" width="52" height="6" rx="3" fill="#1e7a34"/><path d="M18 44c2 8 6 12 14 12s12-4 14-12" fill="none" stroke="#3b3b45" stroke-width="2.5"/>`,
 kemer:()=>`<rect x="10" y="6" width="44" height="52" rx="10" fill="#4a5a6a"/><path d="M14 10l36 44" stroke="#9aa8b6" stroke-width="9" stroke-linecap="round"/><rect x="26" y="26" width="14" height="10" rx="2" fill="#d5dbe1" stroke="#7a8896" stroke-width="2" transform="rotate(50 33 31)"/>`,
 makas:()=>`<circle cx="18" cy="48" r="8" fill="none" stroke="#e23744" stroke-width="4"/><circle cx="34" cy="52" r="8" fill="none" stroke="#e23744" stroke-width="4"/><path d="M22 42L46 6M30 46L50 12" stroke="#9aa8b6" stroke-width="5" stroke-linecap="round"/>`,
 kibrit:()=>`<rect x="10" y="30" width="44" height="26" rx="3" fill="#e23744"/><rect x="10" y="30" width="44" height="6" fill="#b8202d"/>${[22,30,38].map((x,i)=>`<path d="M${x} 32V${12+i*2}" stroke="#d9a86a" stroke-width="3"/><circle cx="${x}" cy="${11+i*2}" r="3" fill="#c0263a"/>`).join('')}<path d="M30 8c-3-4 0-6 0-6s4 3 1 7" fill="#f5a524"/>`,
 yaya:()=>`<rect x="2" y="10" width="60" height="44" rx="4" fill="#4a4f57"/>${[0,1,2,3,4].map(i=>`<rect x="${8+i*11}" y="14" width="6" height="36" fill="#fff"/>`).join('')}`,
 /* geri dönüşüm atıkları */
 gazete:()=>`<rect x="8" y="10" width="44" height="44" rx="3" fill="#f4f1ea" stroke="#b9b2a4" stroke-width="2"/><rect x="13" y="16" width="34" height="8" fill="#5d584e"/><path d="M13 30h16M13 35h16M13 40h16M13 45h16M33 30h14M33 35h14M33 40h14M33 45h14" stroke="#9a9384" stroke-width="2"/><path d="M52 18h4v34a4 4 0 0 1-4 4" fill="none" stroke="#b9b2a4" stroke-width="2"/>`,
 karton:()=>`<path d="M8 22l24-10 24 10v28L32 60 8 50z" fill="#c8935a"/><path d="M8 22l24 10 24-10M32 32v28" stroke="#9a6a38" stroke-width="2" fill="none"/><path d="M20 17l24 10" stroke="#e0b07a" stroke-width="4"/>`,
 pet:()=>`<rect x="26" y="4" width="12" height="6" rx="2" fill="#2f7de1"/><path d="M26 10h12c0 6 8 8 8 16v28c0 3-2 6-6 6H24c-4 0-6-3-6-6V26c0-8 8-10 8-16z" fill="#cfe8ff" stroke="#7fb6e8" stroke-width="2"/><rect x="18" y="30" width="28" height="12" fill="#5aa9e6"/>`,
 yogurtkabi:()=>`<path d="M12 18h40l-5 38H17z" fill="#fff" stroke="#b9c7d4" stroke-width="2"/><rect x="10" y="12" width="44" height="8" rx="3" fill="#2f9e44"/><path d="M16 32h32l-1 10H17z" fill="#8bc95a"/>`,
 camsise:()=>`<path d="M27 4h10v14c6 4 10 10 10 18v20c0 3-2 5-5 5H22c-3 0-5-2-5-5V36c0-8 4-14 10-18z" fill="#4fb36a" fill-opacity=".85" stroke="#2f7a44" stroke-width="2"/><rect x="26" y="2" width="12" height="5" rx="2" fill="#8b5a2b"/><path d="M23 32c0 8 0 16 2 22" stroke="#bfe8c9" stroke-width="3" stroke-linecap="round"/>`,
 kavanoz:()=>`<rect x="16" y="6" width="32" height="10" rx="3" fill="#e23744"/><path d="M16 16h32c4 4 6 8 6 14v22c0 4-3 6-6 6H16c-3 0-6-2-6-6V30c0-6 2-10 6-14z" fill="#e8f5ff" fill-opacity=".9" stroke="#9fb3c8" stroke-width="2"/><path d="M14 32h36v14H14z" fill="#f5a3b5"/><path d="M18 22c-2 6-2 20 0 28" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
 konserve:()=>`<ellipse cx="32" cy="14" rx="18" ry="6" fill="#d5dbe1" stroke="#9aa8b6" stroke-width="2"/><path d="M14 14v34c0 4 8 7 18 7s18-3 18-7V14" fill="#c9d3dc" stroke="#9aa8b6" stroke-width="2"/><path d="M14 24c0 4 8 7 18 7s18-3 18-7v16c0 4-8 7-18 7s-18-3-18-7z" fill="#f5a524"/>`,
 /* uyku, yemek ve diğerleri */
 uyku:()=>`<path d="M6 50h52v8H6zM10 40h44v10H10z" fill="#7fb6e8"/><rect x="10" y="34" width="14" height="8" rx="4" fill="#fff" stroke="#b9c7d4"/><path d="M6 30v28M58 40v18" stroke="#8b5a2b" stroke-width="4" stroke-linecap="round"/><text x="40" y="22" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="16" fill="#7d3fb0">z</text><text x="48" y="14" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="12" fill="#7d3fb0">z</text><text x="33" y="30" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="20" fill="#7d3fb0">Z</text>`,
 cay:()=>`<path d="M14 26h30l-3 26c-1 4-4 6-8 6h-8c-4 0-7-2-8-6z" fill="#fff" stroke="#b9c7d4" stroke-width="2"/><path d="M17 32h24l-2 18H19z" fill="#c0392b" fill-opacity=".85"/><path d="M44 32c6 0 8 4 8 6s-2 6-9 6" fill="none" stroke="#b9c7d4" stroke-width="3"/><path d="M22 20c-2-4 2-6 0-10M30 20c-2-4 2-6 0-10M38 20c-2-4 2-6 0-10" stroke="#b9c7d4" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
 corba:()=>`<path d="M6 30h52c0 14-12 24-26 24S6 44 6 30z" fill="#fff" stroke="#b9c7d4" stroke-width="2"/><ellipse cx="32" cy="30" rx="26" ry="5" fill="#f5a524"/><circle cx="24" cy="30" r="2" fill="#e23744"/><circle cx="38" cy="29" r="2" fill="#2f9e44"/><path d="M24 20c-2-4 2-6 0-10M34 20c-2-4 2-6 0-10" stroke="#b9c7d4" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M46 26l12-20" stroke="#9aa8b6" stroke-width="4" stroke-linecap="round"/>`,
 mum:()=>`<path d="M32 4c-6 8-6 14 0 16 6-2 6-8 0-16z" fill="#f5a524"/><path d="M32 10c-2 4-2 7 0 8 2-1 2-4 0-8z" fill="#ffe08a"/><rect x="24" y="20" width="16" height="34" rx="2" fill="#fff" stroke="#d9cfc0" stroke-width="2"/><path d="M32 20v-2" stroke="#3b3b45" stroke-width="2"/><ellipse cx="32" cy="56" rx="18" ry="4" fill="#d5dbe1"/>`,
 dus:()=>`<path d="M14 58V14c0-6 4-8 10-8h10c6 0 8 4 8 10" fill="none" stroke="#9aa8b6" stroke-width="4" stroke-linecap="round"/><path d="M30 18h24l-4 6H34z" fill="#c9d3dc"/><g stroke="#5aa9e6" stroke-width="2.5" stroke-linecap="round"><path d="M36 30l-2 6M42 30v6M48 30l2 6M34 42l-2 6M42 42v6M50 42l2 6"/></g>`,
 kare7:()=>`<text x="32" y="52" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="56" fill="#2166c4">7</text>`,
 karesek:()=>`<rect x="10" y="10" width="44" height="44" rx="4" fill="#2166c4"/>`,
 sariblob:()=>`<path d="M32 6c14 0 26 10 26 24 0 16-14 28-28 26C16 54 6 44 6 30 6 16 18 6 32 6z" fill="#ffc21a"/>`,
 fare:()=>`<circle cx="18" cy="18" r="10" fill="#b9c3cd"/><circle cx="18" cy="18" r="5" fill="#f5a3b5"/><circle cx="40" cy="16" r="10" fill="#b9c3cd"/><circle cx="40" cy="16" r="5" fill="#f5a3b5"/><ellipse cx="30" cy="38" rx="18" ry="16" fill="#b9c3cd"/>${E2(24,34)}${E2(36,34)}<circle cx="30" cy="42" r="3" fill="#f27ab0"/><path d="M48 46c10 2 12 10 6 14" fill="none" stroke="#9aa8b6" stroke-width="3" stroke-linecap="round"/><path d="M18 42h8M34 42h8" stroke="#7a8896" stroke-width="1"/>`,
 dal:()=>`<path d="M4 46C20 40 36 34 60 14" stroke="#8b5a2b" stroke-width="6" stroke-linecap="round"/><path d="M30 36l-4-12M44 26l2-12" stroke="#8b5a2b" stroke-width="4" stroke-linecap="round"/><ellipse cx="24" cy="20" rx="6" ry="10" fill="#2f9e44" transform="rotate(-20 24 20)"/><ellipse cx="48" cy="10" rx="5" ry="8" fill="#2f9e44" transform="rotate(30 48 10)"/><ellipse cx="14" cy="52" rx="5" ry="8" fill="#2f9e44" transform="rotate(60 14 52)"/>`,
 bal:()=>`<path d="M16 22h32v28c0 6-4 8-8 8H24c-4 0-8-2-8-8z" fill="#f5a524" fill-opacity=".9" stroke="#c97a10" stroke-width="2"/><rect x="14" y="14" width="36" height="9" rx="3" fill="#c97a10"/><path d="M22 30h20v10H22z" fill="#fff3c4"/><path d="M28 34h8" stroke="#c97a10" stroke-width="2"/>`,
 /* başparmak (doğru / yanlış) */
 iyi:()=>`<circle cx="32" cy="32" r="29" fill="#e6f6ea"/><path d="M18 30h8v22h-8zM26 30l8-14c2-4 8-2 6 4l-2 8h12c4 0 6 4 5 7l-4 14c-1 3-3 3-6 3H26" fill="#1e9a50" stroke="#1e9a50" stroke-width="2" stroke-linejoin="round"/>`,
 kotu:()=>`<circle cx="32" cy="32" r="29" fill="#fdeaea"/><g transform="rotate(180 32 34)"><path d="M18 30h8v22h-8zM26 30l8-14c2-4 8-2 6 4l-2 8h12c4 0 6 4 5 7l-4 14c-1 3-3 3-6 3H26" fill="#e23744" stroke="#e23744" stroke-width="2" stroke-linejoin="round"/></g>`,
 dur:()=>`<circle cx="32" cy="32" r="28" fill="#e23744"/><path d="M22 40V22c0-2 4-2 4 0v10-14c0-2 4-2 4 0v14-16c0-2 4-2 4 0v16-12c0-2 4-2 4 0v18c0 8-4 12-10 12s-8-4-10-6l-4-6c-1-2 1-4 3-3z" fill="#fff"/>`,
 gec:()=>`<circle cx="32" cy="32" r="28" fill="#1e9a50"/><circle cx="34" cy="14" r="5" fill="#fff"/><path d="M34 22l-4 14 8 6 2 10M30 36l-8 14M32 26l-10 4-2 8M34 26l8 8 6 0" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`,
 /* yaşam alanları ve yollar */
 ciftlik:()=>`<rect x="2" y="50" width="60" height="12" fill="#8bc95a"/><path d="M8 30l24-20 24 20v26H8z" fill="#d9462a"/><path d="M4 32l28-24 28 24" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><rect x="22" y="36" width="20" height="20" fill="#fff"/><path d="M22 36l20 20M42 36L22 56" stroke="#d9462a" stroke-width="3"/><rect x="27" y="20" width="10" height="8" fill="#fff"/>`,
 orman:()=>`<rect x="2" y="52" width="60" height="10" fill="#8bc95a"/>${[[14,20,'#2f9e44'],[32,10,'#3fae55'],[50,22,'#2f9e44']].map(([x,y,c])=>`<path d="M${x} ${y}l12 22H${x-12}z" fill="${c}"/><path d="M${x} ${y+12}l14 20H${x-14}z" fill="${c}"/><rect x="${x-2}" y="${y+32}" width="4" height="${20-y+10}" fill="#8b5a2b"/>`).join('')}`,
 dalga:()=>`<rect x="2" y="2" width="60" height="60" rx="12" fill="#cfe8ff"/><g fill="none" stroke="#2f7de1" stroke-width="4" stroke-linecap="round"><path d="M8 26c6-6 10-6 16 0s10 6 16 0 10-6 16 0"/><path d="M8 40c6-6 10-6 16 0s10 6 16 0 10-6 16 0"/></g><path d="M38 52c4-6 10-6 14 0-4 4-10 4-14 0z" fill="#f5a524"/>`,
 buzdag:()=>`<rect x="2" y="40" width="60" height="22" rx="4" fill="#7fb6e8"/><path d="M8 42l10-20 8 8 8-18 10 14 8-6 6 22z" fill="#fff" stroke="#9fd3ef" stroke-width="2" stroke-linejoin="round"/><path d="M26 30l4 12M40 26l-2 16" stroke="#cfe8ff" stroke-width="2"/>`,
 yol:()=>`<rect x="2" y="2" width="60" height="60" rx="12" fill="#e9f4e1"/><path d="M22 62L28 2h8l6 60z" fill="#5a616b"/><path d="M32 8v8M32 24v8M32 40v8M32 54v6" stroke="#fff" stroke-width="3"/>`,
 gokyuzu2:()=>`<rect x="2" y="2" width="60" height="60" rx="12" fill="#dff0ff"/><path d="M14 40a8 8 0 0 1 2-16 11 11 0 0 1 21-2 8 8 0 0 1 3 18z" fill="#fff"/><path d="M36 18l12 4-4 3 10 4-12 2 2 4-8-4z" fill="#2f7de1" stroke="#2f7de1" stroke-width="1"/>`,
 /* güzel sözler */
 lutfen:()=>`<path d="M30 58V34l-8-16c-2-4 2-6 4-3l6 10V12c0-4 0-6 0-6s2 0 2 6v46zM34 58V34l8-16c2-4-2-6-4-3l-6 10" fill="#f2c094" stroke="#c98a5a" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 10l4 4M50 10l-4 4M32 2v4" stroke="#ffc21a" stroke-width="3" stroke-linecap="round"/>`,
 kalp:()=>`<path d="M32 56S6 40 6 22c0-8 6-14 13-14 6 0 10 4 13 8 3-4 7-8 13-8 7 0 13 6 13 14 0 18-26 34-26 34z" fill="#e23744"/><path d="M16 18c2-4 6-5 9-4" stroke="#f7a0a8" stroke-width="3" fill="none" stroke-linecap="round"/>`,
 ozur:()=>`<circle cx="32" cy="32" r="26" fill="#ffd84d"/><path d="M20 26l6 2M44 26l-6 2" stroke="#1d1b16" stroke-width="2.5" stroke-linecap="round"/>${E2(24,32)}${E2(40,32)}<path d="M24 46q8-6 16 0" fill="none" stroke="#1d1b16" stroke-width="3" stroke-linecap="round"/><path d="M44 36c-2 4 0 7 2 7s3-3 2-6l-2-4z" fill="#5aa9e6"/>`,
 gunaydin:()=>`<rect x="2" y="40" width="60" height="20" rx="4" fill="#8bc95a"/><path d="M12 40a20 20 0 0 1 40 0z" fill="#ffc21a"/><g stroke="#f5a524" stroke-width="3.5" stroke-linecap="round"><path d="M32 6v8M8 18l6 5M56 18l-6 5M2 34h7M62 34h-7"/></g>`,
 iyigece:()=>`<rect x="2" y="2" width="60" height="60" rx="14" fill="#26306a"/><path d="M40 12a18 18 0 1 0 12 30 15 15 0 1 1-12-30z" fill="#ffe08a"/>${[[14,16],[22,40],[50,52],[12,50]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}`,
 afiyet:()=>`<circle cx="32" cy="36" r="22" fill="#fff" stroke="#b9c7d4" stroke-width="2.5"/><circle cx="32" cy="36" r="14" fill="none" stroke="#e3e9ef" stroke-width="2"/><path d="M6 12v16c0 3 2 4 4 4v28M14 12v16c0 3-2 4-4 4M10 12v12" stroke="#9aa8b6" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M56 12c-4 2-6 8-6 14h6v34" stroke="#9aa8b6" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M26 34q6 6 12 0" fill="none" stroke="#e23744" stroke-width="3" stroke-linecap="round"/>`,
 rica:()=>`<circle cx="32" cy="32" r="26" fill="#ffd84d"/>${E2(24,28)}${E2(40,28)}<path d="M20 38q12 12 24 0" fill="none" stroke="#1d1b16" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="38" r="4" fill="#f7a0a8"/><circle cx="46" cy="38" r="4" fill="#f7a0a8"/>`,
 bandaj:()=>`<g transform="rotate(-35 32 32)"><rect x="4" y="22" width="56" height="20" rx="10" fill="#f2c094" stroke="#c98a5a" stroke-width="2"/><rect x="22" y="22" width="20" height="20" fill="#f7d7b5"/>${[[26,27],[32,27],[38,27],[26,33],[32,33],[38,33]].map(([x,y])=>`<circle cx="${x}" cy="${y+2}" r="1.3" fill="#c98a5a"/>`).join('')}</g>`,
 tohum:()=>`<rect x="2" y="40" width="60" height="22" rx="4" fill="#a8693a"/><path d="M2 42c10-4 20-4 30 0s20 4 30 0" fill="none" stroke="#8b5a2b" stroke-width="3"/><ellipse cx="32" cy="50" rx="6" ry="4" fill="#f5d38a" stroke="#c9a050" stroke-width="1.5"/><path d="M28 14l2 6M36 12l-1 6M32 8v6" stroke="#5aa9e6" stroke-width="3" stroke-linecap="round"/>`,
 catlak:()=>`<ellipse cx="32" cy="36" rx="18" ry="22" fill="#fff6e0" stroke="#d9c39a" stroke-width="2"/><path d="M14 34l6-4 4 6 6-6 4 6 6-6 4 6 6-4" fill="none" stroke="#8b6a4a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="24" r="7" fill="#ffd400"/>${E2(30,23)}<path d="M37 24l4 1-4 2z" fill="#f08a24"/>`,
 isirik:()=>`<path d="M20 14c4-4 10-2 12 2 2-4 8-6 12-2 6 6 6 20 2 30-3 8-8 12-14 12s-11-4-14-12c-4-10-4-24 2-30z" fill="#e23744"/><path d="M32 16c0-6 2-10 6-12" stroke="#5a3a1a" stroke-width="3" fill="none"/><path d="M46 22a5 5 0 0 0 0 8 5 5 0 0 0 0 8 5 5 0 0 0 0 8c4 0 8-4 8-12s-4-12-8-12z" fill="#fff6e0"/>`,
 kocan:()=>`<path d="M28 10c0-4 2-6 6-8" stroke="#5a3a1a" stroke-width="3" fill="none"/><path d="M24 12c4 0 6 2 8 0s4 0 8 0c-2 6-6 8-6 14v12c0 6 4 8 6 14-4 0-6-2-8 0s-4 0-8 0c2-6 6-8 6-14V26c0-6-4-8-6-14z" fill="#fff6e0" stroke="#e23744" stroke-width="3" stroke-linejoin="round"/><circle cx="31" cy="30" r="1.5" fill="#3b2414"/><circle cx="33" cy="36" r="1.5" fill="#3b2414"/>`,
 kartopu:()=>`<circle cx="32" cy="40" r="10" fill="#fff" stroke="#b9c7d4" stroke-width="2"/><path d="M4 56c10-4 46-4 56 0" stroke="#dbe7f1" stroke-width="6" stroke-linecap="round"/>`,
 kartopu2:()=>`<circle cx="32" cy="36" r="18" fill="#fff" stroke="#b9c7d4" stroke-width="2"/><path d="M4 58c10-4 46-4 56 0" stroke="#dbe7f1" stroke-width="6" stroke-linecap="round"/>`
});
/* gölgeli ve renkli kopyalar için */
const ics=(k,cls='')=>D3[k]?i3(D3[k],cls):`<svg viewBox="0 0 64 64" class="ic ${cls}" aria-hidden="true">${I[k]()}</svg>`;

/* ---------- insanlar: aile ve meslekler ---------- */
function personSvg(o){o=Object.assign({skin:'#f2c094',hair:'#3b2414',hs:'short',shirt:'#2f7de1',hat:'',acc:'',kid:0},o);
 const s=o.kid?0.82:1,ty=o.kid?11:0;
 const hair={short:`<path d="M20 26c0-10 5-15 12-15s12 5 12 15c-3-5-7-7-12-7s-9 2-12 7z" fill="${o.hair}"/>`,
  long:`<path d="M19 40V25c0-9 6-14 13-14s13 5 13 14v15l-4-2V27c-3-5-6-7-9-7s-6 2-9 7v11z" fill="${o.hair}"/>`,
  bun:`<circle cx="32" cy="10" r="6" fill="${o.hair}"/><path d="M20 26c0-10 5-15 12-15s12 5 12 15c-3-5-7-7-12-7s-9 2-12 7z" fill="${o.hair}"/>`,
  bald:`<path d="M20 28c0-4 1-6 2-7M44 28c0-4-1-6-2-7" stroke="${o.hair}" stroke-width="4" stroke-linecap="round"/>`,
  pony:`<path d="M44 22c6 2 8 8 6 14" stroke="${o.hair}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M20 26c0-10 5-15 12-15s12 5 12 15c-3-5-7-7-12-7s-9 2-12 7z" fill="${o.hair}"/>`}[o.hs]||'';
 const hats={
  asci:`<path d="M22 16c-6 0-8-8-2-10 2-6 10-6 12-2 2-4 10-4 12 2 6 2 4 10-2 10z" fill="#fff" stroke="#c9d3dc" stroke-width="1.5"/><rect x="22" y="14" width="20" height="6" fill="#fff" stroke="#c9d3dc" stroke-width="1.5"/>`,
  itfaiye:`<path d="M18 22c0-10 6-14 14-14s14 4 14 14z" fill="#e23744"/><path d="M14 22h36" stroke="#b8202d" stroke-width="4" stroke-linecap="round"/><rect x="28" y="10" width="8" height="8" rx="2" fill="#ffc21a"/>`,
  polis:`<path d="M18 18c2-6 26-6 28 0v4H18z" fill="#1a3a7a"/><path d="M16 22h32" stroke="#0e2450" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="16" r="3" fill="#ffc21a"/>`,
  pilot:`<path d="M18 18c2-6 26-6 28 0v4H18z" fill="#26303f"/><path d="M16 22h32" stroke="#111" stroke-width="3" stroke-linecap="round"/><path d="M26 16h12" stroke="#ffc21a" stroke-width="2"/>`,
  ciftci:`<ellipse cx="32" cy="18" rx="20" ry="4" fill="#e6c36a"/><path d="M22 18c0-6 4-10 10-10s10 4 10 10z" fill="#e6c36a"/><path d="M22 16h20" stroke="#c0392b" stroke-width="2"/>`,
  insaat:`<path d="M18 22c0-10 6-14 14-14s14 4 14 14z" fill="#ffc21a"/><path d="M15 22h34" stroke="#e0a800" stroke-width="4" stroke-linecap="round"/><path d="M32 8v8" stroke="#e0a800" stroke-width="3"/>`,
  postaci:`<path d="M18 18c2-6 26-6 28 0v4H18z" fill="#f5a524"/><path d="M16 22h32" stroke="#c97a10" stroke-width="3" stroke-linecap="round"/>`,
  bere:`<path d="M18 18c0-8 30-8 30 2-4 0-26-4-30-2z" fill="#7d3fb0"/><circle cx="34" cy="10" r="2" fill="#7d3fb0"/>`,
  doktor:`<rect x="26" y="9" width="12" height="5" rx="1" fill="#fff" stroke="#c9d3dc"/><path d="M32 10v3M30.5 11.5h3" stroke="#e23744" stroke-width="1.2"/>`};
 const acc={steto:`<path d="M24 44c0 8 2 12 8 12s8-4 8-12" fill="none" stroke="#3b3b45" stroke-width="2"/><circle cx="32" cy="57" r="2.5" fill="#9aa8b6"/>`,
  gozluk:`<circle cx="27" cy="27" r="4" fill="none" stroke="#3b3b45" stroke-width="1.6"/><circle cx="37" cy="27" r="4" fill="none" stroke="#3b3b45" stroke-width="1.6"/><path d="M31 27h2" stroke="#3b3b45" stroke-width="1.6"/>`,
  sakal:`<path d="M22 30c2 10 6 12 10 12s8-2 10-12c-3 3-6 4-10 4s-7-1-10-4z" fill="${o.hair}"/>`,
  biyik:`<path d="M27 32c2-1 3-1 5 0 2-1 3-1 5 0-2 2-8 2-10 0z" fill="${o.hair}"/>`,
  onluk:`<path d="M24 46h16v18H24z" fill="#fff" stroke="#c9d3dc"/>`};
 return `<g transform="translate(32 ${ty}) scale(${s}) translate(-32 0)"><path d="M12 66c0-14 8-22 20-22s20 8 20 22z" fill="${o.shirt}"/><rect x="28" y="36" width="8" height="9" fill="${o.skin}"/><circle cx="32" cy="27" r="12" fill="${o.skin}"/>${hair}${E2(28,27)}${E2(36,27)}<path d="M28.5 32q3.5 3 7 0" fill="none" stroke="#a0522d" stroke-width="1.8" stroke-linecap="round"/><circle cx="25" cy="31" r="2" fill="#f7a0a8" opacity=".7"/><circle cx="39" cy="31" r="2" fill="#f7a0a8" opacity=".7"/>${(o.acc||'').split(' ').map(a=>acc[a]||'').join('')}${hats[o.hat]||''}</g>`}
const pers=o=>o.g?i3('i_'+o.g):`<svg viewBox="0 0 64 64" class="ic" aria-hidden="true">${personSvg(o)}</svg>`;

/* ---------- duygu yüzleri ---------- */
function faceSvg(e,skin='#ffd27a'){const ey={mutlu:`<path d="M20 28q4-5 8 0M36 28q4-5 8 0" fill="none" stroke="#1d1b16" stroke-width="3" stroke-linecap="round"/>`,
  uzgun:`${E2(24,30)}${E2(40,30)}<path d="M18 22l9-3M46 22l-9-3" stroke="#1d1b16" stroke-width="2.5" stroke-linecap="round"/>`,
  kizgin:`${E2(24,31)}${E2(40,31)}<path d="M17 21l11 5M47 21l-11 5" stroke="#1d1b16" stroke-width="3.5" stroke-linecap="round"/>`,
  korkmus:`<circle cx="24" cy="29" r="6" fill="#fff" stroke="#1d1b16" stroke-width="1.5"/><circle cx="40" cy="29" r="6" fill="#fff" stroke="#1d1b16" stroke-width="1.5"/><circle cx="24" cy="30" r="2.4" fill="#1d1b16"/><circle cx="40" cy="30" r="2.4" fill="#1d1b16"/><path d="M17 18l8 2M47 18l-8 2" stroke="#1d1b16" stroke-width="2.5" stroke-linecap="round"/>`,
  saskin:`<circle cx="24" cy="29" r="4.5" fill="#fff" stroke="#1d1b16" stroke-width="1.5"/><circle cx="40" cy="29" r="4.5" fill="#fff" stroke="#1d1b16" stroke-width="1.5"/><circle cx="24" cy="29" r="2.2" fill="#1d1b16"/><circle cx="40" cy="29" r="2.2" fill="#1d1b16"/><path d="M18 18q6-4 12 0M34 18q6-4 12 0" fill="none" stroke="#1d1b16" stroke-width="2.5" stroke-linecap="round"/>`,
  utangac:`<path d="M20 31q4 3 8 0M36 31q4 3 8 0" fill="none" stroke="#1d1b16" stroke-width="3" stroke-linecap="round"/>`}[e];
 const mo={mutlu:`<path d="M20 38q12 14 24 0z" fill="#9c2f1a"/><path d="M24 44q8 5 16 0" fill="#f27a7a"/>`,uzgun:`<path d="M22 47q10-9 20 0" fill="none" stroke="#1d1b16" stroke-width="3" stroke-linecap="round"/><path d="M42 34c-3 5 0 9 2 9s4-3 2-7l-3-5z" fill="#5aa9e6"/>`,
  kizgin:`<path d="M22 46q10-6 20 0" fill="none" stroke="#1d1b16" stroke-width="3.5" stroke-linecap="round"/>`,korkmus:`<path d="M24 46q2-4 4 0t4 0 4 0 4 0" fill="none" stroke="#1d1b16" stroke-width="2.5" stroke-linecap="round"/><path d="M50 18c-2 4 0 7 2 7s3-3 2-6l-2-4z" fill="#8cc8f0"/>`,
  saskin:`<ellipse cx="32" cy="45" rx="5" ry="7" fill="#9c2f1a"/>`,utangac:`<path d="M27 44q5 3 10 0" fill="none" stroke="#1d1b16" stroke-width="2.5" stroke-linecap="round"/>`}[e];
 const ch=e==='utangac'?`<ellipse cx="18" cy="38" rx="7" ry="4.5" fill="#f26b6b" opacity=".75"/><ellipse cx="46" cy="38" rx="7" ry="4.5" fill="#f26b6b" opacity=".75"/>`:e==='mutlu'?`<circle cx="16" cy="38" r="4" fill="#f7a0a8" opacity=".8"/><circle cx="48" cy="38" r="4" fill="#f7a0a8" opacity=".8"/>`:'';
 const fc=e==='kizgin'?'#ffab6e':skin;
 return `<circle cx="32" cy="33" r="27" fill="${fc}"/><path d="M10 26c2-14 12-22 22-22s20 8 22 22c-6-8-14-12-22-12s-16 4-22 12z" fill="#6b3f1f"/>${ch}${ey}${mo}`}
const face=(e,cls='')=>/^(mutlu|uzgun|kizgin|korkmus|saskin|utangac)$/.test(e)?i3('y_'+e,cls):`<svg viewBox="0 0 64 64" class="ic ${cls}" aria-hidden="true">${faceSvg(e)}</svg>`;

/* ---------- maskot: Kâşif yıldız, bölüme göre aksesuar ---------- */
const STARP=(()=>{const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?25:49;p.push((60+r*Math.cos(a)).toFixed(1)+','+(63+r*Math.sin(a)).toFixed(1))}return p.join(' ')})();
function mascot(acc){const A={
  sayilar:`<g transform="translate(96 18)"><path d="M0 20q-4 14-12 30" stroke="#8a929c" stroke-width="1.5" fill="none"/><ellipse cx="0" cy="8" rx="11" ry="13" fill="#e23744"/><text x="0" y="14" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="17" fill="#fff">3</text></g>`,
  sesler:`<g transform="translate(90 70) rotate(-12)"><rect x="-14" y="-12" width="28" height="22" rx="3" fill="#2166c4"/><path d="M0 -12v22" stroke="#fff" stroke-width="2"/><text x="-7" y="5" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="13" fill="#fff">A</text><text x="7" y="5" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="13" fill="#fff">a</text></g>`,
  kavram:`<g transform="translate(98 66)"><circle r="12" fill="#e6f3ff" fill-opacity=".7" stroke="#e07a12" stroke-width="4"/><path d="M8 9l10 10" stroke="#e07a12" stroke-width="5" stroke-linecap="round"/></g>`,
  renkler:`<path d="M38 26c4-14 40-16 46-2-14 4-34 6-46 2z" fill="#e23744"/><circle cx="62" cy="16" r="3" fill="#e23744"/><g transform="translate(98 70)"><path d="M-12 0c0-8 6-12 12-12s12 4 12 10-6 6-8 6-4 4-8 4-8-2-8-8z" fill="#fff" stroke="#d9cfc0" stroke-width="1.5"/><circle cx="-5" cy="-4" r="2.4" fill="#2166c4"/><circle cx="3" cy="-6" r="2.4" fill="#1e9a50"/><circle cx="7" cy="1" r="2.4" fill="#e23744"/></g>`,
  sekiller:`<g transform="translate(98 64)"><path d="M0 -14l13 22h-26z" fill="#2166c4" stroke="#2166c4" stroke-width="3" stroke-linejoin="round"/></g>`,
  deneyler:`<g fill="none" stroke="#2f9e44" stroke-width="3"><circle cx="51" cy="60" r="7.5" fill="#e6f6ea" fill-opacity=".5"/><circle cx="69" cy="60" r="7.5" fill="#e6f6ea" fill-opacity=".5"/><path d="M58.5 60h3"/></g><g transform="translate(98 66)"><path d="M-4 -14h8v8l8 14c1 3-1 5-4 5h-16c-3 0-5-2-4-5l8-14z" fill="#e6f3ff" stroke="#8fa6bd" stroke-width="2"/><path d="M-9 2h18l3 5c1 2 0 3-2 3h-20c-2 0-3-1-2-3z" fill="#3aa655"/></g>`,
  dunya:`<g transform="translate(98 68)"><circle r="13" fill="#5aa9e6"/><path d="M-8 -6c4-2 6 2 10 0s4 4 0 6-8 2-8 6M4 6c3 0 6 2 6 4" fill="#5bb05a" stroke="#5bb05a" stroke-width="2"/></g>`,
  ben:`<path d="M90 76c-8-6-12-10-12-15 0-3 2-5 5-5 3 0 5 2 7 4 2-2 4-4 7-4 3 0 5 2 5 5 0 5-4 9-12 15z" fill="#e23744"/>`,
  guven:`<path d="M34 30c0-16 52-16 52 0z" fill="#ffc21a"/><path d="M30 30h60" stroke="#e0a800" stroke-width="5" stroke-linecap="round"/><path d="M60 14v12" stroke="#e0a800" stroke-width="4"/>`,
  hareket:`<path d="M38 36q22-8 44 0" stroke="#e23744" stroke-width="6" fill="none" stroke-linecap="round"/><g transform="translate(100 70)"><circle r="11" fill="#2166c4"/><path d="M-11 0a11 11 0 0 0 22 0z" fill="#ffc21a"/></g>`,
  muzik:`<path d="M34 50c0-22 52-22 52 0" stroke="#26303f" stroke-width="5" fill="none"/><rect x="28" y="46" width="11" height="18" rx="5" fill="#0f93a3"/><rect x="81" y="46" width="11" height="18" rx="5" fill="#0f93a3"/>`,
  sanat:`<path d="M38 26c4-14 40-16 46-2-14 4-34 6-46 2z" fill="#7d3fb0"/><circle cx="62" cy="16" r="3" fill="#7d3fb0"/><g transform="translate(96 64) rotate(30)"><rect x="-2.5" y="-14" width="5" height="20" rx="2" fill="#8b5a2b"/><path d="M-4 6h8l-1 8c-1 3-5 3-6 0z" fill="#b5338a"/></g>`,
  zeka:`<g transform="translate(98 66)"><path d="M-12 -12h8a4 4 0 1 1 8 0h8v8a4 4 0 1 1 0 8v8h-24z" fill="#1aa6c4"/></g>`,
  teacher:`<g fill="none" stroke="#26303f" stroke-width="2.6"><circle cx="50" cy="59" r="10.5" fill="#fff" fill-opacity=".25"/><circle cx="70" cy="59" r="10.5" fill="#fff" fill-opacity=".25"/><path d="M60.5 58q-.5-2.5-1 0"/><path d="M39.5 57l-6-3M80.5 57l6-3"/></g><g transform="translate(96 76) rotate(-10)"><rect x="-17" y="-13" width="34" height="26" rx="3" fill="#e23744"/><path d="M0 -13v26" stroke="#fff" stroke-width="2"/><text x="-8.5" y="5" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="11" fill="#fff">AB</text><text x="8.5" y="5" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="11" fill="#fff">C</text></g><path d="M40 28c6-10 34-10 40 0l-20 7z" fill="#2166c4"/><path d="M60 35l-26-6 26-12 26 12z" fill="#1b2a52"/><path d="M84 30v12" stroke="#ffc21a" stroke-width="2.5"/><circle cx="84" cy="43" r="2.6" fill="#ffc21a"/>`,
  home:`<path d="M100 44l10-12" stroke="#f5b400" stroke-width="7" stroke-linecap="round"/>`}[acc]||'';
 return `<svg class="masc" viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="114" rx="30" ry="4" fill="#000" opacity=".08"/><path d="M46 100l-6 12h12zM74 100l6 12H68z" fill="#e0a000"/><polygon points="${STARP}" fill="#ffc83d" stroke="#ffc83d" stroke-width="12" stroke-linejoin="round"/><circle cx="50" cy="59" r="7" fill="#fff"/><circle cx="70" cy="59" r="7" fill="#fff"/><circle cx="51" cy="60" r="4.4" fill="#26303f"/><circle cx="71" cy="60" r="4.4" fill="#26303f"/><circle cx="52.6" cy="58.4" r="1.6" fill="#fff"/><circle cx="72.6" cy="58.4" r="1.6" fill="#fff"/><path d="M51 72q9 9 18 0" fill="#c2410c" stroke="#9c4a10" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="41" cy="70" r="4.5" fill="#ff9e8a" opacity=".7"/><circle cx="79" cy="70" r="4.5" fill="#ff9e8a" opacity=".7"/>${A}</svg>`}
/* kitap sayfalarındaki gibi ayak izi süsü */
const FOOT=(x,y,r,s=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s} ${Math.abs(s)})"><ellipse cx="0" cy="6" rx="6" ry="9" /><circle cx="-5" cy="-6" r="2.2"/><circle cx="-1.5" cy="-8" r="2.3"/><circle cx="2.5" cy="-7.6" r="2.1"/><circle cx="5.6" cy="-5.6" r="1.8"/><circle cx="7.4" cy="-2.6" r="1.5"/></g>`;
const feet=()=>`<svg class="feet" viewBox="0 0 220 60" aria-hidden="true">${[[14,44,70,.9],[44,26,62,1],[78,44,70,.95],[112,24,60,1.05],[148,40,72,1.1],[184,20,64,1.15]].map(([x,y,r,s],i)=>FOOT(x,y,r,i%2?s:-s)).join('')}</svg>`;
window.__v8=()=>({I,pers,face,mascot,feet,personSvg,faceSvg});
/* ---------- v8: yeni bölüm simgeleri ve ana sayfa manzarası ---------- */
Object.assign(ICN,{
 kavram:`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="17" cy="26" r="13" fill="#5b4fd6"/><circle cx="39" cy="33" r="6" fill="#ff8a5b"/><path d="M30 12h12M38 8l4 4-4 4" fill="none" stroke="#5b4fd6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 ben:`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17" fill="#ffd2a8"/><path d="M7 22c0-12 8-17 17-17s17 5 17 17c-4-7-10-9-17-9S11 15 7 22z" fill="#e8590c"/><circle cx="18" cy="25" r="2.4" fill="#1d1b16"/><circle cx="30" cy="25" r="2.4" fill="#1d1b16"/><path d="M18 32q6 5 12 0" fill="none" stroke="#1d1b16" stroke-width="2.4" stroke-linecap="round"/></svg>`,
 dunya:`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="#4dabf7"/><path d="M12 14c5-3 9 1 13-1s6 4 2 7-9 1-10 6-6 3-7-2zM28 30c4-2 9 0 9 4s-5 5-8 3z" fill="#2f9e8f"/><ellipse cx="18" cy="12" rx="4" ry="2" fill="#fff" opacity=".45"/></svg>`,
 guven:`<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="3" width="20" height="42" rx="7" fill="#343a40"/><circle cx="24" cy="13" r="5" fill="#e23744"/><circle cx="24" cy="24" r="5" fill="#ffc21a"/><circle cx="24" cy="35" r="5" fill="#2fb344"/></svg>`,
 zeka:`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 14h10a4.5 4.5 0 1 1 9 0h9v9a4.5 4.5 0 1 1 0 9v10H25a4.5 4.5 0 1 0-9 0H6V32a4.5 4.5 0 1 0 0-9z" fill="#5c940d"/><circle cx="20" cy="27" r="3" fill="#fff"/></svg>`
});
const heroArt=()=>`<svg class="hart" viewBox="0 0 360 230" aria-hidden="true"><defs><linearGradient id="hsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset="1" stop-color="#eaf7ff"/></linearGradient></defs>
<rect width="360" height="230" rx="28" fill="url(#hsk)"/>
<g fill="#fff"><path d="M40 52a14 14 0 0 1 26-6 11 11 0 0 1 18 8 9 9 0 0 1-2 18H44a10 10 0 0 1-4-20z"/><path d="M250 34a12 12 0 0 1 22-5 9 9 0 0 1 15 7 8 8 0 0 1-2 15h-32a8 8 0 0 1-3-17z" opacity=".9"/><path d="M160 22a9 9 0 0 1 16-3 7 7 0 0 1 11 5 6 6 0 0 1-1 12h-23a6 6 0 0 1-3-14z" opacity=".8"/></g>
<g transform="translate(300 70) scale(.62)">${I.hbalon()}</g><g transform="translate(96 84) scale(.42)">${I.hbalon().replace(/#e23744/g,'#7d3fb0').replace(/#ffc21a/g,'#4dabf7')}</g>
<path d="M0 176q70-46 150-12t130-4 80 6v64H0z" fill="#9ad66e"/><path d="M0 196q90-30 190 0t170-8v42H0z" fill="#6fbf4a"/>
<g transform="translate(22 128)"><rect x="17" y="34" width="8" height="30" rx="3" fill="#8b5a2b"/><circle cx="21" cy="28" r="20" fill="#2f9e44"/><circle cx="9" cy="38" r="12" fill="#37b24d"/><circle cx="33" cy="36" r="12" fill="#37b24d"/></g>
<g transform="translate(316 150) scale(.7)"><rect x="17" y="34" width="8" height="30" rx="3" fill="#8b5a2b"/><circle cx="21" cy="28" r="20" fill="#2f9e44"/><circle cx="9" cy="38" r="12" fill="#37b24d"/><circle cx="33" cy="36" r="12" fill="#37b24d"/></g>
${[[70,210],[100,196],[132,206],[162,192]].map(([x,y],i)=>`<g fill="#3f8f2c" opacity=".55">${FOOT(x,y,70,i%2?.7:-.7)}</g>`).join('')}
<g transform="translate(176 82) scale(1.1)">${mascot('home').replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')}</g></svg>`;

/* ---------- veri ---------- */
const NW=['sıfır','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz','on','on bir','on iki','on üç','on dört','on beş','on altı','on yedi','on sekiz','on dokuz','yirmi'];
const ABL=['sıfırdan','birden','ikiden','üçten','dörtten','beşten','altıdan','yediden','sekizden','dokuzdan','ondan','on birden','on ikiden','on üçten','on dörtten','on beşten','on altıdan','on yediden','on sekizden','on dokuzdan','yirmiden'];
const NCOL=['#e23744','#f08a24','#d4a017','#1e9a50','#0f93a3','#2166c4','#7d3fb0','#d1306f','#8b5a2b','#3b3b45'];
const CNT=[{k:'elma',n:'elma',dat:'elmalara'},{k:'yildiz',n:'yıldız',dat:'yıldızlara'},{k:'balik',n:'balık',dat:'balıklara'},{k:'cicek',n:'çiçek',dat:'çiçeklere'},{k:'balon',n:'balon',dat:'balonlara',c:'#2166c4'}];
const DIGT=['Yukarıdan başla, sola doğru yuvarlak çiz ve başladığın yere dön.','Önce yukarı doğru kısa eğik bir çizgi, sonra düz aşağı in.','Yukarıda bir kavis çiz, eğik aşağı in, alttan sağa düz çizgi çek.','Yukarıda küçük bir göbek, aşağıda büyük bir göbek çiz.','Önce eğik aşağı in ve sağa çiz. Sonra yukarıdan düz aşağı in.','Önce kısa düz aşağı in, sonra kocaman göbeği çiz. En son şapkasını çiz.','Yukarıdan kavisle aşağı in, altta yuvarlağı kapat.','Önce sağa düz çizgi çek, sonra eğik aşağı in.','Yukarıdan başla, S çiz ve yukarı dönüp kapat.','Önce yuvarlağı çiz, sonra düz aşağı in.'];
const DIG={0:['M50 16C22 16 16 50 16 72C16 100 26 128 50 128C74 128 84 100 84 72C84 50 78 16 50 16'],1:['M32 40L58 16L58 128'],2:['M22 44C22 14 80 10 79 44C78 70 42 96 20 128L82 128'],3:['M22 32C36 8 80 12 76 42C73 62 52 68 42 68C64 68 82 80 80 100C78 130 34 136 20 112'],4:['M58 16L18 92L84 92','M64 52L64 128'],5:['M30 16L27 64C44 52 80 54 80 90C80 128 34 134 20 110','M30 16L78 16'],6:['M72 20C44 26 22 64 22 96C22 120 34 130 50 130C68 130 80 118 80 100C80 80 66 70 50 70C36 70 26 80 23 92'],7:['M20 18L80 18L42 128'],8:['M70 32C66 12 34 12 30 32C26 52 72 62 74 96C76 128 26 130 26 98C26 66 74 54 70 32'],9:['M78 48C78 24 64 14 50 14C34 14 22 26 22 44C22 62 36 72 50 72C64 72 78 62 78 48L74 128']};
const VOW=[
 {v:'a',V:'A',w:[['ari','arı'],['araba','araba'],['ayicik','ayı'],['agac','ağaç'],['armut','armut']],m:'"a" derken ağzımızı kocaman açarız.'},
 {v:'e',V:'E',w:[['elma','elma'],['ev','ev'],['ekmek','ekmek'],['eldiven','eldiven'],['etek','etek']],m:'"e" derken dudaklarımız iki yana açılır.'},
 {v:'ı',V:'I',w:[['ampul','ışık'],['irmak','ırmak'],['ispanak','ıspanak'],['izgara','ızgara'],['ihlamur','ıhlamur']],m:'"ı" derken dişlerimiz hafif aralık, dudaklarımız düz durur.'},
 {v:'i',V:'İ',w:[['inek','inek'],['ip','ip'],['igne','iğne'],['incir','incir'],['inci','inci']],m:'"i" derken gülümser gibi dudaklarımızı yana çekeriz.'},
 {v:'o',V:'O',w:[['otobus','otobüs'],['ok','ok'],['okul','okul'],['odun','odun'],['oklava','oklava']],m:'"o" derken dudaklarımız yuvarlak olur.'},
 {v:'ö',V:'Ö',w:[['ordek','ördek'],['orumcek','örümcek'],['odul','ödül'],['onluk','önlük'],['orgu','örgü']],m:'"ö" derken dudaklarımız yuvarlak olur ve öne çıkar.'},
 {v:'u',V:'U',w:[['ucak','uçak'],['ucurtma','uçurtma'],['ugur','uğur böceği'],['un','un'],['uzay','uzay']],m:'"u" derken dudaklarımızı küçük bir yuvarlak yapıp öne uzatırız.'},
 {v:'ü',V:'Ü',w:[['uzum','üzüm'],['utu','ütü'],['ucgen','üçgen'],['uc','üç'],['uniforma','üniforma']],m:'"ü" derken dudaklarımız küçük ve yuvarlak olur, "i" der gibi öne uzanır.'}];
const WORDS=VOW.flatMap((x,vi)=>x.w.map(([k,w])=>({k,w,vi})));
const LET={
 a:{lo:['M74 72C68 55 28 55 27 90C26 125 70 126 74 100','M75 56L75 125'],up:['M50 18L16 125','M50 18L84 125','M30 86L70 86']},
 e:{lo:['M28 92L74 92C74 60 30 52 27 88C25 122 62 130 76 112'],up:['M28 18L28 125','M28 18L76 18','M28 70L68 70','M28 125L76 125']},
 ı:{lo:['M50 56L50 125'],up:['M50 18L50 125']},
 i:{lo:['M50 56L50 125','dot:50,36'],up:['M50 26L50 125','dot:50,10']},
 o:{lo:['M50 56C22 56 22 125 50 125C78 125 78 56 50 56'],up:['M50 18C12 18 12 125 50 125C88 125 88 18 50 18']},
 ö:{lo:['M50 56C22 56 22 125 50 125C78 125 78 56 50 56','dot:38,36','dot:62,36'],up:['M50 30C14 30 14 125 50 125C86 125 86 30 50 30','dot:36,12','dot:64,12']},
 u:{lo:['M27 56L27 100C27 128 72 128 73 98','M74 56L74 125'],up:['M24 18L24 92C24 132 76 132 76 92L76 18']},
 ü:{lo:['M27 56L27 100C27 128 72 128 73 98','M74 56L74 125','dot:38,36','dot:62,36'],up:['M24 30L24 94C24 132 76 132 76 94L76 30','dot:36,12','dot:64,12']}};
const COLS=[
 {n:'Kırmızı',c:'#e23744',o:'elma',on:'Elma',t:'Elma kırmızı.'},
 {n:'Sarı',c:'#ffcc00',o:'limon',on:'Limon',t:'Limon sarı.'},
 {n:'Mavi',c:'#2f7de1',o:'gokyuzu',on:'Gökyüzü',t:'Gökyüzü mavi.'},
 {n:'Yeşil',c:'#2f9e44',o:'yaprak',on:'Yaprak',t:'Yaprak yeşil.',mix:['s','m']},
 {n:'Turuncu',c:'#f08a24',o:'havuc',on:'Havuç',t:'Havuç turuncu.',mix:['k','s']},
 {n:'Mor',c:'#7d3fb0',o:'uzum',on:'Üzüm',t:'Üzüm mor.',mix:['k','m']},
 {n:'Pembe',c:'#f27ab0',o:'cicek',on:'Bu çiçek',t:'Bu çiçek pembe.',mix:['k','b']},
 {n:'Kahverengi',c:'#8b5a2b',o:'ayicik',on:'Ayıcık',t:'Ayıcık kahverengi.',mix:['k','s','m']}];
const POTS=[{k:'k',n:'Kırmızı',c:'#e23744'},{k:'s',n:'Sarı',c:'#ffcc00'},{k:'m',n:'Mavi',c:'#2f7de1'},{k:'b',n:'Beyaz',c:'#ffffff'}];
const PN=k=>POTS.find(p=>p.k===k);
const MIX={'k+s':['turuncu','#f08a24'],'m+s':['yeşil','#2f9e44'],'k+m':['mor','#7d3fb0'],'b+k':['pembe','#f59ab8'],'b+m':['açık mavi','#9cc8ff'],'b+s':['açık sarı','#fff09a']};
const MIXQ=[['k','s',4],['s','m',3],['k','m',5],['k','b',6],['k','s','m',7]];
const mixList=ks=>{const n=ks.map(k=>low(PN(k).n));return n.length===2?`${n[0]} ile ${n[1]}`:`${n[0]}, ${n[1]} ve ${n[2]}`};
const SH=[
 {k:'daire',n:'Daire',c:'#e23744',kose:0,t:'Daire, içi dolu bir yuvarlaktır. Köşesi ve kenarı yoktur.',ex:'Madeni para, düğme, tabak',o:'para',pts:[]},
 {k:'cember',n:'Çember',c:'#0f93a3',kose:0,t:'Çember, içi boş bir yuvarlaktır. Dairenin kenar çizgisi gibidir.',ex:'Simit, bilezik, yüzük, hulahop',o:'simit',pts:[]},
 {k:'kare',n:'Kare',c:'#2166c4',kose:4,t:'Karenin dört köşesi ve dört kenarı var. Kenarlarının hepsi aynı uzunlukta.',ex:'Pencere, peçete, yapboz parçası',o:'pencere',pts:[[18,18],[82,18],[82,82],[18,82]]},
 {k:'ucgen',n:'Üçgen',c:'#e07a12',kose:3,t:'Üçgenin üç köşesi ve üç kenarı var.',ex:'Çatı, pizza dilimi, trafik işareti',o:'ev',pts:[[50,12],[90,85],[10,85]]},
 {k:'dikdortgen',n:'Dikdörtgen',c:'#1e9a50',kose:4,t:'Dikdörtgenin dört köşesi ve dört kenarı var. İki kenarı uzun, iki kenarı kısa.',ex:'Kapı, kitap, tablet',o:'kapi',pts:[[8,28],[92,28],[92,72],[8,72]]},
 {k:'elips',n:'Elips',c:'#7d3fb0',kose:0,t:'Elipsin köşesi yok. Yuvarlak ama biraz uzun, yumurta gibi.',ex:'Yumurta, karpuz, ayna',o:'yumurta',pts:[]},
 {k:'yildiz',n:'Yıldız',c:'#f0b000',kose:0,t:'Yıldızın beş sivri ucu var. Gökyüzündeki yıldızları böyle çizeriz.',ex:'Bayrağımızdaki yıldız, denizyıldızı',o:'yildiz',pts:[]},
 {k:'kalp',n:'Kalp',c:'#d1306f',kose:0,t:'Kalbin üstü iki yuvarlak, altı sivridir. Sevgiyi anlatmak için kalp çizeriz.',ex:'Sevgi kartı, kurabiye kalıbı',o:'kalp',pts:[]}];
const CISIM=[['kup','Küp','Küpün altı yüzü var. Her yüzü bir karedir. Zar bir küptür.','<path d="M50 8L88 28L50 48L12 28Z" fill="#7db4f5"/><path d="M12 28L50 48V92L12 72Z" fill="#2166c4"/><path d="M88 28L50 48V92L88 72Z" fill="#3f86e0"/>'],
 ['kure','Küre','Küre her yandan yuvarlaktır ve yuvarlanır. Top bir küredir.','<circle cx="50" cy="50" r="40" fill="#e23744"/><ellipse cx="36" cy="34" rx="13" ry="9" fill="#fff" opacity=".55" transform="rotate(-35 36 34)"/><path d="M18 74a40 40 0 0 0 70-10a44 44 0 0 1-70 10z" fill="#a81f2b" opacity=".6"/>'],
 ['silindir','Silindir','Silindirin altı ve üstü dairedir. Konserve kutusu bir silindirdir.','<path d="M20 22V78c0 8 13 14 30 14s30-6 30-14V22z" fill="#1e9a50"/><path d="M62 34c10-2 18-6 18-12v56c0 6-8 11-18 13z" fill="#14703a" opacity=".6"/><ellipse cx="50" cy="22" rx="30" ry="13" fill="#7fd69d"/>'],
 ['koni','Koni','Koninin tabanı daire, tepesi sivridir. Dondurma külahı bir konidir.','<path d="M50 8L84 76c-4 10-18 16-34 16s-30-6-34-16z" fill="#f5a524"/><path d="M50 8L84 76c-3 8-12 13-23 15z" fill="#d47f0c" opacity=".7"/>']];
const SHG={daire:'M50 12C29 12 12 29 12 50C12 71 29 88 50 88C71 88 88 71 88 50C88 29 71 12 50 12',kare:'M18 18L82 18L82 82L18 82L18 18',ucgen:'M50 12L88 84L12 84L50 12',dikdortgen:'M8 28L92 28L92 72L8 72L8 28',elips:'M50 22C25.7 22 6 34.5 6 50C6 65.5 25.7 78 50 78C74.3 78 94 65.5 94 50C94 34.5 74.3 22 50 22'};
SHG.cember=SHG.daire;SHG.yildiz='M50.0 7.0L61.2 37.6L93.7 38.8L68.1 58.9L77.0 90.2L50.0 72.0L23.0 90.2L31.9 58.9L6.3 38.8L38.8 37.6L50.0 7.0';SHG.kalp='M50 30C44 12 12 10 10 38C10 60 34 74 50 90C66 74 90 60 90 38C88 10 56 12 50 30';
function shapeSvg(k,c,rot=0){const g={daire:`<circle cx="50" cy="50" r="40"/>`,cember:`<circle cx="50" cy="50" r="38" fill="none" stroke="${c}" stroke-width="9"/>`,kare:`<rect x="18" y="18" width="64" height="64"/>`,ucgen:`<polygon points="50,12 90,85 10,85"/>`,dikdortgen:`<rect x="8" y="28" width="84" height="44"/>`,elips:`<ellipse cx="50" cy="50" rx="44" ry="28"/>`,yildiz:`<polygon points="50.0,7.0 61.2,37.6 93.7,38.8 68.1,58.9 77.0,90.2 50.0,72.0 23.0,90.2 31.9,58.9 6.3,38.8 38.8,37.6"/>`,kalp:`<path d="M50 30C44 12 12 10 10 38C10 60 34 74 50 90C66 74 90 60 90 38C88 10 56 12 50 30z"/>`}[k];
 return `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="3" stroke-linejoin="round" transform="rotate(${rot} 50 50)">${g}</g></svg>`}
/* 2: her gün, 1: haftada birkaç kez, 0: ara sıra ve az (Sağlık Bakanlığı TÜBER 2022 genel önerilerine göre sadeleştirildi) */
const ICEC=new Set(['su','sut','gazoz','mercimek']);
const FOOD=[['elma','Elma',2],['havuc','Havuç',2],['sut','Süt',2],['ekmek','Ekmek',2],['uzum','Üzüm',2],['yogurt','Yoğurt',2],['domates','Domates',2],['su','Su',2],['muz','Muz',2],['peynir','Peynir',2],
 ['balik','Balık',1],['mercimek','Mercimek çorbası',1],['kurufasulye','Kuru fasulye',1],
 ['sekerleme','Şekerleme',0],['cips','Cips',0],['gazoz','Gazlı içecek',0],['pasta','Pasta',0],['kizartma','Patates kızartması',0]];
const FQN=['Ara sıra ve az','Haftada birkaç kez','Her gün'];
const FOODR=['Şekerli, çok tuzlu ya da yağlı yiyecekler dişlerimize ve sağlığımıza zarar verebilir. Ara sıra ve az yiyelim.','Balık, mercimek, nohut ve kuru fasulye kaslarımızı büyütür. Haftada birkaç kez yiyelim.','Meyve, sebze, süt, yoğurt, peynir, ekmek ve su bizi güçlü yapar. Her gün yiyelim.'];
const FREQ=[
 {k:2,n:'Her gün',c:'#1e9a50',items:[['elma','Meyve'],['havuc','Sebze'],['sut','Süt, yoğurt, peynir'],['ekmek','Ekmek ve tahıllar'],['su','Su']],t:'Her gün: meyve, sebze, süt, yoğurt, peynir, ekmek ve su. Bunlar bizi güçlü ve sağlıklı yapar.'},
 {k:1,n:'Haftada birkaç kez',c:'#2166c4',items:[['balik','Balık'],['mercimek','Mercimek, nohut'],['kurufasulye','Kuru fasulye']],t:'Haftada birkaç kez: balık, mercimek, nohut ve kuru fasulye. Bunlar kaslarımızı büyütür.'},
 {k:0,n:'Ara sıra ve az',c:'#e07a12',items:[['sekerleme','Şekerleme'],['cips','Cips'],['gazoz','Gazlı içecek'],['pasta','Pasta'],['kizartma','Kızartma']],t:'Ara sıra ve az: şekerleme, cips, gazlı içecek, pasta ve kızartma. Bunlar çok şekerli, tuzlu ya da yağlıdır.'}];
const MEAL=[['sabah','Sabah','Kahvaltı','Güne kahvaltıyla başlarız. Peynir, yumurta, ekmek, domates ve süt bize güç verir.'],
 ['elma','Kuşluk','Ara öğün','Acıkınca bir meyve ya da bir kâse yoğurt yeriz.'],
 ['tabak','Öğle','Öğle yemeği','Öğle yemeğinde sebze, çorba, pilav ya da makarna yeriz.'],
 ['yogurt','İkindi','Ara öğün','İkindi vakti süt, ayran ya da meyve iyi gelir.'],
 ['tabak','Akşam','Akşam yemeği','Akşam yemeğini ailemizle birlikte sofrada yeriz.'],
 ['ay','Gece','Yatmadan önce','Yatmadan önce şeker yemeyiz ve dişlerimizi fırçalarız.']];
const SUTXT='Gün boyunca sık sık su içeriz. Susayınca gazlı içecek yerine su içelim.';
const TOOLS=[['sabun','Ellerimizi neyle yıkarız?'],['disfircasi','Dişlerimizi neyle fırçalarız?'],['tarak','Saçımızı neyle tararız?'],['havlu','Ellerimizi neyle kurularız?']];
/* sağlık bilgisi soruları: [soru, doğru, yanlışlar, kısa ad] */
const HQ=[['Tuvaletten sonra ne yapmalıyız?',['sabun','Ellerimizi yıkarız'],[['top','Top oynarız'],['sekerleme','Şeker yeriz']],'Tuvaletten sonra el yıkama'],
 ['Yatmadan önce ne yapmalıyız?',['disfircasi','Dişlerimizi fırçalarız'],[['sekerleme','Şeker yeriz'],['cips','Cips yeriz']],'Yatmadan önce diş fırçalama'],
 ['Susayınca ne içmeliyiz?',['su','Su'],[['gazoz','Gazlı içecek'],['pasta','Pasta']],'Susayınca su içmek'],
 ['Güne nasıl başlarız?',['sabah','Kahvaltı yaparak'],[['cips','Cips yiyerek'],['gazoz','Gazlı içecek içerek']],'Kahvaltının önemi'],
 ['Diş macununu ne kadar koyarız?',[null,'Bezelye tanesi kadar'],[[null,'Fırçanın hepsine'],[null,'Hiç koymayız']],'Diş macunu miktarı'],
 ['Tuvalet kâğıdıyla nasıl sileriz?',[null,'Önden arkaya'],[[null,'Arkadan öne']],'Önden arkaya silme'],
 ['Dişlerimizi günde kaç kez fırçalarız?',[null,'İki kez'],[[null,'Hiç'],[null,'Haftada bir']],'Günde iki kez diş fırçalama']];
const MOVES=[
 {k:'zipla',t:'Beş kez zıpla!',n:5},
 {k:'tekayak',t:'Tek ayağının üstünde dur. Ona kadar sayalım!',n:10},
 {k:'kurbaga',t:'Kurbağa gibi üç kez sıçra!',n:3},
 {k:'ucak',t:'Uçak ol! Kollarını iki yana aç ve beşe kadar say.',n:5},
 {k:'kos',t:'Yerinde koş! Ona kadar sayalım.',n:10},
 {k:'agac',t:'Ağaç ol! Kollarını yukarı kaldır ve ona kadar kıpırdama.',n:10},
 {k:'ayi',t:'Ayı gibi dört ayak üstünde beş adım yürü!',n:5},
 {k:'parmak',t:'Parmak uçlarında yüksel ve beşe kadar say!',n:5}];
const POSE={
 zipla:{h:[60,24],air:1,l:[[[60,38],[60,86]],[[60,48],[38,16]],[[60,48],[82,16]],[[60,86],[48,122]],[[60,86],[72,122]]]},
 tekayak:{h:[60,24],l:[[[60,38],[60,88]],[[60,50],[28,62]],[[60,50],[92,62]],[[60,88],[60,148]],[[60,88],[82,106],[66,122]]]},
 kurbaga:{h:[60,60],l:[[[60,74],[60,104]],[[60,82],[46,140]],[[60,82],[74,140]],[[60,104],[32,114],[38,148]],[[60,104],[88,114],[82,148]]]},
 ucak:{h:[60,24],l:[[[60,38],[60,88]],[[60,50],[10,50]],[[60,50],[110,50]],[[60,88],[48,148]],[[60,88],[72,148]]]},
 kos:{h:[64,24],l:[[[63,38],[58,88]],[[62,50],[44,68],[52,82]],[[62,50],[82,60],[92,46]],[[58,88],[40,110],[26,120]],[[58,88],[74,116],[70,148]]]},
 agac:{h:[60,32],l:[[[60,46],[60,92]],[[60,54],[44,6]],[[60,54],[76,6]],[[60,92],[57,148]],[[60,92],[63,148]]]},
 ayi:{h:[24,88],l:[[[36,88],[86,76]],[[40,90],[32,148]],[[46,88],[52,148]],[[86,76],[92,148]],[[82,78],[106,148]]]},
 parmak:{h:[60,26],l:[[[60,40],[60,92]],[[60,50],[42,10]],[[60,50],[78,10]],[[60,92],[56,138],[55,146]],[[60,92],[64,138],[65,146]]]}};
function poseSvg(k){const p=POSE[k],[hx,hy]=p.h,L=p.l,b=k==='ayi',mid=(q,t)=>{const [x,y]=q[0],[u,v]=q[1];return [x+(u-x)*t,y+(v-y)*t]};
 const pl=(q,c,w)=>`<polyline points="${q.map(z=>z.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const T=L[0],arms=b?[L[1],L[2]]:[L[1],L[2]],legs=[L[3],L[4]];const SK='#f3b083',SH='#ffb300',PN='#2f7de1';
 const leg=q=>{const e=q[q.length-1],pr=q[q.length-2],s=Math.sign(e[0]-60)||1;return pl(q,SK,9)+pl(q.length>2?q.slice(0,2):[q[0],mid(q,.62)],PN,12)+`<ellipse cx="${e[0]+(b?-3:s*2)}" cy="${e[1]-1}" rx="8.5" ry="5" fill="#e23744"/>`};
 const arm=q=>{const e=q[q.length-1];return pl(q,SK,8)+pl([q[0],mid(q,.5)],SH,11)+`<circle cx="${e[0]}" cy="${e[1]}" r="5.6" fill="${SK}"/>`};
 return `<svg viewBox="0 0 120 160" aria-hidden="true"><ellipse cx="60" cy="151" rx="50" ry="6" fill="#33205a" opacity=".13"/>${p.air?'<path d="M40 139h12M58 143h12M74 139h12" stroke="#8d7bc0" stroke-width="3" stroke-linecap="round"/>':''}${arm(arms[0])}${legs.map(leg).join('')}${pl(T,SH,24)}<g>${pl([[T[1][0],T[1][1]],[T[1][0]+.1,T[1][1]+3]],PN,b?20:23)}</g>${arm(arms[1])}<circle cx="${hx-16}" cy="${hy+1}" r="4" fill="${SK}"/><circle cx="${hx+16}" cy="${hy+1}" r="4" fill="${SK}"/><circle cx="${hx}" cy="${hy}" r="17" fill="${SK}"/><path d="M${hx-17.5} ${hy-1}a17.5 17.5 0 0 1 35 0c-5-1-8-5-10-8-6 5-17 7-25 8z" fill="#6b3f1f"/><circle cx="${hx-6}" cy="${hy+2}" r="2.3" fill="#1a2260"/><circle cx="${hx+6}" cy="${hy+2}" r="2.3" fill="#1a2260"/><circle cx="${hx-10}" cy="${hy+7}" r="2.8" fill="#ff7d7d" opacity=".55"/><circle cx="${hx+10}" cy="${hy+7}" r="2.8" fill="#ff7d7d" opacity=".55"/><path d="M${hx-5} ${hy+7}q5 6 10 0z" fill="#fff" stroke="#a8323a" stroke-width="1.4" stroke-linejoin="round"/></svg>`}
const INS=[
 {k:'davul',n:'Davul',t:'Davul. Kalın bir tokmakla ve ince bir çubukla vurularak çalınır. Sesi kalın ve güçlüdür.'},
 {k:'darbuka',n:'Darbuka',t:'Darbuka. Elle vurularak çalınır. Ortasına vurunca düm, kenarına vurunca tek sesi çıkar.'},
 {k:'tef',n:'Tef',t:'Tef. Elle vurulur ya da sallanır. Kenarındaki ziller şıngırdar.'},
 {k:'marakas',n:'Marakas',t:'Marakas. İçinde küçük taneler vardır. Sallayınca hışırdar.'},
 {k:'ucgenzil',n:'Üçgen zil',t:'Üçgen zil. Küçük bir metal çubukla vurulur. Sesi ince ve uzun sürer.'},
 {k:'ksilofon',n:'Ksilofon',t:'Ksilofon. Renkli çubuklarına tokmakla vurulur. Kısa çubuklar ince, uzun çubuklar kalın ses verir.'},
 {k:'piyano',n:'Piyano',t:'Piyano. Tuşlarına basınca içindeki teller titrer. Sağdaki tuşlar ince, soldaki tuşlar kalın ses çıkarır.'}];
/* ksilofon: kalın Sol'dan ince Do'ya 11 çubuk (MIDI numarası, ad, renk) */
const XN=[[67,'Sol',1],[69,'La',1],[71,'Si',1],[72,'Do'],[74,'Re'],[76,'Mi'],[77,'Fa'],[79,'Sol'],[81,'La'],[83,'Si'],[84,'Do',2]];
const NCLR={Do:'#e23744',Re:'#f08a24',Mi:'#d4a017',Fa:'#2f9e44',Sol:'#0f93a3',La:'#2f7de1',Si:'#7d3fb0'};
/* şarkılar: [çubuk, vuruş süresi]; hepsi telif süresi dolmuş geleneksel ezgiler */
const SONGS=[
 {n:'Daha dün annemizin',bpm:100,s:[[3,1],[3,1],[7,1],[7,1],[8,1],[8,1],[7,2],[6,1],[6,1],[5,1],[5,1],[4,1],[4,1],[3,2],[7,1],[7,1],[6,1],[6,1],[5,1],[5,1],[4,2],[7,1],[7,1],[6,1],[6,1],[5,1],[5,1],[4,2],[3,1],[3,1],[7,1],[7,1],[8,1],[8,1],[7,2],[6,1],[6,1],[5,1],[5,1],[4,1],[4,1],[3,2]]},
 {n:'İyi ki doğdun',bpm:100,s:[[0,.75],[0,.25],[1,1],[0,1],[3,1],[2,2],[0,.75],[0,.25],[1,1],[0,1],[4,1],[3,2],[0,.75],[0,.25],[7,1],[5,1],[3,1],[2,1],[1,2],[6,.75],[6,.25],[5,1],[3,1],[4,1],[3,2]]},
 {n:'Neşeye övgü',bpm:110,s:[[5,1],[5,1],[6,1],[7,1],[7,1],[6,1],[5,1],[4,1],[3,1],[3,1],[4,1],[5,1],[5,1.5],[4,.5],[4,2],[5,1],[5,1],[6,1],[7,1],[7,1],[6,1],[5,1],[4,1],[3,1],[3,1],[4,1],[5,1],[4,1.5],[3,.5],[3,2]]},
 {n:'Küçük kuzu',bpm:110,s:[[5,1],[4,1],[3,1],[4,1],[5,1],[5,1],[5,2],[4,1],[4,1],[4,2],[5,1],[7,1],[7,2],[5,1],[4,1],[3,1],[4,1],[5,1],[5,1],[5,1],[5,1],[4,1],[4,1],[5,1],[4,1],[3,3]]},
 {n:'Tembel çocuk',bpm:110,s:[[3,1],[4,1],[5,1],[3,1],[3,1],[4,1],[5,1],[3,1],[5,1],[6,1],[7,2],[5,1],[6,1],[7,2],[7,.5],[8,.5],[7,.5],[6,.5],[5,1],[3,1],[7,.5],[8,.5],[7,.5],[6,.5],[5,1],[3,1],[3,1],[0,1],[3,2],[3,1],[0,1],[3,2]]},
 {n:'Londra köprüsü',bpm:110,s:[[7,1.5],[8,.5],[7,1],[6,1],[5,1],[6,1],[7,2],[4,1],[5,1],[6,2],[5,1],[6,1],[7,2],[7,1.5],[8,.5],[7,1],[6,1],[5,1],[6,1],[7,2],[4,2],[7,2],[5,1],[3,3]]},
 {n:'Ay ışığında',bpm:100,s:[[3,1],[3,1],[3,1],[4,1],[5,2],[4,2],[3,1],[5,1],[4,1],[4,1],[3,4],[3,1],[3,1],[3,1],[4,1],[5,2],[4,2],[3,1],[5,1],[4,1],[4,1],[3,4]]},
 {n:'Küçük Hans',bpm:110,s:[[7,1],[5,1],[5,2],[6,1],[4,1],[4,2],[3,1],[4,1],[5,1],[6,1],[7,1],[7,1],[7,2],[7,1],[5,1],[5,2],[6,1],[4,1],[4,2],[3,1],[5,1],[7,1],[7,1],[3,4]]},
 {n:'Kayıkçı',bpm:100,s:[[3,1.5],[3,1.5],[3,1],[4,.5],[5,1.5],[5,1],[4,.5],[5,1],[6,.5],[7,3],[10,.5],[10,.5],[10,.5],[7,.5],[7,.5],[7,.5],[5,.5],[5,.5],[5,.5],[3,.5],[3,.5],[3,.5],[7,1],[6,.5],[5,1],[4,.5],[3,3]]}];
const RT=[[0,1,2],[0,1,1.5,2],[0,.5,1,2],[0,1,2,2.5,3],[0,.5,1,1.5,2,3]];

/* v4: her renk için birden çok nesne */
const COLOBJ=[
 [['elma','Elma kırmızı.','Elma'],['cilek','Çilek kırmızı.','Çilek'],['domates','Domates kırmızı.','Domates'],['ugur','Uğur böceği kırmızı.','Uğur böceği']],
 [['limon','Limon sarı.','Limon'],['muz','Muz sarı.','Muz'],['civciv','Civciv sarı.','Civciv'],['gunes','Güneş sarı.','Güneş']],
 [['gokyuzu','Gökyüzü mavi.','Gökyüzü'],['deniz','Deniz mavi.','Deniz'],['kus','Bu kuş mavi.','Bu kuş'],['balina','Balina mavi.','Balina']],
 [['yaprak','Yaprak yeşil.','Yaprak'],['kurbaga','Kurbağa yeşil.','Kurbağa'],['ispanak','Ispanak yeşil.','Ispanak'],['agac','Ağacın yaprakları yeşil.','Ağacın yaprakları']],
 [['havuc','Havuç turuncu.','Havuç'],['portakal','Portakal turuncu.','Portakal'],['balkabagi','Balkabağı turuncu.','Balkabağı'],['tilki','Tilki turuncu.','Tilki']],
 [['uzum','Üzüm mor.','Üzüm'],['patlican','Patlıcan mor.','Patlıcan'],['menekse','Menekşe mor.','Menekşe']],
 [['cicek','Bu çiçek pembe.','Bu çiçek'],['pamukseker','Pamuk şeker pembe.','Pamuk şeker'],['dondurma','Bu dondurma pembe.','Bu dondurma']],
 [['ayicik','Ayıcık kahverengi.','Ayıcık'],['cikolata','Çikolata kahverengi.','Çikolata'],['odun','Odun kahverengi.','Odun']]];
COLS.forEach((c,i)=>{c.os=COLOBJ[i]});
/* ---------- v8 içerik: kavramlar, ben ve çevrem, dünyamız, güvenlik, dikkat, matematik ve Türkçe ekleri ---------- */
const sc=(k,s,dx=0,dy=0)=>`<g transform="translate(${32+dx} ${32+dy}) scale(${s}) translate(-32 -32)">${I[k]()}</g>`;
const pencil=(len,sharp=1)=>{const x0=32-len/2,x1=x0+len;return `<rect x="${x0-6}" y="27" width="7" height="10" rx="2" fill="#f5a3b5"/><rect x="${x0}" y="27" width="3" height="10" fill="#9aa8b6"/><rect x="${x0+3}" y="27" width="${len-3}" height="10" fill="#ffc21a"/><path d="M${x0+3} 30.5h${len-3}" stroke="#e0a800" stroke-width="1.5"/>${sharp?`<path d="M${x1} 27l12 5-12 5z" fill="#f2d3a0"/><path d="M${x1+8} 30.3l4 1.7-4 1.7z" fill="#3b3b45"/>`:`<path d="M${x1} 27h5l2 3v4l-2 3h-5z" fill="#f2d3a0"/><rect x="${x1+5}" y="30" width="2.5" height="4" fill="#3b3b45"/>`}`};
const glass=(full,broken)=>`<path d="M18 12h28l-4 44H22z" fill="#eef7ff" stroke="#9fb3c8" stroke-width="2.5" stroke-linejoin="round"/>${full?'<path d="M19.6 22h24.8l-3 32H22.6z" fill="#7fc0f2"/>':''}${broken?'<path d="M30 12l-3 10 6 6-4 10" fill="none" stroke="#5a6b7c" stroke-width="2"/><path d="M48 50l8 4-6 4z" fill="#eef7ff" stroke="#9fb3c8" stroke-width="2"/><path d="M42 58l6-2" stroke="#9fb3c8" stroke-width="2"/>':''}`;
const door=open=>`<rect x="14" y="6" width="36" height="54" rx="2" fill="${open?'#3b3424':'#c8935a'}" stroke="#8b5a2b" stroke-width="3"/>${open?'<path d="M14 6l-10 6v52l10-4z" fill="#c8935a" stroke="#8b5a2b" stroke-width="2"/><circle cx="8" cy="36" r="2" fill="#ffc21a"/>':'<rect x="19" y="12" width="26" height="18" rx="2" fill="none" stroke="#a8763f" stroke-width="2"/><rect x="19" y="34" width="26" height="20" rx="2" fill="none" stroke="#a8763f" stroke-width="2"/><circle cx="43" cy="33" r="2.4" fill="#ffc21a"/>'}<path d="M4 60h56" stroke="#8b5a2b" stroke-width="3"/>`;
const plate=dirty=>`<circle cx="32" cy="34" r="24" fill="#fff" stroke="#b9c7d4" stroke-width="2.5"/><circle cx="32" cy="34" r="15" fill="none" stroke="#e3e9ef" stroke-width="2"/>${dirty?'<path d="M22 28c4-4 10-2 9 3s-8 6-10 2zM36 38c4-2 8 1 6 4s-7 2-6-4z" fill="#a8693a"/><circle cx="40" cy="26" r="2" fill="#8b5a2b"/><circle cx="26" cy="42" r="1.8" fill="#8b5a2b"/>':'<path d="M50 10l2 4 4 1-4 2-1 4-2-4-4-1 4-2zM12 50l1.5 3 3 1-3 1.5-1 3-1.5-3-3-1 3-1.5z" fill="#ffc21a"/>'}`;
const book=w=>`<rect x="${32-w/2}" y="10" width="${w}" height="44" rx="3" fill="#2166c4"/><rect x="${32-w/2+3}" y="13" width="${w-6}" height="38" fill="#fff" opacity=".25"/><rect x="${32-w/2}" y="10" width="${Math.min(6,w/3)}" height="44" fill="#1a4f99"/>`;
const halfApple=()=>`<path d="M32 16c-8-4-22-2-22 16s14 26 22 24z" fill="#e23744"/><path d="M32 16v40c8-2 18-10 18-22S42 14 32 16z" fill="#fff6e0" stroke="#e23744" stroke-width="3"/><ellipse cx="38" cy="32" rx="2" ry="3" fill="#3b2414"/><ellipse cx="38" cy="40" rx="2" ry="3" fill="#3b2414"/><path d="M32 16c0-6 2-10 6-12" stroke="#5a3a1a" stroke-width="3" fill="none"/>`;
const cake=part=>part?`<path d="M14 46L32 14 50 46z" fill="#f7d9a8"/><path d="M14 46L32 14 50 46" fill="none" stroke="#e8b878" stroke-width="2"/><path d="M20 36h24" stroke="#e23744" stroke-width="3"/><circle cx="32" cy="24" r="3" fill="#e23744"/>`:`<circle cx="32" cy="34" r="24" fill="#f7d9a8" stroke="#e8b878" stroke-width="2"/><circle cx="32" cy="34" r="17" fill="none" stroke="#e23744" stroke-width="3"/>${[0,60,120,180,240,300].map(a=>`<circle cx="${32+12*Math.cos(a*Math.PI/180)}" cy="${34+12*Math.sin(a*Math.PI/180)}" r="2.6" fill="#e23744"/>`).join('')}`;
const sky=night=>`<rect x="2" y="2" width="60" height="60" rx="10" fill="${night?'#1d2a5c':'#bfe3ff'}"/>${night?'<path d="M44 10a10 10 0 1 0 8 16 8 8 0 1 1-8-16z" fill="#ffe08a"/><circle cx="14" cy="14" r="1.6" fill="#fff"/><circle cx="26" cy="22" r="1.4" fill="#fff"/><circle cx="54" cy="36" r="1.4" fill="#fff"/>':'<circle cx="46" cy="18" r="9" fill="#ffc21a"/>'}<rect x="2" y="46" width="60" height="16" rx="0" fill="${night?'#2b4a2e':'#8bc95a'}"/><path d="M14 46V34l10-8 10 8v12z" fill="${night?'#6b5a4a':'#e2b07a'}"/><rect x="21" y="36" width="6" height="6" fill="${night?'#ffe08a':'#cfe8ff'}"/>`;
const room=light=>`<rect x="2" y="2" width="60" height="60" rx="10" fill="${light?'#fff6d8':'#26283a'}"/><path d="M32 2v10" stroke="#888" stroke-width="2"/>${light?'<circle cx="32" cy="22" r="20" fill="#ffe08a" opacity=".5"/>':''}<path d="M24 12h16l-3 10H27z" fill="${light?'#f5a524':'#555'}"/><circle cx="32" cy="24" r="3" fill="${light?'#fff7a8':'#444'}"/><rect x="10" y="44" width="44" height="12" rx="3" fill="${light?'#c8935a':'#3a3326'}"/>`;
const road=w=>`<rect x="2" y="2" width="60" height="60" rx="10" fill="#8bc95a"/><path d="M${32-w/2} 2h${w}v60h-${w}z" fill="#6b727c"/><path d="M32 6v8M32 22v8M32 38v8M32 54v6" stroke="#fff" stroke-width="2.5"/>`;
const drops='<g fill="#2f7de1"><path d="M18 52c-2 3-2 6 0 6s2-3 0-6z"/><path d="M30 56c-2 3-2 6 0 6s2-3 0-6z"/><path d="M42 52c-2 3-2 6 0 6s2-3 0-6z"/></g>';
const ZIT=[
 ['büyük','küçük','Bu top büyük.','Bu top küçük.',()=>sc('top',1.2),()=>sc('top',.5,0,8)],
 ['uzun','kısa','Bu kalem uzun.','Bu kalem kısa.',()=>pencil(40),()=>pencil(14)],
 ['dolu','boş','Bardak dolu.','Bardak boş.',()=>glass(1),()=>glass(0)],
 ['sıcak','soğuk','Çay sıcak.','Dondurma soğuk.',()=>I.cay(),()=>I.dondurma()],
 ['açık','kapalı','Kapı açık.','Kapı kapalı.',()=>door(1),()=>door(0)],
 ['ıslak','kuru','Havlu ıslak.','Havlu kuru.',()=>I.havlu()+drops,()=>I.havlu()],
 ['temiz','kirli','Tabak temiz.','Tabak kirli.',()=>plate(0),()=>plate(1)],
 ['hızlı','yavaş','Tavşan hızlı koşar.','Kaplumbağa yavaş yürür.',()=>sc('tavsan',.9,6)+'<path d="M2 26h10M4 34h10M2 42h10" stroke="#9aa8b6" stroke-width="3" stroke-linecap="round"/>',()=>I.kaplumbaga()],
 ['ağır','hafif','Taş ağır.','Tüy hafif.',()=>I.tas(),()=>I.tuy()],
 ['yumuşak','sert','Sünger yumuşak.','Tahta sert.',()=>I.sunger(),()=>I.tahta()],
 ['sivri','küt','Kalemin ucu sivri.','Kalemin ucu küt.',()=>pencil(34,1),()=>pencil(34,0)],
 ['kalın','ince','Bu kitap kalın.','Bu kitap ince.',()=>book(34),()=>book(10)],
 ['tam','yarım','Bu elma tam.','Bu elma yarım.',()=>I.elma(),()=>halfApple()],
 ['bütün','parça','Bu pasta bütün.','Bu bir pasta parçası.',()=>cake(0),()=>cake(1)],
 ['gündüz','gece','Gündüz güneş parlar.','Gece ay ve yıldızlar çıkar.',()=>sky(0),()=>sky(1)],
 ['aydınlık','karanlık','Lamba yanıyor, oda aydınlık.','Lamba sönük, oda karanlık.',()=>room(1),()=>room(0)],
 ['sağlam','kırık','Bardak sağlam.','Bardak kırık.',()=>glass(0),()=>glass(0,1)],
 ['tüylü','tüysüz','Civcivin tüyleri var, civciv tüylü.','Balığın tüyü yok, balık tüysüz.',()=>I.civciv(),()=>I.balik()],
 ['canlı','cansız','Kuş canlıdır. Nefes alır, beslenir, büyür.','Top cansızdır. Nefes almaz, büyümez.',()=>I.kus(),()=>I.top()],
 ['geniş','dar','Bu yol geniş.','Bu yol dar.',()=>road(36),()=>road(12)]];
const zitN=()=>[8,14,20,20][LV('kavram')-1];
const zArt=(i,b)=>`<svg viewBox="0 0 64 64" class="ic" aria-hidden="true">${ZIT[i][b?5:4]()}</svg>`;
/* mekânda konum: masa ve kutu sahnesi */
const KON=[
 {k:'ust',s:'Top masanın üstünde.',c:'Topu masanın üstüne koy!',x:110,y:94,z:[40,56,140,54],lv:1},
 {k:'alt',s:'Top masanın altında.',c:'Topu masanın altına koy!',x:110,y:216,z:[60,124,100,108],lv:1},
 {k:'ic',s:'Top kutunun içinde.',c:'Topu kutunun içine koy!',x:300,y:160,z:[258,146,96,86],lv:1},
 {k:'on',s:'Top kutunun önünde.',c:'Topu kutunun önüne koy!',x:300,y:248,z:[250,234,110,36],lv:2},
 {k:'arka',s:'Top kutunun arkasında.',c:'Topu kutunun arkasına koy!',x:322,y:130,z:[262,96,96,50],lv:2},
 {k:'yan',s:'Top masanın yanında.',c:'Topu masanın yanına koy!',x:220,y:216,z:[182,150,74,84],lv:2},
 {k:'sag',s:'Top kutunun sağında.',c:'Topu kutunun sağına koy!',x:390,y:216,z:[358,150,62,120],lv:3},
 {k:'sol',s:'Top masanın solunda.',c:'Topu masanın soluna koy!',x:22,y:216,z:[0,150,40,120],lv:3}];
const konSet=()=>KON.filter(p=>p.lv<=Math.min(3,LV('kavram')));
function konScene(pos,zones){const p=KON.find(x=>x.k===pos),ball=p?`<g class="kball" style="--x:${p.x}px;--y:${p.y}px"><circle cx="0" cy="0" r="16" fill="#e23744"/><path d="M-16 0a16 16 0 0 0 32 0z" fill="#ffc21a"/><path d="M-11 -6a12 12 0 0 1 10-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></g>`:'';
 const lay=p?(p.k==='arka'?'back':p.k==='ic'?'in':'front'):'';
 return `<svg class="kscene" viewBox="0 0 420 270" role="img" aria-label="${p?p.s:'Masa ve kutu'}"><rect x="0" y="0" width="420" height="232" fill="#fff8ec"/><rect x="0" y="232" width="420" height="38" fill="#e9d3b0"/><path d="M0 232h420" stroke="#c8a77a" stroke-width="2"/>
 <rect x="40" y="110" width="140" height="12" rx="3" fill="#a8693a"/><rect x="50" y="122" width="10" height="110" fill="#8b5a2b"/><rect x="160" y="122" width="10" height="110" fill="#8b5a2b"/>
 ${lay==='back'?ball:''}<path d="M260 160l12-14h80l-12 14z" fill="#7a5530"/><path d="M340 160l12-14v72l-12 14z" fill="#b8854e"/>${lay==='in'?ball:''}<rect x="260" y="160" width="80" height="72" fill="#d9a066"/><path d="M260 160h80" stroke="#a8763f" stroke-width="3"/><path d="M290 160v20M310 160v20" stroke="#c38f55" stroke-width="3"/>${lay==='front'?ball:''}
 ${zones?konSet().map(z=>`<rect class="kz" x="${z.z[0]}" y="${z.z[1]}" width="${z.z[2]}" height="${z.z[3]}" rx="10" data-act="konTap" data-v="${z.k}"><title>${z.s}</title></rect>`).join(''):''}</svg>`}
/* sıralama: büyükten küçüğe */
const SRL=['top','elma','ayicik','agac','ev','balik','cicek','kus'];

/* ---------- ben ve çevrem ---------- */
const BODY=[['sac','Saç','saçı','Bu saçım. Saçımı tarakla tararım.',[[99,24,17]]],['goz','Göz','gözleri','Bunlar gözlerim. Gözlerimle görürüm.',[[85,63,9],[112,63,9]]],['kulak','Kulak','kulakları','Bunlar kulaklarım. Kulaklarımla duyarım.',[[65,69,9],[132,69,9]]],
 ['burun','Burun','burnu','Bu burnum. Burnumla koklarım.',[[98.5,72,5]]],['agiz','Ağız','ağzı','Bu ağzım. Ağzımla konuşur, yemek yerim.',[[99,82,8]]],['kol','Kol','kolları','Bunlar kollarım. Kollarımla sarılırım.',[[57,140,13],[141,140,13]]],
 ['el','El','elleri','Bunlar ellerim. Ellerimle tutarım, dokunurum.',[[49,180,13],[149,180,13]]],['karin','Karın','karnı','Bu karnım. Yediklerim karnıma gider.',[[99,145,20]]],['bacak','Bacak','bacakları','Bunlar bacaklarım. Bacaklarımla yürür, koşarım.',[[79,246,10],[119,246,10]]],
 ['diz','Diz','dizleri','Bunlar dizlerim. Dizlerimi bükerek otururum.',[[79,223,10],[119,223,10]]],['ayak','Ayak','ayakları','Bunlar ayaklarım. Ayaklarımın üstünde dururum.',[[68,273,13],[131,273,13]]]];
const bodySvg=(hl,zones)=>`<svg class="body" viewBox="0 0 200 300" role="img" aria-label="Çocuk resmi">
 <image href="u/i/vucut.webp" width="200" height="300"/>
 ${hl?BODY.find(b=>b[0]===hl)[4].map(([x,y,r])=>`<circle class="bhl" cx="${x}" cy="${y}" r="${r+5}"/>`).join(''):''}
 ${zones?BODY.flatMap(b=>b[4].map(([x,y,r])=>`<circle class="bz" cx="${x}" cy="${y}" r="${r+4}" data-act="bodyTap" data-v="${b[0]}"><title>${b[1]}</title></circle>`)).join(''):''}</svg>`;
const DUYU=[['goz','Görme','Gözlerimizle görürüz. Renkleri, şekilleri, resimleri görürüz.'],['kulak','İşitme','Kulaklarımızla duyarız. Müziği, kuş cıvıltısını duyarız.'],['burun','Koklama','Burnumuzla koklarız. Çiçeğin kokusunu alırız.'],['dil','Tatma','Dilimizle tadarız. Tatlı, tuzlu, ekşi tatları anlarız.'],['el','Dokunma','Derimizle, ellerimizle dokunuruz. Yumuşak mı, sert mi, sıcak mı, soğuk mu anlarız.']];
const DUYQ=[['cicek','burun','Çiçeğin kokusunu hangisiyle alırız?'],['davul','kulak','Davulun sesini hangisiyle duyarız?'],['limon','dil','Limonun ekşi tadını hangisiyle anlarız?'],['bulut','goz','Gökyüzündeki bulutları hangisiyle görürüz?'],['pamuk','el','Pamuğun yumuşak olduğunu hangisiyle anlarız?'],['kus','kulak','Kuşun cıvıltısını hangisiyle duyarız?'],['kitap','goz','Kitaptaki resimlere hangisiyle bakarız?'],['ekmek','burun','Taze ekmeğin kokusunu hangisiyle alırız?'],['seker','dil','Şekerin tatlı tadını hangisiyle anlarız?'],['buz','el','Buzun soğuk olduğunu hangisiyle hissederiz?']];
const EMO=[['mutlu','Mutlu','Mutluyken gülümseriz. Arkadaşımla oynarken mutlu olurum.'],['uzgun','Üzgün','Üzülünce ağzımız aşağı bakar, bazen ağlarız. Oyuncağım kırılınca üzülürüm.'],['kizgin','Kızgın','Kızınca kaşlarımız çatılır. Kızınca derin bir nefes alırım, sonra konuşurum.'],['korkmus','Korkmuş','Korkunca gözlerimiz büyür. Korkunca bir büyüğüme sarılırım.'],['saskin','Şaşkın','Şaşırınca ağzımız açılır, kaşlarımız kalkar. Sürpriz olunca şaşırırım.'],['utangac','Utangaç','Utanınca yanaklarımız kızarır. Yeni biriyle tanışırken utanabilirim.']];
const EMN=k=>EMO.find(e=>e[0]===k)[1];
const FEEL=[['pasta','Doğum gününde sana pasta getirdiler.','mutlu',[]],['balon','Balonun patladı.','uzgun',['saskin']],['araba','Arkadaşın oyuncağını izinsiz aldı.','kizgin',['uzgun']],['simsek','Gece büyük bir gök gürültüsü oldu.','korkmus',['saskin']],['kapi','Kapıyı açtın, deden sana sürpriz yapmış!','saskin',['mutlu']],['okul','Yeni bir sınıfa geldin, kimseyi tanımıyorsun.','utangac',['korkmus']],['dondurma','Dondurman yere düştü.','uzgun',['kizgin']],['top','Arkadaşlarınla parkta top oynuyorsun.','mutlu',[]],['boya','Kardeşin resmini karaladı.','kizgin',['uzgun']],['ampul','Karanlık bir odada yalnız kaldın.','korkmus',[]]];
const DEG=[['araba','Oyuncaklarını arkadaşıyla paylaşıyor.',1,'Paylaşmak güzeldir. Birlikte oynamak daha eğlencelidir.'],['poset','Çöpünü yere atıyor.',0,'Çöpü çöp kutusuna atarız. Dünyamızı temiz tutarız.'],['su','Dişlerini fırçalarken musluğu açık bırakıyor.',0,'Suyu boşa akıtmayız. Fırçalarken musluğu kapatırız.'],['kus','Kuşlara su ve yem veriyor.',1,'Hayvanlara iyi davranmak ve yardım etmek güzeldir.'],['bardak','Bardağı kırınca özür diliyor.',1,'Hata yapınca özür dileriz. Herkes hata yapabilir.'],['top','Oynadıktan sonra oyuncaklarını topluyor.',1,'Oyuncaklarımızı toplamak bizim sorumluluğumuzdur.'],['agac','Ağacın dallarını kırıyor.',0,'Ağaçlar canlıdır. Dallarını kırmayız, onları koruruz.'],['kitap','Kütüphaneden aldığı kitabı yırtıyor.',0,'Ortak eşyalara özen gösteririz.'],['el','Konuşmak için parmak kaldırıp sırasını bekliyor.',1,'Sırayla konuşmak ve arkadaşlarımızı dinlemek güzeldir.'],['kalp','Düşen arkadaşına yardım ediyor.',1,'Yardımlaşmak güzeldir.'],['ozur','Arkadaşına bağırıp onu itiyor.',0,'Arkadaşlarımıza nazik davranırız. Kızınca konuşarak anlaşırız.'],['pencere','Topla camı kırınca doğruyu söylüyor.',1,'Doğruyu söylemek dürüstlüktür.']];
const SOZ=[['lutfen','Lütfen','Bir şey isterken lütfen deriz.'],['tesekkur','Teşekkür ederim','Biri bize yardım edince ya da bir şey verince teşekkür ederim deriz.'],['rica','Rica ederim','Biri bize teşekkür edince rica ederim deriz.'],['ozur','Özür dilerim','Bir hata yapınca ya da birini üzünce özür dilerim deriz.'],['gunaydin','Günaydın','Sabah uyanınca ve okula gelince günaydın deriz.'],['iyigece','İyi geceler','Yatmadan önce iyi geceler deriz.'],['afiyet','Afiyet olsun','Yemek yiyen birine afiyet olsun deriz.'],['bandaj','Geçmiş olsun','Hasta olan ya da canı yanan birine geçmiş olsun deriz.']];
const SOZQ=[['Arkadaşın sana kalemini verdi. Ne dersin?',1],['Annenden su istiyorsun. Ne dersin?',0],['Arkadaşının ayağına bastın. Ne dersin?',3],['Sabah okula geldin. Öğretmenine ne dersin?',4],['Yatmaya gidiyorsun. Ailene ne dersin?',5],['Deden yemek yiyor. Ona ne dersin?',6],['Arkadaşın düştü, dizi acıdı. Ona ne dersin?',7],['Arkadaşın sana teşekkür etti. Ne dersin?',2]];
const AILE=[['anne','Anne',{hs:'long',hair:'#5a3a1a',shirt:'#e2558c'}],['baba','Baba',{hs:'short',hair:'#2b1a0e',shirt:'#2f7de1',acc:'biyik'}],['abla','Abla',{hs:'pony',hair:'#8b4513',shirt:'#7d3fb0'}],['abi','Ağabey',{hs:'short',hair:'#3b2414',shirt:'#1e9a50'}],['kardes','Kardeş',{kid:1,hs:'short',hair:'#8b4513',shirt:'#f5a524'}],['dede','Dede',{hs:'bald',hair:'#cfcfcf',acc:'gozluk biyik',shirt:'#8b5a2b'}],['nine','Nine',{hs:'bun',hair:'#dcdcdc',shirt:'#b5338a',acc:'gozluk'}]];
const SORUM=[['top','Oyuncaklarımı toplarım.'],['tabak','Sofrayı kurmaya yardım ederim.'],['cicek','Çiçekleri sularım.'],['uyku','Yatağımı toplarım.'],['kedi','Evcil hayvanımızın suyunu veririm.'],['poset','Çöpleri ayırırım.']];
const JOB=[['doktor','Doktor',{shirt:'#fff',hat:'doktor',acc:'steto'},'ilac','Doktor hastaları muayene eder, iyileşmelerine yardım eder.','Hastaları kim muayene eder?'],
 ['ogretmen','Öğretmen',{hs:'long',hair:'#5a3a1a',shirt:'#b5338a',acc:'gozluk'},'kitap','Öğretmen çocuklara yeni şeyler öğretir.','Okulda bize kim yeni şeyler öğretir?'],
 ['itfaiyeci','İtfaiyeci',{shirt:'#e23744',hat:'itfaiye'},'itfaiye','İtfaiyeci yangınları söndürür, insanları kurtarır.','Yangını kim söndürür?'],
 ['polis','Polis',{shirt:'#1a3a7a',hat:'polis'},'polis','Polis bizi korur, trafiği düzenler.','Trafiği kim düzenler?'],
 ['asci','Aşçı',{shirt:'#fff',hat:'asci'},'corba','Aşçı lezzetli yemekler pişirir.','Lokantada yemeği kim pişirir?'],
 ['ciftci','Çiftçi',{shirt:'#2f9e44',hat:'ciftci'},'havuc','Çiftçi tarlada sebze ve meyve yetiştirir, hayvanlara bakar.','Tarlada sebzeleri kim yetiştirir?'],
 ['pilot','Pilot',{shirt:'#26303f',hat:'pilot'},'ucak','Pilot uçağı uçurur.','Uçağı kim uçurur?'],
 ['firinci','Fırıncı',{shirt:'#fff',hat:'asci',acc:'onluk'},'ekmek','Fırıncı ekmek ve simit pişirir.','Ekmeği kim pişirir?'],
 ['dishekimi','Diş hekimi',{shirt:'#fff',hs:'pony',hair:'#2b1a0e',acc:'gozluk'},'dis','Diş hekimi dişlerimizi kontrol eder ve tedavi eder.','Dişlerimizi kim tedavi eder?'],
 ['veteriner','Veteriner',{shirt:'#1aa6c4',hs:'short',hair:'#5a3a1a'},'kedi','Veteriner hasta hayvanları iyileştirir.','Hasta kediyi kim iyileştirir?'],
 ['insaat','İnşaat işçisi',{shirt:'#f5a524',hat:'insaat'},'ev','İnşaat işçisi evler ve binalar yapar.','Evleri kim yapar?'],
 ['ressam','Ressam',{shirt:'#7d3fb0',hat:'bere'},'boya','Ressam resim yapar.','Tabloları kim boyar?'],
 ['postaci','Postacı',{shirt:'#f5a524',hat:'postaci'},'gazete','Postacı mektupları ve paketleri getirir.','Mektupları kim getirir?']];

AILE.forEach(x=>{x[2].g=x[0]});JOB.forEach(x=>{x[2].g=x[0]});
/* ---------- dünyamız ---------- */
const MEVSIM=[{k:'sonbahar',n:'Sonbahar',ay:'Eylül, Ekim, Kasım',c:'#e07a12',ic:'yaprakd',t:'Sonbaharda yapraklar sararır ve dökülür. Hava serinler, sık sık yağmur yağar. Okullar açılır. Bazı kuşlar sıcak ülkelere göç eder.'},
 {k:'kis',n:'Kış',ay:'Aralık, Ocak, Şubat',c:'#2f7de1',ic:'kar',t:'Kışın hava çok soğuktur. Kar yağar. Mont, bere, atkı ve eldiven giyeriz. Ayı ve kirpi gibi bazı hayvanlar kış uykusuna yatar.'},
 {k:'ilkbahar',n:'İlkbahar',ay:'Mart, Nisan, Mayıs',c:'#1e9a50',ic:'lale',t:'İlkbaharda hava ısınır. Ağaçlar yeşerir, çiçekler açar. Göç eden kuşlar geri döner. Kelebekler ve arılar uçuşur.'},
 {k:'yaz',n:'Yaz',ay:'Haziran, Temmuz, Ağustos',c:'#f5a524',ic:'gunes',t:'Yazın hava sıcaktır, güneş çok parlar. İnce giysiler ve şapka giyeriz. Denize gideriz, karpuz yeriz. Okullar tatil olur.'}];
const MQ=[['mont','Mont',1],['eldiven','Eldiven',1],['kardanadam','Kardan adam',1],['atki','Atkı',1],['bere','Bere',1],['sort','Şort',3],['karpuz','Karpuz',3],['dondurma','Dondurma',3],['gozluk','Güneş gözlüğü',3],['yaprakd','Dökülen yapraklar',0],['balkabagi','Balkabağı',0],['nar','Nar',0],['lale','Lale',2],['kelebek','Kelebek',2],['ari','Arı',2]];
function seasonNow(d=new Date()){const m=d.getMonth()+1,day=d.getDate(),v=m*100+day;return v>=1221||v<321?1:v<621?2:v<923?3:0}
const seasonArt=k=>{const tree=(leaf,extra)=>`<rect x="29" y="34" width="6" height="22" rx="2" fill="#8b5a2b"/><circle cx="22" cy="30" r="11" fill="${leaf}"/><circle cx="42" cy="30" r="11" fill="${leaf}"/><circle cx="32" cy="20" r="13" fill="${leaf}"/>${extra}`;
 return `<svg viewBox="0 0 64 64" class="ic" aria-hidden="true">${{sonbahar:`<rect x="2" y="2" width="60" height="60" rx="12" fill="#fff1dc"/><rect x="2" y="54" width="60" height="8" fill="#d9a066"/>${tree('#f08a24','<circle cx="14" cy="50" r="3" fill="#e2553a"/><circle cx="50" cy="52" r="3" fill="#f5a524"/><circle cx="44" cy="44" r="2.5" fill="#e2553a"/>')}`,
 kis:`<rect x="2" y="2" width="60" height="60" rx="12" fill="#e3f1ff"/><rect x="2" y="52" width="60" height="10" fill="#fff"/>${tree('#fff','<path d="M10 24c0-10 44-10 44 0" fill="none"/>').replace(/fill="#fff"\/>/g,'fill="#fff" stroke="#b9c7d4" stroke-width="2"/>')}${[[10,10],[50,14],[16,40],[54,40],[30,48]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#9fc6f0"/>`).join('')}`,
 ilkbahar:`<rect x="2" y="2" width="60" height="60" rx="12" fill="#eaf8e6"/><rect x="2" y="54" width="60" height="8" fill="#8bc95a"/>${tree('#8bd46a','<circle cx="22" cy="26" r="3" fill="#f27ab0"/><circle cx="38" cy="18" r="3" fill="#fff"/><circle cx="44" cy="32" r="3" fill="#f27ab0"/><circle cx="28" cy="16" r="2.5" fill="#fff"/>')}`,
 yaz:`<rect x="2" y="2" width="60" height="60" rx="12" fill="#fff8d6"/><circle cx="50" cy="13" r="7" fill="#ffc21a"/><rect x="2" y="54" width="60" height="8" fill="#5bb05a"/>${tree('#2f9e44','<circle cx="24" cy="30" r="3" fill="#e23744"/><circle cx="40" cy="26" r="3" fill="#e23744"/><circle cx="34" cy="36" r="3" fill="#e23744"/>')}`}[k]}</svg>`};
const HAVA=[['gunes','Güneşli','Hava güneşli. Gökyüzü açık, güneş parlıyor. Şapka takarız.'],['bulutlu','Bulutlu','Hava bulutlu. Güneş bulutların arkasına saklanmış.'],['yagmur','Yağmurlu','Hava yağmurlu. Şemsiye ve yağmurluk alırız, çizme giyeriz.'],['kar','Karlı','Hava karlı. Mont, bere ve eldiven giyeriz. Kardan adam yapabiliriz.'],['ruzgar','Rüzgârlı','Hava rüzgârlı. Yapraklar uçuşur. Uçurtma uçurabiliriz.'],['simsek','Fırtınalı','Hava fırtınalı. Şimşek çakar, gök gürler. Evde güvende kalırız.']];
const HAVG=[[0,['gozluk','sort'],'Güneşli havada ne giyeriz?'],[2,['semsiye','cizme'],'Yağmurlu havada ne alırız?'],[3,['mont','bere','eldiven','atki'],'Karlı havada ne giyeriz?']];
const HAYV=[['inek','İnek',0,'İnek çiftlikte yaşar. Bize süt verir.','Möö!'],['koyun','Koyun',0,'Koyun çiftlikte yaşar. Yününden kazak yapılır.','Mee!'],['tavuk','Tavuk',0,'Tavuk çiftlikte yaşar. Bize yumurta verir.','Gıt gıt gıdak!'],['at','At',0,'At çiftlikte yaşar. Çok hızlı koşar.',''],['keci','Keçi',0,'Keçi çiftlikte yaşar. Kayalara tırmanmayı sever.',''],['ordek','Ördek',0,'Ördek çiftlikteki gölde yüzer.','Vak vak!'],
 ['kedi','Kedi',4,'Kedi evde ya da sokakta yaşar. Oynamayı ve uyumayı sever.','Miyav!'],['kopek','Köpek',4,"Köpek evde ya da bahçede yaşar. Evimizi korur, sadık bir dosttur.",'Hav hav!'],
 ['ayi','Ayı',1,'Ayı ormanda yaşar. Balı çok sever. Kışın kış uykusuna yatar.',''],['tilki','Tilki',1,'Tilki ormanda yaşar. Kabarık, uzun bir kuyruğu vardır.',''],['sincap','Sincap',1,'Sincap ağaçlarda yaşar. Kış için fındık ve ceviz saklar.',''],['baykus','Baykuş',1,'Baykuş ormanda yaşar. Gündüz uyur, gece uyanıktır.','Uhu uhu!'],['kirpi','Kirpi',1,"Kirpi ormanda ve bahçelerde yaşar. Sırtı dikenlidir. Kışın kış uykusuna yatar.",''],['kus','Kuş',1,'Kuşlar ağaçlara yuva yapar.','Cik cik!'],
 ['balik','Balık',2,'Balık suda yaşar. Yüzgeçleriyle yüzer.',''],['balina','Balina',2,"Balina denizde yaşar. Mavi balina dünyanın en büyük hayvanıdır.",''],['yunus','Yunus',2,'Yunus denizde yaşar. Çok akıllıdır, sudan zıplamayı sever.',''],['ahtapot','Ahtapot',2,'Ahtapot denizde yaşar. Sekiz kolu vardır.',''],['yengec','Yengeç',2,'Yengeç kumda ve denizde yaşar. Yan yan yürür.',''],
 ['penguen','Penguen',3,"Penguen buzlu Güney Kutbu'nda yaşar. Uçamaz ama çok iyi yüzer.",''],['kutupayisi','Kutup ayısı',3,"Kutup ayısı karlı Kuzey Kutbu'nda yaşar. Kalın beyaz kürkü onu sıcak tutar.",''],['fok','Fok',3,'Fok kutuplarda yaşar. Buzların üstünde dinlenir, suda yüzer.',''],
 ['dinozor','Dinozor',-1,'Dinozorlar çok uzun zaman önce yaşadı. Nesilleri tükendi. Kemiklerini müzelerde görebiliriz.','']];
const YASAM=[['ciftlik','Çiftlik'],['orman','Orman'],['dalga','Deniz'],['buzdag','Kutup'],['ev','Ev']];
const HV=k=>HAYV.find(h=>h[0]===k);
const GUNB=[{k:'sabah',n:'Sabah',t:'Sabah güneş doğar. Uyanırız, yüzümüzü yıkar, kahvaltı yaparız.'},{k:'ogle',n:'Öğle',t:'Öğle vakti güneş tepededir. Öğle yemeği yeriz.'},{k:'aksam',n:'Akşam',t:'Akşam güneş batar. Ailemizle akşam yemeği yeriz.'},{k:'gece',n:'Gece',t:'Gece ay ve yıldızlar çıkar. Dişlerimizi fırçalar, uyuruz.'}];
const gunArt=i=>{const sk=[['#ffd9c2','#bfe3ff'],['#7fc4ff','#bfe3ff'],['#f08a24','#7d3fb0'],['#0e1838','#26306a']][i];const sun=[`<circle cx="14" cy="40" r="8" fill="#ffc21a"/>`,`<circle cx="32" cy="14" r="9" fill="#ffc21a"/><g stroke="#ffc21a" stroke-width="2.5" stroke-linecap="round"><path d="M32 0v2M18 14h-3M49 14h-3M22 4l2 2M42 4l-2 2"/></g>`,`<circle cx="50" cy="44" r="9" fill="#ff7a1a"/>`,`<path d="M44 10a9 9 0 1 0 8 14 7 7 0 1 1-8-14z" fill="#ffe08a"/><circle cx="14" cy="14" r="1.5" fill="#fff"/><circle cx="24" cy="26" r="1.3" fill="#fff"/><circle cx="34" cy="10" r="1.3" fill="#fff"/>`][i];
 return `<svg viewBox="0 0 64 64" class="ic" aria-hidden="true"><defs><linearGradient id="gb${i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${sk[0]}"/><stop offset="1" stop-color="${sk[1]}"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="12" fill="url(#gb${i})"/>${sun}<rect x="2" y="48" width="60" height="14" fill="${i===3?'#203a24':'#6fbf55'}"/><path d="M20 48V36l10-8 10 8v12z" fill="${i===3?'#5a4a3a':'#e2b07a'}"/><rect x="27" y="38" width="6" height="6" fill="${i===3?'#ffe08a':'#cfe8ff'}"/></svg>`};
const GUNQ=[['Kahvaltıyı ne zaman yaparız?',0],['Güneş ne zaman tepededir?',1],['Güneş ne zaman batar?',2],['Ay ve yıldızlar ne zaman çıkar?',3],['Ne zaman uyuruz?',3],['Okula ne zaman gideriz?',0],['Baykuş ne zaman uyanıktır?',3],['Ailemizle akşam yemeğini ne zaman yeriz?',2]];
const GUNAD=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'],AYAD=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const NW2=n=>n<=20?NW[n]:n<30?'yirmi '+NW[n-20]:n===30?'otuz':'otuz '+NW[n-30];
const GEZ=[['gunes','Güneş','#ffc21a',30,'Güneş bir yıldızdır. Bize ışık ve ısı verir.'],['merkur','Merkür','#b0a59a',5,"Merkür, Güneş'e en yakın gezegendir."],['venus','Venüs','#e8c27a',8,'Venüs çok sıcak bir gezegendir.'],['dunya','Dünya','#3b8fd1',9,'Dünya bizim evimizdir. Üzerinde su, hava ve canlılar vardır.'],['mars','Mars','#d9622b',7,'Mars kırmızı gezegendir.'],['jupiter','Jüpiter','#d9a06a',19,'Jüpiter en büyük gezegendir.'],['saturn','Satürn','#e6c88a',16,"Satürn'ün çok güzel halkaları vardır."],['uranus','Uranüs','#8fd3e0',12,'Uranüs çok soğuk, mavi yeşil bir gezegendir.'],['neptun','Neptün','#3f6fd9',12,"Neptün, Güneş'e en uzak gezegendir."]];
const AYT="Ay, Dünya'nın etrafında döner. Geceleri gökyüzünde görürüz. Ay'ın ışığı aslında Güneş'ten gelir.";
const GECET="Dünya kendi etrafında döner. Dünya'nın Güneş'e bakan tarafında gündüz, öbür tarafında gece olur.";
const ATIK=[['gazete','Gazete',0],['karton','Karton kutu',0],['pet','Plastik şişe',1],['poset','Poşet',1],['yogurtkabi','Yoğurt kabı',1],['camsise','Cam şişe',2],['kavanoz','Cam kavanoz',2],['konserve','Konserve kutusu',3],['gazoz','İçecek kutusu',3],['folyo','Alüminyum folyo',3]];
const KUTU=[['Kâğıt','#2166c4','gazete'],['Plastik','#f5b400','pet'],['Cam','#1e9a50','camsise'],['Metal','#8a929c','konserve']];
const binSvg=i=>{const [n,c,k]=KUTU[i];return `<svg viewBox="0 0 64 72" class="ic rbin" aria-hidden="true"><rect x="8" y="10" width="48" height="8" rx="3" fill="${c}"/><path d="M11 18h42l-4 50H15z" fill="${c}"/><path d="M11 18h42l-1 8H12z" fill="#000" opacity=".15"/><circle cx="32" cy="44" r="15" fill="#fff" opacity=".92"/><svg x="20" y="32" width="24" height="24" viewBox="0 0 64 64">${I[k]()}</svg><path d="M28 6h8" stroke="${c}" stroke-width="4" stroke-linecap="round"/></svg>`};
const NEDEN=[['su','Neden su içmeliyiz?','Vücudumuzun büyük bölümü sudur. Su içmezsek yorulur, hasta oluruz. Su büyümemize yardım eder.'],['kutupayisi','Kutup ayısı neden üşümez?','Kutup ayısının kalın bir kürkü ve derisinin altında yağ tabakası vardır. Bunlar onu bir mont gibi sıcak tutar.'],['cicek','Neden çiçekler solar?','Çiçekler susuz ve ışıksız kalınca solar. Koparılan çiçekler de kökleri olmadığı için bir süre sonra solar.'],['gokyuzu','Neden gökyüzü mavidir?','Güneş ışığı havaya çarpınca en çok mavi renk her yöne saçılır. Bu yüzden gökyüzünü mavi görürüz.'],['yagmur','Neden yağmur yağar?','Güneş suyu ısıtır, su buhar olup göğe yükselir. Buhar soğuyunca bulut olur. Bulut ağırlaşınca yağmur yağar.'],['iyigece','Neden gece karanlık olur?',GECET],['pet','Neden geri dönüşüm yapmalıyız?','Atıkları ayırırsak yeniden kullanılır. Böylece daha az ağaç kesilir, dünyamız temiz kalır.'],['kemer','Neden emniyet kemeri takmalıyız?','Araba birden durursa emniyet kemeri bizi koltukta tutar ve korur.'],['disfircasi','Neden dişlerimizi fırçalarız?','Yemek artıkları dişlerimizde mikropları çoğaltır. Fırçalayınca dişlerimiz çürümez.'],['sabun','Neden ellerimizi yıkarız?','Ellerimizde göremediğimiz mikroplar olur. Sabunla yıkayınca mikroplar gider.'],['okul','Neden okula gideriz?','Okulda yeni şeyler öğreniriz, arkadaş ediniriz, birlikte oyun oynarız.'],['telefon','Neden telefondan ses gelir?','Telefon sesimizi elektriğe çevirip çok hızlı gönderir. Öbür telefon onu yeniden sese çevirir.']];

/* ---------- güvenlik ve trafik ---------- */
const ISIK=[['Kırmızı','#e23744','Kırmızı ışık yanıyor. Dur!'],['Sarı','#ffc21a','Sarı ışık yanıyor. Hazırlan, bekle.'],['Yeşil','#1e9a50','Yeşil ışık yanıyor. Sağa sola bakarak geç.']];
const YAYAI=[['Yaya ışığı kırmızı. Yayalar durur.','#e23744'],['Yaya ışığı yeşil. Yayalar önce sola, sonra sağa, sonra yine sola bakar ve karşıya geçer.','#1e9a50']];
const KURAL=[['yaya','Karşıdan karşıya yaya geçidinden geçeriz.'],['goz','Geçmeden önce sola, sağa, sonra yine sola bakarız.'],['el','Yolda bir büyüğümüzün elini tutarız.'],['yol','Kaldırımda yürürüz, yolda oynamayız.'],['kemer','Arabada emniyet kemeri takarız, arka koltukta otururuz.'],['kask','Bisiklete binerken kask takarız.'],['ambulans','Siren çalan ambulansa, itfaiyeye ve polis arabasına yol veririz.']];
const TASIT=[['araba','Araba',0],['otobus','Otobüs',0],['tren','Tren',0],['bisiklet','Bisiklet',0],['kamyon','Kamyon',0],['gemi','Gemi',1],['yelkenli','Yelkenli',1],['ucak','Uçak',2],['helikopter','Helikopter',2],['hbalon','Sıcak hava balonu',2]];
const ACILT=[['ambulans','Ambulans','Ambulans hastaları hastaneye götürür.'],['itfaiye','İtfaiye','İtfaiye yangınları söndürür.'],['polis','Polis arabası','Polis arabası bizi korur.']];
const YER=[['yol','Karada'],['dalga','Denizde'],['gokyuzu2','Havada']];
const GUV=[['priz','Prize parmak sokmak.',0,'Prize asla dokunmayız. Elektrik çok tehlikelidir.'],['ocak','Sıcak ocağa dokunmak.',0,'Ocak ve fırın çok sıcaktır, elimizi yakar.'],['bicak','Bıçakla oynamak.',0,'Bıçak keskindir. Bıçağı yalnızca büyükler kullanır.'],['ilac','İlaçları şeker sanıp yemek.',0,'İlacı yalnızca bir büyüğümüz verir.'],['kibrit','Kibritle oynamak.',0,'Kibrit ve çakmak yangın çıkarabilir.'],['kask','Bisiklete kaskla binmek.',1,'Kask başımızı korur.'],['kemer','Arabada emniyet kemeri takmak.',1,'Emniyet kemeri bizi korur.'],['yaya','Yaya geçidinden geçmek.',1,'Yaya geçidinden sağa sola bakarak geçeriz.'],['makas','Makası ucu aşağıda taşımak.',1,'Makası böyle taşırsak kimseyi incitmeyiz.'],['pencere','Açık pencereden sarkmak.',0,'Pencereden ve balkondan sarkmak çok tehlikelidir.'],['top','Yolda top oynamak.',0,'Yolda arabalar geçer. Parkta oynarız.'],['deniz','Bir büyüğümüz olmadan denize girmek.',0,'Suya her zaman bir büyüğümüzle gireriz.']];
/* ---------- dikkat ve hafıza ---------- */
const ICNM={elma:'Elma',armut:'Armut',muz:'Muz',cilek:'Çilek',portakal:'Portakal',uzum:'Üzüm',limon:'Limon',araba:'Araba',otobus:'Otobüs',ucak:'Uçak',tren:'Tren',gemi:'Gemi',bisiklet:'Bisiklet',helikopter:'Helikopter',inek:'İnek',kedi:'Kedi',kopek:'Köpek',tavsan:'Tavşan',koyun:'Koyun',at:'At',ayi:'Ayı',mont:'Mont',sort:'Şort',bere:'Bere',atki:'Atkı',eldiven:'Eldiven',cizme:'Çizme',havuc:'Havuç',domates:'Domates',biber:'Biber',patlican:'Patlıcan',ispanak:'Ispanak',balik:'Balık',kus:'Kuş',top:'Top',yildiz:'Yıldız',gunes:'Güneş',cicek:'Çiçek',agac:'Ağaç',ev:'Ev',kalem:'Kalem',saat:'Saat',penguen:'Penguen',ordek:'Ördek',kelebek:'Kelebek',semsiye:'Şemsiye',kaplumbaga:'Kaplumbağa'};
const MEMP=['elma','armut','muz','cilek','araba','ucak','gemi','kedi','kopek','tavsan','balik','kus','top','yildiz','gunes','cicek','penguen','semsiye','saat','kelebek'];
const KAT=[['meyve','Diğerleri meyve.',['elma','armut','muz','cilek','portakal','uzum','limon']],['tasit','Diğerleri taşıt.',['araba','otobus','ucak','tren','gemi','bisiklet','helikopter']],['hayvan','Diğerleri hayvan.',['inek','kedi','kopek','tavsan','koyun','at','ayi']],['giysi','Diğerleri giysi.',['mont','sort','bere','atki','eldiven','cizme']],['sebze','Diğerleri sebze.',['havuc','domates','biber','patlican','ispanak']]];
const TERS=['kus','balik','ordek','araba','ucak','kalem','at','kedi','kaplumbaga','tavsan'];
const SIRA=[{k:['tohum','filiz','cicek'],t:['Önce tohumu toprağa ekeriz.','Sonra filiz çıkar.','En sonunda çiçek açar.']},{k:['tirtil','koza','kelebek'],t:['Önce tırtıl yaprak yer.','Sonra kendine bir koza örer.','Kozadan kelebek çıkar.']},{k:['kartopu','kartopu2','kardanadam'],t:['Önce küçük bir kar topu yaparız.','Sonra kar topunu yuvarlayıp büyütürüz.','En sonunda kardan adam yaparız.']},{k:['elma','isirik','kocan'],t:['Elma bütündür.','Elmayı ısırırız.','Geriye koçanı kalır.']},
 {k:['yumurta','catlak','civciv','tavuk'],t:['Önce yumurta vardır.','Sonra yumurta çatlar.','Yumurtadan civciv çıkar.','Civciv büyür, tavuk olur.']},{k:['gunaydin','okul','corba','uyku'],t:['Sabah uyanırız.','Okula gideriz.','Akşam ailemizle yemek yeriz.','Gece uyuruz.']}];

/* ---------- matematik ekleri ---------- */
const ORS=[{n:'balon',items:[0,2,1,3].map(i=>[`<svg viewBox="0 0 64 64" class="ic" aria-hidden="true">${I.balon(COLS[i].c)}</svg>`,COLS[i].n])},{n:'meyve',items:['elma','armut','muz','cilek'].map(k=>[ic(k),ICNM[k]])},{n:'sekil',items:[[0,'#e23744'],[2,'#2166c4'],[3,'#f5a524'],[4,'#1e9a50']].map(([i,c])=>[shapeSvg(SH[i].k,c),SH[i].n])},{n:'hayvan',items:['kedi','kopek','tavsan','kus'].map(k=>[ic(k),ICNM[k]])}];
const ORP={AB:[0,1],AAB:[0,0,1],ABB:[0,1,1],ABC:[0,1,2],AABB:[0,0,1,1],ABAC:[0,1,0,2]};
const orTypes=()=>[['AB'],['AB','AAB','ABB'],['AAB','ABB','ABC','AABB'],['ABC','AABB','ABAC']][LV('sayilar')-1];
const SIRAN=['birinci','ikinci','üçüncü','dördüncü','beşinci'];
const YARIS=['tavsan','kaplumbaga','kedi','kopek','ordek'];

/* ---------- Türkçe ekleri ---------- */
const HECE=[['top','top'],['ev','ev'],['kus','kuş'],['sut','süt'],['buz','buz'],['elma','el-ma'],['kedi','ke-di'],['balik','ba-lık'],['cicek','çi-çek'],['armut','ar-mut'],['simit','si-mit'],['kalem','ka-lem'],['kitap','ki-tap'],['limon','li-mon'],['ordek','ör-dek'],['bulut','bu-lut'],['ekmek','ek-mek'],['ucak','u-çak'],
 ['araba','a-ra-ba'],['domates','do-ma-tes'],['kelebek','ke-le-bek'],['otobus','o-to-büs'],['dondurma','don-dur-ma'],['portakal','por-ta-kal'],['ucurtma','u-çurt-ma'],['yumurta','yu-mur-ta'],['patlican','pat-lı-can'],['kaplumbaga','kap-lum-ba-ğa'],['balkabagi','bal-ka-ba-ğı'],['cikolata','çi-ko-la-ta']];
const hW=h=>h[1].replace(/-/g,''),hN=h=>h[1].split('-').length,hS=h=>h[1].split('-').join(', '),hSl=h=>'~'+hS(h);
const heceMax=()=>[2,3,4,4][LV('sesler')-1];
const UYAK=[['tuz','buz','muz'],['tarak','yaprak','tabak','ucak'],['ari','sariblob'],['fare','karesek'],['mum','kum'],['bulut','armut'],['kus','dus'],['inek','ordek','kelebek','cicek','ekmek','cilek'],['kedi','kare7'],['dal','bal'],['balon','limon']];
const UYN={tuz:'tuz',buz:'buz',muz:'muz',tarak:'tarak',yaprak:'yaprak',tabak:'tabak',ucak:'uçak',ari:'arı',sariblob:'sarı',fare:'fare',karesek:'kare',mum:'mum',kum:'kum',bulut:'bulut',armut:'armut',kus:'kuş',dus:'duş',inek:'inek',ordek:'ördek',kelebek:'kelebek',cicek:'çiçek',ekmek:'ekmek',cilek:'çilek',kedi:'kedi',kare7:'yedi',dal:'dal',bal:'bal',balon:'balon',limon:'limon'};
const CIZ=[['dikey','Dik çizgiler','Dik çizgiler çizelim. Yeşil noktadan başla, yukarıdan aşağıya çiz.',['M45 20V120','M95 20V120','M145 20V120','M195 20V120']],
 ['yatay','Yatay çizgiler','Yatay çizgiler çizelim. Soldan sağa doğru çiz.',['M20 35H200','M20 70H200','M20 105H200']],
 ['egik','Eğik çizgiler','Eğik çizgiler çizelim. Yukarıdan aşağıya, kaydırak gibi çiz.',['M25 20L75 120','M85 20L135 120','M145 20L195 120']],
 ['zikzak','Zikzak','Zikzak çizelim. Dağların tepesine çık, aşağı in.',['M15 110L45 30L75 110L105 30L135 110L165 30L195 110']],
 ['dalga','Dalgalı çizgi','Dalgalı çizgi çizelim. Deniz dalgası gibi yumuşak çiz.',['M10 70Q35 20 60 70T110 70T160 70T210 70']],
 ['tepe','Tepeler','Tepeler çizelim. Yukarı çık, aşağı in.',['M20 110Q65 10 110 110','M110 110Q155 10 200 110']],
 ['canak','Çanaklar','Çanaklar çizelim. Aşağı in, yukarı çık.',['M20 30Q65 130 110 30','M110 30Q155 130 200 30']],
 ['merdiven','Merdiven','Merdiven çizelim. Bir yukarı, bir yana.',['M20 120V95H55V70H90V45H125V20H160']],
 ['helezon','Helezon','Helezon çizelim. Ortadan başla, dışarı doğru dön.',['M110 70a8 8 0 1 1 16 0a16 16 0 1 1-32 0a24 24 0 1 1 48 0a32 32 0 1 1-64 0a40 40 0 1 1 80 0']]];
const BIL=[['tavsan','Tavşan','Uzun kulakları var, havuç sever, zıp zıp zıplar. Bu ne?',['kedi','kopek']],['gunes','Güneş','Sabah doğar, akşam batar. Bize ışık ve ısı verir. Bu ne?',['ay','ampul']],['kelebek','Kelebek','Kanatları rengârenktir, çiçekten çiçeğe uçar. Önce tırtıldı. Bu ne?',['kus','ari']],['araba','Araba','Dört tekerleği var, korna çalar, yolda gider. Bu ne?',['gemi','ucak']],['muz','Muz','Sarıdır, kıvrıktır. Kabuğunu soyarız, maymunlar çok sever. Bu ne?',['limon','elma']],['ari','Arı','Vız vız uçar, çiçeklerden bal yapar. Bu ne?',['kus','balik']],['kaplumbaga','Kaplumbağa','Sırtında evini taşır, yavaş yavaş yürür. Bu ne?',['tavsan','at']],['ay','Ay','Geceleri gökyüzünde parlar. Bazen yuvarlak, bazen ince bir dilimdir. Bu ne?',['gunes','bulut']],['semsiye','Şemsiye','Yağmur yağınca açarız, bizi ıslanmaktan korur. Bu ne?',['mont','eldiven']],['saat','Saat','Tik tak der, zamanı gösterir. Bu ne?',['davul','kitap']],['kar','Kar','Beyazdır, soğuktur. Kışın gökten lapa lapa yağar. Bu ne?',['yagmur','yaprakd']],['balik','Balık','Suda yaşar, yüzgeçleri var ama yürüyemez. Bu ne?',['kedi','kus']],['inek','İnek','Möö der, bize süt verir. Bu ne?',['koyun','tavuk']],['disfircasi','Diş fırçası','Her sabah ve akşam onunla dişlerimizi temizleriz. Bu ne?',['tarak','kasik']]];
const STORY=[{t:'Kırmızı Balon',bg:'#e9f7e1',sc:[['agac',214,30,110],['balon',250,34,40],['dede',60,70,90],['kizcocuk',130,96,64]],
  s:["Ece'nin kırmızı bir balonu vardı.",'Bir gün parkta rüzgâr esti ve balon uçtu.','Balon yüksek bir ağaca takıldı.','Dedesi uzun bir sopayla balonu kurtardı.','Ece çok sevindi ve dedesine teşekkür etti.'],
  q:[['Balonun rengi neydi?',[['bal','#e23744'],['bal','#2f7de1'],['bal','#ffcc00']]],['Balon nereye takıldı?',['agac','ev','araba']],['Ece sonunda nasıl hissetti?',[['f','mutlu'],['f','uzgun'],['f','kizgin']]]]},
 {t:'Minik Kirpi',bg:'#fff1dc',sc:[['kirpi',120,90,80],['yaprakd',40,110,40],['yaprakd',230,120,36],['agac',220,20,100]],
  s:['Sonbaharda minik kirpi kuru yapraklar topladı.','Yapraklardan sıcacık bir yuva yaptı.','Kış gelince yuvasına girdi ve uzun bir uykuya daldı.','Buna kış uykusu denir.','İlkbaharda çiçekler açınca kirpi uyandı ve karnını doyurmak için elma aradı.'],
  q:[['Kirpi ne topladı?',['yaprakd','top','kalem']],['Kirpi kışın ne yaptı?',['uyku','dalga','bisiklet']],['Kirpi uyanınca ne aradı?',['elma','balik','cips']]]},
 {t:"Can'ın Dişleri",bg:'#e8eeff',sc:[['cocuk',60,70,90],['disfircasi',160,80,64],['uyku',230,90,70]],
  s:['Can akşam yemeğinden sonra çok yorgundu.','Annesi, dişlerini fırçaladın mı, diye sordu.','Can hemen banyoya gitti.','Fırçasına bezelye kadar diş macunu koydu ve dişlerini güzelce fırçaladı.','Sonra yatağına girdi ve mışıl mışıl uyudu.'],
  q:[['Can dişlerini ne zaman fırçaladı?',['iyigece','gunaydin']],['Can dişlerini neyle fırçaladı?',['disfircasi','tarak','kasik']],['Can en sonunda ne yaptı?',['uyku','top','tren']]]},
 {t:'Yağmurlu Gün',bg:'#e3eef7',sc:[['yagmur',40,10,80],['yagmur',190,4,70],['kizcocuk',130,84,72],['semsiye',120,40,64],['cizme',220,120,40]],
  s:['Bir sabah gökyüzünü kara bulutlar kapladı.','Yağmur yağmaya başladı.','Ayşe yağmurluğunu ve çizmelerini giydi, şemsiyesini aldı.','Yolda bir su birikintisine zıpladı. Şap!','Eve dönünce annesiyle sıcak bir çorba içti.'],
  q:[['Hava nasıldı?',['yagmur','kar','gunes']],['Ayşe yanına ne aldı?',['semsiye','top','dondurma']],['Eve dönünce ne içti?',['corba','gazoz','sut']]]},
 {t:'Sincap ile Kuş',bg:'#eef5fb',sc:[['agac',20,20,110],['sincap',120,90,70],['kus',200,60,60],['findik',90,130,30],['findik',196,130,28],['kar',250,10,40]],
  s:['Sincap kış için bir sürü fındık toplamıştı.','Bir gün kar yağdı. Minik kuş çok acıkmıştı.','Sincap fındıklarını kuşla paylaştı.','Kuş da sincaba güzel bir şarkı söyledi.','İki arkadaş birlikte çok mutlu oldu.'],
  q:[['Sincap ne toplamıştı?',['findik','havuc','balik']],['Kim acıkmıştı?',['kus','inek','balina']],['Sonunda nasıl oldular?',[['f','mutlu'],['f','uzgun'],['f','kizgin']]]]},
 {"t": "Kayıp Kedi", "bg": "#fdeef4", "sc": [["ev", 14, 40, 110], ["kizcocuk", 130, 78, 76], ["kedi", 222, 92, 62]], "s": ["Elif’in Pamuk adında bir kedisi vardı.", "Bir sabah Pamuk ortadan kayboldu.", "Elif yatağın altına baktı, dolabın içine baktı. Pamuk yoktu.", "Birden çamaşır sepetinden bir ses geldi. Miyav!", "Pamuk sıcacık çamaşırların içinde uyuyakalmıştı. Elif çok sevindi."], "q": [["Kim kaybolmuştu?", ["kedi", "kopek", "tavsan"]], ["Pamuk sepette ne yapmıştı?", ["uyku", "dalga", "bisiklet"]], ["Elif Pamuk’u bulunca nasıl hissetti?", [["f", "mutlu"], ["f", "uzgun"], ["f", "kizgin"]]]]},
 {"t": "Küçük Tohum", "bg": "#eaf7ff", "sc": [["gunes", 20, 8, 60], ["cocuk", 52, 78, 76], ["tohum", 150, 100, 48], ["cicek", 216, 70, 84]], "s": ["Ali toprağa küçük bir tohum ekti.", "Her gün tohumuna su verdi.", "Güneş toprağı ısıttı.", "Günler sonra topraktan yeşil bir filiz çıktı.", "Filiz büyüdü ve kocaman, güzel bir çiçek oldu."], "q": [["Ali tohuma her gün ne verdi?", ["su", "sut", "corba"]], ["Toprağı ne ısıttı?", ["gunes", "ay", "kar"]], ["Tohum sonunda ne oldu?", ["cicek", "araba", "top"]]]},
 {"t": "Kocaman Elma", "bg": "#fff6d9", "sc": [["kizcocuk", 40, 74, 78], ["elma", 134, 84, 62], ["cocuk", 206, 74, 78]], "s": ["Zeynep’in çantasında kocaman bir elma vardı.", "Arkadaşı Mert yiyeceğini evde unutmuştu.", "Zeynep, öğretmeninden elmayı ikiye bölmesini istedi.", "Yarısını Mert’e verdi, yarısını kendisi yedi.", "Mert teşekkür etti. İki arkadaş çok mutlu oldu."], "q": [["Zeynep’in çantasında ne vardı?", ["elma", "muz", "havuc"]], ["Mert ne dedi?", [["t", "Teşekkür ederim"], ["t", "İyi geceler"]]], ["Sonunda nasıl oldular?", [["f", "mutlu"], ["f", "uzgun"], ["f", "kizgin"]]]]},
 {"t": "Tertemiz Deniz", "bg": "#d9f1fb", "sc": [["balik", 30, 80, 70], ["pet", 130, 56, 62], ["kaplumbaga", 212, 82, 76]], "s": ["Küçük balık denizde yüzüyordu.", "Suda plastik bir şişe gördü.", "Kaplumbağa, dikkat et, bu yenmez, dedi.", "Sahildeki çocuklar şişeyi sudan çıkarıp geri dönüşüm kutusuna attı.", "Deniz tertemiz oldu. Küçük balık çok sevindi."], "q": [["Balık suda ne gördü?", ["pet", "elma", "top"]], ["Balığı kim uyardı?", ["kaplumbaga", "kedi", "inek"]], ["Deniz temizlenince balık nasıl hissetti?", [["f", "mutlu"], ["f", "uzgun"], ["f", "kizgin"]]]]}];
const stOpt=o=>Array.isArray(o)?(o[0]==='f'?face(o[1]):o[0]==='t'?ics(o[1][0]==='T'?'tesekkur':'iyigece'):`<svg viewBox="0 0 64 64" class="ic" aria-hidden="true">${I.balon(o[1])}</svg>`):ic(o);
const stOptN=o=>Array.isArray(o)?(o[0]==='f'?EMN(o[1]):o[0]==='t'?o[1]:({'#e23744':'Kırmızı','#2f7de1':'Mavi','#ffcc00':'Sarı'}[o[1]])):({su:'Su',pet:'Plastik şişe',yaprakd:'Yapraklar',uyku:'Uyudu',dalga:'Yüzdü',bisiklet:'Bisiklete bindi',iyigece:'Gece',gunaydin:'Sabah',cips:'Cips',corba:'Çorba',gazoz:'Gazoz',sut:'Süt',disfircasi:'Diş fırçası',tarak:'Tarak',kasik:'Kaşık',findik:'Fındık',havuc:'Havuç',balina:'Balina',dondurma:'Dondurma',kar:'Kar',yagmur:'Yağmur',tren:'Tren'}[o]||ICNM[o]||o);
function storyScene(st){const P={dede:{hs:'bald',hair:'#cfcfcf',acc:'gozluk biyik',shirt:'#8b5a2b'},kizcocuk:{kid:1,hs:'pony',hair:'#6b3f1f',shirt:'#e23744'},cocuk:{kid:1,hs:'short',hair:'#3b2414',shirt:'#2f7de1'}};
 return `<svg class="story" viewBox="0 0 320 180" role="img" aria-label="${esc(st.t)}"><rect width="320" height="180" rx="16" fill="${st.bg}"/><rect y="150" width="320" height="30" fill="#000" opacity=".06"/>${st.sc.map(([k,x,y,w])=>`<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 64 64">${P[k]?`<image href="u/i/${k==='dede'?'i_dede':k==='cocuk'?'y_mutlu':'i_kardes'}.webp" width="64" height="64"/>`:D3[k]?`<image href="u/i/${D3[k]}.webp" width="64" height="64"/>`:k==='balon'?I.balon('#e23744'):I[k]()}</svg>`).join('')}</svg>`}

I.bayrak=()=>`<path d="M10 6v54" stroke="#8a929c" stroke-width="3" stroke-linecap="round"/><rect x="12" y="8" width="44" height="30" fill="#e30a17"/><circle cx="29" cy="23" r="8" fill="#fff"/><circle cx="31.5" cy="23" r="6.4" fill="#e30a17"/><path d="M38.5 23l3.7-1.2-2.3 3.2v-4l2.3 3.2z" fill="#fff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>`;
I.lutfen=()=>`<g transform="rotate(-8 32 40)"><path d="M31 60V22c0-8-3-14-7-14s-6 6-6 14v22l6 16z" fill="#f2c094" stroke="#c98a5a" stroke-width="2.5" stroke-linejoin="round"/></g><g transform="rotate(8 32 40)"><path d="M33 60V22c0-8 3-14 7-14s6 6 6 14v22l-6 16z" fill="#f2c094" stroke="#c98a5a" stroke-width="2.5" stroke-linejoin="round"/></g><path d="M8 14l5 4M56 14l-5 4M32 0v5" stroke="#ffc21a" stroke-width="3" stroke-linecap="round"/>`;
/* ---------- v9: iç organlar ve kemikler (Ben ve çevrem) ---------- */
const ORGAN=[
 ['beyin','Beyin','Bu beynim. Başımın içindedir. Düşünürüm, öğrenirim, hatırlarım. Bütün vücudumu beynim yönetir.'],
 ['akciger','Akciğerler','Bunlar akciğerlerim. Burnumdan aldığım hava akciğerlerime gider. Nefes alınca şişer, nefes verince söner.'],
 ['kalp','Kalp','Bu kalbim. Göğsümün içindedir. Kanı bütün vücuduma pompalar. Küt küt atar!'],
 ['karaciger','Karaciğer','Bu karaciğerim. Midemin yanındadır. Kanımı temizler, bana güç verir.'],
 ['mide','Mide','Bu midem. Yediklerim yemek borusundan mideme iner. Midem yemekleri ezer ve karıştırır.'],
 ['bagirsak','Bağırsaklar','Bunlar bağırsaklarım. Çok uzun ve kıvrım kıvrımdır. Yemeklerdeki faydalı şeyleri vücuduma alır.']];
const KEMIK=[
 ['kafatasi','Kafatası','Bu kafatasım. Sert bir kask gibi beynimi korur.'],
 ['omurga','Omurga','Bu omurgam. Sırtımdaki küçük kemikler üst üste dizilmiştir. Dik durmamı ve eğilmemi sağlar.'],
 ['kaburga','Kaburgalar','Bunlar kaburgalarım. Bir kafes gibi kalbimi ve akciğerlerimi korur.'],
 ['kol','Kol kemikleri','Bunlar kol kemiklerim. Kollarımı kaldırmamı ve bir şey taşımamı sağlar.'],
 ['el','El kemikleri','Ellerimde çok sayıda küçük kemik vardır. Bu yüzden parmaklarımı oynatabilirim.'],
 ['kalca','Kalça kemiği','Bu kalça kemiğim. Bacaklarımı gövdeme bağlar. Oturmamı sağlar.'],
 ['bacak','Bacak kemikleri','Bunlar bacak kemiklerim. En uzun kemiğim bacağımdadır. Beni taşır, koşmamı sağlar.'],
 ['eklem','Eklemler','Kemiklerin birleştiği yerlere eklem denir. Dirseğim ve dizim eklemdir. Eklemler sayesinde kollarımı ve bacaklarımı bükerim.']];
/* görevine göre sorular: [cevap, soru] */
const ORGQ=[['akciger','Nefes almamızı hangisi sağlar?'],['kalp','Kanı bütün vücuda hangisi pompalar?'],['beyin','Düşünmemizi ve hatırlamamızı hangisi sağlar?'],['mide','Yediğimiz yemekleri hangisi ezer ve karıştırır?'],['bagirsak','Hangisi çok uzun ve kıvrım kıvrımdır?']];
const KEMQ=[['kafatasi','Beynimizi hangi kemik korur?'],['kaburga','Kalbimizi ve akciğerlerimizi hangi kemikler korur?'],['omurga','Dik durmamızı hangisi sağlar?'],['bacak','En uzun kemiğimiz nerededir?']];
/* kemiğin yapısı */
const KYAP=[['dis','Sert kabuk','#fffaf2','Kemiğin dışı sert ve güçlüdür. Vücudumu taşır ve korur.'],
 ['ic','Bal peteği gibi iç','#f0dcb4','Kemiğin içi bal peteği gibi deliklidir. Bu yüzden kemikler hem sağlam hem hafiftir.'],
 ['ilik','İlik','#f2878a','Kemiğin ortasında ilik vardır. İlik kanımızı yapar.']];
const KBIL=[['iskelet','Büyüklerin 206 kemiği vardır.','Büyüklerin iki yüz altı kemiği vardır. Bebeklerin kemikleri daha çoktur; büyüdükçe bazıları birleşir.'],
 ['sut','Süt, yoğurt, peynir','Süt, yoğurt ve peynir kemiklerimizi güçlendirir.'],
 ['top','Hareket et','Koşmak, zıplamak ve oynamak kemiklerimizi sağlamlaştırır.'],
 ['kask','Kask tak','Bisiklete binerken kask takarız. Kask kafatasımızı korur.']];

/* ---- çizim: 200×300 çocuk silueti ---- */
const SILF='#b9dbf8';const SIL=`<ellipse cx="62" cy="62" rx="8" ry="10" fill="#febb84" stroke="#7a3315" stroke-width="2.4" transform="rotate(0 62 62)"/><g transform="translate(200 0) scale(-1 1)"><ellipse cx="62" cy="62" rx="8" ry="10" fill="#febb84" stroke="#7a3315" stroke-width="2.4" transform="rotate(0 62 62)"/></g><path d="M70 100C82 97 90 95 90 84H110C110 95 118 97 130 100C137 103 138 112 137 124L134 170C134 190 140 200 139 222H61C60 200 66 190 66 170L63 124C62 112 63 103 70 100Z" fill="#7a3315" stroke="#7a3315" stroke-width="5" stroke-linejoin="round"/><path d="M68 101C56 106 52 122 48 142C44 160 37 174 32 190L48 197C58 180 65 160 70 142Z" fill="#7a3315" stroke="#7a3315" stroke-width="5" stroke-linejoin="round"/><path d="M61 214C59 236 66 254 69 285H97C99 256 100 240 100 220V214Z" fill="#7a3315" stroke="#7a3315" stroke-width="5" stroke-linejoin="round"/><path d="M70 279C57 283 53 295 64 296H97V279Z" fill="#7a3315" stroke="#7a3315" stroke-width="5" stroke-linejoin="round"/><g transform="translate(200 0) scale(-1 1)"><path d="M68 101C56 106 52 122 48 142C44 160 37 174 32 190L48 197C58 180 65 160 70 142Z" fill="#7a3315" stroke="#7a3315" stroke-width="5" stroke-linejoin="round"/><path d="M61 214C59 236 66 254 69 285H97C99 256 100 240 100 220V214Z" fill="#7a3315" stroke="#7a3315" stroke-width="5" stroke-linejoin="round"/><path d="M70 279C57 283 53 295 64 296H97V279Z" fill="#7a3315" stroke="#7a3315" stroke-width="5" stroke-linejoin="round"/></g><g transform="translate(38 203) rotate(196) scale(-0.1 0.1)"><path d="M-52 -40L-86 -150" fill="none" stroke="#7a3315" stroke-width="70" stroke-linecap="round" stroke-linejoin="round"/><path d="M-18 -52L-28 -192" fill="none" stroke="#7a3315" stroke-width="72" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 -52L32 -186" fill="none" stroke="#7a3315" stroke-width="71" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 -40L88 -150" fill="none" stroke="#7a3315" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/><path d="M-60 30L-136 -24" fill="none" stroke="#7a3315" stroke-width="74" stroke-linecap="round" stroke-linejoin="round"/><path d="M-72 -40C-60 -72 60 -72 72 -40C82 20 74 74 40 96L-40 96C-74 74 -84 20 -72 -40Z" fill="#7a3315" stroke="#7a3315" stroke-width="26" stroke-linejoin="round"/><path d="M-52 -40L-86 -150" fill="none" stroke="#febb84" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/><path d="M-18 -52L-28 -192" fill="none" stroke="#febb84" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 -52L32 -186" fill="none" stroke="#febb84" stroke-width="45" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 -40L88 -150" fill="none" stroke="#febb84" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path d="M-60 30L-136 -24" fill="none" stroke="#febb84" stroke-width="48" stroke-linecap="round" stroke-linejoin="round"/><path d="M-72 -40C-60 -72 60 -72 72 -40C82 20 74 74 40 96L-40 96C-74 74 -84 20 -72 -40Z" fill="#febb84"/><path d="M-58 18C-30 40 -10 60 -8 90M-40 -14C0 2 30 -2 56 -18" fill="none" stroke="none" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" /></g><g transform="translate(200 0) scale(-1 1)"><g transform="translate(38 203) rotate(196) scale(-0.1 0.1)"><path d="M-52 -40L-86 -150" fill="none" stroke="#7a3315" stroke-width="70" stroke-linecap="round" stroke-linejoin="round"/><path d="M-18 -52L-28 -192" fill="none" stroke="#7a3315" stroke-width="72" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 -52L32 -186" fill="none" stroke="#7a3315" stroke-width="71" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 -40L88 -150" fill="none" stroke="#7a3315" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/><path d="M-60 30L-136 -24" fill="none" stroke="#7a3315" stroke-width="74" stroke-linecap="round" stroke-linejoin="round"/><path d="M-72 -40C-60 -72 60 -72 72 -40C82 20 74 74 40 96L-40 96C-74 74 -84 20 -72 -40Z" fill="#7a3315" stroke="#7a3315" stroke-width="26" stroke-linejoin="round"/><path d="M-52 -40L-86 -150" fill="none" stroke="#febb84" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/><path d="M-18 -52L-28 -192" fill="none" stroke="#febb84" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 -52L32 -186" fill="none" stroke="#febb84" stroke-width="45" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 -40L88 -150" fill="none" stroke="#febb84" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path d="M-60 30L-136 -24" fill="none" stroke="#febb84" stroke-width="48" stroke-linecap="round" stroke-linejoin="round"/><path d="M-72 -40C-60 -72 60 -72 72 -40C82 20 74 74 40 96L-40 96C-74 74 -84 20 -72 -40Z" fill="#febb84"/><path d="M-58 18C-30 40 -10 60 -8 90M-40 -14C0 2 30 -2 56 -18" fill="none" stroke="none" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" /></g></g><path d="M70 100C82 97 90 95 90 84H110C110 95 118 97 130 100C137 103 138 112 137 124L134 170C134 190 140 200 139 222H61C60 200 66 190 66 170L63 124C62 112 63 103 70 100Z" fill="#febb84" /><path d="M68 101C56 106 52 122 48 142C44 160 37 174 32 190L48 197C58 180 65 160 70 142Z" fill="#febb84" /><path d="M61 214C59 236 66 254 69 285H97C99 256 100 240 100 220V214Z" fill="#febb84" /><path d="M70 279C57 283 53 295 64 296H97V279Z" fill="#febb84" /><g transform="translate(200 0) scale(-1 1)"><path d="M68 101C56 106 52 122 48 142C44 160 37 174 32 190L48 197C58 180 65 160 70 142Z" fill="#febb84" /><path d="M61 214C59 236 66 254 69 285H97C99 256 100 240 100 220V214Z" fill="#febb84" /><path d="M70 279C57 283 53 295 64 296H97V279Z" fill="#febb84" /></g><path d="M99 226H101V284H99Z" fill="#7a3315" /><path d="M90 86H110V92Q100 97 90 92Z" fill="#f39a63" /><path d="M62 51C60 25 76 11 100 11C124 11 140 25 138 51C138 76 120 90 100 90C80 90 62 76 62 51Z" fill="#febb84" stroke="#7a3315" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" /><path d="M60 212H140L143 240H104L100 228L96 240H57Z" fill="#2f8df0" stroke="#17457a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" /><g transform="translate(52.8 1) scale(.085)"><ellipse cx="320" cy="905" rx="68" ry="46" fill="#ff8f73" stroke="none" stroke-width="0" transform="rotate(0 320 905)"/><ellipse cx="800" cy="905" rx="68" ry="46" fill="#ff8f73" stroke="none" stroke-width="0" transform="rotate(0 800 905)"/><g transform="translate(378 735) scale(1)"><ellipse cx="0" cy="0" rx="76" ry="88" fill="#fff" stroke="none" stroke-width="0" transform="rotate(0 0 0)"/><ellipse cx="24" cy="12" rx="53" ry="63" fill="#5f2d12" stroke="none" stroke-width="0" transform="rotate(0 24 12)"/><ellipse cx="24" cy="14" rx="31" ry="40" fill="#1d0c05" stroke="none" stroke-width="0" transform="rotate(0 24 14)"/><circle cx="34" cy="-22" r="22" fill="#fff" stroke="none" stroke-width="0"/><ellipse cx="12" cy="46" rx="12" ry="9" fill="#fff" stroke="none" stroke-width="0" transform="rotate(0 12 46)"/>
 <path d="M-78 40C-92 -50 -40 -98 8 -92C45 -88 62 -65 70 -46" fill="none" stroke="#2b1209" stroke-width="16" stroke-linejoin="round" stroke-linecap="round" /></g><g transform="translate(732 735) scale(1)"><ellipse cx="0" cy="0" rx="76" ry="88" fill="#fff" stroke="none" stroke-width="0" transform="rotate(0 0 0)"/><ellipse cx="-24" cy="12" rx="53" ry="63" fill="#5f2d12" stroke="none" stroke-width="0" transform="rotate(0 -24 12)"/><ellipse cx="-24" cy="14" rx="31" ry="40" fill="#1d0c05" stroke="none" stroke-width="0" transform="rotate(0 -24 14)"/><circle cx="-32" cy="-22" r="22" fill="#fff" stroke="none" stroke-width="0"/><ellipse cx="-12" cy="46" rx="12" ry="9" fill="#fff" stroke="none" stroke-width="0" transform="rotate(0 -12 46)"/>
 <path d="M78 40C92 -50 40 -98 -8 -92C-45 -88 -62 -65 -70 -46" fill="none" stroke="#2b1209" stroke-width="16" stroke-linejoin="round" stroke-linecap="round" /></g><path d="M560 808C520 806 500 835 508 855C515 872 530 872 536 870M598 850C595 868 582 870 572 870" fill="none" stroke="#b8683c" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" /><path d="M530 866C550 880 575 878 592 864C580 850 545 850 530 866Z" fill="#f39a63" /><path d="M455 935C510 992 610 992 662 935" fill="none" stroke="#2b1209" stroke-width="14" stroke-linejoin="round" stroke-linecap="round" /><path d="M442 942L460 926M675 942L657 926" fill="none" stroke="#2b1209" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" /></g>`,SILK=`<ellipse cx="62" cy="62" rx="8" ry="10" fill="#b9dbf8" stroke="#4b83bd" stroke-width="2.4" transform="rotate(0 62 62)"/><g transform="translate(200 0) scale(-1 1)"><ellipse cx="62" cy="62" rx="8" ry="10" fill="#b9dbf8" stroke="#4b83bd" stroke-width="2.4" transform="rotate(0 62 62)"/></g><path d="M70 100C82 97 90 95 90 84H110C110 95 118 97 130 100C137 103 138 112 137 124L134 170C134 190 140 200 139 222H61C60 200 66 190 66 170L63 124C62 112 63 103 70 100Z" fill="#4b83bd" stroke="#4b83bd" stroke-width="5" stroke-linejoin="round"/><path d="M68 101C56 106 52 122 48 142C44 160 37 174 32 190L48 197C58 180 65 160 70 142Z" fill="#4b83bd" stroke="#4b83bd" stroke-width="5" stroke-linejoin="round"/><path d="M61 214C59 236 66 254 69 285H97C99 256 100 240 100 220V214Z" fill="#4b83bd" stroke="#4b83bd" stroke-width="5" stroke-linejoin="round"/><path d="M70 279C57 283 53 295 64 296H97V279Z" fill="#4b83bd" stroke="#4b83bd" stroke-width="5" stroke-linejoin="round"/><g transform="translate(200 0) scale(-1 1)"><path d="M68 101C56 106 52 122 48 142C44 160 37 174 32 190L48 197C58 180 65 160 70 142Z" fill="#4b83bd" stroke="#4b83bd" stroke-width="5" stroke-linejoin="round"/><path d="M61 214C59 236 66 254 69 285H97C99 256 100 240 100 220V214Z" fill="#4b83bd" stroke="#4b83bd" stroke-width="5" stroke-linejoin="round"/><path d="M70 279C57 283 53 295 64 296H97V279Z" fill="#4b83bd" stroke="#4b83bd" stroke-width="5" stroke-linejoin="round"/></g><g transform="translate(38 203) rotate(196) scale(-0.1 0.1)"><path d="M-52 -40L-86 -150" fill="none" stroke="#4b83bd" stroke-width="70" stroke-linecap="round" stroke-linejoin="round"/><path d="M-18 -52L-28 -192" fill="none" stroke="#4b83bd" stroke-width="72" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 -52L32 -186" fill="none" stroke="#4b83bd" stroke-width="71" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 -40L88 -150" fill="none" stroke="#4b83bd" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/><path d="M-60 30L-136 -24" fill="none" stroke="#4b83bd" stroke-width="74" stroke-linecap="round" stroke-linejoin="round"/><path d="M-72 -40C-60 -72 60 -72 72 -40C82 20 74 74 40 96L-40 96C-74 74 -84 20 -72 -40Z" fill="#4b83bd" stroke="#4b83bd" stroke-width="26" stroke-linejoin="round"/><path d="M-52 -40L-86 -150" fill="none" stroke="#b9dbf8" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/><path d="M-18 -52L-28 -192" fill="none" stroke="#b9dbf8" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 -52L32 -186" fill="none" stroke="#b9dbf8" stroke-width="45" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 -40L88 -150" fill="none" stroke="#b9dbf8" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path d="M-60 30L-136 -24" fill="none" stroke="#b9dbf8" stroke-width="48" stroke-linecap="round" stroke-linejoin="round"/><path d="M-72 -40C-60 -72 60 -72 72 -40C82 20 74 74 40 96L-40 96C-74 74 -84 20 -72 -40Z" fill="#b9dbf8"/><path d="M-58 18C-30 40 -10 60 -8 90M-40 -14C0 2 30 -2 56 -18" fill="none" stroke="none" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" /></g><g transform="translate(200 0) scale(-1 1)"><g transform="translate(38 203) rotate(196) scale(-0.1 0.1)"><path d="M-52 -40L-86 -150" fill="none" stroke="#4b83bd" stroke-width="70" stroke-linecap="round" stroke-linejoin="round"/><path d="M-18 -52L-28 -192" fill="none" stroke="#4b83bd" stroke-width="72" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 -52L32 -186" fill="none" stroke="#4b83bd" stroke-width="71" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 -40L88 -150" fill="none" stroke="#4b83bd" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/><path d="M-60 30L-136 -24" fill="none" stroke="#4b83bd" stroke-width="74" stroke-linecap="round" stroke-linejoin="round"/><path d="M-72 -40C-60 -72 60 -72 72 -40C82 20 74 74 40 96L-40 96C-74 74 -84 20 -72 -40Z" fill="#4b83bd" stroke="#4b83bd" stroke-width="26" stroke-linejoin="round"/><path d="M-52 -40L-86 -150" fill="none" stroke="#b9dbf8" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/><path d="M-18 -52L-28 -192" fill="none" stroke="#b9dbf8" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 -52L32 -186" fill="none" stroke="#b9dbf8" stroke-width="45" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 -40L88 -150" fill="none" stroke="#b9dbf8" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path d="M-60 30L-136 -24" fill="none" stroke="#b9dbf8" stroke-width="48" stroke-linecap="round" stroke-linejoin="round"/><path d="M-72 -40C-60 -72 60 -72 72 -40C82 20 74 74 40 96L-40 96C-74 74 -84 20 -72 -40Z" fill="#b9dbf8"/><path d="M-58 18C-30 40 -10 60 -8 90M-40 -14C0 2 30 -2 56 -18" fill="none" stroke="none" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" /></g></g><path d="M70 100C82 97 90 95 90 84H110C110 95 118 97 130 100C137 103 138 112 137 124L134 170C134 190 140 200 139 222H61C60 200 66 190 66 170L63 124C62 112 63 103 70 100Z" fill="#b9dbf8" /><path d="M68 101C56 106 52 122 48 142C44 160 37 174 32 190L48 197C58 180 65 160 70 142Z" fill="#b9dbf8" /><path d="M61 214C59 236 66 254 69 285H97C99 256 100 240 100 220V214Z" fill="#b9dbf8" /><path d="M70 279C57 283 53 295 64 296H97V279Z" fill="#b9dbf8" /><g transform="translate(200 0) scale(-1 1)"><path d="M68 101C56 106 52 122 48 142C44 160 37 174 32 190L48 197C58 180 65 160 70 142Z" fill="#b9dbf8" /><path d="M61 214C59 236 66 254 69 285H97C99 256 100 240 100 220V214Z" fill="#b9dbf8" /><path d="M70 279C57 283 53 295 64 296H97V279Z" fill="#b9dbf8" /></g><path d="M99 226H101V284H99Z" fill="#4b83bd" /><path d="M90 86H110V92Q100 97 90 92Z" fill="#a3cbee" /><path d="M62 51C60 25 76 11 100 11C124 11 140 25 138 51C138 76 120 90 100 90C80 90 62 76 62 51Z" fill="#b9dbf8" stroke="#4b83bd" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />`;const SILFACE='';
/* organlar */
const ORG_D={
 beyin:`<g transform="translate(8 1.2) scale(.92)"><path d="M71 42C62 36 66 22 78 22C82 12 96 12 100 17C104 12 118 12 122 22C134 22 138 36 129 42C131 53 119 58 111 54C107 58 103 57 100 54C97 57 93 58 89 54C81 58 69 53 71 42Z" fill="#ff9dbd" stroke="#a8325f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" /><path d="M100 18V53M78 23C82 23 86 26 86 30M72 40C78 40 82 36 81 32M90 24C94 26 95 31 92 34M88 53C88 47 84 44 79 46M93 42C89 43 87 39 88 37M122 23C118 23 114 26 114 30M128 40C122 40 118 36 119 32M110 24C106 26 105 31 108 34M112 53C112 47 116 44 121 46M107 42C111 43 113 39 112 37" fill="none" stroke="#c94c7c" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" /><path d="M76 29C74 30 73 32 73 34M107 19C110 18 113 18 115 19" fill="none" stroke="#ffdbe7" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" /></g>`,
 akciger:`<g class="lung"><path d="M100 88V113M100 112L90 122M100 112L110 122" fill="none" stroke="#8a2f45" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" /><path d="M100 88V113M100 112L90 122M100 112L110 122" fill="none" stroke="#ffc2cc" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round" /><path d="M94 116C87 105 75 110 71 126C67 142 68 157 74 164C82 169 92 164 96 156C93 144 97 130 94 116Z" fill="#ff8ba0" stroke="#9c2d48" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" /><path d="M106 116C113 105 125 110 129 126C133 142 132 157 126 164C118 169 108 164 104 156C107 144 103 130 106 116Z" fill="#ff8ba0" stroke="#9c2d48" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" /><path d="M90 126C86 130 82 131 79 130M88 138C84 144 80 146 76 145M110 126C114 130 118 131 121 130M112 138C116 144 120 146 124 145" fill="none" stroke="#c94c66" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" /><path d="M77 121C79 117 82 115 84 115M118 114C121 115 123 118 124 121" fill="none" stroke="#ffd2d9" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" /></g>`,
 kalp:`<g class="heart"><path d="M104 133C103 127 104 123 108 121M110 131C111 127 114 125 117 126" fill="none" stroke="#7d1522" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" /><path d="M104 133C103 127 104 123 108 121" fill="none" stroke="#ee3346" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" /><path d="M110 131C111 127 114 125 117 126" fill="none" stroke="#4a8fe0" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" /><path d="M108 154C94 146 91 134 98 130C103 128 107 131 108 135C110 130 115 128 119 131C125 136 121 147 108 154Z" fill="#ee3346" stroke="#7d1522" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" /><path d="M98 137C98 134 100 133 101.500 133" fill="none" stroke="#ffb3b8" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" /></g>`,
 karaciger:`<path d="M68 169C79 160 102 161 112 167C109 178 92 187 75 185C67 182 65 174 68 169Z" fill="#b8513c" stroke="#5f1d10" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" /><path d="M94 163C93 170 90 176 86 181" fill="none" stroke="#7d2c1b" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" /><path d="M74 170C78 167 83 166 87 166" fill="none" stroke="#e39a86" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" />`,
 mide:`<path d="M112 160C113 164 116 165 120 163C130 160 136 166 135 175C134 188 122 197 108 192C101 190 99 183 104 179C110 182 116 178 116 172C113 168 110 166 109 161Z" fill="#ffab57" stroke="#94500c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" /><path d="M126 170C128 175 125 182 119 185M121 172C122 176 120 179 117 181" fill="none" stroke="#d97f26" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" /><path d="M124 166C128 166 130 168 130 171" fill="none" stroke="#ffe0ba" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" />`,
 bagirsak:`<path d="M79 215V197Q79 191 85 191H115Q121 191 121 197V215" fill="none" stroke="#8a3f12" stroke-width="9.5" stroke-linejoin="round" stroke-linecap="round" /><path d="M79 215V197Q79 191 85 191H115Q121 191 121 197V215" fill="none" stroke="#f2955a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" /><path d="M75.500 209H82M75.500 203H82M90 188V194M97 188V194M104 188V194M111 188V194M118 203H124.500M118 209H124.500" fill="none" stroke="#b85f28" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" /><path d="M88 199H111Q115.500 199 115.500 202.500Q115.500 206 111 206H89Q84.500 206 84.500 209.500Q84.500 213 89 213H112" fill="none" stroke="#8a3f12" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" /><path d="M88 199H111Q115.500 199 115.500 202.500Q115.500 206 111 206H89Q84.500 206 84.500 209.500Q84.500 213 89 213H112" fill="none" stroke="#ffc490" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" />`};
const ORG_B={beyin:'64 12 72 50',akciger:'62 82 76 90',kalp:'86 120 42 38',karaciger:'60 154 60 40',mide:'94 152 46 48',bagirsak:'70 180 60 42'};
/* kemikler */
const BO='#8f7650',BF='#fffaf0';
const bn=(x1,y1,x2,y2,w)=>{const L=`M${x1} ${y1}L${x2} ${y2}`,dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),px=-dy/l*w*.42,py=dx/l*w*.42,r=w*.48;
 const kn=(c,e)=>`<circle cx="${(x1+px).toFixed(1)}" cy="${(y1+py).toFixed(1)}" r="${r+e}" fill="${c}"/><circle cx="${(x1-px).toFixed(1)}" cy="${(y1-py).toFixed(1)}" r="${r+e}" fill="${c}"/><circle cx="${(x2+px).toFixed(1)}" cy="${(y2+py).toFixed(1)}" r="${r+e}" fill="${c}"/><circle cx="${(x2-px).toFixed(1)}" cy="${(y2-py).toFixed(1)}" r="${r+e}" fill="${c}"/>`;
 return `<path d="${L}" stroke="${BO}" stroke-width="${w+2.6}" stroke-linecap="round"/>${kn(BO,1.3)}<path d="${L}" stroke="${BF}" stroke-width="${w}" stroke-linecap="round"/>${kn(BF,0)}`};
const rib=(d,w=3.6)=>`<path d="${d}" fill="none" stroke="${BO}" stroke-width="${w+2.4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${BF}" stroke-width="${w}" stroke-linecap="round"/>`;
const KEM_D={
 kafatasi:`<path d="M69 45C69 23 83 13 100 13C117 13 131 23 131 45C131 56 126 62 120 65V76Q120 84 113 84H87Q80 84 80 76V65C74 62 69 56 69 45Z" fill="#fffaf0" stroke="#8f7650" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" /><path d="M124 30C130 40 128 54 119 62V76Q119 82 112 82H106C114 76 113 66 116 58C124 50 126 40 124 30Z" fill="#ecdfc4" /><ellipse cx="87" cy="47" rx="8.5" ry="9.5" fill="#5b4a3a" stroke="none" stroke-width="0" transform="rotate(0 87 47)"/><ellipse cx="113" cy="47" rx="8.5" ry="9.5" fill="#5b4a3a" stroke="none" stroke-width="0" transform="rotate(0 113 47)"/><ellipse cx="85" cy="44" rx="2.5" ry="3" fill="#8a7763" stroke="none" stroke-width="0" transform="rotate(0 85 44)"/><ellipse cx="111" cy="44" rx="2.5" ry="3" fill="#8a7763" stroke="none" stroke-width="0" transform="rotate(0 111 44)"/><path d="M100 55L95.500 63Q100 65 104.500 63Z" fill="#5b4a3a" /><path d="M86 71H114M91 71V79M97 71V79M103 71V79M109 71V79" fill="none" stroke="#8f7650" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" /><path d="M80 26C84 21 90 19 95 19" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" />`,
 omurga:Array.from({length:13},(_,i)=>`<rect x="94.5" y="${86+i*9.2}" width="11" height="7.4" rx="2.6" fill="${BF}" stroke="${BO}" stroke-width="1.8"/>`).join(''),
 kaburga:`${[0,1,2,3,4,5].map(i=>{const y=110+i*8.6,s=1-i*.05;return rib(`M97 ${y}C${88-14*s} ${y-3} ${72+i*.6} ${y+2} ${73+i*1.2} ${y+11}`)+rib(`M103 ${y}C${112+14*s} ${y-3} ${128-i*.6} ${y+2} ${127-i*1.2} ${y+11}`)}).join('')}
  ${rib('M97 104Q84 99 72 106')}${rib('M103 104Q116 99 128 106')}<rect x="96" y="104" width="8" height="48" rx="4" fill="${BF}" stroke="${BO}" stroke-width="2"/>`,
 kol:`${bn(69,112,57,150,7)}${bn(55,156,44,190,3.6)}${bn(60,157,49,191,3.6)}${bn(131,112,143,150,7)}${bn(145,156,156,190,3.6)}${bn(140,157,151,191,3.6)}`,
 el:`${[[-9,8],[-4,12],[1,13],[6,11],[10,6]].map(([dx,dy])=>bn(41,197,41+dx,197+dy,2.6)).join('')}${[[9,8],[4,12],[-1,13],[-6,11],[-10,6]].map(([dx,dy])=>bn(159,197,159+dx,197+dy,2.6)).join('')}`,
 kalca:`<path d="M75 197C80 188 93 193 100 199C107 193 120 188 125 197C129 209 119 220 108 218C104 213 96 213 92 218C81 220 71 209 75 197Z" fill="${BF}" stroke="${BO}" stroke-width="2.2"/>
  <ellipse cx="88" cy="207" rx="5" ry="4" fill="${SILF}"/><ellipse cx="112" cy="207" rx="5" ry="4" fill="${SILF}"/>`,
 bacak:`${bn(88,219,86,250,8)}${bn(84,258,83,282,5)}${bn(90,258,89,281,3)}${bn(112,219,114,250,8)}${bn(116,258,117,282,5)}${bn(110,258,111,281,3)}
  <circle cx="86" cy="254" r="4.4" fill="${BF}" stroke="${BO}" stroke-width="1.8"/><circle cx="114" cy="254" r="4.4" fill="${BF}" stroke="${BO}" stroke-width="1.8"/>
  ${rib('M84 287H72',4)}${rib('M116 287H128',4)}`};
const KEM_B={kafatasi:'64 8 72 80',omurga:'80 80 40 132',kaburga:'62 96 76 72',kol:'34 100 44 100',el:'22 186 38 32',kalca:'68 184 64 42',bacak:'64 210 72 86'};
const EKLEM=[[57,153],[143,153],[86,254],[114,254],[69,110],[131,110]];
const ORDO=['bagirsak','karaciger','mide','akciger','kalp','beyin'],KORD=['omurga','kaburga','kalca','kol','el','bacak','kafatasi'];
/* kind: 'organ' | 'kemik'; hl: seçili; tap: dokunulabilir */
function icSvg(kind,hl,tap){const D=kind==='organ'?ORG_D:KEM_D,ord=kind==='organ'?ORDO:KORD,L=kind==='organ'?ORGAN:KEMIK;
 const g=k=>`<g class="icg${hl===k?' on':''}"${tap?` data-act="icTap" data-k="${kind}" data-v="${k}" role="button" aria-label="${L.find(x=>x[0]===k)[1]}"`:''}>${D[k]}</g>`;
 const ek=kind==='kemik'?`<g class="icg ek${hl==='eklem'?' on':''}"${tap?` data-act="icTap" data-k="kemik" data-v="eklem" role="button" aria-label="Eklemler"`:''}>${EKLEM.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="${hl==='eklem'?'#ffd23f':'transparent'}" stroke="${hl==='eklem'?'#e0a800':'transparent'}" stroke-width="2"/>`).join('')}</g>`:'';
 return `<svg class="icsvg${hl?' sel':''}" viewBox="0 0 200 300" role="img" aria-label="${kind==='organ'?'İç organlar':'İskelet'}">${kind==='organ'?SIL:SILK}${ord.map(g).join('')}${ek}</svg>`}
const icIcon=(kind,k)=>`<svg class="ic" viewBox="${(kind==='organ'?ORG_B:KEM_B)[k]}" aria-hidden="true">${(kind==='organ'?ORG_D:KEM_D)[k]}</svg>`;
/* kemiğin içi */
function kyapSvg(hl){const on=k=>hl===k?' class="kon"':'';
 return `<svg class="kyap" viewBox="0 14 260 66" role="img" aria-label="Kemiğin içi">
 <g data-act="kyap" data-v="dis"${on('dis')}><path d="M40 34C26 18 6 28 12 44C2 52 6 74 22 74C30 74 36 70 40 66H220C224 70 230 74 238 74C254 74 258 52 248 44C254 28 234 18 220 34Z" fill="${KYAP[0][2]}" stroke="${BO}" stroke-width="3"/></g>
 <g data-act="kyap" data-v="ic"${on('ic')}><rect x="40" y="40" width="180" height="20" rx="10" fill="${KYAP[1][2]}"/>${Array.from({length:23},(_,i)=>`<circle cx="${50+i*7.3}" cy="${i%2?44:56}" r="2.4" fill="#e2c48f"/>`).join('')}</g>
 <g data-act="kyap" data-v="ilik"${on('ilik')}><rect x="62" y="46" width="136" height="8" rx="4" fill="${KYAP[2][2]}"/></g>
 </svg>`}
I.kemik=()=>bn(16,48,48,16,10).replace(/#fffaf2/g,'#fff1cf');
/* ---------- v10: İngilizce sözcükler, cümleler ve çeviri kalıpları ---------- */
/* anahtar: Türkçe metin (küçük harf, sondaki noktalama yok) → İngilizce */
const enK=s=>low(String(s==null?'':s)).replace(/<[^>]*>/g,'').replace(/&[a-z]+;/g,'').replace(/\s+/g,' ').trim().replace(/[.!?…:]+$/,'').trim();
const EN={};
const enAdd=o=>Object.entries(o).forEach(([k,v])=>{EN[enK(k)]=v});
/* sayılar */
const ENUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const TRNUM=['sıfır','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz','on','on bir','on iki','on üç','on dört','on beş','on altı','on yedi','on sekiz','on dokuz','yirmi'];
TRNUM.forEach((t,i)=>{EN[t]=ENUM[i];EN[String(i)]=ENUM[i]});
enAdd({birinci:'first',ikinci:'second','üçüncü':'third','dördüncü':'fourth','beşinci':'fifth'});
/* renkler ve şekiller */
enAdd({'kırmızı':'red','sarı':'yellow','mavi':'blue','yeşil':'green','turuncu':'orange','mor':'purple','pembe':'pink','kahverengi':'brown','beyaz':'white','siyah':'black','gri':'grey',
 daire:'circle','çember':'ring',kare:'square','üçgen':'triangle','dikdörtgen':'rectangle',elips:'oval'});
/* nesneler, meyveler, sebzeler, taşıtlar, giysiler */
enAdd({elma:'apple',armut:'pear',muz:'banana','çilek':'strawberry',portakal:'orange','üzüm':'grapes',limon:'lemon',araba:'car','otobüs':'bus','uçak':'plane',tren:'train',gemi:'ship',bisiklet:'bicycle',helikopter:'helicopter',
 inek:'cow',kedi:'cat','köpek':'dog','tavşan':'rabbit',koyun:'sheep',at:'horse','ayı':'bear',mont:'coat','şort':'shorts',bere:'hat','atkı':'scarf',eldiven:'gloves','çizme':'boots',
 'havuç':'carrot',domates:'tomato',biber:'pepper','patlıcan':'aubergine',ispanak:'spinach','ıspanak':'spinach','balık':'fish','kuş':'bird',top:'ball','yıldız':'star','güneş':'sun','çiçek':'flower','ağaç':'tree',ev:'home',kalem:'pencil',saat:'clock',
 penguen:'penguin','ördek':'duck',kelebek:'butterfly','şemsiye':'umbrella','kaplumbağa':'tortoise','güneş gözlüğü':'sunglasses',ay:'moon',ampul:'light bulb','arı':'bee','kaşık':'spoon',tarak:'comb',davul:'drum',kitap:'book',bulut:'cloud','yağmur':'rain',kar:'snow',yaprak:'leaf',
 balon:'balloon',sabun:'soap',disfircasi:'toothbrush','diş fırçası':'toothbrush',havlu:'towel',
 'uğur böceği':'ladybird',civciv:'chick','gökyüzü':'sky',deniz:'sea','bu kuş':'this bird',balina:'whale','kurbağa':'frog','ağacın yaprakları':'the leaves','balkabağı':'pumpkin',tilki:'fox','menekşe':'violet','bu çiçek':'this flower','pamuk şeker':'candyfloss','bu dondurma':'this ice cream','ayıcık':'teddy bear','çikolata':'chocolate',odun:'wood'});
/* vücut, iç organlar, kemikler, duyular, duygular */
enAdd({'saç':'hair','göz':'eyes',kulak:'ears',burun:'nose','ağız':'mouth',kol:'arms',el:'hands','karın':'tummy',bacak:'legs',diz:'knees',ayak:'feet',
 beyin:'brain','akciğerler':'lungs',kalp:'heart','karaciğer':'liver',mide:'stomach','bağırsaklar':'intestines',
 'kafatası':'skull',omurga:'spine',kaburgalar:'ribs','kol kemikleri':'arm bones','el kemikleri':'hand bones','kalça kemiği':'hip bone','bacak kemikleri':'leg bones',eklemler:'joints',
 'görme':'sight','işitme':'hearing',koklama:'smell',tatma:'taste',dokunma:'touch',
 mutlu:'happy','üzgün':'sad','kızgın':'angry','korkmuş':'scared','şaşkın':'surprised','utangaç':'shy'});
/* nazik sözler, aile, meslekler */
enAdd({'lütfen':'Please','teşekkür ederim':'Thank you','rica ederim':'You’re welcome','özür dilerim':'I’m sorry','günaydın':'Good morning','iyi geceler':'Good night','afiyet olsun':'Enjoy your meal','geçmiş olsun':'Get well soon','ya da':'or',
 anne:'mum',baba:'dad',abla:'big sister','ağabey':'big brother','kardeş':'little brother',dede:'grandpa',nine:'grandma',
 doktor:'doctor','öğretmen':'teacher',itfaiyeci:'firefighter',polis:'police officer','aşçı':'cook','çiftçi':'farmer',pilot:'pilot','fırıncı':'baker','diş hekimi':'dentist',veteriner:'vet','inşaat işçisi':'builder',ressam:'painter','postacı':'postman'});
/* mevsimler, hava, zaman, hayvanlar, yaşam yerleri */
enAdd({sonbahar:'autumn','kış':'winter',ilkbahar:'spring',yaz:'summer',
 'güneşli':'sunny',bulutlu:'cloudy','yağmurlu':'rainy','karlı':'snowy','rüzgârlı':'windy','fırtınalı':'stormy',
 sabah:'morning','öğle':'noon','akşam':'evening',gece:'night','gündüz':'day',
 tavuk:'hen','keçi':'goat',sincap:'squirrel','baykuş':'owl',kirpi:'hedgehog',yunus:'dolphin',ahtapot:'octopus','yengeç':'crab','kutup ayısı':'polar bear',fok:'seal',dinozor:'dinosaur',
 'çiftlik':'farm',orman:'forest',kutup:'polar lands',
 'kâğıt':'paper',plastik:'plastic',cam:'glass',metal:'metal',
 kamyon:'truck',yelkenli:'sailboat','sıcak hava balonu':'hot air balloon',karada:'on land',denizde:'on the sea',havada:'in the air',ambulans:'ambulance',itfaiye:'fire engine','polis arabası':'police car',
 dur:'Stop','geç':'Go',bekle:'Wait','güvenli':'safe',tehlikeli:'dangerous'});
/* zıt kavramlar ve konumlar */
enAdd({'büyük':'big','küçük':'small',uzun:'long','kısa':'short',dolu:'full','boş':'empty','sıcak':'hot','soğuk':'cold','açık':'open',kapalı:'closed','ıslak':'wet',kuru:'dry',temiz:'clean',kirli:'dirty','hızlı':'fast',yavaş:'slow',
 'ağır':'heavy',hafif:'light','yumuşak':'soft',sert:'hard',sivri:'sharp','küt':'blunt','kalın':'thick',ince:'thin',tam:'whole','yarım':'half','bütün':'whole','parça':'a piece',
 'aydınlık':'bright','karanlık':'dark','sağlam':'not broken','kırık':'broken','tüylü':'with feathers','tüysüz':'without feathers','hangisi tüylü':'Which one has feathers?','hangisi tüysüz':'Which one has no feathers?','canlı':'alive','cansız':'not alive','geniş':'wide',dar:'narrow',
 'top masanın üstünde':'The ball is on the table.','top masanın altında':'The ball is under the table.','top kutunun içinde':'The ball is in the box.','top kutunun önünde':'The ball is in front of the box.',
 'top kutunun arkasında':'The ball is behind the box.','top masanın yanında':'The ball is next to the table.','top kutunun sağında':'The ball is to the right of the box.','top masanın solunda':'The ball is to the left of the table.'});
/* çalgılar, yiyecekler, gezegenler */
enAdd({darbuka:'darbuka',tef:'tambourine',marakas:'maracas','üçgen zil':'triangle',ksilofon:'xylophone',piyano:'piano',
 'süt':'milk',ekmek:'bread','yoğurt':'yoghurt',su:'water',peynir:'cheese','mercimek çorbası':'lentil soup','kuru fasulye':'beans',şekerleme:'sweets',cips:'crisps','gazlı içecek':'fizzy drink',pasta:'cake','patates kızartması':'French fries',
 'merkür':'Mercury','venüs':'Venus','dünya':'Earth',mars:'Mars','jüpiter':'Jupiter','satürn':'Saturn','uranüs':'Uranus','neptün':'Neptune'});
/* seçenek yazıları */
enAdd({'yüzer':'It floats',batar:'It sinks','çeker':'Yes','çekmez':'No',kaybolur:'Yes',kaybolmaz:'No','geçer':'Yes','geçmez':'No',emer:'Yes',emmez:'No','uçar':'Yes','uçmaz':'No',erir:'Yes',erimez:'No','yuvarlanır':'Yes','yuvarlanmaz':'No',evet:'Yes','hayır':'No',
 'her gün':'Every day','ara sıra ve az':'Sometimes, a little','haftada birkaç kez':'A few times a week','hiç koymayız':'None','fırçanın hepsine':'All over the brush','bezelye tanesi kadar':'The size of a pea',
 'önden arkaya':'Front to back','arkadan öne':'Back to front','haftada bir':'Once a week','iki kez':'Twice','hiç':'Never',
 'top oynarız':'We play ball','şeker yeriz':'We eat sweets','ellerimizi yıkarız':'We wash our hands','cips yeriz':'We eat crisps','dişlerimizi fırçalarız':'We brush our teeth','kahvaltı yaparak':'With breakfast','cips yiyerek':'With crisps','gazlı içecek içerek':'With a fizzy drink',
 'ince (kuş)':'High (bird)','kalın (ayı)':'Low (bear)','hızlı (tavşan)':'Fast (rabbit)','yavaş (kaplumbağa)':'Slow (tortoise)','yüksek ses':'Loud','kısık ses':'Quiet',
 'doğru davranış':'Good','yanlış davranış':'Not good'});
/* fen nesneleri (çekimli hâlleriyle) */
const ENIT={'taş':'stone','mantar tıpa':'cork','metal kaşık':'metal spoon','plastik top':'plastic ball',yaprak:'leaf',elma:'apple','bozuk para':'coin','tahta blok':'wooden block',
 'ataşı':'paper clip','tahta bloğu':'wooden block','saç tokasını':'hair clip','plastik topu':'plastic ball','demir vidayı':'iron screw','alüminyum folyoyu':'foil','metal şişe kapağını':'metal bottle top','silgiyi':'rubber',
 'küp şeker':'sugar cube',kum:'sand',tuz:'salt','çakıl taşı':'pebble','gıda boyası':'food colouring','pirinç':'rice',
 'cam bardağın':'glass','tahta bloğun':'wooden block','şeffaf poşetin':'clear bag','kitabın':'book','pencere camının':'window','alüminyum folyonun':'foil',
 'sünger':'sponge',havlu:'towel',pamuk:'cotton wool','alüminyum folyo':'foil','kâğıt havlu':'paper towel',
 'tüy':'feather','peçete':'napkin','kuru yaprak':'dry leaf','buz küpü':'ice cube','tereyağı':'butter','çikolata':'chocolate',top:'ball',portakal:'orange',kitap:'book','boya kalemi':'crayon',silgi:'rubber',
 gazete:'newspaper','karton kutu':'cardboard box','plastik şişe':'plastic bottle','poşet':'plastic bag','yoğurt kabı':'yoghurt pot','cam şişe':'glass bottle','cam kavanoz':'glass jar','konserve kutusu':'tin can','içecek kutusu':'drink can'};
const enIt=x=>ENIT[enK(x)]||EN[enK(x)];
/* tek tek çevrilen cümleler */
enAdd({
 /* ben ve duyular */
 'çiçeğin kokusunu hangisiyle alırız':'What do we smell a flower with?','davulun sesini hangisiyle duyarız':'What do we hear a drum with?','limonun ekşi tadını hangisiyle anlarız':'What do we taste a sour lemon with?',
 'gökyüzündeki bulutları hangisiyle görürüz':'What do we see the clouds with?','pamuğun yumuşak olduğunu hangisiyle anlarız':'How do we know cotton is soft?','kuşun cıvıltısını hangisiyle duyarız':'What do we hear a bird sing with?',
 'kitaptaki resimlere hangisiyle bakarız':'What do we look at pictures with?','taze ekmeğin kokusunu hangisiyle alırız':'What do we smell fresh bread with?','şekerin tatlı tadını hangisiyle anlarız':'What do we taste sweet sugar with?','buzun soğuk olduğunu hangisiyle hissederiz':'How do we feel that ice is cold?',
 'doğum gününde sana pasta getirdiler. sen olsan nasıl hissederdin':'It is your birthday. Here is a cake! How do you feel?','balonun patladı. sen olsan nasıl hissederdin':'Your balloon popped. How do you feel?',
 'arkadaşın oyuncağını izinsiz aldı. sen olsan nasıl hissederdin':'Your friend took your toy without asking. How do you feel?','gece büyük bir gök gürültüsü oldu. sen olsan nasıl hissederdin':'There is loud thunder at night. How do you feel?',
 'kapıyı açtın, deden sana sürpriz yapmış! sen olsan nasıl hissederdin':'You open the door. Surprise! It is grandpa! How do you feel?','yeni bir sınıfa geldin, kimseyi tanımıyorsun. sen olsan nasıl hissederdin':'You are in a new class. You don’t know anyone. How do you feel?',
 'dondurman yere düştü. sen olsan nasıl hissederdin':'Your ice cream fell on the floor. How do you feel?','arkadaşlarınla parkta top oynuyorsun. sen olsan nasıl hissederdin':'You play ball with your friends in the park. How do you feel?',
 'kardeşin resmini karaladı. sen olsan nasıl hissederdin':'Your little brother scribbled on your picture. How do you feel?','karanlık bir odada yalnız kaldın. sen olsan nasıl hissederdin':'You are alone in a dark room. How do you feel?',
 'oyuncaklarını arkadaşıyla paylaşıyor. doğru mu':'Sharing toys with a friend. Is it right?','çöpünü yere atıyor. doğru mu':'Throwing rubbish on the ground. Is it right?','dişlerini fırçalarken musluğu açık bırakıyor. doğru mu':'Leaving the tap on while brushing your teeth. Is it right?',
 'kuşlara su ve yem veriyor. doğru mu':'Giving the birds water and food. Is it right?','bardağı kırınca özür diliyor. doğru mu':'Saying sorry after breaking a glass. Is it right?','oynadıktan sonra oyuncaklarını topluyor. doğru mu':'Tidying up your toys after playing. Is it right?',
 'ağacın dallarını kırıyor. doğru mu':'Breaking the branches of a tree. Is it right?','kütüphaneden aldığı kitabı yırtıyor. doğru mu':'Tearing a library book. Is it right?','konuşmak için parmak kaldırıp sırasını bekliyor. doğru mu':'Putting up your hand and waiting your turn. Is it right?',
 'düşen arkadaşına yardım ediyor. doğru mu':'Helping a friend who fell down. Is it right?','arkadaşına bağırıp onu itiyor. doğru mu':'Shouting at a friend and pushing. Is it right?','topla camı kırınca doğruyu söylüyor. doğru mu':'Telling the truth after breaking a window. Is it right?',
 'arkadaşın sana kalemini verdi. ne dersin':'Your friend gives you a pencil. What do you say?','annenden su istiyorsun. ne dersin':'You are asking Mum for some water. What do you say?','arkadaşının ayağına bastın. ne dersin':'You stepped on your friend’s foot. What do you say?',
 'sabah okula geldin. öğretmenine ne dersin':'You come to school in the morning. What do you say to your teacher?','yatmaya gidiyorsun. ailene ne dersin':'You are going to bed. What do you say to your family?','deden yemek yiyor. ona ne dersin':'Grandpa is eating. What do you say to him?',
 'arkadaşın düştü, dizi acıdı. ona ne dersin':'Your friend fell down and got hurt. What do you say?','arkadaşın sana teşekkür etti. ne dersin':'Your friend says thank you. What do you say?',
 'hastaları kim muayene eder':'Who looks after sick people?','okulda bize kim yeni şeyler öğretir':'Who teaches us new things at school?','yangını kim söndürür':'Who puts out fires?','trafiği kim düzenler':'Who helps with the traffic?',
 'lokantada yemeği kim pişirir':'Who cooks food in a restaurant?','tarlada sebzeleri kim yetiştirir':'Who grows vegetables in the field?','uçağı kim uçurur':'Who flies the plane?','ekmeği kim pişirir':'Who bakes bread?',
 'dişlerimizi kim tedavi eder':'Who looks after our teeth?','hasta kediyi kim iyileştirir':'Who helps a sick cat?','evleri kim yapar':'Who builds houses?','tabloları kim boyar':'Who paints pictures?','mektupları kim getirir':'Who brings the letters?',
 'bu araç hangi meslekte kullanılır':'Who uses this?','nefes almamızı hangisi sağlar':'Which one helps us breathe?','kanı bütün vücuda hangisi pompalar':'Which one pumps blood around the body?','düşünmemizi ve hatırlamamızı hangisi sağlar':'Which one helps us think and remember?',
 'yediğimiz yemekleri hangisi ezer ve karıştırır':'Which one mashes and mixes our food?','hangisi çok uzun ve kıvrım kıvrımdır':'Which one is very long and wiggly?','beynimizi hangi kemik korur':'Which bone protects the brain?',
 'kalbimizi ve akciğerlerimizi hangi kemikler korur':'Which bones protect the heart and lungs?','dik durmamızı hangisi sağlar':'Which one helps us stand up straight?','en uzun kemiğimiz nerededir':'Where is our longest bone?',
 /* dünyamız */
 'bu hangi mevsimde olur':'Which season is this?','güneşli havada ne giyeriz':'What do we wear on a sunny day?','yağmurlu havada ne giyeriz':'What do we wear on a rainy day?','yağmurlu havada ne alırız':'What do we take on a rainy day?','karlı havada ne giyeriz':'What do we wear on a snowy day?',
 'kahvaltıyı ne zaman yaparız':'When do we have breakfast?','güneş ne zaman tepededir':'When is the sun high in the sky?','güneş ne zaman batar':'When does the sun go down?','ay ve yıldızlar ne zaman çıkar':'When do the moon and stars come out?',
 'ne zaman uyuruz':'When do we sleep?','okula ne zaman gideriz':'When do we go to school?','baykuş ne zaman uyanıktır':'When is the owl awake?','ailemizle akşam yemeğini ne zaman yeriz':'When do we have dinner with our family?',
 /* güvenlik */
 'ışık bu renkte. ne yaparsın':'The light is this colour. What do you do?','hastaları hastaneye hangi taşıt götürür':'Which one takes sick people to hospital?','yangını söndürmeye hangi taşıt gider':'Which one goes to put out a fire?','bizi korumaya hangi taşıt gelir':'Which one comes to keep us safe?',
 'prize parmak sokmak':'Putting a finger in a socket','sıcak ocağa dokunmak':'Touching a hot cooker','bıçakla oynamak':'Playing with a knife','ilaçları şeker sanıp yemek':'Eating medicine like sweets','kibritle oynamak':'Playing with matches',
 'bisiklete kaskla binmek':'Riding a bike with a helmet','arabada emniyet kemeri takmak':'Wearing a seat belt in the car','yaya geçidinden geçmek':'Crossing at the zebra crossing','makası ucu aşağıda taşımak':'Carrying scissors pointing down',
 'açık pencereden sarkmak':'Leaning out of an open window','yolda top oynamak':'Playing ball on the road','bir büyüğümüz olmadan denize girmek':'Swimming in the sea without a grown-up',
 /* sağlık */
 'ellerimizi neyle yıkarız':'What do we wash our hands with?','dişlerimizi neyle fırçalarız':'What do we brush our teeth with?','saçımızı neyle tararız':'What do we comb our hair with?','ellerimizi neyle kurularız':'What do we dry our hands with?',
 'tuvaletten sonra ne yapmalıyız':'What do we do after using the toilet?','yatmadan önce ne yapmalıyız':'What do we do before bed?','susayınca ne içmeliyiz':'What do we drink when we are thirsty?','güne nasıl başlarız':'How do we start the day?',
 'diş macununu ne kadar koyarız':'How much toothpaste do we use?','tuvalet kâğıdıyla nasıl sileriz':'How do we wipe with toilet paper?','dişlerimizi günde kaç kez fırçalarız':'How many times a day do we brush our teeth?',
 /* müzik, matematik, şekiller, dikkat */
 'bu hangi çalgının sesi':'Which instrument is this?','bu ses ince mi, kalın mı':'Is this sound high or low?','bu müzik hızlı mı, yavaş mı':'Is this music fast or slow?','ses yüksek mi, kısık mı':'Is the sound loud or quiet?',
 'hangisi daha ince? birinci mi, ikinci mi':'Which one is higher? The first or the second?','hangisi daha hızlı? birinci mi, ikinci mi':'Which one is faster? The first or the second?',
 'hangisi daha çok':'Which one has more?','bu şeklin kaç köşesi var':'How many corners does this shape have?','bu resmin gölgesi hangisi':'Which one is the shadow?','farklı olanı bul':'Find the odd one out!',
 'sırayı bul! soru işaretinin yerine hangisi gelir':'What comes next?','kırmızı, sarı ve mavi karışınca hangi renk olur':'What colour do red, yellow and blue make?','ağacın yaprakları ne renk':'What colour are the leaves?'});
/* kalıplar: [düzenli ifade, çeviri] (anahtarlar küçük harf ve sondaki noktalama yok) */
const PLU={apple:'apples',star:'stars',fish:'fish',flower:'flowers',balloon:'balloons'};
const enPl=e=>PLU[e]||(e+'s');
const ADJ=new Set();ZIT.forEach(z=>{ADJ.add(enK(z[0]));ADJ.add(enK(z[1]))});EMO.forEach(e=>ADJ.add(enK(e[1])));
enAdd({'hangisi gündüz':'Which one shows the day?','hangisi gece':'Which one shows the night?'});
const FPL={apple:'apples',carrot:'carrots',tomato:'tomatoes',banana:'bananas','fizzy drink':'fizzy drinks'};
const the=e=>/^(this|the|a) /.test(e)?e:'the '+e;
const trNum=s=>{s=s.replace(/(dan|den|tan|ten)$/,'');const i=TRNUM.indexOf(s);return i<0?null:ENUM[i]};
const ET=[
 [/^(.+) nerede\? dokun$/,a=>EN[a]&&`Show me your ${EN[a]}!`],
 [/^hangisi (.+)$/,a=>{const e=EN[a];if(!e)return null;if(TRNUM.includes(a))return `Find number ${e}!`;return ADJ.has(a)?`Which one is ${e}?`:`Find the ${e}!`}],
 [/^(.+) hangisi$/,a=>EN[a]&&`Find the ${EN[a]}!`],
 [/^kaç tane (.+) var$/,a=>EN[a]&&`How many ${enPl(EN[a])} are there?`],
 [/^(.+) sonra hangi sayı gelir$/,a=>{const e=trNum(a);return e&&`What comes after ${e}?`}],
 [/^(\d+) (.+)$/,(n,a)=>{const e=EN[a];return e&&ENUM[+n]&&`${ENUM[+n]} ${+n===1?e:enPl(e)}`}],
 [/^(.+) balonu bul$/,a=>EN[a]&&`Find the ${EN[a]} balloon!`],
 [/^(.+) balon$/,a=>EN[a]&&`${EN[a]} balloon`],
 [/^(.+) ne renk$/,a=>{const e=EN[a];return e&&`What colour is ${the(e)}?`}],
 [/^(.+) ile (.+) karışınca hangi renk olur$/,(a,b)=>EN[a]&&EN[b]&&`What colour do ${EN[a]} and ${EN[b]} make?`],
 [/^(.+) nerede yaşar$/,a=>EN[a]&&`Where does the ${EN[a]} live?`],
 [/^kim böyle der\? (.+)$/,a=>{const s={'möö':'Moo','mee':'Baa','gıt gıt gıdak':'Cluck cluck','vak vak':'Quack quack','miyav':'Meow','hav hav':'Woof woof','uhu uhu':'Hoot hoot','cik cik':'Tweet tweet'}[a];return s&&`Who says ${s}?`}],
 [/^(.+) hangi kutuya$/,a=>{const e=enIt(a);return e&&`Which bin does the ${e} go in?`}],
 [/^(.+) nerede gider$/,a=>EN[a]&&`Where does the ${EN[a]} go?`],
 [/^(.+)\. bu güvenli mi, tehlikeli mi$/,a=>EN[a]&&`${EN[a]}. Is it safe or dangerous?`],
 [/^(.+): ne sıklıkla (?:yemeliyiz|içmeliyiz)$/,a=>EN[a]&&`How often should we have ${FPL[EN[a]]||EN[a]}?`],
 [/^(top .+)\. hangi resimde$/,a=>EN[a]&&`${EN[a]} Which picture?`],
 [/^(.+) sıradaki hayvana dokun! sıra bayraktan başlar$/,a=>EN[a]&&`Touch the ${EN[a]} animal! Start from the flag.`],
 [/^(.+) suda batar mı, yüzer mi$/,a=>{const e=enIt(a);return e&&`Does the ${e} sink or float?`}],
 [/^mıknatıs (.+) çeker mi$/,a=>{const e=enIt(a);return e&&`Does the magnet pick up the ${e}?`}],
 [/^(.+) suda kaybolur mu$/,a=>{const e=enIt(a);return e&&`Does the ${e} disappear in water?`}],
 [/^ışık (.+) içinden geçer mi$/,a=>{const e=enIt(a);return e&&`Does light go through the ${e}?`}],
 [/^(.+) suyu emer mi$/,a=>{const e=enIt(a);return e&&`Does the ${e} soak up water?`}],
 [/^(.+) rüzgârla uçar mı$/,a=>{const e=enIt(a);return e&&`Does the ${e} blow away in the wind?`}],
 [/^(.+) güneşte erir mi$/,a=>{const e=enIt(a);return e&&`Does the ${e} melt in the sun?`}],
 [/^(.+) yuvarlanır mı$/,a=>{const e=enIt(a);return e&&`Does the ${e} roll?`}]];
/* Türkçe metnin İngilizcesi (yoksa null) */
function toEn(s){const k=enK(s);if(!k)return null;if(EN[k]!=null)return EN[k];
 for(const [re,f] of ET){const m=k.match(re);if(m){const r=f(...m.slice(1));if(r)return r}}return null}
/* İngilizce yazıyı göstermek için: ilk harf büyük */
const enCap=e=>e?e.charAt(0).toUpperCase()+e.slice(1):e;

/* ---------- konuşma metinleri ---------- */
const W=n=>NW[n],Wc=n=>cap(NW[n]);
const P={
 ok:'Aferin!',dogru:'Doğru!',again:'Bir daha deneyelim.',sayAgain:'Bir daha sayalım mı?',lookAgain:'Bir daha bakalım.',listenAgain:'Bir daha dinleyelim.',
 drawOk:'Harika yazdın!',drawNo:'Biraz daha dene. Noktalı çizginin üstünden git.',drawEmpty:'Önce parmağınla çiz.',freeOk:'Çok güzel çizdin!',free:'Serbest çizim. İstediğini çiz!',
 sndOn:'Ses açık',
 dogruN:n=>`Doğru! ${Wc(n)}.`,hepsi:(n,o)=>`Hepsi ${W(n)} tane! ${Wc(n)} ${o.n}.`,kac:o=>`Kaç tane ${o.n} var?`,
 hangisiN:n=>`Hangisi ${W(n)}?`,sonra:n=>`${cap(ABL[n])} sonra hangi sayı gelir?`,cok:'Hangisi daha çok?',
 digT:n=>n<10?DIGT[n]:`${Wc(n)}: önce ${W(Math.floor(n/10))}, sonra ${W(n%10)} yazarız.`,
 vowIntro:'Türkçede sekiz sesli harf var: a, e, ı, i, o, ö, u, ü.',
 vow:x=>`${x.v} sesi. ${x.w.map(w=>w[1]).join(', ')}.`,
 basQ:w=>`${cap(w.w)} hangi sesle başlıyor?`,basOk:w=>`Evet! ${cap(w.w)}, ${VOW[w.vi].v} sesiyle başlıyor.`,
 hangisiV:v=>`Hangisi ${v} sesiyle başlıyor?`,harfQ:v=>`${v} harfini bul!`,yazV:v=>`${v} harfini yazalım. Yeşil noktadan başla.`,
 col:c=>c.mix?`${c.n}. ${c.t} ${c.n}, ${mixList(c.mix)} karışınca olur.`:`${c.n}. ${c.t} ${c.n} bir ana renktir.`,
 balQ:c=>`${c.n} balonu bul!`,balOk:c=>`Aferin! ${c.n} balon.`,buRenk:c=>`Bu ${low(c.n)}.`,
 mixed:(a,b)=>{const r=MIX[[a,b].sort().join('+')];return `${cap(mixList([a,b]))} karışınca ${r[0]} olur!`},
 mixQ:q=>`${cap(mixList(q.slice(0,-1)))} karışınca hangi renk olur?`,mixOk:q=>`Evet! ${COLS[q[q.length-1]].n} olur.`,
 neRenk:c=>`${c.on} ne renk?`,
 shp:s=>`${s.n}. ${s.t}`,shpQ:s=>`${s.n} hangisi?`,shpOk:s=>`Aferin! Bu bir ${low(s.n)}.`,shpBu:s=>`Bu bir ${low(s.n)}.`,kose:n=>`${Wc(n)} köşe!`,koseQ:'Bu şeklin kaç köşesi var?',
 ciz:s=>`${s.n} nasıl çizilir? Yeşil noktadan başla.`,
 move:m=>m.t,moveEnd:'Süper! Hareket bitti.',
 food:f=>`${f[1]}: her gün mü, ara sıra mı?`,foodWrong:'Bir daha düşünelim.',
 herGun:'Hangisini her gün yemeliyiz?',araSira:'Hangisini ara sıra yemeliyiz?',
 ins:x=>x.t,insQ:'Bu hangi çalgının sesi?',pitchQ:'Bu ses ince mi, kalın mı?',tempoQ:'Bu müzik hızlı mı, yavaş mı?',
 ince:'Evet, ince ses! Kuş gibi.',kalin:'Evet, kalın ses! Ayı gibi.',hizli:'Evet, hızlı! Tavşan gibi.',yavas:'Evet, yavaş! Kaplumbağa gibi.',
 rtListen:'Dinle ve tekrarla!',rtYou:'Şimdi sen çal!',rtOk:'Harika! Ritmi tuttun.',
 xyNext:'Parlayan bara dokun.',xyDone:'Şarkı bitti! Bravo!',
 qStart:'Yarışma başlıyor!',qRed:'Sıra kırmızı takımda.',qBlue:'Sıra mavi takımda.',qWrong:'Doğru cevap bu.',
 qGold:'Yarışma bitti! Altın madalya!',qSilver:'Yarışma bitti! Gümüş madalya!',qBronze:'Yarışma bitti! Bronz madalya!',
 qRedWin:'Yarışma bitti! Kırmızı takım kazandı!',qBlueWin:'Yarışma bitti! Mavi takım kazandı!',qTie:'Yarışma bitti! Berabere! İki takım da çok iyiydi.'
};
Object.assign(P,{
 food:f=>`${f[1]}: her gün mü, ara sıra mı?`,food3:f=>`${f[1]}: ne sıklıkla ${ICEC.has(f[0])?'içmeliyiz':'yemeliyiz'}?`,foodOk:f=>`Evet! ${f[1]}: ${low(FQN[f[2]])}.`,
 besIntro:'Hangi yiyeceği ne zaman ve ne sıklıkla yiyeceğimizi öğrenelim.',besGo:'Şimdi oyuna geçelim!',neZaman:'Günde üç ana öğün ve iki ara öğün yeriz.',
 lvUp:'Harika! Seviye yükseldi!',tekrarIntro:'Tekrar zamanı! Zorlandığın soruları birlikte çalışalım.',tekrarEnd:'Tekrar bitti! Çok çalıştın.',tekrarNone:'Şu an tekrar edilecek bir konu yok. Aferin!',
 inceT:'İnce ses, kuş sesi gibi yüksek ve cıvıl cıvıldır.',kalinT:'Kalın ses, ayı sesi gibi tok ve derindir.',
 ladderUp:'Kalından inceye doğru çıkalım.',ladderDown:'İnceden kalına doğru inelim.',insPitch:'Davulun sesi kalın, üçgen zilin sesi incedir.',
 pitchReady:'Şimdi sıra sende! Dinle ve bil.',hangiInce:'Hangisi daha ince? Birinci mi, ikinci mi?',hangiHizli:'Hangisi daha hızlı? Birinci mi, ikinci mi?',
 birinci:'Birinci',ikinci:'İkinci',evetBirinci:'Evet, birincisi!',evetIkinci:'Evet, ikincisi!',
 hizliT:'Hızlı müzik, tavşan gibi koşar.',yavasT:'Yavaş müzik, kaplumbağa gibi ağır ağır yürür.',ayniSarki:'Aynı şarkıyı önce hızlı, sonra yavaş dinleyelim.',
 xyListen:'Önce şarkıyı dinleyelim.',xyYou:'Şimdi sen çal! Parlayan çubuğa dokun.',recStart:'Kayıt başladı. Çubuklara dokun.',recSaved:'Şarkın kaydedildi!',
 timerStart:'İki dakika fırçalama başlıyor! Üstteki dişlerden başla.',timer2:'Şimdi alttaki dişleri fırçala.',timer3:'Şimdi dişlerinin iç yüzlerini fırçala.',timer4:'Şimdi çiğneme yüzlerini ve dilini fırçala.',timerEnd:'Bitti! Dişlerin pırıl pırıl oldu.'
});
/* v4: matematik, sanat ve yeni metinler */
Object.assign(P,{
 addQ:(a,b)=>`${Wc(a)} artı ${W(b)} kaç eder?`,
 addOk:(a,b)=>`Evet! ${Wc(a)} artı ${W(b)} eşittir ${W(a+b)}.`,
 subQ:(a,b)=>`${cap(ABL[a])} ${W(b)} çıkarsa kaç kalır?`,
 subOk:(a,b)=>`Evet! ${Wc(a)} eksi ${W(b)} eşittir ${W(a-b)}.`,
 addL1:a=>`Tabakta ${W(a)} elma var.`,
 addL2:b=>`${Wc(b)} elma daha ekliyoruz.`,
 addL3:'Hepsini bir araya getirelim.',
 addL4:'Şimdi hepsini sayalım.',
 addL5:(a,b)=>`${Wc(a)} artı ${W(b)} eşittir ${W(a+b)}. Toplam ${W(a+b)} elma oldu.`,
 subL1:a=>`${Wc(a)} balonumuz var.`,
 subL2:b=>`${Wc(b)} balon uçup gitti.`,
 subL3:'Kaç balon kaldı? Sayalım.',
 subL4:(a,b)=>`${Wc(a)} eksi ${W(b)} eşittir ${W(a-b)}. ${Wc(a-b)} balon kaldı.`,
 plusT:'Artı işareti, ekle demektir. İki grubu bir araya getiririz.',
 minusT:'Eksi işareti, çıkar demektir. Bir gruptan bazılarını ayırırız.',
 equalT:'Eşittir işareti, sonucu gösterir.'
});
P.rngSet=n=>`Şimdi birden ${n===5?'beşe':n===10?'ona':'yirmiye'} kadar sayıyoruz.`;
Object.assign(P,{
 paintOk:'Çok güzel boyadın! Gerçek bir sanatçı gibisin.',
 paintEmpty:'Önce bir renk seç, sonra parmağınla boya.',
 artOk:'Harika bir resim! Ne çizdiğini bize anlatır mısın?',
 mirrorT:'Ayna resminde bir tarafa çizdiğin, öbür tarafta aynen çıkar. İki taraf birbirinin aynısı olur. Buna simetri denir.',
 sanIntro:'Sanat bölümüne hoş geldin! Boyama yapabilir, resim çizebilirsin.'
});
/* v5: sepet ve kutu ile toplama-çıkarma */
Object.assign(P,{
 bIn:(c,n)=>c==='k'?`Kutuda ${W(n)} top var.`:`Sepette ${W(n)} elma var.`,
 bAdd:(c,n)=>c==='k'?`Kutuya ${W(n)} top daha koyuyoruz.`:`Sepete ${W(n)} elma daha koyuyoruz.`,
 bOut:(c,n)=>c==='k'?`Kutudan ${W(n)} top çıkarıyoruz.`:`Sepetten ${W(n)} elma çıkarıyoruz.`,
 bHow:c=>c==='k'?'Şimdi kutuda kaç top var?':'Şimdi sepette kaç elma var?',
 bLeft:c=>c==='k'?'Kutuda kaç top kaldı?':'Sepette kaç elma kaldı?',
 bCnt:'Hepsini birlikte sayalım.',
 bCntL:'Sepette kalanları birlikte sayalım.',
 bAddEnd:(a,b)=>`${Wc(a)} artı ${W(b)} eşittir ${W(a+b)}. Sepette ${W(a+b)} elma oldu.`,
 bSubEnd:(a,b)=>`${Wc(a)} eksi ${W(b)} eşittir ${W(a-b)}. Sepette ${W(a-b)} elma kaldı.`,
 bYesA:n=>`Evet! Sepette ${W(n)} elma var.`,
 bYesS:n=>`Evet! Sepette ${W(n)} elma kaldı.`
});
/* v7: okuma bilmeyen çocuklar için açılış yönergeleri ve eksik konuşmalar */
const TOPO={k:'top',n:'top',dat:'toplara'};
Object.assign(P,{
 dokSay:o=>`${cap(o.dat)} dokunarak say!`,
 kacHint:'Dokunarak say, sonra doğru sayıyı seç.',
 dieIns:'Noktalar bir an görünecek. Saymadan, bir bakışta kaç tane olduğunu bul!',
 dieGo:'Başlamak için göz düğmesine dokun.',
 dieWait:'Önce göz düğmesine dokun.',
 yazR:'Rakam yazalım! Yeşil noktadan başla, parmağınla çizginin üstünden git.',
 quizIns:'10 soruluk bir yarışma! Nasıl oynamak istersin?',
 vowTap:'Resimlere dokun, sözcükleri dinle!',
 mixIns:'İki boya seç. Karışınca hangi renk olacağını gör!',
 rtIns:'Önce dinle, sonra davula dokunarak aynı ritmi çal!',
 rtAgain:'Bir daha dinleyelim. Hoparlör düğmesine dokun.',
 rtLevel:'Yeni seviye! Önce dinle.',
 calgiIns:'Bir çalgıya dokun, sesini dinle!',
 teachTap:'Resimlere dokun, dinle.',
 xyFree:'Renkli çubuklara dokun, kendi ezgini çal! Soldaki uzun çubuklar kalın, sağdaki kısa çubuklar ince ses verir.',
 xyWatch:'Dinle ve çubukları izle.',
 boyaIns:'Bir sayfa seç. Rengi ve fırçanın kalınlığını seç, sonra parmağınla boya. Çizgilerin dışına taşmamaya çalış!',
 resimIns:'Ne istersen çiz! Rengi ve kalem kalınlığını seç.',
 aynaIns:'Ayna resmi: bir tarafa çiz, öbür tarafta aynısı çıksın!',
 etkIns:'Ekranı kapat, malzemeleri hazırla! Evde ya da sınıfta yapılacak sanat etkinlikleri.',
 moveIns:'Zara dokun, çıkan hareketi yap! Ben de seninle birlikte sayacağım.',
 denList:'Bir deney seç. Önce tahmin et, sonra ne olduğunu gör!',
 sortTap:'Her resme dokun, dinle. Sonra bir düğmeye dokun.',
 lookRes:'Bak, ne oldu?',
 predAsk:'Seçeneklere dokun, dinle. Sonra birini seç.',
 predOk:'Tahminin doğru çıktı!',
 predNo:'Şaşırtıcı! Tahminin farklıydı.',
 home:'Ne yapmak istersin? Bir resme dokun.',
 fq3:'Yeşil: her gün. Mavi: haftada birkaç kez. Turuncu: ara sıra ve az.',
 fq2:'Yeşil: her gün. Turuncu: ara sıra ve az.'
});
const SECN={sayilar:'Matematik',sesler:'Okuma yazma',renkler:'Renkler',sekiller:'Şekiller',deneyler:'Fen',hareket:'Hareket ve sağlık',muzik:'Müzik',sanat:'Sanat',bilim:'Fen yarışması',tekrar:'Tekrar zamanı'};
/* ---------- v8: yeni bölümlerin konuşmaları ---------- */
Object.assign(P,{
 /* kavramlar */
 zitIns:'Resimlere dokun ve dinle.',zitQ:w=>`Hangisi ${w}?`,zitOk:w=>`Evet! Bu ${w}.`,
 konIns:'Resimde bir yere dokun. Top oraya gider.',konPlay:'Dinle ve topu doğru yere koy!',konNo:'Bir daha dinle.',
 srlK:'En küçükten başlayarak dokun!',srlU:'En kısadan başlayarak dokun!',srlB:'En büyükten başlayarak dokun!',srlOk:'Harika! Sıraladın.',srlNo:'Bu değil. Daha küçüğünü bul.',srlNoU:'Bu değil. Daha kısasını bul.',srlNoB:'Bu değil. Daha büyüğünü bul.',
 /* ben ve çevrem */
 bodyIns:'Vücudunun bir yerine dokun ve dinle.',bodyQ:n=>`${n} nerede? Dokun!`,bodyOk:n=>`Evet! Bu ${low(n)}.`,bodyPlay:'Söylediğim yere dokun!',
 duyuIns:'Duyu organlarına dokun ve dinle.',emoIns:'Yüzlere dokun ve dinle. Sen bugün nasıl hissediyorsun?',feelQ:'Sen olsan nasıl hissederdin?',feelOk:'Evet, böyle hissedebiliriz.',feelOther:'Böyle de hissedebiliriz. Her duygu doğaldır.',
 nefes:'Balon nefesi yapalım.',nefesAl:'Burnundan derin nefes al.',nefesVer:'Ağzından yavaşça ver.',nefesSon:'Aferin! Şimdi daha sakinsin.',
 degIns:'Resmi dinle. Doğru mu, yanlış mı?',degDogru:'Doğru davranış',degYanlis:'Yanlış davranış',degOk:'Evet!',degNo:'Bir daha düşünelim.',
 sozIns:'Güzel sözlere dokun ve dinle.',sozQ:'Ne dersin?',ya:'ya da',
 aileIns:'Aile üyelerine dokun ve dinle.',meslekIns:'Mesleklere dokun ve dinle.',kiminQ:'Bu araç hangi meslekte kullanılır?',
 /* dünyamız */
 mevsimIns:'Mevsimlere dokun ve dinle.',mevsimQ:'Bu hangi mevsimde olur?',mevsimNow:n=>`Şu an ${low(n)} mevsimindeyiz.`,
 havaIns:'Hava durumlarına dokun ve dinle. Bugün hava nasıl? Aşağıdan seç.',havaSec:'Bugün hava nasıl? Seç!',havaKay:n=>`Bugün hava ${low(n)}. Not ettim.`,
 hayvIns:'Hayvanlara dokun ve dinle.',hayvQ:n=>`${n} nerede yaşar?`,sesQ:s=>`Kim böyle der? ${s}`,
 zamanIns:'Günün bölümlerine dokun ve dinle.',bugun:'Bugün',haftaT:'Bir haftada yedi gün vardır.',
 uzayIns:'Güneşe ve gezegenlere dokun ve dinle.',atikIns:'Atığı doğru kutuya at!',atikQ:n=>`${n} hangi kutuya?`,
 nedenIns:'Merak ettiğin soruya dokun.',
 /* güvenlik */
 trafikIns:'Trafik ışığına dokun ve dinle.',isikQ:'Işık bu renkte. Ne yaparsın?',dur:'Dur',gec:'Geç',bekle:'Bekle',
 tasitIns:'Taşıtlara dokun ve dinle.',tasitQ:n=>`${n} nerede gider?`,acilT:'Ambulans, itfaiye ve polis arabası siren çalarken onlara yol veririz.',
 guvIns:'Bu güvenli mi, tehlikeli mi?',guvenli:'Güvenli',tehlikeli:'Tehlikeli',
 acilIns:'Acil durumda hangi numarayı ararız? Yüz on iki! Tuşlara dokun.',acil112:"Alo, burası 112 Acil Çağrı Merkezi. Sakin ol ve ne olduğunu anlat. Adresini söyle.",acilNo:'Acil durumda 112’yi ararız. Bir, bir, iki.',
 acilT2:'112’yi yalnızca gerçek bir acil durumda ararız: yangın, kaza ya da biri çok hasta olursa. Şaka için aramayız.',
 /* dikkat */
 hafizaIns:'Kartları ikişer ikişer çevir. Aynı resimleri bul!',hafizaOk:'Hepsini buldun! Harika hafıza!',
 golgeQ:'Bu resmin gölgesi hangisi?',farkliQ:'Farklı olanı bul!',ters:'Diğerleri öbür yöne bakıyor.',
 siraIns:'Önce ne oldu? Resimlere sırayla dokun!',siraOk:'Harika! Sırayı buldun.',siraNo:'Bu değil. Önce hangisi oldu?',
 /* matematik */
 orIns:'Sırayı bul! Soru işaretinin yerine hangisi gelir?',orOk:'Evet! Örüntüyü buldun.',
 kacinciQ:s=>`${cap(s)} sıradaki hayvana dokun! Sıra bayraktan başlar.`,kacinciOk:(n,s)=>`Evet! ${n} ${s} sırada.`,
 geriIns:'Roketi uçuralım! En büyük sayıdan başlayarak geriye doğru say ve dokun.',geriKalk:'Sıfır! Roket kalktı!',sifirT:'Sıfır, hiç yok demektir. Sepette hiç elma yoksa sıfır elma vardır.',geriNo:'Sıradaki sayıyı bul.',
 /* türkçe */
 heceIns:'Sözcüğü dinle. Her hecede bir el çırp. Kaç hece?',heceQ:'Kaç hece?',heceOk:n=>`Evet! ${W(n)} hece.`,
 uyakQ:w=>`Hangisi ${w} ile uyaklı?`,uyakOk:(a,b)=>`${cap(a)}, ${b}! Sonları aynı.`,uyakIns:'Sonu aynı sesle biten sözcüğü bul.',
 cizgiIns:'Çizgilerin üstünden parmağınla git.',hikIns:'Hikâyeyi dinle, sonra soruları cevapla.',hikDinle:'Hikâyeyi dinle',hikSoru:'Şimdi sorular!',hikBitti:'Hikâye bitti. Aferin!',
 bilIns:'Bilmeceyi dinle ve resmini bul.',
 /* müzik */
 ykIns:'Yüksek sesi ve kısık sesi dinle.',yuksekT:'Bu yüksek ses. Güçlü ve gür.',kisikT:'Bu kısık ses. Hafif ve alçak.',ykQ:'Ses yüksek mi, kısık mı?',yuksek:'Yüksek ses',kisik:'Kısık ses',
 yeniBolum:'Yeni bölümler'
});
/* v9: iç organlar ve kemikler */
Object.assign(P,{
 orgIns:'İç organlarına dokun ve dinle.',kemIns:'Kemiklerine dokun ve dinle.',
 hbIns:'Kalbini dinle! Bir düğmeye dokun.',hbSlow:'Dinlenirken kalbim yavaş atar. Dinle!',hbFast:'Koşup zıplayınca kalbim hızlı atar. Dinle!',
 hbHand:'Elini göğsüne koy. Kalbinin atışını hissedebilirsin.',
 kyapIns:'Kemiğin içine bak. Bir yerine dokun ve dinle.',hangisiOrg:n=>`Hangisi ${low(n)}?`
});
/* ---------- v10: İngilizce yönergeleri ---------- */

/* ---------- el yıkama ve deney sahneleri ---------- */
function cupPath(x,y0,y1,lvl){const y=y1-(y1-y0)*lvl,l=t=>x+6*(t-y0)/(y1-y0),r=t=>x+64-6*(t-y0)/(y1-y0);return `M${l(y)} ${y}H${r(y)}L${x+58} ${y1}H${x+6}z`}
function sWater(s){
 const cup=(x,col,lvl)=>`${lvl?`<path d="${cupPath(x,90,190,lvl)}" fill="${col}" opacity=".85"/>`:''}<path d="M${x} 90h64l-6 100h-52z" fill="#fff" fill-opacity=".25" stroke="#8fa6bd" stroke-width="3" stroke-linejoin="round"/>`;
 const side=s>=5?.55:.8,cl=s>=2;
 let o=`<rect x="0" y="190" width="320" height="20" fill="#e9dcc3"/>`;
 o+=cup(24,cl?'#ffd400':'#cfe6ff',s>=1?side:0)+cup(128,'#3aa655',s>=5?.45:0)+cup(232,cl?'#2f7de1':'#cfe6ff',s>=1?side:0);
 if(s>=3){const pa=['M60 178V84Q100 34 146 84V180','M174 180V84Q220 34 260 84V178'];
  pa.forEach((p,i)=>{o+=`<path d="${p}" fill="none" stroke="#c8d0d8" stroke-width="15" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#fbfbfb" stroke-width="11" stroke-linecap="round"/>`;
   if(s>=4){const col=i?'#2f7de1':'#ffd400',dir=i?`M260 178V84Q220 34 174 84V180`:p;o+=`<path d="${dir}" pathLength="100" stroke-dasharray="${s>=5?'100 0':'55 100'}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" opacity=".9"/>`}});
  o+=`<text x="160" y="30" text-anchor="middle" font-size="14" font-weight="800">kâğıt havlu köprüler</text>`}
 if(s>=2&&s<5)o+=`<text x="56" y="206" text-anchor="middle" font-size="13" font-weight="800">sarı su</text><text x="264" y="206" text-anchor="middle" font-size="13" font-weight="800">mavi su</text>`;
 if(s>=5)o+=`<text x="160" y="206" text-anchor="middle" font-size="14" font-weight="800">yeşil su!</text>`;
 if(s===2)o+=`<path d="M56 40c-4 8-8 12-8 17a8 8 0 0 0 16 0c0-5-4-9-8-17z" fill="#ffd400"/><path d="M264 40c-4 8-8 12-8 17a8 8 0 0 0 16 0c0-5-4-9-8-17z" fill="#2f7de1"/>`;
 return `<svg viewBox="0 0 320 210" class="sc" role="img" aria-label="Yürüyen su deneyi, adım ${s+1}">${o}</svg>`}
function sBean(s){
 let o=`<rect x="0" y="195" width="320" height="15" fill="#e9dcc3"/>`;
 if(s>=3)o+=`<g><circle cx="272" cy="44" r="20" fill="#ffc21a"/><g stroke="#ffc21a" stroke-width="4" stroke-linecap="round"><path d="M272 12v-6M272 82v-6M240 44h-6M310 44h-6M249 21l-4-4M299 71l-4-4M249 67l-4 4M299 17l-4 4"/></g></g>`;
 o+=`<rect x="105" y="40" width="110" height="155" rx="18" fill="#e6f3ff" fill-opacity=".55" stroke="#8fa6bd" stroke-width="3"/><rect x="98" y="30" width="124" height="14" rx="6" fill="#cfd9e4"/>`;
 if(s>=2)o+=`<rect x="108" y="150" width="104" height="42" rx="14" fill="#4aa3e8" opacity=".35"/>`;
 o+=`<g fill="#fff" stroke="#d8dde3" stroke-width="2"><circle cx="135" cy="168" r="20"/><circle cx="165" cy="160" r="22"/><circle cx="192" cy="170" r="18"/><circle cx="150" cy="182" r="14"/><circle cx="182" cy="184" r="12"/></g>`;
 if(s>=5)o+=`<path d="M124 136C120 110 128 90 134 74" stroke="#3f8f3a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M134 76c-16-2-24-12-24-22 14 0 22 8 24 22zM134 74c4-14 14-20 26-18-2 12-12 18-26 18z" fill="#5bb04f"/>`;
 if(s>=4)o+=`<path d="M126 146c-2 12 4 20 0 34M126 160l-8 6M127 172l8 5" stroke="#e8d8b0" stroke-width="4" fill="none" stroke-linecap="round"/>`;
 if(s>=1)o+=`<ellipse cx="124" cy="140" rx="13" ry="9" fill="#8b4a2b" transform="rotate(-20 124 140)"/><ellipse cx="120" cy="137" rx="4" ry="2" fill="#fff" opacity=".35"/>`;
 const lb=[['pamuk',255,170],['fasulye',60,140],['nemli pamuk',255,172],['güneşli pencere önü',250,110],['kök',70,178],['gövde ve yaprak',250,120]][s];
 if(lb)o+=`<text x="${lb[1]}" y="${lb[2]}" text-anchor="middle" font-size="14" font-weight="800">${lb[0]}</text>`;
 return `<svg viewBox="0 0 320 210" class="sc" role="img" aria-label="Fasulye çimlendirme, adım ${s+1}">${o}</svg>`}
function sBalloon(s){
 const B='M145 110h30v22q0 8 12 14q13 9 13 22v62q0 15-15 15h-50q-15 0-15-15v-62q0-13 13-22q12-6 12-14z';
 let o=`<defs><clipPath id="bt"><path d="${B}"/></clipPath></defs><rect x="0" y="246" width="320" height="14" fill="#e9dcc3"/>`;
 o+=`<g clip-path="url(#bt)"><rect x="100" y="205" width="120" height="45" fill="#f3e2a2"/>${s>=4?`<g fill="#fff" stroke="#e6d9a8"><circle cx="140" cy="200" r="9"/><circle cx="158" cy="192" r="11"/><circle cx="178" cy="198" r="9"/><circle cx="150" cy="176" r="8"/><circle cx="170" cy="172" r="9"/><circle cx="160" cy="152" r="7"/><circle cx="160" cy="132" r="6"/></g>`:''}</g>`;
 o+=`<path d="${B}" fill="#e6f3ff" fill-opacity=".35" stroke="#8fa6bd" stroke-width="3"/>`;
 o+=`<text x="${s>=4?250:230}" y="232" font-size="14" font-weight="800">sirke</text>`;
 if(s===1)o+=`<ellipse cx="258" cy="232" rx="30" ry="12" fill="#e23744"/><path d="M234 150h48l-18 34h-12z" fill="#cfd6dd" stroke="#9aa3ac" stroke-width="2"/><path d="M244 156h28l-8 14h-12z" fill="#fff"/><text x="258" y="140" text-anchor="middle" font-size="14" font-weight="800">karbonat</text>`;
 if(s===2)o+=`<ellipse cx="128" cy="96" rx="15" ry="30" fill="#e23744" transform="rotate(-55 150 108)"/><circle cx="122" cy="100" r="2" fill="#fff"/><circle cx="128" cy="104" r="2" fill="#fff"/><rect x="142" y="104" width="36" height="9" rx="3" fill="#c22a36"/>`;
 if(s===3)o+=`<ellipse cx="160" cy="74" rx="15" ry="32" fill="#e23744"/><rect x="142" y="104" width="36" height="9" rx="3" fill="#c22a36"/><g fill="#fff" stroke="#bbb"><circle cx="158" cy="124" r="2.5"/><circle cx="163" cy="140" r="2.5"/><circle cx="157" cy="156" r="2.5"/></g><path d="M200 90v-30m0 0l-8 10m8-10l8 10" stroke="#4a5563" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 if(s>=4)o+=`<ellipse cx="160" cy="58" rx="48" ry="54" fill="#e23744"/><ellipse cx="142" cy="40" rx="9" ry="18" fill="#fff" opacity=".3"/><rect x="142" y="104" width="36" height="9" rx="3" fill="#c22a36"/><text x="252" y="60" text-anchor="middle" font-size="14" font-weight="800">gaz balonu şişirdi!</text>`;
 return `<svg viewBox="0 0 320 260" class="sc" role="img" aria-label="Balon deneyi, adım ${s+1}">${o}</svg>`}
/* gerçeğe yakın el çizimi: avuç, dört parmak, başparmak, tırnaklar (sol el; ayna için mir=1) */
function hand(x,y,sc,rot,mir,col){const sk=col||'#f6c9a2',ol='#c98a5e';
 const F=[[12,15,10],[23,7,10],[34,11,10],[45,23,9]];
 const fing=F.map(([fx,t,w])=>`<rect x="${fx}" y="${t}" width="${w}" height="${56-t}" rx="${w/2}"/>`).join('');
 const shp=`<path d="M11 42h45v30c0 16-10 26-22 26S11 88 11 72z"/>${fing}<rect x="-2" y="44" width="12" height="32" rx="6" transform="rotate(-38 8 72)"/><rect x="18" y="86" width="31" height="26" rx="7"/>`;
 const nails=F.map(([fx,t,w])=>`<rect x="${fx+2}" y="${t+2}" width="${w-4}" height="7" rx="3"/>`).join('')+`<rect x="-6" y="45" width="7" height="7" rx="3" transform="rotate(-38 8 72)"/>`;
 const crease=F.map(([fx,t,w])=>`<path d="M${fx+2.5} ${t+(56-t)*.45}h${w-5}"/>`).join('');
 return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${mir?-sc:sc} ${sc}) translate(-33 -60)"><g fill="${ol}" stroke="${ol}" stroke-width="5" stroke-linejoin="round">${shp}</g><g fill="${sk}">${shp}</g><g fill="#fde6d6" stroke="#e0ab88" stroke-width="1">${nails}</g><g stroke="#e0a982" stroke-width="1.3" stroke-linecap="round" fill="none">${crease}</g></g>`}
function sHands(s){
 const bub=n=>`<g fill="#fff" fill-opacity=".9" stroke="#b9d4ea" stroke-width="1.5">${[[140,104,7],[160,96,9],[178,110,6],[150,130,8],[170,140,7],[132,120,5],[188,124,6],[158,118,5],[146,150,6],[176,156,5],[124,100,6],[196,100,7],[136,82,5],[184,84,6]].slice(0,n).map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
 let o=`<path d="M40 176h240c0 20-50 30-120 30S40 196 40 176z" fill="#e6ecf2" stroke="#9fb3c8" stroke-width="3"/><path d="M150 20h44v14h-26v22h-18z" fill="#a9b0b8"/><rect x="164" y="10" width="22" height="8" rx="3" fill="#2f7de1"/>`;
 if(s===0||s===3)o+=`<path d="M159 58v70" stroke="#4aa3e8" stroke-width="10" opacity=".55" stroke-linecap="round"/>`;
 if(s===2)o+=hand(150,126,.86,28,0)+hand(172,122,.86,-20,1,'#f3c39a')+`<path d="M118 74a46 46 0 0 1 84 0" fill="none" stroke="#7d3fb0" stroke-width="3" stroke-dasharray="6 6"/><path d="M198 66l6 10-11 1z" fill="#7d3fb0"/>`;
 else o+=hand(128,124,.86,-14,0)+hand(192,124,.86,14,1);
 if(s===1)o+=`<rect x="226" y="140" width="48" height="26" rx="11" fill="#f27ab0"/><ellipse cx="240" cy="146" rx="10" ry="3" fill="#fff" opacity=".5"/>`+bub(4);
 if(s===2)o+=bub(14)+`<text x="262" y="80" text-anchor="middle" font-size="20" font-weight="800">20 saniye</text>`;
 if(s===3)o+=bub(3);
 if(s===4)o+=`<path d="M104 96q56-14 112 0l-8 82H112z" fill="#1aa6c4"/><path d="M108 114q52-10 104 0M114 164h92" stroke="#fff" stroke-width="4" opacity=".6"/>`;
 if(s===5)o+=`<g fill="#ffc21a">${[[100,90],[220,92],[96,150],[226,150],[160,64]].map(([x,y])=>`<path d="M${x} ${y-9}l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/>`).join('')}</g><text x="262" y="60" text-anchor="middle" font-size="18" font-weight="800">tertemiz!</text>`;
 return `<svg viewBox="0 0 320 210" class="sc" role="img" aria-label="El yıkama, adım ${s+1}">${o}</svg>`}
/* diş fırçalama sahnesi */
function brush(x,y,rot,paste){return `<g transform="translate(${x} ${y}) rotate(${rot})">`+
 `<path d="M2 -3.5h14c6 0 8-2.5 14-2.5h72a8 8 0 0 1 0 16H30c-6 0-8-2.5-14-2.5H2z" fill="#2166c4" stroke="#174a91" stroke-width="1.5" stroke-linejoin="round"/>`+
 `<path d="M32 -4h70a5 5 0 0 1 5 4" fill="none" stroke="#7fb0ee" stroke-width="2.5" stroke-linecap="round"/>`+
 `<rect x="48" y="-7.5" width="34" height="17" rx="8.5" fill="#2fb38a" stroke="#1e8a66" stroke-width="1.5"/><g stroke="#1e8a66" stroke-width="1.6" stroke-linecap="round">${[56,62,68,74].map(d=>`<path d="M${d} -4v10"/>`).join('')}</g>`+
 `<circle cx="101" cy="2" r="3" fill="#174a91"/>`+
 `<rect x="-37" y="-8" width="41" height="15" rx="7" fill="#eef5fc" stroke="#9fb3c8" stroke-width="1.8"/>`+
 `<g stroke-width="1.2">${[-33,-27,-21,-15,-9,-3].map((d,i)=>`<rect x="${d}" y="-23" width="5" height="16" rx="2.5" fill="${i%2?'#e9f7ff':'#8fd3f4'}" stroke="#6fb4d8"/>`).join('')}</g>`+
 (paste?`<path d="M-27 -21c-4-9 3-15 10-15s14 6 10 15z" fill="#fff" stroke="#7cc9b4" stroke-width="1.8"/><path d="M-25 -26c4-3 12-3 16 0" stroke="#2fb38a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-22 -31c3-1.5 7-1.5 10 0" stroke="#e23744" stroke-width="2.4" fill="none" stroke-linecap="round"/>`:'')+`</g>`}
function sTeeth(s){
 const IN='M76 112C86 86 120 74 160 74S234 86 244 112C236 146 202 170 160 170S84 146 76 112Z';
 const ub=[107,112,114,114,112,107],up=ub.map((b,i)=>`<rect x="${98+i*21}" y="76" width="19.5" height="${b-76}" rx="7"/><path d="M${103+i*21} ${b-16}v-7" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`).join('');
 const lt=[134,137,139,139,137,134],dn=lt.map((t,i)=>`<rect x="${102+i*19.5}" y="${t}" width="18" height="40" rx="6.5"/>`).join('');
 const spark=s===6?`<g fill="#ffc21a">${[[80,70],[240,74],[84,160],[236,160],[160,46]].map(([x,y])=>`<path d="M${x} ${y-9}l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/>`).join('')}</g>`:'';
 let o=`<clipPath id="tmouth"><path d="${IN}"/></clipPath>`+
 `<path d="M58 112C66 76 104 56 138 58c10 0 16 6 22 6s12-6 22-6c34-2 72 18 80 54-8 44-48 74-102 74S66 156 58 112z" fill="#e0637a" stroke="#c44d64" stroke-width="2"/>`+
 `<path d="M118 64c10-3 20-2 28 1M174 65c8-3 18-4 28-1" stroke="#f6a0b0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M116 179c22 6 66 6 88 0" stroke="#f6a0b0" stroke-width="4.5" fill="none" stroke-linecap="round"/>`+
 `<path d="M56 110c-3 1-4 4-2 6M264 110c3 1 4 4 2 6" stroke="#c44d64" stroke-width="2" fill="none" stroke-linecap="round"/>`+
 `<path d="${IN}" fill="#5c1a2a"/><g clip-path="url(#tmouth)"><ellipse cx="160" cy="122" rx="62" ry="18" fill="#3f0f1c"/>`+
 `<ellipse cx="160" cy="144" rx="58" ry="24" fill="${s===5?'#ff9fb0':'#ef7b8d'}"/><path d="M160 126v12" stroke="#d85c71" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="138" cy="131" rx="11" ry="3.5" fill="#ffc2cc" opacity=".75"/>`+
 `<g fill="#fffdf8" stroke="#d9d2c4" stroke-width="1.5">${up}</g><path d="M60 60H260V100C230 89 196 86 160 86S90 89 60 100Z" fill="#f39aa8"/><path d="M70 98C100 89 130 87 160 87S220 89 250 98" stroke="#e2788a" stroke-width="1.5" fill="none"/>`+
 `<g fill="#fffdf8" stroke="#d9d2c4" stroke-width="1.5">${dn}</g><path d="M60 142C96 158 128 164 160 164S224 158 260 142V190H60Z" fill="#f39aa8"/></g>`+spark;
 const arc=(x,y)=>`<g fill="none" stroke="#1e9a50" stroke-width="3"><circle cx="${x}" cy="${y}" r="13" stroke-dasharray="58 24"/></g><path d="M${x+12} ${y-8}l5 9-10 0z" fill="#1e9a50"/>`;
 if(s===0)o+=brush(190,40,0,1)+`<g transform="translate(46 24)"><path d="M6 2h42l10 6v8l-10 6H6z" fill="#fff" stroke="#9fb3c8" stroke-width="2" stroke-linejoin="round"/><rect x="0" y="0" width="8" height="24" rx="2" fill="#dfe8f1" stroke="#9fb3c8" stroke-width="2"/><path d="M2 5h4M2 9h4M2 13h4M2 17h4" stroke="#9fb3c8" stroke-width="1.2"/><rect x="58" y="6.5" width="9" height="11" rx="2.5" fill="#2fb38a" stroke="#1e8a66" stroke-width="1.2"/><path d="M16 12h26" stroke="#2f7de1" stroke-width="5" stroke-linecap="round"/><path d="M16 12h9" stroke="#e23744" stroke-width="5" stroke-linecap="round"/></g>`;
 if(s===1)o+=brush(150,100,-10)+arc(126,100);
 if(s===2)o+=brush(150,152,10)+arc(126,152);
 if(s===3)o+=brush(182,122,-60)+`<path d="M150 104v26" stroke="#1e9a50" stroke-width="3" stroke-dasharray="4 4"/><path d="M144 110l6-8 6 8" fill="none" stroke="#1e9a50" stroke-width="3"/>`;
 if(s===4)o+=brush(140,124,0)+`<path d="M98 124h-20m0 0l7-6m-7 6l7 6M220 124h20m0 0l-7-6m7 6l-7 6" stroke="#1e9a50" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 if(s===5)o+=brush(172,140,4);
 if(s===6)o+=`<path d="M266 142h36l-4 50h-28z" fill="#e6f3ff" stroke="#9fb3c8" stroke-width="2.5"/><path d="M268 162h32l-2 30h-28z" fill="#4aa3e8" opacity=".7"/>`;
 const lb=['bezelye tanesi kadar macun','üstteki dişler','alttaki dişler','iç yüzler','çiğneme yüzleri','dil','pırıl pırıl!'][s];
 return `<svg viewBox="0 0 320 210" class="sc" role="img" aria-label="Diş fırçalama, adım ${s+1}">${o}<text x="160" y="202" text-anchor="middle" font-size="15" font-weight="800">${lb}</text></svg>`}
/* tuvalet sahnesi (yalnızca eşyalar) */
function sToilet(s){
 let o=`<rect x="0" y="0" width="320" height="168" fill="#eaf4f8"/><path d="M0 40h320M0 80h320M0 120h320M40 0v168M80 0v168M120 0v168M160 0v168M200 0v168M240 0v168M280 0v168" stroke="#d6e6ee" stroke-width="2"/><rect x="0" y="168" width="320" height="42" fill="#d9cfb8"/>`;
 const lidUp=s>=1&&s<=3;
 o+=`<rect x="70" y="58" width="58" height="66" rx="8" fill="#fff" stroke="#9fb3c8" stroke-width="3"/><rect x="${s===4?86:88}" y="${s===4?62:64}" width="22" height="8" rx="4" fill="${s===4?'#1a5fb4':'#2f7de1'}"/>`;
 o+=`<path d="M52 128h110c0 22-18 34-40 34h-10l6 18H70l6-20c-14-6-24-16-24-32z" fill="#fff" stroke="#9fb3c8" stroke-width="3" stroke-linejoin="round"/><ellipse cx="107" cy="128" rx="55" ry="9" fill="#e6f3ff" stroke="#9fb3c8" stroke-width="3"/>`;
 o+=lidUp?`<path d="M60 126c-6-26-2-52 8-60" stroke="#c7d3de" stroke-width="10" fill="none" stroke-linecap="round"/>`:`<ellipse cx="107" cy="124" rx="56" ry="9" fill="#f4f8fb" stroke="#9fb3c8" stroke-width="3"/>`;
 o+=`<g transform="translate(180 70)"><rect x="0" y="-4" width="30" height="4" fill="#a9b0b8"/><circle cx="16" cy="16" r="16" fill="#fff" stroke="#c7d3de" stroke-width="3"/><circle cx="16" cy="16" r="5" fill="#d9cfb8"/><path d="M32 16v${s===2?48:22}h-16" fill="#fff" stroke="#c7d3de" stroke-width="2"/></g>`;
 o+=`<path d="M246 108h64v10c0 14-14 22-32 22s-32-8-32-22z" fill="#fff" stroke="#9fb3c8" stroke-width="3"/><path d="M270 80h16v10h-8v18h-8z" fill="#a9b0b8"/><rect x="290" y="96" width="18" height="10" rx="4" fill="#f27ab0"/><rect x="272" y="140" width="12" height="28" fill="#e6ecf2" stroke="#9fb3c8" stroke-width="2"/>`;
 const hl=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="none" stroke="#1e9a50" stroke-width="4" stroke-dasharray="8 6"/>`;
 if(s===0)o+=`<g transform="translate(212 10)"><circle cx="26" cy="26" r="22" fill="#fff" stroke="#e07a12" stroke-width="4"/><path d="M26 26V12M26 26l10 6" stroke="#1d1b16" stroke-width="3" stroke-linecap="round"/></g><path d="M196 44c-30 0-50 10-62 26" fill="none" stroke="#e07a12" stroke-width="4" stroke-dasharray="6 6"/><path d="M140 62l-8 12 14 0z" fill="#e07a12"/>`+hl(46,50,124,134);
 if(s===1)o+=hl(46,56,124,128);
 if(s===2)o+=hl(170,58,56,96)+`<g transform="translate(173 158)"><rect x="0" y="0" width="50" height="14" rx="7" fill="#fff" stroke="#9fb3c8" stroke-width="2"/><path d="M8 7h32m0 0l-8-6m8 6l-8 6" stroke="#1e9a50" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
 if(s===3)o+=`<path d="M196 112c-24-6-50 0-70 12" fill="none" stroke="#1e9a50" stroke-width="4" stroke-dasharray="6 6"/><path d="M130 116l-8 10 13 1z" fill="#1e9a50"/>`;
 if(s===4)o+=hl(64,48,72,84)+`<path d="M90 140c10 8 26 8 34 0" stroke="#4aa3e8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M98 44v-14m14 14v-14" stroke="#1e9a50" stroke-width="3" stroke-linecap="round"/>`;
 if(s===5)o+=hl(240,74,76,72)+`<g fill="#fff" stroke="#b9d4ea" stroke-width="1.5"><circle cx="266" cy="104" r="6"/><circle cx="280" cy="98" r="7"/><circle cx="294" cy="106" r="5"/></g><g fill="#ffc21a"><path d="M250 64l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/><path d="M306 60l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/></g>`;
 const lb=['bekletme, hemen git','kapağı kaldır, otur','önden arkaya sil','kâğıt klozete','kapağı kapat, sifonu çek','sabunla el yıka'][s];
 return `<svg viewBox="0 0 320 210" class="sc" role="img" aria-label="Tuvalet adımları, adım ${s+1}">${o}<text class="k" x="160" y="204" text-anchor="middle" font-size="15" font-weight="800">${lb}</text></svg>`}
/* ---------- yeni deney sahneleri ---------- */
const TABLE='<rect x="0" y="190" width="320" height="20" fill="#e9dcc3"/>';
const sv=(lbl,o,h=210)=>`<svg viewBox="0 0 320 ${h}" class="sc" role="img" aria-label="${lbl}">${o}</svg>`;
const sparkle=(pts)=>`<g fill="#ffc21a">${pts.map(([x,y])=>`<path d="M${x} ${y-9}l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/>`).join('')}</g>`;
function sMilk(s){
 let o=TABLE+`<ellipse cx="160" cy="140" rx="132" ry="50" fill="#e6ecf2" stroke="#b9c0c8" stroke-width="3"/><ellipse cx="160" cy="136" rx="110" ry="38" fill="${s>=0?'#fffdf6':'#f0f0f0'}"/>`;
 if(s===0)o+=`<g transform="rotate(-35 240 40)"><path d="M220 20l8-14h22l8 14v50h-38z" fill="#fff" stroke="#9fb3c8" stroke-width="2"/><rect x="220" y="34" width="38" height="18" fill="#2f7de1"/></g><path d="M212 74c-6 20-12 36-26 52" stroke="#fffdf6" stroke-width="8" fill="none" stroke-linecap="round"/>`;
 const drops=[['#e23744',146,128],['#2f7de1',172,132],['#ffcc00',158,146],['#2f9e44',178,146]];
 if(s>=1&&s<4)o+=drops.map(([c,x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="${c}"/>`).join('');
 if(s===1)o+=`<path d="M150 40l8 0-2 30h-4z" fill="#e23744"/><rect x="146" y="22" width="16" height="20" rx="4" fill="#fff" stroke="#9fb3c8" stroke-width="2"/><path d="M154 76c-3 6-5 8-5 11a5 5 0 0 0 10 0c0-3-2-5-5-11z" fill="#e23744"/>`;
 if(s===2)o+=`<rect x="240" y="40" width="34" height="70" rx="8" fill="#2f9e44"/><rect x="250" y="26" width="14" height="16" rx="3" fill="#1e7d36"/><text class="k" x="257" y="84" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" style="fill:#fff">SABUN</text><path d="M200 30l50 40" stroke="#f2f2f2" stroke-width="5" stroke-linecap="round"/><ellipse cx="200" cy="30" rx="6" ry="8" fill="#fff" stroke="#c7cdd4" transform="rotate(-50 200 30)"/><ellipse cx="250" cy="70" rx="6" ry="8" fill="#9fe0a8" stroke="#2f9e44" transform="rotate(-50 250 70)"/>`;
 if(s>=3)o+=`<path d="M164 136L214 40" stroke="#f2f2f2" stroke-width="5" stroke-linecap="round"/><ellipse cx="214" cy="40" rx="6" ry="8" fill="#fff" stroke="#c7cdd4" transform="rotate(30 214 40)"/><ellipse cx="164" cy="134" rx="6" ry="8" fill="#9fe0a8" stroke="#2f9e44" transform="rotate(30 164 134)"/>`;
 if(s>=4){const k=s===5?1.25:1;o+=`<g fill="none" stroke-width="7" stroke-linecap="round" transform="translate(160 136) scale(${k}) translate(-160 -136)"><path d="M150 132c-30-10-50 6-70 2" stroke="#e23744"/><path d="M172 132c30-12 46 2 68-6" stroke="#2f7de1"/><path d="M158 146c-10 14-36 12-50 20" stroke="#ffcc00"/><path d="M176 146c16 12 36 6 52 16" stroke="#2f9e44"/><path d="M140 124c-14-12-4-20-24-26" stroke="#7d3fb0"/></g>`+sparkle([[60,60],[262,64]])}
 const lb=['süt','gıda boyası','deterjanlı çubuk','çubuğu değdir','renkler dans ediyor!','dans sürüyor!'][s];
 return sv(`Süt renk dansı, adım ${s+1}`,o+`<text x="160" y="28" text-anchor="middle" font-size="15" font-weight="800">${lb}</text>`)}
function sCloud(s){
 let o=TABLE+`<rect x="100" y="56" width="120" height="134" rx="16" fill="#e6f3ff" fill-opacity=".5" stroke="#8fa6bd" stroke-width="3"/><rect x="94" y="46" width="132" height="12" rx="5" fill="#cfd9e4"/>`;
 o+=`<rect x="103" y="${s===0?110:84}" width="114" height="${s===0?77:103}" rx="12" fill="#4aa3e8" opacity=".35"/>`;
 if(s===0)o+=`<path d="M196 30c-10 10-22 30-28 70" stroke="#4aa3e8" stroke-width="8" fill="none" stroke-linecap="round" opacity=".7"/>`;
 if(s>=1)o+=`<g fill="#fff" stroke="#d8dde3" stroke-width="2"><circle cx="130" cy="82" r="18"/><circle cx="160" cy="70" r="24"/><circle cx="190" cy="82" r="18"/><rect x="112" y="80" width="96" height="16" rx="8"/></g>`;
 if(s>=2)o+=`<path d="M246 120h44l-5 66h-34z" fill="#e6f3ff" stroke="#9fb3c8" stroke-width="2.5"/><path d="M248 140h40l-4 46h-32z" fill="#2f7de1" opacity=".8"/>`;
 if(s===3)o+=`<rect x="152" y="14" width="16" height="24" rx="6" fill="#e23744"/><path d="M156 38h8l-2 14h-4z" fill="#cfe6ff" stroke="#8fa6bd"/><path d="M160 56c-3 6-5 8-5 11a5 5 0 0 0 10 0c0-3-2-5-5-11z" fill="#2f7de1"/><g fill="#2f7de1" opacity=".7"><circle cx="150" cy="72" r="5"/><circle cx="168" cy="66" r="5"/></g>`;
 if(s>=4)o+=`<g fill="#2f7de1" opacity=".75"><circle cx="146" cy="76" r="6"/><circle cx="170" cy="70" r="6"/><circle cx="186" cy="82" r="5"/></g><g stroke="#2f7de1" stroke-width="5" stroke-linecap="round" opacity=".7"><path d="M138 104v26"/><path d="M158 102v40"/><path d="M178 104v30"/><path d="M196 102v18"/><path d="M124 104v14"/></g>`;
 const lb=['su','tıraş köpüğü bulutu','mavi su','damla damla','yağmur yağıyor!'][s];
 return sv(`Bulut kavanozu, adım ${s+1}`,o+`<text x="${s>=2?120:160}" y="28" text-anchor="middle" font-size="15" font-weight="800">${lb}</text>`)}
function sEgg(s){
 const glass=(x,lvl)=>`<path d="M${x} 70h80l-8 120h-64z" fill="#e6f3ff" fill-opacity=".45" stroke="#8fa6bd" stroke-width="3" stroke-linejoin="round"/><path d="M${x+3} ${190-lvl}h74l-6 ${lvl-3}h-62z" fill="#4aa3e8" opacity=".35"/>`;
 const egg=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="16" ry="21" fill="#fff4dc" stroke="#d9c39a" stroke-width="2.5"/><ellipse cx="${x-5}" cy="${y-7}" rx="4" ry="7" fill="#fff" opacity=".8"/>`;
 let o=TABLE+glass(40,100)+glass(200,100);
 if(s>=1)o+=egg(80,166);
 if(s>=2)o+=`<g fill="#fff" stroke="#c7cdd4"><circle cx="230" cy="150" r="2"/><circle cx="246" cy="164" r="2"/><circle cx="256" cy="140" r="2"/><circle cx="238" cy="176" r="2"/><circle cx="262" cy="170" r="2"/></g>`;
 if(s===2)o+=`<g transform="rotate(30 270 40)"><rect x="262" y="10" width="8" height="40" rx="4" fill="#a9b0b8"/><ellipse cx="266" cy="56" rx="12" ry="9" fill="#c7ccd3"/><ellipse cx="266" cy="54" rx="9" ry="5" fill="#fff"/></g>`;
 if(s===3)o+=egg(240,48)+`<path d="M240 74v14m0 0l-6-6m6 6l6-6" stroke="#4a5563" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 if(s>=4)o+=egg(240,100)+sparkle([[200,52],[292,60]]);
 return sv(`Tuzlu suda yumurta, adım ${s+1}`,o+`<text x="80" y="58" text-anchor="middle" font-size="14" font-weight="800">düz su</text><text x="240" y="${s===3?24:58}" text-anchor="middle" font-size="14" font-weight="800">${s>=2?'tuzlu su':'su'}</text>`)}
function sShadow(s){
 const shade=(x,y,sc)=>hand(x,y,sc,-8,0,'#454a52').replace(/#c98a5e|#fde6d6|#e0ab88|#e0a982/g,'#454a52');
 let o=`<rect x="0" y="0" width="320" height="210" fill="#f3efe6"/><rect x="176" y="14" width="136" height="166" rx="6" fill="#fffaf0" stroke="#d9cfb8" stroke-width="3"/><rect x="0" y="186" width="320" height="24" fill="#d9cfb8"/>`;
 const hx=[0,0,124,78,168,0][s],sc=[0,0,.42,.42,.42,0][s],shs=[0,0,.82,1.3,.5,0][s];
 if(s>=1)o+=`<path d="M62 150L180 40L308 30L308 172L180 172z" fill="#ffe066" opacity=".35"/><ellipse cx="244" cy="98" rx="58" ry="66" fill="#fff3a8" opacity=".8"/>`;
 if(s>=2&&s<=4)o+=shade(244,104,shs)+hand(hx,120-(hx-78)*.2,sc,-8,0);
 if(s===5)o+=`<path d="M208 92c14-14 28-10 36 0 8-14 24-20 44-10-14 2-22 10-26 22l14 10-22-2c-10 10-26 10-34-2l-18 6 10-10c-8-4-6-10-4-14z" fill="#454a52"/><circle cx="226" cy="94" r="2.5" fill="#fffaf0"/>`;
 o+=`<g transform="translate(36 160) rotate(-36)"><rect x="0" y="-9" width="40" height="18" rx="5" fill="#3b3b45"/><path d="M40 -12h10l8 -6v36l-8-6h-10z" fill="#5d6670"/>${s>=1?'<ellipse cx="58" cy="0" rx="3" ry="16" fill="#ffe066"/>':''}</g>`;
 if(s===0)o+=`<rect x="0" y="0" width="320" height="210" fill="#1d2a5c" opacity=".45"/>`;
 const lb=['odayı karart','feneri duvara tut','gölge oluştu','fenere yakın: kocaman!','duvara yakın: küçücük','kuş gölgesi'][s];
 return sv(`Gölge oyunu, adım ${s+1}`,o+`<text class="k" x="160" y="203" text-anchor="middle" font-size="15" font-weight="800">${lb}</text>`)}
function sIce(s){
 const cube=(x,y,k,holes)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-24 -8l24-12 24 12v24L0 28l-24-12z" fill="#cfeaff" stroke="#8fc3ea" stroke-width="2.5" stroke-linejoin="round"/><path d="M-24 -8L0 4l24-12M0 4v24" stroke="#8fc3ea" stroke-width="2" fill="none"/>${holes?'<g fill="#9fd0f0"><circle cx="-6" cy="-6" r="3"/><circle cx="6" cy="-10" r="2.5"/><circle cx="2" cy="-2" r="2"/></g>':''}</g>`;
 const plate=x=>`<ellipse cx="${x}" cy="170" rx="66" ry="18" fill="#e6ecf2" stroke="#b9c0c8" stroke-width="3"/>`;
 let o=TABLE+plate(84)+plate(236);
 const melt=s>=3;
 if(melt)o+=`<ellipse cx="84" cy="168" rx="44" ry="10" fill="#4aa3e8" opacity=".4"/><ellipse cx="236" cy="168" rx="22" ry="6" fill="#4aa3e8" opacity=".35"/>`;
 if(s<4)o+=cube(84,148,melt?.75:1,melt);else o+=cube(84,104,.75,1)+`<path d="M84 98V30" stroke="#e23744" stroke-width="2.5"/><path d="M70 100h28" stroke="#e23744" stroke-width="2.5"/>`;
 o+=cube(236,148,melt?.92:1,0);
 if(s>=1&&s<4)o+=`<g fill="#fff" stroke="#c7cdd4"><circle cx="76" cy="132" r="2"/><circle cx="88" cy="128" r="2"/><circle cx="82" cy="138" r="2"/><circle cx="94" cy="136" r="2"/></g>`;
 if(s===1)o+=`<g transform="rotate(150 86 76)"><path d="M78 70c0-8 3-12 8-12s8 4 8 12z" fill="#a9b0b8"/><path d="M78 70h16v26a3 3 0 0 1-3 3H81a3 3 0 0 1-3-3z" fill="#eef1f5" stroke="#a9b0b8" stroke-width="2"/></g>`;
 if(s===2)o+=`<g transform="translate(160 54)"><circle cx="0" cy="0" r="22" fill="#fff" stroke="#e07a12" stroke-width="4"/><path d="M0 0V-13M0 0l9 5" stroke="#1d1b16" stroke-width="3" stroke-linecap="round"/></g><text x="160" y="98" text-anchor="middle" font-size="14" font-weight="800">10 dakika</text>`;
 if(s===4)o+=sparkle([[40,60],[130,56]]);
 return sv(`Buz eritme, adım ${s+1}`,o+`<text x="84" y="${s===4?22:122}" text-anchor="middle" font-size="14" font-weight="800">${s===4?'iple kaldır!':'tuzlu buz'}</text><text x="236" y="122" text-anchor="middle" font-size="14" font-weight="800">tuzsuz buz</text>`)}
function sPepper(s){
 let o=TABLE+`<ellipse cx="160" cy="146" rx="134" ry="46" fill="#e6ecf2" stroke="#b9c0c8" stroke-width="3"/><ellipse cx="160" cy="142" rx="112" ry="34" fill="#4aa3e8" opacity=".4"/>`;
 const pts=[];for(let i=0;i<46;i++){const a=i*2.4,r=(i%7)/7;pts.push([Math.cos(a)*r,Math.sin(a)*r])}
 if(s>=1){const out=s===5;o+=`<g fill="#2b2b2b">${pts.map(([x,y],i)=>{const k=out?.86+.12*((i*37)%10)/10:1;const nx=out?x/Math.hypot(x,y||.01)*k:x,ny=out?y/Math.hypot(x||.01,y)*k:y;return `<circle cx="${160+nx*100}" cy="${142+ny*30}" r="2.2"/>`}).join('')}</g>`}
 if(s===1)o+=`<g transform="rotate(160 160 50)"><path d="M150 40c0-8 4-12 10-12s10 4 10 12z" fill="#3b3b45"/><path d="M150 40h20v28a4 4 0 0 1-4 4h-12a4 4 0 0 1-4-4z" fill="#eef1f5" stroke="#a9b0b8" stroke-width="2"/></g>`;
 const finger=(soap)=>`<rect x="148" y="20" width="24" height="122" rx="12" fill="#f6c9a2" stroke="#c98a5e" stroke-width="3"/><rect x="152" y="118" width="16" height="12" rx="5" fill="#fde6d6" stroke="#e0ab88"/>${soap?'<ellipse cx="160" cy="138" rx="11" ry="6" fill="#9fe0a8" stroke="#2f9e44" stroke-width="1.5"/>':''}`;
 if(s===2||s===4)o+=finger(s===4);
 if(s===3)o+=`<rect x="236" y="40" width="34" height="70" rx="8" fill="#2f9e44"/><rect x="246" y="26" width="14" height="16" rx="3" fill="#1e7d36"/><g transform="translate(-20 -30)">${finger(1)}</g>`;
 if(s===5)o+=finger(1)+sparkle([[40,70],[284,72]]);
 const lb=['su','karabiber serp','parmağı batır','parmağa deterjan','değdir','biberler kaçtı!'][s];
 return sv(`Kaçan karabiber, adım ${s+1}`,o+`<text x="${s===2||s>=4?70:160}" y="30" text-anchor="middle" font-size="15" font-weight="800">${lb}</text>`)}
function sFlower(s){
 const f=[1,1,0,0,.5,1][s],cx=160,cy=s>=3?132:110;
 const pet=(c)=>[0,1,2,3,4,5].map(i=>`<ellipse cx="0" cy="${-(10+24*f)}" rx="${10+4*f}" ry="${5+15*f}" fill="${c[i%c.length]}" stroke="rgba(0,0,0,.15)" stroke-width="1.5" transform="rotate(${i*60})"/>`).join('');
 let o=TABLE;
 if(s>=3)o+=`<ellipse cx="160" cy="150" rx="132" ry="40" fill="#e6ecf2" stroke="#b9c0c8" stroke-width="3"/><ellipse cx="160" cy="146" rx="110" ry="28" fill="#4aa3e8" opacity=".4"/>`;
 else o+=`<rect x="70" y="40" width="180" height="140" rx="6" fill="#fff" stroke="#d8dde3" stroke-width="2" transform="rotate(-3 160 110)"/>`;
 const cols=s===0?['#fff']:['#e23744','#ffcc00','#2f7de1','#d1306f','#2f9e44','#f08a24'];
 o+=`<g transform="translate(${cx} ${cy}) ${s>=3?'scale(1 .8)':''}">${pet(cols)}<circle r="${10+4*f}" fill="${s===0?'#fff':'#ffc21a'}" stroke="rgba(0,0,0,.15)" stroke-width="1.5"/>${f===0?`<g fill="#fff" stroke="#c7cdd4" stroke-width="1.5">${[0,1,2,3,4,5].map(i=>`<path d="M0 0L-9 -16L9 -16z" transform="rotate(${i*60+30})"/>`).join('')}</g>`:''}</g>`;
 if(s===0)o+=`<g transform="translate(236 150) rotate(-30)"><circle cx="-6" cy="14" r="9" fill="none" stroke="#e23744" stroke-width="4"/><circle cx="12" cy="14" r="9" fill="none" stroke="#e23744" stroke-width="4"/><path d="M-2 6L14 -36M8 6L-8 -36" stroke="#8a929c" stroke-width="4" stroke-linecap="round"/></g>`;
 if(s===1)o+=`<g transform="translate(240 70) rotate(40)">${'<rect x="0" y="-5" width="44" height="10" fill="#2f7de1"/><path d="M44 -5l10 5-10 5z" fill="#f2d2a0"/>'}</g>`;
 if(s===5)o+=sparkle([[60,70],[262,66]]);
 const lb=['kâğıttan çiçek kes','boya','yaprakları katla','suya bırak','açılıyor…','kocaman açıldı!'][s];
 return sv(`Suda açan kâğıt çiçek, adım ${s+1}`,o+`<text x="160" y="28" text-anchor="middle" font-size="15" font-weight="800">${lb}</text>`)}

const EXP={
'batan-yuzen':{t:'Batar mı, yüzer mi?',type:'sort',kind:'water',ic:'top',sure:'15 dakika',alan:['Fen: gözlem, tahmin, sınıflandırma','Matematik: sayma','Türkçe: konuşma'],
 q:'Suya bırakınca ne olur?',a:['Yüzer','Batar'],res:['Yüzdü','Battı'],
 mats:['Büyük şeffaf bir kap ya da leğen','Su','Taş, mantar tıpa, metal kaşık, plastik top, yaprak, elma, bozuk para, tahta blok'],
 how:['Kabı yarısına kadar suyla doldur.','Her nesneyi eline al: ağır mı, hafif mi?','Önce tahminini söyle, sonra nesneyi suya yavaşça bırak.','Batanları bir yana, yüzenleri öbür yana ayır.'],
 items:[['tas','Taş',1],['mantar','Mantar tıpa',0],['kasik','Metal kaşık',1],['top','Plastik top',0],['yaprak','Yaprak',0],['elma','Elma',0],['para','Bozuk para',1],['tahta','Tahta blok',0]],
 qq:it=>`${it[1]} suda batar mı, yüzer mi?`,
 why:'Bir şeyin batması ya da yüzmesi yalnızca büyüklüğüne bağlı değildir. Taş, metal kaşık ve bozuk para kendi büyüklüklerine göre ağırdır; su onları taşıyamaz, batarlar. Mantarın, tahtanın, elmanın ve plastik topun içinde hava ya da hafif malzeme vardır; su onları yukarı iter, yüzerler. Elma kocaman olduğu hâlde yüzer, minicik bozuk para ise batar!',
 veli:{sor:['Sence bu neden battı?','Elma büyük ama neden yüzdü?','Batan bir şeyi yüzdürebilir miyiz? Oyun hamurunu top yapıp suya bırakın, sonra kayık şekline getirip yeniden deneyin.','Kaç tanesi battı, kaç tanesi yüzdü? Hangisi daha çok?'],kelime:'batmak, yüzmek, ağır, hafif, su yüzeyi, dip',guv:'Su başında çocuğu bir an bile yalnız bırakmayın. Bozuk para gibi küçük nesneleri ağzına almaması için yakından izleyin. Dökülen suyu hemen silin.'}},
'miknatis':{t:'Mıknatıs çeker mi?',type:'sort',kind:'magnet',ic:'miknatis',sure:'10 dakika',alan:['Fen: gözlem, tahmin, sınıflandırma','Türkçe: konuşma'],
 q:'Mıknatısı yaklaştırınca ne olur?',a:['Çeker','Çekmez'],res:['Çekti','Çekmedi'],
 mats:['Bir mıknatıs (buzdolabı mıknatısı da olur)','Ataş, saç tokası, vida, metal şişe kapağı','Tahta blok, plastik top, alüminyum folyo, silgi'],
 how:['Nesneleri masaya yan yana diz.','Her biri için tahminini söyle.','Mıknatısı nesneye yavaşça yaklaştır.','Çekilenler ve çekilmeyenler diye iki grup yap.'],
 items:[['atas','Ataş',0,'ataşı'],['tahta','Tahta blok',1,'tahta bloğu'],['firkete','Saç tokası',0,'saç tokasını'],['top','Plastik top',1,'plastik topu'],['vida','Demir vida',0,'demir vidayı'],['folyo','Alüminyum folyo',1,'alüminyum folyoyu'],['kapak','Metal şişe kapağı',0,'metal şişe kapağını'],['silgi','Silgi',1,'silgiyi']],
 qq:it=>`Mıknatıs ${it[3]} çeker mi?`,
 why:'Mıknatıs yalnızca içinde demir olan nesneleri çeker. Ataşta, saç tokasında, vidada ve metal şişe kapağında demir var; bu yüzden mıknatısa yapışırlar. Alüminyum folyo da bir metaldir ama içinde demir yoktur, o yüzden çekilmez. Yani her metal mıknatısa yapışmaz!',
 veli:{sor:['Mıknatıs hangilerini çekti? Onların ortak özelliği ne?','Evde mıknatısın yapıştığı başka yerler bulalım mı? (Buzdolabı kapağı, kapı kolu…)','Mıknatıs bir kâğıdın arkasından da çeker mi? Birlikte deneyin.'],kelime:'mıknatıs, çekmek, yapışmak, demir, metal',guv:'Ataş gibi küçük parçalar ve küçük, güçlü mıknatıslar yutulursa çok tehlikelidir; bu tür mıknatısları çocukların ulaşamayacağı yerde saklayın. Mıknatısı telefon, tablet ve banka kartlarına yaklaştırmayın.'}},
'cozunme':{t:'Suda kaybolur mu?',type:'sort',kind:'glass',ic:'seker',sure:'15 dakika',alan:['Fen: gözlem, tahmin, deney yapma','Türkçe: konuşma'],
 q:'Suya koyup karıştırınca kaybolur mu?',a:['Kaybolur','Kaybolmaz'],res:['Kayboldu','Kaybolmadı'],
 mats:['6 şeffaf bardak ve ılık su','Bir kaşık','Küp şeker, tuz, gıda boyası, kum, çakıl taşı, pirinç'],
 how:['Bardakları suyla doldur.','Her bardağa bir malzeme koy.','Kaşıkla karıştır ve bir dakika bekle.','Bardaklara yandan bak: ne gördün?'],
 items:[['seker','Küp şeker',0],['kum','Kum',1],['tuz','Tuz',0],['tas','Çakıl taşı',1],['boya','Gıda boyası',0],['pirinc','Pirinç',1]],
 qq:it=>`${it[1]} suda kaybolur mu?`,
 why:'Şeker, tuz ve boya suyun içinde minicik parçalara ayrılıp suya karışır. Buna çözünme denir. Aslında yok olmazlar: şekerli su tatlı, tuzlu su tuzlu olur, boya da suyu renklendirir. Kum, çakıl taşı ve pirinç ise suya karışmaz, bardağın dibine çöker.',
 veli:{sor:['Şeker nereye gitti? Görünmüyor ama hâlâ orada mı? Nasıl anlarız?','Ilık suda mı, soğuk suda mı daha çabuk kaybolur? Birlikte deneyin.','Karıştırınca mı, karıştırmadan mı daha çabuk?'],kelime:'çözünmek, karışmak, dibe çökmek, berrak, bulanık',guv:'Tadına bakmak isterseniz yalnızca şekerli ve tuzlu suyu, bir yetişkinle ve azıcık tadın. Gıda boyası leke yapar; önlük giydirin. Kumu ve pirinci ağza almamasına dikkat edin.',not:'Çocuklar buna çoğu zaman "eridi" der. Doğru sözcük "çözündü"dür: erime, buzun ısıyla suya dönüşmesi gibi başka bir olaydır. Çocuğu düzeltmek yerine sözcüğü kendi konuşmanızda kullanın.'}},
'yuruyen-su':{t:'Yürüyen su',type:'step',ic:'bardak',sure:'Hazırlık 10 dakika, izleme birkaç saat',alan:['Fen: gözlem, tahmin, deney yapma','Sanat: renk karışımı','Sosyal: zamanı algılama'],
 mats:['3 şeffaf bardak','Su','Sarı ve mavi gıda boyası','2 kâğıt havlu'],
 steps:['Üç şeffaf bardağı yan yana diz.','Kenardaki iki bardağa su doldur. Ortadaki boş kalsın.','Bir bardağa sarı, diğerine mavi gıda boyası damlat ve karıştır.','İki kâğıt havluyu uzunlamasına katla. Birer ucunu dolu bardaklara, öbür uçlarını ortadaki boş bardağa koy.','Bekle ve izle! Renkli su kâğıt havluya tırmanıyor ve yavaş yavaş yürüyor.','Birkaç saat sonra ortadaki bardakta yeşil su birikir!'],
 pi:5,pq:'Sence ortadaki boş bardakta ne olacak?',po:['Boş kalacak','Yeşil su dolacak','Sarı su dolacak'],pa:1,scene:sWater,
 why:'Kâğıt havlunun içinde gözle göremediğimiz minicik boşluklar vardır. Su bu boşluklara tutunarak yukarı tırmanır ve havlu boyunca yürür. Sarı ve mavi su ortadaki bardakta buluşunca karışır ve yeşil olur. Bitkiler de suyu köklerinden yapraklarına buna benzer bir yolla taşır.',
 veli:{sor:['Su yukarı nasıl çıktı?','Kırmızı ile sarıyı denesek ortada hangi renk olur?','Bardaklara her saat bakın: ne değişti? Resmini çizin.'],kelime:'emmek, ıslanmak, tırmanmak, karışmak',guv:'Gıda boyası leke yapar; masaya gazete serin. Bardakları devrilmeyecek bir yere koyun. Tam karışım birkaç saat sürer; bir gece bırakırsanız sonuç daha belirgin olur.'}},
'fasulye':{t:'Fasulye çimlendirme',type:'step',ic:'filiz',sure:'Hazırlık 10 dakika, gözlem 1 hafta',alan:['Fen: gözlem, tahmin','Sosyal: zamanı algılama ve sıralama','Matematik: gün sayma'],
 mats:['Şeffaf bir kavanoz ya da bardak','Pamuk ya da peçete','2–3 kuru fasulye tanesi','Su'],
 steps:['Kavanozun içine pamuk ya da peçete yerleştir.','Fasulyeyi cam ile pamuğun arasına koy. Dışarıdan görebilmelisin.','Pamuğu ıslat. Çok değil, nemli olsun yeter.','Kavanozu ışık alan bir yere koy. Her gün pamuğun nemli olup olmadığına bak.','2–3 gün sonra fasulyeden ilk önce kök çıkar ve aşağı doğru uzar.','5–7 gün sonra gövde yukarı uzar, ilk yapraklar açılır!'],
 pi:4,pq:'Fasulyeden ilk önce ne çıkacak?',po:['Kök (aşağı doğru)','Yaprak (yukarı doğru)','Çiçek'],pa:0,scene:sBean,
 why:'Fasulyenin içinde minik bir bitki ve onun besini saklıdır. Su ve sıcaklık bulunca uyanır. Önce kök çıkar ve aşağı uzanır, çünkü bitkinin önce su içmesi gerekir. Sonra gövde ışığa doğru yukarı uzar ve yapraklar açılır. Yapraklar güneş ışığıyla bitkiye besin yapar.',
 veli:{sor:['Bugün fasulyede ne değişti?','Kök neden aşağı, gövde neden yukarı uzuyor?','Bir kavanozu karanlık bir dolaba koysak ne olur? İki kavanozla karşılaştırın.'],kelime:'tohum, kök, gövde, yaprak, filizlenmek',guv:'Kuru fasulye taneleri küçük çocukların burnuna ya da kulağına kaçabilir; tohumlarla çalışırken yanında olun.',not:'Her gün aynı saatte bakıp gördüğünü çizmesini isteyin. Hafta sonunda resimleri günlere göre sıraya dizin: bu, programın Sosyal alanındaki zamanı algılama ve sıralama becerisini de destekler.'}},
'balon':{t:'Kendi kendine şişen balon',type:'step',ic:'balon',sure:'10 dakika',alan:['Fen: tahmin, deney yapma, çıkarım','Türkçe: konuşma'],
 mats:['Boş, küçük bir plastik şişe','Yarım çay bardağı sirke','2 tatlı kaşığı karbonat','Bir balon ve küçük bir huni'],
 steps:['Şişeye sirke koy. Bunu bir yetişkinle yap.','Huni yardımıyla balonun içine karbonat koy.','Balonun ağzını şişenin ağzına geçir. Karbonat balonun içinde kalsın, şişeye dökülmesin.','Hazır mısın? Balonu yukarı kaldır, karbonat sirkeye dökülsün.','Fokur fokur köpürüyor ve balon kendiliğinden şişiyor!'],
 pi:4,pq:'Sence balona ne olacak?',po:['Kendi kendine şişecek','Patlayacak','Hiçbir şey olmayacak'],pa:0,scene:sBalloon,
 why:'Sirke ile karbonat karşılaşınca karbondioksit adında bir gaz oluşur. Köpükler o gazın kabarcıklarıdır. Gaz yer kaplar; şişede yer kalmayınca balona dolar ve onu şişirir. Gazı göremeyiz ama balonun şiştiğini görerek orada olduğunu anlarız.',
 veli:{sor:['Balonu kim şişirdi?','Daha çok karbonat koysak ne olur?','Köpükler nereden geldi?'],kelime:'gaz, köpük, kabarcık, şişmek',guv:'Sirkeyi ve karbonatı yetişkin hazırlasın; çocuk izlesin ve balonu kaldırsın. Sirke göze kaçarsa bol suyla yıkayın. Lateks alerjisi varsa lateks olmayan balon kullanın. Patlayan balon parçalarını hemen toplayın; küçük çocuklar için boğulma tehlikesi vardır.'}}
};
const EORD=['batan-yuzen','miknatis','cozunme','isik','emer','ruzgar','gunes','yuvarlan','yuruyen-su','fasulye','balon','sut-renk','bulut','yumurta','golge','buz','biber','cicek'];
const HW={t:'El yıkama',scene:sHands,mats:['Su','Sabun','Temiz bir havlu'],count:{s:2,n:20},whyH:'Neden yıkarız?',
 steps:['Musluğu aç, ellerini suyla ıslat.','Sabunu al, ellerini köpürt.','Avuç içlerini, parmak aralarını, tırnaklarını ve el sırtını ov. Yirmiye kadar say!','Köpükleri bol suyla durula.','Temiz bir havluyla ellerini kurula.','Tertemiz oldu! Musluğu kapatmayı unutma.'],
 why:'Ellerimizde gözle göremediğimiz mikroplar vardır. Sabun mikropları ellerimizden ayırır, su da onları yıkayıp götürür. Bu yüzden yemekten önce, tuvaletten sonra ve dışarıdan gelince ellerimizi yıkarız.'};
Object.assign(EXP,{
'isik':{t:'Işık geçer mi?',type:'sort',kind:'light',ic:'fener',sure:'10 dakika',alan:['Fen: gözlem, tahmin, sınıflandırma','Türkçe: kelime dağarcığı'],
 q:'El fenerini tutunca ışık içinden geçer mi?',a:['Geçer','Geçmez'],res:['Işık geçti','Işık geçmedi'],
 mats:['Bir el feneri (telefonun ışığı da olur)','Beyaz bir duvar','Cam bardak, şeffaf poşet, pencere camı','Tahta blok, kitap, alüminyum folyo'],
 how:['Odayı biraz karart.','Feneri duvara doğru tut.','Nesneleri tek tek fenerle duvarın arasına koy.','Duvara bak: ışık geçiyor mu, yoksa gölge mi oluşuyor?'],
 items:[['camb','Cam bardak',0,'cam bardağın'],['tahta','Tahta blok',1,'tahta bloğun'],['poset','Şeffaf poşet',0,'şeffaf poşetin'],['kitap','Kitap',1,'kitabın'],['pencere','Pencere camı',0,'pencere camının'],['folyo','Alüminyum folyo',1,'alüminyum folyonun']],
 qq:it=>`Işık ${it[3]} içinden geçer mi?`,
 why:'Işık bazı maddelerin içinden geçebilir. Cam ve şeffaf plastik ışığı geçirir; bunlara saydam denir. Tahta, kitap ve folyo ışığı geçirmez. Işık onların arkasına ulaşamaz ve orada gölge oluşur.',
 veli:{sor:['Hangisinin arkasına tutunca duvar aydınlandı?','Gölge neden oluştu?','Evde ışık geçiren başka şeyler bulalım mı? Tül perde, yağlı kâğıt, su dolu bardak…'],kelime:'ışık, gölge, saydam, el feneri, geçirmek',guv:'El fenerini ya da telefonun ışığını kimsenin gözüne tutmayın. Cam eşyaları yetişkin tutsun; düşerse kırılabilir.'}},
'emer':{t:'Su emer mi?',type:'sort',kind:'absorb',ic:'sunger',sure:'10 dakika',alan:['Fen: gözlem, tahmin, sınıflandırma','Matematik: karşılaştırma'],
 q:'Üstüne su damlatınca suyu emer mi?',a:['Emer','Emmez'],res:['Emdi','Emmedi'],
 mats:['Bir tepsi ve bir damlalık ya da kaşık','Su','Sünger, havlu, pamuk, kâğıt havlu','Metal kaşık, plastik top, alüminyum folyo'],
 how:['Nesneleri tepsiye diz.','Her birinin üstüne birkaç damla su damlat.','Su kayboldu mu, yoksa damla olarak üstünde mi duruyor?','Emenleri ve emmeyenleri iki gruba ayır.'],
 items:[['sunger','Sünger',0],['kasik','Metal kaşık',1],['havlu','Havlu',0],['top','Plastik top',1],['pamuk','Pamuk',0],['folyo','Alüminyum folyo',1],['kagith','Kâğıt havlu',0]],
 qq:it=>`${it[1]} suyu emer mi?`,
 why:'Sünger, havlu, pamuk ve kâğıt havlunun içinde minicik boşluklar vardır. Su bu boşluklara dolar; buna emmek denir. Metal, plastik ve folyonun içinde böyle boşluklar yoktur. Su üstlerinde damla olarak kalır ya da akıp gider. Yağmurluklar bu yüzden su geçirmeyen malzemeden yapılır.',
 veli:{sor:['Su nereye gitti?','Islak süngeri sıkınca ne oluyor?','Dökülen suyu silmek için hangisini seçerdin? Neden?'],kelime:'emmek, ıslak, kuru, damla, sünger',guv:'Dökülen suyu hemen silin; ıslak zemin kaygan olur. Küçük pamuk parçalarını ağza almamasına dikkat edin.'}},
'ruzgar':{t:'Rüzgârla uçar mı?',type:'sort',kind:'wind',ic:'tuy',sure:'10 dakika',alan:['Fen: gözlem, tahmin, sınıflandırma','Hareket ve Sağlık: nefes kontrolü'],
 q:'Üfleyince ya da yelpazeyle sallayınca uçar mı?',a:['Uçar','Uçmaz'],res:['Uçtu','Uçmadı'],
 mats:['Bir yelpaze, karton ya da pipet','Tüy, peçete, kuru yaprak','Taş, elma, metal kaşık'],
 how:['Nesneleri masanın bir kenarına diz.','Her biri için tahminini söyle.','Yelpazeyle ya da üfleyerek rüzgâr yap.','Uçanları ve uçmayanları iki gruba ayır.'],
 items:[['tuy','Tüy',0],['tas','Taş',1],['pecete','Peçete',0],['elma','Elma',1],['yaprak','Kuru yaprak',0],['kasik','Metal kaşık',1]],
 qq:it=>`${it[1]} rüzgârla uçar mı?`,
 why:'Rüzgâr, havanın hareket etmesidir. Hareket eden hava hafif ve geniş şeyleri iter ve uçurur: tüy, peçete, kuru yaprak. Taş, elma ve kaşık ağırdır; hava onları yerinden oynatamaz. Uçurtmalar da havanın itmesiyle gökyüzünde kalır.',
 veli:{sor:['Hangisi en uzağa uçtu?','Daha güçlü üflersek taş uçar mı?','Rüzgârı göremiyoruz ama var olduğunu nasıl anlıyoruz? Ağaçlara, çamaşırlara bakın.'],kelime:'rüzgâr, hava, üflemek, hafif, ağır',guv:'Üflerken başı dönen çocuk biraz dinlensin. Elektrikli vantilatör kullanacaksanız parmaklarını yaklaştırmamasına dikkat edin.'}},
'gunes':{t:'Güneşte erir mi?',type:'sort',kind:'melt',ic:'buz',sure:'Hazırlık 5 dakika, bekleme 30 dakika',alan:['Fen: gözlem, tahmin, deney yapma','Sosyal: zamanı algılama'],
 q:'Güneşli bir yerde bekleyince erir mi?',a:['Erir','Erimez'],res:['Eridi','Erimedi'],
 mats:['Güneş alan bir pencere önü ya da balkon','Küçük tabaklar','Buz küpü, bir parça çikolata, bir parça tereyağı','Taş, metal kaşık, tahta blok'],
 how:['Her nesneyi ayrı bir tabağa koy.','Tabakları güneşli bir yere diz.','Yarım saat bekle; arada bir bak.','Erimiş olanları ve aynı kalanları say.'],
 items:[['buz','Buz küpü',0],['tas','Taş',1],['cikolata','Çikolata',0],['kasik','Metal kaşık',1],['tereyagi','Tereyağı',0],['tahta','Tahta blok',1]],
 qq:it=>`${it[1]} güneşte erir mi?`,
 why:'Güneş ışığı nesneleri ısıtır. Buz, çikolata ve tereyağı ısınınca yumuşar ve akmaya başlar; buna erime denir. Taş, metal kaşık ve tahta da ısınır ama erimez; onları eritmek için çok çok yüksek bir sıcaklık gerekir. Eriyen buzu dondurucuya koyarsak yeniden donar!',
 veli:{sor:['Hangisi en önce eridi?','Gölgede bıraksak daha mı çabuk, daha mı yavaş erirdi? İki tabakla deneyin.','Eriyen çikolatayı buzdolabına koyunca ne oldu?'],kelime:'erimek, donmak, sıcak, soğuk, güneş',guv:'Güneşte ısınan metal ve taş eli yakabilir; dokunmadan önce siz kontrol edin. Güneşe doğrudan bakmamasını söyleyin.',not:'Suda kaybolan şeker için "eridi" değil "çözündü" deriz; erime ise ısınınca olur. Bu iki deneyi arka arkaya yaparak farkı gösterebilirsiniz.'}},
'yuvarlan':{t:'Yuvarlanır mı?',type:'sort',kind:'ramp',ic:'portakal',sure:'10 dakika',alan:['Fen: gözlem, tahmin, sınıflandırma','Matematik: şekiller'],
 q:'Eğik bir yüzeye koyunca yuvarlanır mı?',a:['Yuvarlanır','Yuvarlanmaz'],res:['Yuvarlandı','Yuvarlanmadı'],
 mats:['Bir tahta ya da kalın karton, birkaç kitap','Top, portakal, kalem','Tahta blok, kitap, silgi'],
 how:['Tahtanın bir ucunu kitapların üstüne koyarak eğik bir yol yap.','Nesneleri tek tek yolun en üstüne koy.','Bırak ve izle: yuvarlanıyor mu?','Yuvarlananları ve yuvarlanmayanları iki gruba ayır.'],
 items:[['top','Top',0],['tahta','Tahta blok',1],['portakal','Portakal',0],['kitap','Kitap',1],['kalem','Boya kalemi',0],['silgi','Silgi',1]],
 qq:it=>`${it[1]} yuvarlanır mı?`,
 why:'Yuvarlak nesnelerin köşesi yoktur; eğik bir yolda dönerek aşağı inerler. Top, portakal ve kalem böyledir. Tahta blok, kitap ve silginin düz yüzleri ve köşeleri vardır; dönemezler, yerlerinde dururlar ya da biraz kayarlar. Arabaların tekerlekleri de bu yüzden yuvarlaktır.',
 veli:{sor:['Hangisi en hızlı indi?','Yolu daha dik yaparsak ne olur?','Evde yuvarlanan başka neler var? Hangi şekle benziyorlar?'],kelime:'yuvarlanmak, kaymak, eğik, düz, köşe',guv:'Yolu masanın kenarına değil yere kurun; yuvarlanan nesneler düşüp kırılmasın.'}},
'sut-renk':{t:'Süt renk dansı',type:'step',ic:'sutrenk',sure:'10 dakika',alan:['Fen: gözlem, tahmin, deney yapma','Sanat: renkler'],
 mats:['Bir derin tabak','Biraz süt (tam yağlı daha iyi olur)','Birkaç renk gıda boyası','Bulaşık deterjanı ve bir kulak çubuğu'],
 steps:['Bir tabağa biraz süt dök.','Sütün ortasına farklı renklerde birkaç damla gıda boyası damlat.','Bir kulak çubuğunun ucunu bulaşık deterjanına batır.','Hazır mısın? Çubuğu sütün ortasına, renklerin yanına değdir.','Renkler kaçışıyor ve dans ediyor!','Çubuğu kaldırıp yeniden değdir. Dans sürüyor!'],
 pi:4,pq:'Deterjanlı çubuğu değdirince renklere ne olacak?',po:['Kaçışıp dans edecek','Hiçbir şey olmayacak','Süt kararacak'],pa:0,scene:sMilk,
 why:'Sütün içinde yağ vardır. Deterjan yağa tutunmak için sütün içinde hızla hareket eder. Bu hareket sütün yüzünü iter; renkler de onunla birlikte kaçışır ve döner. Bulaşık deterjanı tabaklardaki yağı da benzer bir yolla temizler.',
 veli:{sor:['Renkler neden kaçtı?','Süt yerine suyla denesek de olur mu? Birlikte deneyin.','Hangi renk en hızlı kaçtı?'],kelime:'yağ, deterjan, damla, kaçışmak, karışmak',guv:'Deterjanı siz kullanın; çocuğun ağzına ya da gözüne değmesin. Deneyden sonra sütü içmeyin, dökün.'}},
'bulut':{t:'Bulut kavanozu',type:'step',ic:'bulut',sure:'15 dakika',alan:['Fen: gözlem, tahmin, deney yapma','Sosyal: hava durumu'],
 mats:['Şeffaf bir kavanoz ya da büyük bardak','Su','Tıraş köpüğü','Mavi gıda boyası, küçük bir bardak ve bir damlalık'],
 steps:['Kavanozu dörtte üçüne kadar suyla doldur.','Suyun üstüne tıraş köpüğünden bir bulut yap.','Küçük bir bardakta suyu mavi boyayla karıştır.','Mavi suyu damlalıkla bulutun üstüne damla damla dök.','Bulut ağırlaşınca mavi damlalar aşağı süzülür. Yağmur yağıyor!'],
 pi:4,pq:'Bulut çok ıslanınca ne olacak?',po:['Mavi yağmur yağacak','Bulut uçup gidecek','Hiçbir şey olmayacak'],pa:0,scene:sCloud,
 why:'Gökyüzündeki bulutlar minicik su damlacıklarından oluşur. Damlacıklar birleşip büyüdükçe ağırlaşır. Bulut onları artık taşıyamayınca damlalar yağmur olup yere düşer. Kavanozdaki köpük de suyla dolup ağırlaşınca mavi suyu aşağı bırakır.',
 veli:{sor:['Yağmur neden yağdı?','Bugün gökyüzündeki bulutlar nasıl? Yağmur yağar mı dersin?','Daha az damlatsak yağmur yağar mıydı?'],kelime:'bulut, yağmur, damla, ağır, süzülmek',guv:'Tıraş köpüğü göze kaçarsa bol suyla yıkayın; çocuk köpüğü ağzına almasın. Cam kavanoz yerine plastik bir kap kullanabilirsiniz.'}},
'yumurta':{t:'Tuzlu suda yüzen yumurta',type:'step',ic:'yumurta',sure:'10 dakika',alan:['Fen: tahmin, deney yapma, karşılaştırma','Matematik: sayma'],
 mats:['İki büyük şeffaf bardak','Su','Çiğ bir yumurta','Tuz ve bir kaşık'],
 steps:['İki bardağa su doldur.','Birinci bardağa yumurtayı yavaşça bırak. Battı!','İkinci bardağa beş altı kaşık tuz koy ve iyice karıştır.','Yumurtayı tuzlu suya yavaşça bırak.','Yumurta yüzüyor!'],
 pi:4,pq:'Yumurtayı tuzlu suya koyunca ne olacak?',po:['Yüzecek','Batacak'],pa:0,scene:sEgg,
 why:'Tuz suya karışınca su daha ağır olur ve yumurtayı daha güçlü yukarı iter. Düz suda batan yumurta, tuzlu suda yüzer. Denizde yüzmek bu yüzden havuzda yüzmekten biraz daha kolaydır.',
 veli:{sor:['Yumurta neden yüzdü?','Tuzu kaşık kaşık eklerken yumurta ne zaman yükselmeye başladı? Sayın.','Tuzlu suya başka neler koysak yüzer?'],kelime:'tuzlu, batmak, yüzmek, karıştırmak',guv:'Çiğ yumurtaya dokunduktan sonra elleri sabunla yıkayın. Yumurta kırılırsa hemen temizleyin.'}},
'golge':{t:'Gölge oyunu',type:'step',ic:'fener',sure:'15 dakika',alan:['Fen: gözlem, tahmin','Sanat: drama','Hareket ve Sağlık: ince motor'],
 mats:['Bir el feneri','Açık renkli bir duvar','Eller ya da küçük oyuncaklar'],
 steps:['Odayı biraz karart.','El fenerini duvara doğru tut.','Elini fenerle duvarın arasına koy. Duvarda gölge oluştu!','Elini fenere yaklaştır. Gölge kocaman oldu!','Elini duvara yaklaştır. Gölge küçüldü!','Ellerinle kuş, tavşan gölgeleri yap!'],
 pi:3,pq:'Elini fenere yaklaştırınca gölge ne olacak?',po:['Büyüyecek','Küçülecek','Kaybolacak'],pa:0,scene:sShadow,
 why:'Işık dümdüz ilerler. Önüne ışık geçirmeyen bir şey gelince arkasında ışığın ulaşamadığı karanlık bir yer kalır: bu gölgedir. Elimiz fenere yaklaşınca ışığın daha çoğunu kapatır ve gölge büyür. Duvara yaklaşınca daha azını kapatır ve gölge küçülür.',
 veli:{sor:['Gölgeyi nasıl büyüttün?','Gölgenin rengi neden hep koyu?','Gün içinde dışarıda kendi gölgenize bakın: sabah ve öğlen aynı mı?'],kelime:'gölge, ışık, büyümek, küçülmek, karanlık',guv:'Feneri gözlere tutmayın. Karanlık odada takılıp düşmemek için yerdeki oyuncakları toplayın.'}},
'buz':{t:'Buz nerede çabuk erir?',type:'step',ic:'buz',sure:'Hazırlık 5 dakika, bekleme 10 dakika',alan:['Fen: tahmin, deney yapma, karşılaştırma','Sosyal: mevsimler'],
 mats:['İki küçük tabak','İki buz küpü','Tuz','Bir parça ip'],
 steps:['İki tabağa birer buz küpü koy.','Birinci buzun üstüne bir tutam tuz serp. İkinci buza hiçbir şey koyma.','Bekle ve izle. On dakika sonra iki buza da bak.','Tuzlu buz daha çabuk eriyor ve üstünde oyuklar açılıyor!','Tuzlu buzun üstüne bir ip koy, biraz daha tuz serp ve bir dakika bekle. İple buzu kaldırabilirsin!'],
 pi:3,pq:'Sence hangisi daha çabuk erir?',po:['Tuzlu buz','Tuzsuz buz','İkisi aynı'],pa:0,scene:sIce,
 why:'Tuz, buzun erimesini hızlandırır. Kışın yollara bu yüzden tuz dökülür; buzlar erir ve yollar kaymaz. İple kaldırma oyununda tuz buzun yüzünü biraz eritir, sonra bu su ipin çevresinde yeniden donar ve ipi yakalar.',
 veli:{sor:['Hangisi daha çabuk eridi? Nasıl anladın?','Kışın yollara neden tuz dökülür?','Şeker serpsek de aynısı olur mu? Deneyin.'],kelime:'buz, erimek, tuz, donmak, kış',guv:'Buzu uzun süre elde tutmayın; eli üşütür. Tuzlu ellerle gözlere dokunmayın; deneyden sonra elleri yıkayın.'}},
'biber':{t:'Kaçan karabiber',type:'step',ic:'biber',sure:'5 dakika',alan:['Fen: gözlem, tahmin, deney yapma','Sağlık: el yıkamanın önemi'],
 mats:['Bir tabak su','Karabiber','Bulaşık deterjanı ya da sıvı sabun'],
 steps:['Bir tabağa su doldur.','Suyun üstüne karabiber serp. Biberler suyun yüzünde durur.','Parmağını suya batır. Bir şey oldu mu? Hayır!','Parmağının ucuna biraz deterjan sür.','Deterjanlı parmağını suyun ortasına değdir.','Biberler hızla kenarlara kaçıyor!'],
 pi:5,pq:'Deterjanlı parmağı değdirince biberlere ne olacak?',po:['Kenarlara kaçacak','Dibe batacak','Parmağa yapışacak'],pa:0,scene:sPepper,
 why:'Suyun yüzü ince bir zar gibi gergindir ve biberleri taşır. Deterjan bu zarı ortadan zayıflatır. Kenardaki gergin su biberleri kendine doğru çeker; biberler de hızla kenarlara kaçar. Sabunla el yıkarken de sabun mikropları ve kiri ellerimizden uzaklaştırır.',
 veli:{sor:['Biberler neden kaçtı?','Sabunsuz parmakla neden kaçmadı?','Bu deney sana el yıkamayı hatırlattı mı?'],kelime:'yüzey, kaçmak, sabun, deterjan',guv:'Biber göze kaçabilir; serpme işini siz yapın. Biberli parmakla gözlere dokunmasın; deneyden sonra elleri yıkayın.'}},
'cicek':{t:'Suda açan kâğıt çiçek',type:'step',ic:'cicek',sure:'20 dakika',alan:['Fen: gözlem, tahmin','Sanat: kesme, boyama, katlama'],
 mats:['İnce bir kâğıt (fotokopi kâğıdı)','Boya kalemleri','Çocuk makası','Bir tabak su'],
 steps:['Kâğıda bir çiçek çiz ve kes. Makası bir büyüğünle kullan.','Çiçeğini boya kalemleriyle boya.','Yapraklarını tek tek ortaya doğru katla.','Bir tabağa su koy ve katlanmış çiçeği suyun üstüne bırak.','Bak! Yapraklar yavaş yavaş açılıyor.','Çiçek kocaman açıldı!'],
 pi:4,pq:'Katlanmış çiçeği suya bırakınca ne olacak?',po:['Yaprakları açılacak','Batacak','Hiçbir şey olmayacak'],pa:0,scene:sFlower,
 why:'Kâğıt çok ince liflerden yapılır. Su bu liflerin arasına girer ve lifler şişer. Katlanan yerler şişerek düzleşir, yapraklar da açılır. Yürüyen su deneyinde olduğu gibi su kâğıdın içinde yol alır.',
 veli:{sor:['Yapraklar neden açıldı?','Kalın kartonla yapsak da açılır mı?','Hangi çiçek daha hızlı açıldı: büyük mü, küçük mü?'],kelime:'katlamak, açılmak, ıslanmak, lif',guv:'Makası siz kullanın ya da ucu küt çocuk makası verin. İnce kâğıt daha iyi sonuç verir.'}}
});
/* diş fırçalama ve tuvalet: adım adım */
const TB={t:'Diş fırçalama',scene:sTeeth,mats:['Yumuşak, küçük başlı bir çocuk diş fırçası','Florürlü diş macunu (bezelye tanesi kadar)','Bir bardak su','Bir büyüğün yardımı'],whyH:'Neden fırçalarız?',
 steps:['Diş fırçanı suyla ıslat. Üstüne bezelye tanesi kadar diş macunu koy.','Fırçayı dişlerine eğik tut. Üstteki dişlerin dış yüzünü küçük daireler çizerek fırçala.','Alttaki dişlerin dış yüzünü de küçük dairelerle fırçala.','Dişlerinin iç yüzlerini fırçala. Ön dişlerin arkasını unutma!','Çiğneme yüzlerini ileri geri fırçala.','Dilini de nazikçe fırçala. Hepsi iki dakika sürsün!','Macunu tükür ve fırçanı yıka. Sabah kahvaltıdan sonra ve akşam yatmadan önce fırçalamayı unutma!'],
 why:'Ağzımızda gözle göremediğimiz mikroplar vardır. Şekerli yiyeceklerden sonra bu mikroplar dişlerimize zarar verir ve dişler çürüyebilir. Fırçalamak mikropları ve yemek artıklarını temizler. Diş macunundaki florür dişlerimizi güçlendirir.'};
const TW={t:'Tuvalet',scene:sToilet,mats:['Tuvalet kâğıdı','Sabun ve su','Temiz bir havlu','Gerekirse küçük bir basamak'],whyH:'Neden önemli?',
 steps:['Çişin ya da kakan gelince bekletme. Hemen tuvalete git.','Klozetin kapağını kaldır ve otur.','İşin bitince tuvalet kâğıdıyla önden arkaya doğru sil.','Kullandığın kâğıdı klozetin içine at.','Kapağı kapat ve sifonu çek.','Ellerini sabunla yıka ve kurula. Aferin, kendi kendine başardın!'],
 why:'Çişimizi ya da kakamızı tutmak karnımızı ağrıtabilir. Önden arkaya silmek mikropların bulaşmasını önler. Sifonu kapak kapalıyken çekmek mikropların havaya yayılmasını azaltır. Tuvaletten sonra ellerimizi yıkayınca mikroplar ellerimizden temizlenir.'};
/* v8: deprem adımları (Güvenlik bölümünde) */
function sDeprem(s){
 const SK='#f7cba4',SKD='#e9ac80',HR='#5b3417',SH='#ff9f1c',SHD='#e5820a',PN='#3d6fd6',PND='#2c55ad',SO='#e23744';
 /* baş: yüz sağa bakar; d=yüz ifadesi ('ok' gülümser, 'kapali' gözler kapalı) */
 const head=(x,y,r,d,hair=HR)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${SK}"/>
  <path d="M${x+r*.55} ${y-r*.85}C${x+r*.1} ${y-r*1.25} ${x-r*1.05} ${y-r*1.1} ${x-r*1.08} ${y-r*.1}C${x-r*1.1} ${y+r*.45} ${x-r*.85} ${y+r*.8} ${x-r*.55} ${y+r*.9}C${x-r*.5} ${y+r*.4} ${x-r*.25} ${y-r*.1} ${x+r*.05} ${y-r*.35}C${x+r*.35} ${y-r*.5} ${x+r*.7} ${y-r*.45} ${x+r*.95} ${y-r*.3}C${x+r*.95} ${y-r*.55} ${x+r*.8} ${y-r*.75} ${x+r*.55} ${y-r*.85}z" fill="${hair}"/>
  <circle cx="${x-r*.18}" cy="${y+r*.12}" r="${r*.2}" fill="${SKD}"/>
  ${d==='kapali'?`<path d="M${x+r*.38} ${y+r*.08}q${r*.16} ${r*.14} ${r*.32} 0" fill="none" stroke="#3a2a20" stroke-width="${r*.1}" stroke-linecap="round"/>`
   :`<ellipse cx="${x+r*.52}" cy="${y+r*.05}" rx="${r*.11}" ry="${r*.15}" fill="#2a2320"/><circle cx="${x+r*.55}" cy="${y}" r="${r*.04}" fill="#fff"/>`}
  <circle cx="${x+r*.42}" cy="${y+r*.42}" r="${r*.14}" fill="#f59aa0" opacity=".75"/>
  <path d="M${x+r*.62} ${y+r*.5}q${r*.17} ${r*.12} ${r*.3} -${r*.04}" fill="none" stroke="#a24b2a" stroke-width="${r*.09}" stroke-linecap="round"/>`;
 const limb=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const shoe=(x,y,rot=0)=>`<ellipse cx="${x}" cy="${y}" rx="6.5" ry="3.6" fill="${SO}" transform="rotate(${rot} ${x} ${y})"/>`;
 /* duruşlar: ayaklar y=0, çocuk sağa bakar */
 const P={
  ayakta:()=>`${limb('M-2 -19v15',PND,7)}${limb('M-2 -10v6',SKD,5.5)}${shoe(1,-2.5)}
   ${limb('M2 -19v15',PN,7)}${limb('M2 -10v6',SK,5.5)}${shoe(5,-2)}
   <rect x="-9" y="-50" width="18" height="27" rx="8" fill="${SH}"/><rect x="-8.5" y="-28" width="17" height="11" rx="4" fill="${PN}"/>
   ${limb('M1 -45l3 15',SK,5.5)}${limb('M1 -46l1.5 7',SH,7)}<circle cx="4.5" cy="-28" r="3.3" fill="${SK}"/>
   <rect x="-2.5" y="-55" width="5" height="6" fill="${SKD}"/>${head(1,-66,12.5,'ok')}`,
  cok:()=>`${shoe(-16,-3,-20)}${limb('M-1 -16L6 -4',PN,8)}${limb('M6 -4H-14',PN,7.5)}
   <rect x="-8" y="-43" width="17" height="27" rx="8" fill="${SH}"/>
   ${limb('M2 -38L7 -24L9 -9',SK,5.5)}${limb('M2 -39l2 7',SH,7)}<circle cx="9.5" cy="-8" r="3.3" fill="${SK}"/>
   <rect x="-2" y="-48" width="5" height="6" fill="${SKD}"/>${head(2,-59,12.5,'ok')}`,
  kapan:(tut)=>`${shoe(-19,-3,-15)}${tut?limb(`M4 -20L${tut} -15`,SHD,6.5)+`<circle cx="${tut+1.5}" cy="-15" r="3.4" fill="${SKD}"/>`:''}
   ${limb('M-9 -11L3 -4',PN,8)}${limb('M3 -4H-17',PN,7.5)}
   <path d="M-13 -9C-15 -24 -2 -30 8 -23C12 -20 12 -14 8 -10C2 -7 -6 -6 -13 -9z" fill="${SH}"/>
   ${head(15,-10,10.5,'kapali')}
   ${limb('M3 -21L21 -6L10 -18',SH,6.5)}<circle cx="9" cy="-19" r="3.4" fill="${SK}"/>`};
 const kid=(x,y,sc,pose,arg)=>`<g transform="translate(${x} ${y}) scale(${sc})">${P[pose](arg)}</g>`;
 const masa=(on)=>on?`<rect x="98" y="72" width="88" height="9" rx="3" fill="#b7773f"/><rect x="98" y="79" width="88" height="3" fill="#8d5526"/>
   <rect x="103" y="82" width="6" height="46" rx="2" fill="#9a6131"/><rect x="175" y="82" width="6" height="46" rx="2" fill="#9a6131"/>`:
  `<rect x="111" y="82" width="5" height="40" fill="#c99a6e"/><rect x="168" y="82" width="5" height="40" fill="#c99a6e"/>`;
 const titre=`<g stroke="#e07a12" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M8 52l-5 4 5 4M8 80l-5 4 5 4M192 40l5 4-5 4M192 68l5 4-5 4"/></g>`;
 const lamba=`<g transform="rotate(${s<4?14:0} 150 0)"><path d="M150 0v20" stroke="#7a8896" stroke-width="1.5"/><path d="M140 30c0-8 5-11 10-11s10 3 10 11z" fill="#ffd166"/><circle cx="150" cy="31" r="2.5" fill="#fff3c4"/></g>
  ${s<4?'<path d="M162 24q5 4 4 10M137 30q-3 4-1 8" stroke="#e07a12" stroke-width="1.6" fill="none" stroke-linecap="round"/>':''}`;
 const oda=`<rect width="200" height="150" fill="#fff5e6"/><rect y="0" width="200" height="6" fill="#f1e2cc"/>
  <rect x="16" y="24" width="40" height="36" rx="3" fill="#cfe8ff" stroke="#fff" stroke-width="3"/><path d="M36 24v36M16 42h40" stroke="#fff" stroke-width="2.5"/>
  <path d="M12 20h48" stroke="#c48a5a" stroke-width="3" stroke-linecap="round"/><path d="M13 21c3 10 2 24-1 34h6c2-12 2-24 0-34zM59 21c-3 10-2 24 1 34h-6c-2-12-2-24 0-34z" fill="#ff8fa3"/>
  <g transform="rotate(${s<4?-8:0} 80 40)"><rect x="70" y="30" width="22" height="17" rx="2" fill="#fff" stroke="#c48a5a" stroke-width="2.5"/><path d="M74 43l5-6 4 4 3-3 3 5z" fill="#7cc36a"/></g>
  <rect y="128" width="200" height="22" fill="#e2c49c"/><path d="M0 128h200" stroke="#c9a77c" stroke-width="2"/><path d="M40 128v22M95 128v22M150 128v22" stroke="#d4b48a" stroke-width="1.5"/>`;
 const disari=`<rect width="200" height="150" fill="#dff1ff"/><circle cx="30" cy="24" r="12" fill="#ffd166"/>
  <path d="M54 30c4-8 16-8 18 0 6-1 9 5 4 8H52c-4-2-3-8 2-8z" fill="#fff"/>
  <rect y="112" width="200" height="38" fill="#8fd06a"/><path d="M0 112c40-8 80-8 120-2s60 4 80 0v6H0z" fill="#7cc25a"/>
  <rect x="12" y="76" width="6" height="38" fill="#9a6131"/><circle cx="15" cy="70" r="15" fill="#4caf50"/><circle cx="6" cy="80" r="9" fill="#43a047"/>
  <rect x="148" y="36" width="44" height="34" rx="4" fill="#1e9a50"/><rect x="150" y="38" width="40" height="30" rx="3" fill="none" stroke="#fff" stroke-width="1.5"/>
  <g fill="#fff"><circle cx="160" cy="46" r="3"/><circle cx="170" cy="44" r="3.3"/><circle cx="180" cy="46" r="3"/><path d="M156 60c0-6 1.5-9 4-9s4 3 4 9zM166 60c0-7 1.5-10 4-10s4 3 4 10zM176 60c0-6 1.5-9 4-9s4 3 4 9z"/></g>
  <rect x="150" y="62" width="40" height="5" fill="#fff"/><text x="170" y="66.2" font-size="4.6" font-weight="700" text-anchor="middle" fill="#1e9a50" font-family="sans-serif">TOPLANMA ALANI</text>
  <rect x="168" y="70" width="4" height="44" fill="#8a96a3"/>`;
 /* büyük: aynı çizim, uzun saç ve mor giysi */
 const buyuk=`<g transform="translate(112 116) scale(1.32)">${P.ayakta().replace(/#ff9f1c/g,'#8e5bd6').replace(/#3d6fd6/g,'#36404f').replace(/#2c55ad/g,'#262e3a').replace(/#5b3417/g,'#2b1a10')}</g>`;
 const el=`<path d="M86 83c6 1 12 0 17-3" stroke="${SK}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
 const sahne=[
  oda+lamba+masa(0)+masa(1)+titre+kid(62,128,1,'ayakta'),
  oda+lamba+masa(0)+masa(1)+titre+kid(70,128,1,'cok'),
  oda+lamba+masa(0)+masa(1)+kid(136,128,1.2,'kapan')+titre,
  oda+lamba+masa(0)+masa(1)+kid(145,128,1.2,'kapan',26)+titre,
  disari+buyuk+kid(78,128,1,'ayakta')+el][s];
 return `<div class="scene"><svg viewBox="0 0 200 150" role="img" aria-label="Deprem adımı ${s+1}">${sahne}</svg></div>`}
EXP.deprem={t:'Deprem olunca: Çök, kapan, tutun!',type:'step',scene:sDeprem,mats:[],sure:'',alan:[],
 steps:['Yer sallanmaya başladı! Sakin ol. Koşma, merdivene ve asansöre gitme.','Çök: Hemen yere, dizlerinin üstüne çök.','Kapan: Sağlam bir masanın altına gir. Başını ve enseni kollarınla koru.','Tutun: Masanın ayağına sıkıca tutun. Sarsıntı bitene kadar bekle.','Sarsıntı bitti. Bir büyüğünle birlikte binadan çık ve toplanma alanına git.'],
 whyH:'Neden çök, kapan, tutun?',why:'Deprem anında koşarsak düşebiliriz. Çökersek dengemizi koruruz. Başımızı ve ensemizi korursak düşen eşyalar bize zarar vermez. Tutunursak masayla birlikte kalırız.'};


/* ---------- çizim alanı (rakam, harf, şekil) ---------- */
const TR={key:'',strokes:[],color:'#2166c4',free:false};let FREE=false;
const CRAY=['#2166c4','#e23744','#1e9a50','#7d3fb0'],CRAYN=['Mavi','Kırmızı','Yeşil','Mor'];
const isDot=d=>d.startsWith('dot:');
const dotXY=d=>d.slice(4).split(',').map(Number);
const p0=d=>{if(isDot(d))return dotXY(d);const m=d.match(/^M\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/);return [+m[1],+m[2]]};
function shiftD(d,dx){if(isDot(d)){const [x,y]=dotXY(d);return `dot:${x+dx},${y}`}let i=0;return d.replace(/-?[\d.]+/g,m=>(i++%2===0)?String(+m+dx):m)}
function traceBox(key,paths,vb,opt={}){
 if(TR.key!==key){TR.key=key;TR.strokes=[]}
 TR.paths=paths;TR.vb=vb;TR.free=!!opt.free;TR.area=opt.area||null;TR.rk=opt.rk||null;TR.brush=opt.brush||8;TR.check=!opt.noCheck;
 const [w,h]=vb;
 const lines=opt.lines?opt.lines.map((y,i)=>`<line class="${i===opt.lines.length-1?'bl':'ln'}" x1="0" y1="${y}" x2="${w}" y2="${y}"/>`).join(''):'';
 const guide=paths.map(d=>{if(isDot(d)){const [x,y]=dotXY(d);return `<circle class="dot" cx="${x}" cy="${y}" r="5"/>`}return `<path class="road" d="${d}"/><path class="dash" d="${d}"/>`}).join('');
 const used=[];
 const starts=paths.map((d,i)=>{let [x,y]=p0(d);while(used.some(([a,b])=>Math.hypot(a-x,b-y)<8))x+=10;used.push([x,y]);return `<g class="st"><circle cx="${x}" cy="${y}" r="6"/><text x="${x}" y="${y+2.8}">${i+1}</text></g>`}).join('');
 return `<div class="tbox" id="tbox" style="aspect-ratio:${w}/${h};max-width:${Math.round(400*w/h)}px"><svg class="tg${TR.free?' free':''}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${lines}<g class="gd">${guide}</g>${starts}<g class="demo"></g></svg><canvas id="tcv" aria-label="Çizim alanı"></canvas></div>`}
const crayons=()=>`<div class="crayons" role="group" aria-label="Kalem rengi">${CRAY.map((c,i)=>`<button data-act="cray" data-v="${c}" aria-pressed="${TR.color===c}" style="background:${c}" aria-label="${CRAYN[i]} kalem"></button>`).join('')}</div>`;
let TCV=null,TRO=null;
function initTrace(){const cv=$('#tcv');TRO&&TRO.disconnect();TCV=null;if(!cv)return;TCV=cv;const box=$('#tbox');
 const fit=()=>{const r=box.getBoundingClientRect(),d=window.devicePixelRatio||1;cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));redraw()};
 TRO=new ResizeObserver(fit);TRO.observe(box);fit();
 const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*TR.vb[0],(e.clientY-r.top)/r.height*TR.vb[1]]};
 cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}const dm=$('#tbox .demo');if(dm)dm.innerHTML='';TR.cur={c:TR.color,p:[pt(e)]};TR.strokes.push(TR.cur);seg(TR.cur,0)});
 cv.addEventListener('pointermove',e=>{if(!TR.cur)return;const ev=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const x of(ev.length?ev:[e])){TR.cur.p.push(pt(x));seg(TR.cur,TR.cur.p.length-2)}});
 const up=()=>{TR.cur=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
function seg(s,i){const cv=TCV;if(!cv)return;const g=cv.getContext('2d'),k=cv.width/TR.vb[0];g.lineCap='round';g.lineJoin='round';g.strokeStyle=s.c;g.fillStyle=s.c;g.lineWidth=TR.brush*k;
 const a=s.p[Math.max(0,i)],b=s.p[i+1]||a;g.beginPath();g.moveTo(a[0]*k,a[1]*k);g.lineTo(b[0]*k+.01,b[1]*k);g.stroke()}
function redraw(){const cv=TCV;if(!cv)return;cv.getContext('2d').clearRect(0,0,cv.width,cv.height);TR.strokes.forEach(s=>{for(let i=0;i<Math.max(1,s.p.length-1);i++)seg(s,i)})}
function traceDemo(){const g=$('#tbox .demo');if(!g)return;g.innerHTML='';let t=0;const NS='http://www.w3.org/2000/svg',els=[];
 TR.paths.forEach(d=>{if(isDot(d)){const [x,y]=dotXY(d),c=document.createElementNS(NS,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',6);c.setAttribute('fill','#f08a24');c.style.opacity=0;c.style.transition=`opacity .3s ease ${t}s`;g.appendChild(c);els.push([c,'o']);t+=.5}
  else{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);g.appendChild(p);const L=p.getTotalLength(),dur=Math.max(.6,L/110);p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.style.transition=`stroke-dashoffset ${dur}s linear ${t}s`;els.push([p,'d']);t+=dur+.25}});
 g.getBoundingClientRect();requestAnimationFrame(()=>requestAnimationFrame(()=>els.forEach(([e,k])=>{if(k==='o')e.style.opacity=1;else e.style.strokeDashoffset=0})))}
function traceCheck(){const pts=[];TR.strokes.forEach(st=>{const a=st.p;pts.push(a[0]);for(let i=1;i<a.length;i++){const [x0,y0]=a[i-1],[x1,y1]=a[i],n=Math.ceil(Math.hypot(x1-x0,y1-y0)/2);for(let k=1;k<=n;k++)pts.push([x0+(x1-x0)*k/n,y0+(y1-y0)*k/n])}});
 if(pts.length<8)return 'empty';
 const sam=[];document.querySelectorAll('#tbox .gd path.dash').forEach(p=>{const L=p.getTotalLength();for(let l=0;l<=L;l+=2.5){const q=p.getPointAtLength(l);sam.push([q.x,q.y])}});
 TR.paths.filter(isDot).forEach(d=>sam.push(dotXY(d)));
 const C=10,grid=arr=>{const m=new Map();arr.forEach(p=>{const k=Math.floor(p[0]/C)+','+Math.floor(p[1]/C);(m.get(k)||m.set(k,[]).get(k)).push(p)});return m};
 const near=(m,p)=>{const gx=Math.floor(p[0]/C),gy=Math.floor(p[1]/C);for(let x=gx-1;x<=gx+1;x++)for(let y=gy-1;y<=gy+1;y++){const a=m.get(x+','+y);if(a&&a.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<=C))return true}return false};
 const gp=grid(pts),gs=grid(sam);
 const cov=sam.filter(p=>near(gp,p)).length/sam.length,prec=pts.filter(p=>near(gs,p)).length/pts.length;
 TR.last=[cov,prec];const th=[[.6,.55],[.7,.62],[.75,.7],[.78,.72]][(TR.area?LV(TR.area):3)-1];return cov>=th[0]&&prec>=th[1]?'ok':'no'}
function traceTools(sayKey,lab='Nasıl yazılır?'){return `<div class="row" style="margin-top:14px"><button class="big" style="--c:#f08a24" data-act="tDemo" data-say="${sayKey||''}">${lab}</button><button class="ghost" data-act="tClear">Sil</button><button class="big" style="--c:#1e9a50" data-act="tDone">Bitti</button></div><div style="margin-top:12px">${crayons()}</div><p class="msg" id="msg" aria-live="polite"></p>`}

/* ---------- ortak parçalar ---------- */
/* v12: 3 boyutlu bölüm görselleri ve renkleri: [zemin, yazı, seçili sekme zemini, seçili sekme yazısı] */
const LC='#1a2260',KR={sayilar:['#1468d8'],sesler:['#d0263a'],kavram:['#6a35e0'],renkler:['#e01670'],sekiller:['#dd4510'],deneyler:['#1c8a38'],dunya:['#0a857c'],ben:['#ffc21a',LC],guven:['#bfe6ff',LC],hareket:['#b9f2c4',LC],muzik:[LC,'#fff','#ffc21a',LC],sanat:['#ffd0e6',LC],zeka:['#7a3ff2'],veli:['#ffe9b0',LC]};
const ZM={sayilar:'#dcebff',sesler:'#ffe3e4',kavram:'#ebe3ff',renkler:'#ffe0ee',sekiller:'#ffe7da',deneyler:'#dcf6e0',dunya:'#d6f3ef',ben:'#fff0c4',guven:'#e2f3ff',hareket:'#e0fae5',muzik:'#e5e7ff',sanat:'#ffe8f3',zeka:'#ece3ff'};
const krs=k=>{const x=KR[k]||['#7fd3ff',LC];return `--kc:${x[0]};--kt:${x[1]||'#fff'};--ks:${x[2]||LC};--kst:${x[3]||'#fff'}`};
const im3=(k,cls='')=>`<img class="${cls}" src="u/${KR[k]?k:'m_yildiz'}.webp" width="640" height="640" alt="" draggable="false">`;
const sahne3=()=>`<div class="sahne3" aria-hidden="true">${[['m_dunya','d'],['m_bulut','c1'],['m_bulut','c2'],['m_balon','b1'],['m_roket','b2'],['m_yildiz','y']].map(([f,c])=>`<img class="${c}" src="u/${f}.webp" alt="" draggable="false">`).join('')}</div>`;
const head=(k,c,t,p,tabs)=>`<section class="band mh" style="--c:${c};${krs(k)}"><div class="wrap"><div class="mhtop"><div class="mht"><div class="mhh">${ICN[k]?`<span class="mhi">${ICN[k]}</span>`:''}<h1>${t}</h1></div><p>${p}</p></div><div class="mhm3">${k==='ben'?`<img src="u/i/ben2.webp" width="640" height="439" alt="" draggable="false">`:im3(k)}</div></div>${tabs?`<div class="tabs" role="group" aria-label="Bölüm">${tabs.map(([v,n])=>{const ik=(TABI[k]&&TABI[k][v])||(v==='yarisma'?'cup':'');return `<button data-act="tab" data-m="${k}" data-v="${v}" aria-pressed="${S.tab[k]===v}">${ik?`<span class="tic">${ti(ik)}</span>`:''}${n}</button>`}).join('')}</div>`:''}</div></section>`;
const veliBox=(title,lead,blocks)=>`<section class="band veli"><div class="wrap"><details class="vdet"${title==='Veliler için'||!/^Veliler için/.test(title)||/deney/.test(title)?' open':''}><summary><h2>${title}</h2></summary>${lead?`<p class="lead">${lead}</p>`:''}<div class="vg">${blocks.map(([h,b])=>`<div><h3>${h}</h3>${b}</div>`).join('')}</div></details></div></section>`;
const objBtns=(o,n,cls='')=>`<div class="objs${n>10?' many':''} ${cls}" data-n="${cls?'':n}">${Array.from({length:n},(_,i)=>`<button class="obj" data-act="tapObj" aria-label="${o.n} ${i+1}">${ic(o.k,o.c)}<b class="badge"></b></button>`).join('')}</div>`;
const tenFrames=n=>`<div class="tfs">${[0,1].filter(f=>f===0||n>10).map(f=>`<div class="tf${f?' t2':''}">${Array.from({length:10},(_,i)=>`<span class="${i<Math.min(10,n-f*10)?'on':''}"></span>`).join('')}</div>`).join('')}</div>`;
const sayBtn=(txt,lab='Dinle')=>`<button class="ghost" data-act="say" data-t="${txt.replace(/"/g,'&quot;')}">${lab}</button>`;
function msg(t,no){if(window.__msgs)window.__msgs.push([performance.now()|0,t]);const m=$('#msg');if(m){m.textContent=t;m.className='msg'+(no?' no':'')}}
function star(){K().stars++;save();topbar();const s=$('#stars');s.classList.remove('pulse');void s.offsetWidth;s.classList.add('pulse')}
function topbar(){const k=K();$('#starN').textContent=k.stars;const kb=$('#kidb');if(kb){kb.innerHTML=avHtml(k)+`<span>${EM()&&k.name==='Misafir'?'Guest':esc(k.name)}</span>`;kb.setAttribute('aria-label',EM()?'Player: '+k.name+'. Tap to change.':'Oyuncu: '+k.name+'. Değiştirmek için dokun.')}$('#sndb').setAttribute('aria-pressed',S.snd);$('#sndt').textContent=EM()?(S.snd?'Sound on':'Sound off'):(S.snd?'Ses açık':'Ses kapalı');$('#sndw').style.display=S.snd?'':'none';langApply()}
function shake(b){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}
function countUp(n,el,done){let i=0;const tick=()=>{i++;const e=$(el);if(e)e.textContent=i;say(W(i));if(i<n)later(tick,1100);else later(()=>{done&&done()},1000)};tick()}

/* ---------- yarışma motoru ---------- */
const MEDAL=(c,txt)=>`<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M38 4h18l10 44H48zM64 4h18L72 48H54z" fill="#2166c4"/><path d="M50 4h8l8 44h-8z" fill="#e23744"/><circle cx="60" cy="94" r="44" fill="${c}" stroke="rgba(0,0,0,.2)" stroke-width="4"/><circle cx="60" cy="94" r="32" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><path d="M60 72l6.6 14.3 15.6 1.7-11.6 10.6 3.3 15.4L60 106.2 46.1 114l3.3-15.4L37.8 88l15.6-1.7z" fill="#fff" opacity=".85"/></svg>`;
const CUP=c=>`<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M30 14h60v30c0 24-14 40-30 40S30 68 30 44z" fill="${c}"/><path d="M30 24H14c0 20 8 30 20 30M90 24h16c0 20-8 30-20 30" fill="none" stroke="${c}" stroke-width="7"/><rect x="52" y="82" width="16" height="22" fill="${c}"/><rect x="34" y="104" width="52" height="14" rx="4" fill="#8b5a2b"/><rect x="26" y="118" width="68" height="16" rx="4" fill="#6b3b12"/><ellipse cx="48" cy="34" rx="6" ry="12" fill="#fff" opacity=".35"/></svg>`;
const opT=(v,txt)=>({v,h:txt,tx:1});
const opN=(v,txt)=>({v,h:String(txt)});
const opI=(v,k,c,l)=>({v,h:ic(k,c),l});
function distinct(n,max,base,cnt=3){const s=new Set([n]);let guard=0;while(s.size<cnt&&guard++<60){const d=n+pick([-3,-2,-1,1,2,3]);if(d>=base&&d<=max)s.add(d)}while(s.size<cnt)s.add(base+rnd(max-base+1));return shuf([...s])}
const others=(n,ans,cnt)=>shuf(shuf(Array.from({length:n},(_,i)=>i).filter(i=>i!==ans)).slice(0,cnt-1).concat([ans]));
const colSet=()=>[4,6,8,8][LV('renkler')-1];
const shpSet=()=>[[0,2,3],[0,1,2,3,4,6,7],[0,1,2,3,4,5,6,7],[0,1,2,3,4,5,6,7]][LV('sekiller')-1];
const foodSet=()=>LV('hareket')>=3?FOOD:FOOD.filter(f=>f[2]!==1);
const FD=k=>FOOD.find(f=>f[0]===k);
/* her alan: keys() o düzeydeki soru kimlikleri, q(id) tek bir soru üretir (yoksa null) */
const QUIZ={
 sayilar:{t:'Sayı yarışması',keys:()=>{const m=NMAX(),l=LV('sayilar'),k=[];for(let n=1;n<=m;n++){k.push('c:'+n,'h:'+n);if(l>=2&&n<m)k.push('s:'+n)}k.push('m');return k},
  q:id=>{const [t,v]=id.split(':'),n=+v,m=NMAX(),c=NOPT('sayilar');
   if(t==='c'&&n>=1&&n<=20){const oi=rnd(CNT.length),o=CNT[oi];return {t:P.kac(o),s:P.kac(o),pic:objBtns(o,n,'qp'),opts:distinct(n,Math.max(m,n),1,c).map(x=>opN(x,x)),ans:n,okS:P.dogruN(n),lab:`${n} nesneyi sayma`}}
   if(t==='h'&&n>=0&&n<=20)return {t:P.hangisiN(n),s:P.hangisiN(n),opts:distinct(n,Math.max(m,n),1,c).map(x=>opN(x,x)),ans:n,okS:P.dogruN(n),lab:`${n} rakamını tanıma`};
   if(t==='s'&&n>=1&&n<20)return {t:P.sonra(n),s:P.sonra(n),pic:`<div class="mixq">${n} → ?</div>`,opts:distinct(n+1,Math.max(m,n+1),1,c).map(x=>opN(x,x)),ans:n+1,okS:P.dogruN(n+1),lab:`${cap(ABL[n])} sonra gelen sayı`};
   if(t==='m'){const mx=[5,8,10,10][LV('sayilar')-1];let a=1+rnd(mx),b;do{b=1+rnd(mx)}while(Math.abs(a-b)<2);const o=CNT[rnd(CNT.length)];const grp=n=>`<div class="mini">${Array.from({length:n},()=>ic(o.k,o.c)).join('')}</div>`;return {t:P.cok,s:P.cok,opts:[{v:0,h:grp(a),l:`${a} ${o.n}`},{v:1,h:grp(b),l:`${b} ${o.n}`}],ans:a>b?0:1,lab:'Hangisi daha çok?'}}
   return null}},
 sesler:{t:'Türkçe yarışması',keys:()=>{const l=LV('sesler'),k=WORDS.map(w=>'w:'+w.k);if(l>=2)for(let i=0;i<8;i++)k.push('v:'+i,'l:'+i);return k},
  q:id=>{const [t,v]=id.split(':'),c=NOPT('sesler');
   if(t==='w'){const w=WORDS.find(x=>x.k===v);if(!w)return null;return {t:P.basQ(w),s:P.basQ(w),pic:ic(w.k),opts:others(8,w.vi,c).map(i=>opT(i,VOW[i].v)),ans:w.vi,okS:P.basOk(w),lab:`${cap(w.w)}: ilk ses`}}
   const vi=+v;if(!(vi>=0&&vi<8))return null;
   if(t==='v'){const w=pick(WORDS.filter(x=>x.vi===vi)),o=shuf(WORDS.filter(x=>x.vi!==vi)).slice(0,c-1);return {t:P.hangisiV(VOW[vi].v),s:P.hangisiV(VOW[vi].v),opts:shuf([w,...o]).map(x=>opI(x.k,x.k,undefined,x.w)),ans:w.k,okS:P.basOk(w),lab:`"${VOW[vi].v}" sesiyle başlayan sözcük`}}
   if(t==='l'){const up=LV('sesler')>=3&&rnd(2);return {t:P.harfQ(VOW[vi].v),s:P.harfQ(VOW[vi].v),opts:others(8,vi,c).map(i=>opN(i,up?VOW[i].V:VOW[i].v)),ans:vi,lab:`"${VOW[vi].v}" harfini tanıma`}}
   return null}},
 renkler:{t:'Renk yarışması',keys:()=>{const n=colSet(),k=[];for(let i=0;i<n;i++)k.push('b:'+i,'o:'+i);if(LV('renkler')>=2)MIXQ.forEach((_,i)=>k.push('x:'+i));return k},
  q:id=>{const [t,v]=id.split(':'),i=+v,n=Math.max(colSet(),i+1),c=NOPT('renkler');
   if(t==='b'&&COLS[i]){const C=COLS[i];return {t:P.balQ(C),s:P.balQ(C),opts:others(n,i,c).map(j=>({v:j,h:`<svg viewBox="0 0 64 64" aria-hidden="true">${I.balon(COLS[j].c)}</svg>`,l:COLS[j].n+' balon'})),ans:i,okS:P.balOk(C),lab:`${C.n} rengini tanıma`}}
   if(t==='o'&&COLS[i]){const C=COLS[i],[ok,,on]=pick(C.os),X={on};return {t:P.neRenk(X),s:P.neRenk(X),pic:ic(ok),opts:others(n,i,c).map(j=>({v:j,h:blob(COLS[j].c),l:COLS[j].n})),ans:i,lab:`${C.n} nesneler: ne renk?`}}
   if(t==='x'&&MIXQ[i]){const q=MIXQ[i],ans=q[q.length-1],pool=[3,4,5,6,7].filter(j=>j!==ans),o=shuf([ans,...shuf(pool).slice(0,c-1)]);return {t:P.mixQ(q),s:P.mixQ(q),pic:`<div class="mixq">${q.slice(0,-1).map(k=>potSvg(PN(k).c)).join('+')}= ?</div>`,opts:o.map(j=>({v:j,h:blob(COLS[j].c),l:COLS[j].n})),ans,okS:P.mixOk(q),lab:`${cap(mixList(q.slice(0,-1)))} karışımı`}}
   return null}},
 sekiller:{t:'Şekil yarışması',keys:()=>{const set=shpSet(),k=set.map(i=>'f:'+i);if(LV('sekiller')>=2)[0,2,3,4].filter(i=>set.includes(i)).forEach(i=>k.push('k:'+i));return k},
  q:id=>{const [t,v]=id.split(':'),si=+v,c=NOPT('sekiller');if(!SH[si])return null;
   if(t==='f'){const set=shpSet().includes(si)?shpSet():[...shpSet(),si],pair={0:1,1:0,2:4,4:2}[si];let o=[si];if(pair!==undefined&&set.includes(pair)&&c>2)o.push(pair);for(const x of shuf(set)){if(o.length>=c)break;if(!o.includes(x))o.push(x)}const cols=shuf(['#e23744','#2166c4','#1e9a50','#7d3fb0','#e07a12']);return {t:P.shpQ(SH[si]),s:P.shpQ(SH[si]),opts:shuf(o).map((i,j)=>({v:i,h:shapeSvg(SH[i].k,cols[j],pick([0,0,30,90,180])),l:SH[i].n})),ans:si,okS:P.shpOk(SH[si]),lab:`${SH[si].n} şeklini tanıma`}}
   if(t==='k')return {t:P.koseQ,s:P.koseQ,pic:shapeSvg(SH[si].k,SH[si].c),opts:[0,3,4].map(x=>opN(x,x)),ans:SH[si].kose,okS:P.kose(SH[si].kose),lab:`${SH[si].n}: köşe sayısı`};
   return null}},
 hareket:{t:'Sağlık yarışması',keys:()=>[...foodSet().map(f=>'y:'+f[0]),...TOOLS.map(x=>'t:'+x[0]),...HQ.map((_,i)=>'g:'+i)],
  q:id=>{const [t,v]=id.split(':');
   if(t==='y'){const f=FD(v);if(!f)return null;const three=LV('hareket')>=3||f[2]===1,ks=three?[2,1,0]:[2,0];return {t:P.food3(f),s:P.food3(f),pic:ic(f[0]),opts:ks.map(k=>opT(k,FQN[k])),ans:f[2],okS:P.foodOk(f),lab:`${f[1]}: ne sıklıkla?`}}
   if(t==='t'){const tq=TOOLS.find(x=>x[0]===v);if(!tq)return null;const c=NOPT('hareket'),o=shuf([tq,...shuf(TOOLS.filter(x=>x!==tq)).slice(0,c-1)]);return {t:tq[1],s:tq[1],opts:o.map(x=>opI(x[0],x[0])),ans:tq[0],lab:tq[1]}}
   if(t==='g'){const h=HQ[+v];if(!h)return null;const all=shuf([h[1],...h[2]]).map((x,j)=>({v:x===h[1]?'a':'b'+j,h:x[0]?`${ic(x[0])}<span class="ol">${x[1]}</span>`:x[1],tx:!x[0],l:x[1]}));return {t:h[0],s:h[0],opts:all,ans:'a',lab:h[3]}}
   return null}},
 muzik:{t:'Müzik yarışması',keys:()=>{const k=INS.map(x=>'i:'+x.k).concat(['p:0','p:1','t:0','t:1']);if(LV('muzik')>=3)k.push('pp','tt');return k},
  q:id=>{const [t,v]=id.split(':'),c=NOPT('muzik');
   if(t==='i'){const x=INS.find(y=>y.k===v);if(!x)return null;const o=shuf([x,...shuf(INS.filter(y=>y!==x)).slice(0,c-1)]);return {t:P.insQ,s:P.insQ,play:()=>snd(x.k),opts:o.map(y=>opI(y.k,y.k,undefined,y.n)),ans:x.k,lab:`${x.n} sesi`}}
   if(t==='p'){const hi=+v;return {t:P.pitchQ,s:P.pitchQ,play:()=>motif(hi),opts:[{v:1,h:ic('kus'),l:'İnce (kuş)'},{v:0,h:ic('ayicik'),l:'Kalın (ayı)'}],ans:hi,okS:hi?P.ince:P.kalin,lab:'İnce mi, kalın mı?'}}
   if(t==='t'){const f=+v;return {t:P.tempoQ,s:P.tempoQ,play:()=>tempo(f),opts:[{v:1,h:ic('tavsan'),l:'Hızlı (tavşan)'},{v:0,h:ic('kaplumbaga'),l:'Yavaş (kaplumbağa)'}],ans:f,okS:f?P.hizli:P.yavas,lab:'Hızlı mı, yavaş mı?'}}
   if(t==='pp'){const a=rnd(2);return {t:P.hangiInce,s:P.hangiInce,play:()=>pairPitch(a),opts:[{v:0,h:'1',l:'Birinci'},{v:1,h:'2',l:'İkinci'}],ans:a,okS:a?P.evetIkinci:P.evetBirinci,lab:'Hangisi daha ince?'}}
   if(t==='tt'){const a=rnd(2);return {t:P.hangiHizli,s:P.hangiHizli,play:()=>pairTempo(a),opts:[{v:0,h:'1',l:'Birinci'},{v:1,h:'2',l:'İkinci'}],ans:a,okS:a?P.evetIkinci:P.evetBirinci,lab:'Hangisi daha hızlı?'}}
   return null}},
 bilim:{t:'Fen yarışması',keys:()=>EORD.filter(k=>EXP[k].type==='sort').flatMap(k=>EXP[k].items.map((_,i)=>'b:'+k+':'+i)),
  q:id=>{const [,k,i]=id.split(':'),e=EXP[k],it=e&&e.items[+i];if(!it)return null;return {t:e.qq(it),s:e.qq(it),pic:ic(it[0]),opts:e.a.map((a,j)=>opT(j,a)),ans:it[2],lab:`${it[1]}: ${e.t}`}}}
};
/* iki ses: hangisi ince / hangisi hızlı (a: doğru olan 0 ya da 1) */
function pairPitch(a){say(P.birinci,()=>{const c=ac();if(!c)return;const lo=[55,57,59][rnd(3)],hi=lo+12+rnd(8);H.wood(c.currentTime+.05,F(a?lo:hi));H.wood(c.currentTime+.4,F(a?lo:hi))},900,P.ikinci,()=>{const c=ac();if(!c)return;const lo=[55,57,59][rnd(3)],hi=lo+12+rnd(8);H.wood(c.currentTime+.05,F(a?hi:lo));H.wood(c.currentTime+.4,F(a?hi:lo))})}
function pairTempo(a){say(P.birinci,()=>playBeats(a?.75:.22,a?4:10),a?3300:2500,P.ikinci,()=>playBeats(a?.22:.75,a?10:4))}
function playBeats(g,n){const c=ac();if(!c||!S.snd)return;const t=c.currentTime+.05;for(let i=0;i<n;i++)H.bum(t+i*g,.8)}
const AREAN={sayilar:'Matematik',sesler:'Türkçe',renkler:'Renkler',sekiller:'Şekiller',bilim:'Fen',hareket:'Sağlık',muzik:'Müzik'};
function quizView(area){const z=QZ[area]||(QZ[area]={mode:null});const k=K();
 const lvTxt=area==='bilim'?'':area==='sayilar'?mathQOpts():`<p class="small" style="margin:0 0 12px">${esc(k.name)} için düzey: <b>${LVN[LV(area)-1]}</b>. <a href="#profil">Değiştir</a></p>`;
 if(!z.mode)return `<div class="qz"><p class="ins">10 soruluk bir yarışma! Nasıl oynamak istersin?</p>${lvTxt}
  <div class="modes"><button class="mode" data-act="qStart" data-a="${area}" data-v="tek">${i3('e_madalya')}<div><b>Tek başıma</b><span>Her doğru cevap 1 puan ve 1 yıldız. Yanlışların not edilir ve sonra yeniden sorulur.</span></div></button><button class="mode" data-act="qStart" data-a="${area}" data-v="takim">${i3('e_kupa')}<div><b>İki takım</b><span>Kırmızı ve Mavi takım sırayla cevaplar. Sınıfta oynamak için.</span></div></button></div></div>`;
 return quizBody(area,z,10)}
function quizBody(area,z,total){
 const prog=`<div class="prog">${Array.from({length:total},(_,i)=>`<span class="${i<z.hist.length?(z.hist[i]?'ok':'no'):i===z.i?'cur':''}"></span>`).join('')}</div>`;
 if(z.i>=total){const [a,b]=z.sc;
  if(z.mode==='tekrar')return `<div class="qz">${prog}<div class="result">${MEDAL('#1e9a50')}<div><h2>Tekrar bitti!</h2><p class="steptxt">${total} sorudan ${a} tanesini doğru bildin.</p><div class="row"><a class="big" style="--c:#1e9a50;text-decoration:none;display:inline-flex;align-items:center" href="#ilerleme">İlerlemeye bak</a><a class="ghost" style="text-decoration:none;display:inline-flex;align-items:center" href="#">Ana sayfa</a></div></div></div></div>`;
  if(z.mode==='tek'){const m=a>=9?['#ffc21a','Altın madalya!']:a>=6?['#c0c6cc','Gümüş madalya!']:['#cd7f32','Bronz madalya!'];return `<div class="qz">${prog}<div class="result">${MEDAL(m[0])}<div><h2>${m[1]}</h2><p class="steptxt">10 sorudan ${a} tanesini doğru bildin.</p><div class="row"><button class="big" style="--c:#1e9a50" data-act="qStart" data-a="${area}" data-v="tek">Yeniden oyna</button><button class="ghost" data-act="qReset" data-a="${area}">Oyun seç</button></div></div></div></div>`}
  const w=a>b?['#e23744','Kırmızı takım kazandı!']:b>a?['#2166c4','Mavi takım kazandı!']:['#ffc21a','Berabere!'];
  return `<div class="qz">${prog}<div class="result">${CUP(w[0])}<div><h2>${w[1]}</h2><p class="steptxt">Kırmızı takım: ${a} puan · Mavi takım: ${b} puan</p><div class="row"><button class="big" style="--c:#1e9a50" data-act="qStart" data-a="${area}" data-v="takim">Yeniden oyna</button><button class="ghost" data-act="qReset" data-a="${area}">Oyun seç</button></div></div></div></div>`}
 const q=z.q,team=z.i%2,ans=z.ans;
 const score=z.mode==='takim'?`<span class="pill r${team===0?' on':''}">Kırmızı takım: ${z.sc[0]}</span><span class="pill b${team===1?' on':''}">Mavi takım: ${z.sc[1]}</span><span class="pill">Soru ${z.i+1} / ${total}</span>`:`<span class="pill">Soru ${z.i+1} / ${total}</span><span class="pill">Puan: ${z.sc[0]}</span>${z.mode==='tekrar'?`<span class="pill">${AREAN[q.area]}</span>`:''}${q.weak?'<span class="pill w">Tekrar sorusu</span>':''}`;
 if(z.en&&z.enFor===q)return enBody(area,z,total,score,prog);
 const okV=ans!==null&&ans===q.ans;
 return `<div class="qz"><div class="score">${score}</div>${prog}
  <p class="qq">${q.t}</p>${q.pic?`<div class="qpic">${q.pic}</div>`:''}
  <div class="row" style="margin-bottom:6px"><button class="ghost" data-act="qSay" data-a="${area}">${q.play?'Sesi dinle':'Soruyu dinle'}</button></div>
  <div class="qopts">${q.opts.map(o=>`<button class="qopt${o.tx?' tx':''}${ans!==null&&o.v===q.ans?' right':''}${ans!==null&&o.v===ans&&!okV?' wrong':''}" data-act="qAns" data-a="${area}" data-v="${o.v}" ${o.l?`aria-label="${o.l}"`:''}>${o.h}</button>`).join('')}</div>
  ${ans!==null?`<p class="msg${okV?'':' no'}">${okV?'Doğru!':'Doğru cevap yeşil olan.'}</p><div class="row" style="margin-top:10px">${z.enQ&&z.enFor===q?enGoBtn(`data-a="${area}"`):`<button class="big" style="--c:#1e9a50" data-act="qNext" data-a="${area}">${z.i<total-1?'Sonraki soru':'Sonucu gör'}</button>`}</div>`:''}</div>`}
/* soru seçimi: tek kişilik oyunda zayıf konular %40 olasılıkla yeniden gelir */
function qMake(area,id){const q=QUIZ[area].q(id);if(!q)return null;q.k=id;q.area=area;q.key=area+'|'+id;return q}
function qNew(area){const z=QZ[area],D=QUIZ[area];let q=null;
 if(z.mode==='tek'){const w=weakPick(area,id=>!z.seen.has(id)&&!!D.q(id));if(w){q=qMake(area,w);if(q)q.weak=1}}
 if(!q){const ks=D.keys();let g=0;do{q=qMake(area,pick(ks))}while((!q||z.seen.has(q.k))&&g++<20)}
 z.seen.add(q.k);z.q=q;z.ans=null;z.en=null;z.enQ=null}
function qSpeak(area,pre){const z=QZ[area],q=z.q,items=[];if(z.en&&z.enFor===q&&!pre){say(...enSpeak(z.en.q));return}if(pre)items.push(pre);if(z.mode==='takim')items.push(z.i%2?P.qBlue:P.qRed);items.push(q.s);if(q.play)items.push(400,q.play);say(items)}
/* ---------- v8: yeni alanların soruları ve ortak "resimli soru" oyunu ---------- */
Object.assign(P,{hangiResim:'Hangi resimde?',topNerede:'Top nerede?',bodyBul:'Söylenen yere dokun!',ne:'Bu ne?'});
Object.assign(ICNM,{gozluk:'Güneş gözlüğü',semsiye:'Şemsiye',cizme:'Çizme',ay:'Ay',ampul:'Ampul',ari:'Arı',limon:'Limon',kasik:'Kaşık',tarak:'Tarak',davul:'Davul',kitap:'Kitap',bulut:'Bulut',yagmur:'Yağmur',kar:'Kar',yaprakd:'Yaprak'});
const lightSvg=(on,cls='')=>`<svg viewBox="0 0 64 120" class="ic tl ${cls}" aria-hidden="true"><rect x="28" y="96" width="8" height="24" fill="#5a6573"/><rect x="10" y="4" width="44" height="96" rx="14" fill="#2b3340"/>${ISIK.map(([,c],i)=>`<circle cx="32" cy="${22+i*30}" r="11" fill="${i===on?c:'#4a5464'}"${i===on?` style="filter:drop-shadow(0 0 6px ${c})"`:''}/>`).join('')}</svg>`;
const yayaSvg=(g,cls='')=>`<svg viewBox="0 0 64 120" class="ic tl ${cls}" aria-hidden="true"><rect x="28" y="88" width="8" height="32" fill="#5a6573"/><rect x="12" y="4" width="40" height="86" rx="10" fill="#2b3340"/><g fill="${g?'#4a5464':'#e23744'}"><circle cx="32" cy="16" r="4"/><path d="M27 22h10l1 14h-3v8h-6v-8h-3z"/></g><g fill="${g?'#2fd36b':'#4a5464'}"><circle cx="33" cy="54" r="4"/><path d="M30 60l6 1 4 8-3 1-3-5-1 6 4 8-3 1-4-8-3 8-3-1 3-9 0-7-3 4-2-2z"/></g></svg>`;
const ACQ=['Hastaları hastaneye hangi taşıt götürür?','Yangını söndürmeye hangi taşıt gider?','Bizi korumaya hangi taşıt gelir?'];
const seasonOpt=i=>({v:i,h:seasonArt(MEVSIM[i].k),cap:MEVSIM[i].n,l:MEVSIM[i].n,n:MEVSIM[i].n});
const pOpt=(v,h,n)=>({v,h,cap:n,l:n,n});
const iOpt=(k,n)=>pOpt(k,ic(k),n||ICNM[k]||k);
const pickN=(arr,ans,cnt,yok=[])=>shuf([ans,...shuf(arr.filter(x=>x!==ans&&!yok.includes(Array.isArray(x)?x[0]:x&&x.k||x))).slice(0,cnt-1)]);
const YOKJ={doktor:['dishekimi','veteriner'],dishekimi:['doktor'],asci:['firinci'],firinci:['asci']},YOKY={ordek:[2,4],ayi:[0,3],kus:[0,4],kirpi:[0,4]},YOKYG=[[4],[0],[3],[2],[0]],YOKZ={2:[3],3:[2]},YOKK={yan:['sol'],sol:['yan']},YOKB={bacak:['diz'],diz:['bacak']},YOKH={0:[],1:['mont'],2:['cizme']};
const sil=k=>`<svg viewBox="0 0 64 64" class="ic sil" aria-hidden="true">${I[k]()}</svg>`;
const flipI=k=>`<svg viewBox="0 0 64 64" class="ic" aria-hidden="true"><g transform="translate(64 0) scale(-1 1)">${I[k]()}</g></svg>`;
Object.assign(QUIZ,{
 kavram:{t:'Kavram yarışması',keys:()=>{const k=[];for(let i=0;i<zitN();i++)k.push('z:'+i+':0','z:'+i+':1');konSet().forEach(p=>k.push('k:'+p.k));return k},
  q:id=>{const [t,a,b]=id.split(':');
   if(t==='z'){const i=+a,s=+b,z=ZIT[i];if(!z||!(s===0||s===1))return null;const w=z[s];return {t:P.zitQ(w),s:P.zitQ(w),opts:shuf([0,1]).map(j=>({v:j,h:zArt(i,j),l:z[j],n:z[j]})),ans:s,okS:z[2+s],lab:`${cap(z[0])} – ${z[1]}: ${w}`}}
   if(t==='k'){const p=KON.find(x=>x.k===a);if(!p)return null;const set=konSet(),c=Math.min(set.length,[2,3,3,3][LV('kavram')-1]),o=pickN(set,p,c,YOKK[p.k]);return {t:p.s+' '+P.hangiResim,s:p.s+' '+P.hangiResim,cls:'wide',opts:o.map(x=>({v:x.k,h:konScene(x.k),l:x.s,n:x.s})),ans:p.k,okS:P.dogru,lab:p.s}}
   return null}},
 ben:{t:'Ben ve çevrem yarışması',keys:()=>{const l=LV('ben'),k=[];BODY.forEach(b=>k.push('b:'+b[0]));DUYQ.forEach((_,i)=>k.push('d:'+i));EMO.slice(0,l>=3?6:4).forEach(e=>k.push('e:'+e[0]));FEEL.forEach((_,i)=>k.push('f:'+i));DEG.forEach((_,i)=>k.push('g:'+i));SOZQ.forEach((_,i)=>k.push('s:'+i));JOB.forEach((_,i)=>{k.push('m:'+i);if(l>=2)k.push('t:'+i)});return k},
  q:id=>{const [t,v]=id.split(':'),c=NOPT('ben');
   if(t==='b'){const b=BODY.find(x=>x[0]===v);if(!b)return null;const o=pickN(BODY,b,Math.max(2,c),YOKB[b[0]]);return {t:P.bodyQ(b[1]),s:P.bodyQ(b[1]),cls:'body3',opts:o.map(x=>({v:x[0],h:bodySvg(x[0]),l:x[1],n:x[1]})),ans:b[0],okS:b[3],lab:`Vücudum: ${low(b[1])}`}}
   if(t==='d'){const d=DUYQ[+v];if(!d)return null;const o=pickN(DUYU.map(x=>x[0]),d[1],Math.min(5,c+1));const D=k=>DUYU.find(x=>x[0]===k);return {t:d[2],s:d[2],pic:ic(d[0]),opts:o.map(k=>pOpt(k,ics(k),D(k)[1])),ans:d[1],okS:D(d[1])[2].split('.')[0]+'.',lab:d[2]}}
   if(t==='e'){const e=EMO.find(x=>x[0]===v);if(!e)return null;const o=pickN(EMO.map(x=>x[0]),v,c);const q=`Hangisi ${low(e[1])}?`;return {t:q,s:q,opts:o.map(k=>pOpt(k,face(k),EMN(k))),ans:v,okS:`Evet! Bu çocuk ${low(e[1])}.`,lab:`Duygular: ${low(e[1])}`}}
   if(t==='f'){const f=FEEL[+v];if(!f)return null;const rest=shuf(EMO.map(x=>x[0]).filter(k=>k!==f[2]&&!f[3].includes(k))).slice(0,Math.max(1,c-1-Math.min(1,f[3].length)));const o=shuf([f[2],...f[3].slice(0,1),...rest]);const q=f[1]+' '+P.feelQ;return {t:q,s:q,pic:ic(f[0]),opts:o.map(k=>pOpt(k,face(k),EMN(k))),ans:f[2],alt:f[3],okS:P.feelOk,lab:f[1]}}
   if(t==='g'){const g=DEG[+v];if(!g)return null;const q=g[1]+' Doğru mu?';return {t:q,s:q,pic:ic(g[0]),opts:[pOpt(1,ics('iyi'),P.degDogru),pOpt(0,ics('kotu'),P.degYanlis)],ans:g[2],okS:g[3],lab:g[1]}}
   if(t==='s'){const s=SOZQ[+v];if(!s)return null;const o=pickN(SOZ.map((_,i)=>i),s[1],Math.max(2,c));return {t:s[0],s:s[0],opts:o.map(i=>pOpt(i,ics(SOZ[i][0]),SOZ[i][1])),ans:s[1],okS:SOZ[s[1]][1]+'! '+SOZ[s[1]][2],after:o.flatMap((i,j)=>j?[200,P.ya,200,SOZ[i][1]]:[SOZ[i][1]]),lab:s[0]}}
   if(t==='m'||t==='t'){const j=JOB[+v];if(!j)return null;const o=pickN(JOB,j,Math.max(2,c),YOKJ[j[0]]);const q=t==='m'?j[5]:P.kiminQ;return {t:q,s:q,pic:t==='t'?ic(j[3]):'',opts:o.map(x=>pOpt(x[0],pers(x[2]),x[1])),ans:j[0],okS:j[4],lab:t==='m'?j[5]:`${j[1]}: araç`}}
   return null}},
 dunya:{t:'Dünyamız yarışması',keys:()=>{const l=LV('dunya'),k=[];MQ.forEach((_,i)=>k.push('m:'+i));HAVG.forEach((h,i)=>h[1].forEach((_,j)=>k.push('h:'+i+':'+j)));HAYV.filter(h=>h[2]>=0).forEach(h=>{k.push('y:'+h[0]);if(h[4])k.push('s:'+h[0])});GUNQ.forEach((_,i)=>k.push('z:'+i));if(l>=2)ATIK.forEach((_,i)=>k.push('a:'+i));return k},
  q:id=>{const [t,v,w]=id.split(':'),c=NOPT('dunya');
   if(t==='m'){const m=MQ[+v];if(!m)return null;const o=pickN([0,1,2,3],m[2],Math.max(2,c));return {t:P.mevsimQ,s:P.mevsimQ,pic:ic(m[0]),opts:o.map(seasonOpt),ans:m[2],okS:`Evet! ${MEVSIM[m[2]].n}.`,lab:`${m[1]}: hangi mevsim?`}}
   if(t==='h'){const h=HAVG[+v],it=h&&h[1][+w];if(!it)return null;const pool=HAVG.filter(x=>x!==h).flatMap(x=>x[1]).filter(x=>!YOKH[+v].includes(x)),hq=it==='cizme'?'Yağmurlu havada ne giyeriz?':h[2];const o=shuf([it,...shuf(pool).slice(0,Math.max(1,c-1))]);return {t:hq,s:hq,pic:ic(HAVA[h[0]][0]),opts:o.map(k=>iOpt(k)),ans:it,okS:`Evet! ${ICNM[it]}.`,lab:h[2]}}
   if(t==='y'){const a=HV(v);if(!a||a[2]<0)return null;const ans=a[2],o=pickN([0,1,2,3,4],ans,Math.max(2,c),YOKY[a[0]]||YOKYG[ans]);return {t:P.hayvQ(a[1]),s:P.hayvQ(a[1]),pic:ic(a[0]),opts:o.map(i=>pOpt(i,ics(YASAM[i][0]),YASAM[i][1])),ans,okS:a[3],lab:`${a[1]}: nerede yaşar?`}}
   if(t==='s'){const a=HV(v);if(!a||!a[4])return null;const o=pickN(HAYV.filter(h=>h[4]),a,Math.max(2,c));return {t:P.sesQ(a[4]),s:P.sesQ(a[4]),opts:o.map(h=>iOpt(h[0],h[1])),ans:a[0],okS:`Evet! ${a[1]}.`,lab:`${a[1]} sesi`}}
   if(t==='z'){const g=GUNQ[+v];if(!g)return null;const o=pickN([0,1,2,3],g[1],Math.max(2,c),+v===5?[1]:YOKZ[g[1]]);return {t:g[0],s:g[0],opts:o.map(i=>pOpt(i,gunArt(i),GUNB[i].n)),ans:g[1],okS:`Evet! ${GUNB[g[1]].n}.`,lab:g[0]}}
   if(t==='a'){const a=ATIK[+v];if(!a)return null;return {t:P.atikQ(a[1]),s:P.atikQ(a[1]),pic:ic(a[0]),cls:'bins',opts:KUTU.map((b,i)=>pOpt(i,binSvg(i),b[0])),ans:a[2],okS:`Evet! ${KUTU[a[2]][0]} kutusuna.`,lab:`${a[1]}: geri dönüşüm`}}
   return null}},
 guven:{t:'Güvenlik yarışması',keys:()=>{const k=['t:0','t:1','t:2','y:0','y:1'];TASIT.forEach((_,i)=>k.push('v:'+i));ACQ.forEach((_,i)=>k.push('a:'+i));GUV.forEach((_,i)=>k.push('s:'+i));return k},
  q:id=>{const [t,v]=id.split(':'),i=+v,c=NOPT('guven');
   if(t==='t'&&ISIK[i]){const o=LV('guven')>=2?['dur','bekle','gec']:['dur','gec'];if(!o.includes(['dur','bekle','gec'][i]))o.splice(1,0,'bekle');return {t:P.isikQ,s:P.isikQ,pic:lightSvg(i),opts:o.map(x=>pOpt(x,x==='bekle'?ics('saat'):ics(x),P[x])),ans:['dur','bekle','gec'][i],okS:ISIK[i][2],lab:`${ISIK[i][0]} ışık`}}
   if(t==='y'&&(i===0||i===1))return {t:P.isikQ,s:P.isikQ,pic:yayaSvg(i),opts:[pOpt('dur',ics('dur'),P.dur),pOpt('gec',ics('gec'),P.gec)],ans:i?'gec':'dur',okS:YAYAI[i][0],lab:'Yaya ışığı'};
   if(t==='v'&&TASIT[i]){const x=TASIT[i],o=pickN([0,1,2],x[2],Math.max(2,Math.min(3,c)));return {t:P.tasitQ(x[1]),s:P.tasitQ(x[1]),pic:ic(x[0]),opts:o.map(j=>pOpt(j,ics(YER[j][0]),YER[j][1])),ans:x[2],okS:`Evet! ${x[1]} ${low(YER[x[2]][1])} gider.`,lab:`${x[1]}: nerede gider?`}}
   if(t==='a'&&ACQ[i])return {t:ACQ[i],s:ACQ[i],opts:shuf(ACILT.map((x,j)=>pOpt(j,ics(x[0]),x[1]))),ans:i,okS:ACILT[i][2],lab:ACQ[i]};
   if(t==='s'&&GUV[i]){const g=GUV[i],q=g[1]+' '+P.guvIns;return {t:q,s:q,pic:ic(g[0]),opts:[pOpt(1,ics('iyi'),P.guvenli),pOpt(0,ics('kotu'),P.tehlikeli)],ans:g[2],okS:g[3],lab:g[1]}}
   return null}},
 zeka:{t:'Dikkat oyunu',keys:()=>{const l=LV('zeka'),k=MEMP.map(x=>'g:'+x);KAT.forEach((c,i)=>c[2].forEach(x=>k.push('f:'+i+':'+x)));if(l>=4)TERS.forEach(x=>k.push('r:'+x));return k},
  q:id=>{const [t,v,w]=id.split(':'),c=NOPT('zeka');
   if(t==='g'&&I[v]){const o=pickN(MEMP,v,Math.max(2,c));return {t:P.golgeQ,s:P.golgeQ,pic:ic(v),opts:o.map(k=>({v:k,h:sil(k),l:ICNM[k],n:ICNM[k]})),ans:v,okS:`Evet! ${ICNM[v]}.`,lab:`${ICNM[v]}: gölge`}}
   if(t==='f'){const cat=KAT[+v];if(!cat||!cat[2].includes(w))return null;const n=Math.max(3,c+1),same=shuf(cat[2].filter(x=>x!==w)).slice(0,n-1),odd=pick(shuf(KAT.filter(x=>x!==cat&&!(['meyve','sebze'].includes(x[0])&&['meyve','sebze'].includes(cat[0])))).flatMap(x=>x[2]).filter(x=>I[x]));const o=shuf([...same,odd]);return {t:P.farkliQ,s:P.farkliQ,opts:o.map(k=>({v:k,h:ic(k),l:ICNM[k],n:ICNM[k]})),ans:odd,okS:cat[1],pre:ICNM[odd],lab:`Farklı olan: ${cat[0]}`}}
   if(t==='r'&&I[v]){const n=4,pos=rnd(n);return {t:P.farkliQ,s:P.farkliQ,opts:Array.from({length:n},(_,j)=>({v:j,h:j===pos?flipI(v):ic(v),l:ICNM[v]})),ans:pos,okS:P.ters,lab:'Farklı yöne bakan'}}
   return null}}
});
Object.assign(AREAN,{kavram:'Kavramlar',ben:'Ben ve çevrem',dunya:'Dünyamız',guven:'Güvenlik',zeka:'Dikkat'});
LVAREA.push('kavram','ben','dunya','guven','zeka');

/* ---------- ortak oyun: resim göster, soru sor, dokun ---------- */
const PGQ=(area,...pre)=>()=>{const ks=QUIZ[area].keys().filter(id=>pre.some(p=>id.startsWith(p)));return ks.length?qMake(area,pick(ks)):null};
const PG={
 'kavram:z':PGQ('kavram','z:'),'kavram:k':PGQ('kavram','k:'),
 'ben:b':PGQ('ben','b:'),'ben:d':PGQ('ben','d:'),'ben:e':PGQ('ben','e:'),'ben:f':PGQ('ben','f:'),'ben:g':PGQ('ben','g:'),'ben:s':PGQ('ben','s:'),'ben:m':PGQ('ben','m:','t:'),
 'dunya:m':PGQ('dunya','m:'),'dunya:h':PGQ('dunya','h:'),'dunya:y':PGQ('dunya','y:'),'dunya:s':PGQ('dunya','s:'),'dunya:z':PGQ('dunya','z:'),'dunya:a':()=>qMake('dunya','a:'+rnd(ATIK.length)),
 'guven:t':PGQ('guven','t:','y:'),'guven:v':PGQ('guven','v:','a:'),'guven:s':PGQ('guven','s:'),
 'zeka:g':PGQ('zeka','g:'),'zeka:f':PGQ('zeka','f:','r:')};
const pgS=q=>[q.s,...(q.after?[300,...q.after]:[])];
function pgNew(key){const gen=PG[key];if(!gen)return null;G.p8=G.p8||{};const old=G.p8[key];let q=null,n=0;do{q=gen()}while(q&&old&&old.q&&q.k===old.q.k&&n++<8);
 G.p8[key]={q,done:false,wrong:[],pick:null,first:true};return G.p8[key]}
function pgView(key,extra=''){G.p8=G.p8||{};const g=G.p8[key]&&G.p8[key].q?G.p8[key]:pgNew(key);if(!g||!g.q)return '';const q=g.q;if(g.en)return enPgView(key,g);
 const isR=o=>g.done&&(String(o.v)===String(g.pick));
 return `<div class="qz pg" data-g="${key}"><p class="qq">${q.t}</p>${q.pic?`<div class="qpic">${q.pic}</div>`:''}
 <div class="row" style="margin-bottom:6px"><button class="ghost" data-act="pgSay" data-g="${key}">Soruyu dinle</button>${extra}</div>
 <div class="qopts${q.cls?' '+q.cls:''}">${q.opts.map(o=>`<button class="qopt${o.tx?' tx':''}${isR(o)?' right':''}${g.wrong.includes(String(o.v))?' wrong':''}" data-act="pgAns" data-g="${key}" data-v="${o.v}"${o.l?` aria-label="${esc(o.l)}"`:''}>${o.h}${o.cap?`<span class="ol">${o.cap}</span>`:''}</button>`).join('')}</div>
 ${g.done?`<p class="msg">${esc(g.okT||q.okS||P.dogru)}</p><div class="row" style="margin-top:10px">${g.enQ?enGoBtn(`data-g="${key}"`):`<button class="big" style="--c:#1e9a50" data-act="pgNew" data-g="${key}">Sonraki</button>`}</div>`:g.wrong.length?`<p class="msg no">${P.again}</p>`:'<p class="msg" aria-live="polite"></p>'}</div>`}
/* ---------- v10: İngilizce turu — önce Türkçe, sonra aynı soru İngilizce ---------- */
const enOn=()=>!!K().en;
const NOEN=new Set(['sesler']);
const ENGOOD=['Well done!','Great job!','Super!','Excellent!','Brilliant!'];
const ENFLAG='<span class="enflag" aria-hidden="true">EN</span>';
/* bir seçeneğin Türkçe adı */
const enName=o=>o.n||o.l||(/^\d+$/.test(String(o.h))?String(o.h):'')||(o.tx?String(o.h):'')||(typeof o.v==='string'?o.v:'');
/* sorunun İngilizcesi: soru, seçenekler, doğru cevap (çevrilemezse null) */
function enOf(q){if(!q||NOEN.has(q.area)||NOEN.has(String(q.key||'').split('|')[0]))return null;
 const t=toEn(q.s)||toEn(q.t);if(!t)return null;const opts=[];
 for(const o of q.opts||[]){const nm=enName(o),e=nm?toEn(nm):null;if(o.tx&&!e)return null;
  let h=o.h;if(o.tx)h=esc(enCap(e));else if(e)h=String(h).replace(/<span class="ol">[^<]*<\/span>/,`<span class="ol">${esc(enCap(e))}</span>`);
  opts.push({v:String(o.v),h,tx:o.tx,e,l:e?enCap(e):o.l,cap:o.cap?(e?enCap(e):''):''})}
 const after=(q.after||[]).map(toEn);
 const keep=q.cls==='race'||opts.every(o=>o.tx);
 return {t:enCap(t),s:'@'+t,after:after.every(Boolean)?after.map(x=>'@'+x):[],play:q.play,pic:q.pic,cls:q.cls,
  opts:keep?opts:shuf(opts),ans:String(q.ans),alt:(q.alt||[]).map(String)}}
const enSpeak=e=>[e.s,...(e.after.length?[300,...e.after]:[]),...(e.play?[400,e.play]:[])];
const enIsOk=(e,v)=>v===e.ans||e.alt.includes(v);
/* ortak İngilizce soru kartı (yarışma ve resimli oyunlar) */
function enCard(st,act,data,next,trOk){const e=st.q,w=st.wrong,d=st.done;
 return `<div class="enhd">${ENFLAG}<b>İngilizce</b>${trOk==null?'':`<span class="entr${trOk?' ok':' no'}">Türkçe: ${trOk?'doğru':'yanlıştı'}</span>`}</div>
 <p class="qq" lang="en">${esc(e.t)}</p>${e.pic?`<div class="qpic">${e.pic}</div>`:''}
 <div class="row" style="margin-bottom:6px"><button class="ghost enl" data-act="enSay" ${data}>${SPK}<span lang="en">Listen</span></button>${d?'':`<button class="ghost" ${next}>Geç</button>`}</div>
 <div class="qopts${e.cls?' '+e.cls:''}" lang="en">${e.opts.map(o=>`<button class="qopt${o.tx?' tx':''}${d&&o.v===st.pick?' right':''}${w.includes(o.v)?' wrong':''}" data-act="${act}" ${data} data-v="${esc(o.v)}"${o.l?` aria-label="${esc(o.l)}"`:''}>${o.h}${o.cap?`<span class="ol">${esc(o.cap)}</span>`:''}</button>`).join('')}</div>
 ${d?`<p class="msg" lang="en">${esc(st.okT)}</p>`:w.length?`<p class="msg no" lang="en">Try again!</p>`:'<p class="msg" aria-live="polite"></p>'}`}
/* doğru cevapta: övgü + cevabın İngilizcesi */
function enRight(st,v){const o=st.q.opts.find(x=>x.v===v),p=pick(ENGOOD),w=o&&o.e?enCap(o.e):'';
 st.done=true;st.pick=v;st.okT=p+(w?' '+w+(/[.!?]$/.test(w)?'':'.'):'');chime(true);if(!st.wrong.length)star();
 return ['@'+p,...(w?[250,'@'+w]:[])]}
/* yarışma: Türkçe cevaptan sonra */
function enBody(area,z,total,score,prog){
 return `<div class="qz enq"><div class="score">${score}</div>${prog}${enCard(z.en,'enAns',`data-a="${area}"`,`data-act="qNext" data-a="${area}"`,z.ans===z.q.ans)}
 ${z.en.done?`<div class="row" style="margin-top:10px"><button class="big" style="--c:#1e9a50" data-act="qNext" data-a="${area}">${z.i<total-1?'Sonraki soru':'Sonucu gör'}</button></div>`:''}</div>`}
const enGoBtn=data=>`<button class="big enbtn" style="--c:#2166c4" data-act="enGo" ${data}>${ENFLAG}Şimdi İngilizce</button>`;
/* resimli oyun: Türkçesi bulunduktan sonra */
function enPgView(key,g){
 return `<div class="qz pg enq" data-g="${key}">${enCard(g.en,'enAns',`data-g="${key}"`,`data-act="pgNew" data-g="${key}"`,null)}
 ${g.en.done?`<div class="row" style="margin-top:10px"><button class="big" style="--c:#1e9a50" data-act="pgNew" data-g="${key}">Sonraki</button></div>`:''}</div>`}
/* hangi turdayız: yarışma (data-a) ya da resimli oyun (data-g) */
const enSt=b=>{if(b.dataset.a){const z=QZ[b.dataset.a];return z&&{h:z,en:z.en,eq:z.enQ}}const g=G.p8&&G.p8[b.dataset.g];return g&&{h:g,en:g.en,eq:g.enQ}};
const enBegin=h=>{h.en={q:h.enQ,wrong:[],done:false,pick:null,okT:''};return h.en};
/* öğrenme ekranları: Türkçe adın ardından İngilizcesi */
const enW=()=>null;/* v11: İngilizce mod tüm uygulamayı çevirdiği için öğrenme kartlarına ayrıca İngilizce eklenmez */
const enTag=n=>{const e=enW(n);return e?`<i class="en" lang="en">${esc(enCap(e))}</i>`:''};
const enS=(...ns)=>{const out=[];ns.forEach(n=>{const e=enW(n);if(e)out.push(out.length?300:450,'@'+enCap(e))});return out};
/* ---------- v11: İngilizce mod — İngilizce öğretmeni sınıfa girer, uygulama baştan sona İngilizce olur ---------- */
const EM=()=>{const k=K();return !!(k&&k.en)};
/* tam metin sözlüğü: Türkçe metin → İngilizce (veriler ve konuşma kalıpları buraya kaydedilir) */
const TRX=new Map(),TRN=new Map();
function trSet(t,e){if(typeof t!=='string'||e==null||e==='')return;t=t.replace(/^~/,'').trim();if(!t)return;if(!TRX.has(t))TRX.set(t,e);const k=enK(t);if(k&&!TRN.has(k))TRN.set(k,e)}
const trAdd=pairs=>pairs.forEach(([t,e])=>trSet(t,e));
/* iki diziyi sıra sıra eşleştir (Türkçe veri dizisi, İngilizce karşılığı) */
const trZip=(a,b)=>a.forEach((t,i)=>{if(b[i]!=null)trSet(t,b[i])});
/* ekran yazıları için kalıplar: [düzenli ifade, eşleşme → İngilizce] */
const ENT=[];
function enT(s){if(s==null)return null;s=String(s).replace(/^~/,'').replace(/\s+/g,' ').trim();if(!s)return null;
 let e=TRX.get(s);if(e!=null)return e;
 e=toEn(s);if(e)return e;
 e=TRN.get(enK(s));if(e!=null)return e;
 for(const [re,f] of ENT){const m=s.match(re);if(m){const r=f(m);if(r)return r}}
 /* birden çok cümle: her cümleyi ayrı çevir */
 const parts=s.match(/[^.!?]+(?:[.!?]+["”’)]?|$)/g);
 if(parts&&parts.length>1){const out=[];for(const p0 of parts){const p=p0.trim();if(!p)continue;const x=enT(p);if(x==null)return null;const pu=(p.match(/[.!?]+$/)||[''])[0];out.push(enCap(x)+(/[.!?]["”’)]?$/.test(x)?'':pu))}return out.join(' ')}
 /* "Ad: açıklama" */
 const ci=s.indexOf(': ');if(ci>0&&ci<40){const a=enT(s.slice(0,ci)),b=enT(s.slice(ci+2));if(a!=null&&b!=null)return enCap(a)+': '+b}
 return null}
/* İngilizce yardımcıları (kalıplar için) */
const EE=x=>{if(x==null)return '';const r=enT(x);return r==null?String(x):r};
const NE=n=>ENUM[n]!=null?ENUM[n]:String(n),NEc=n=>enCap(NE(n));
const PLX={fish:'fish',sheep:'sheep',grapes:'grapes',shorts:'shorts',gloves:'gloves',boots:'boots',mouse:'mice',child:'children',foot:'feet',tooth:'teeth',knife:'knives',leaf:'leaves',strawberry:'strawberries',cherry:'cherries',butterfly:'butterflies',tomato:'tomatoes',potato:'potatoes',bus:'buses',box:'boxes',glass:'glasses',peach:'peaches',sandwich:'sandwiches'};
const plE=(e,n)=>{e=String(e);if(n===1)return e;const l=e.toLowerCase();if(PLX[l])return PLX[l];if(/[^aeiou]y$/.test(l))return e.slice(0,-1)+'ies';if(/(s|x|ch|sh)$/.test(l))return e+'es';return PLU[l]||e+'s'};
const aan=e=>(/^[aeiou]/i.test(e)?'an ':'a ')+e;
const PLB=new Set(['eyes','ears','arms','hands','legs','knees','feet','lungs','intestines','ribs','joints','arm bones','hand bones','leg bones','teeth','glasses','gloves','boots','shorts','grapes','sunglasses','scissors','clothes']);
const isPlE=e=>PLB.has(String(e).toLowerCase());
const listE=a=>a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
/* ---------- ekrandaki yazıları çevir ---------- */
const UNTR=new Set(),UNSP=new Set();window.__untr=UNTR;window.__unsp=UNSP;
const SVGEN={"bezelye tanesi kadar macun": "a little toothpaste", "üstteki dişler": "top teeth", "alttaki dişler": "bottom teeth", "iç yüzler": "the insides", "çiğneme yüzleri": "the chewing sides", "dil": "tongue", "pırıl pırıl!": "sparkling clean!", "bekletme, hemen git": "don’t wait, go now", "kapağı kaldır, otur": "lift the lid, sit down", "önden arkaya sil": "wipe front to back", "kâğıt klozete": "paper in the toilet", "kapağı kapat, sifonu çek": "close the lid, flush", "sabunla el yıka": "wash with soap", "20 saniye": "20 seconds", "tertemiz!": "all clean!", "TOPLANMA ALANI": "MEETING AREA", "kâğıt havlu köprüler": "kitchen paper bridges", "sarı su": "yellow water", "mavi su": "blue water", "yeşil su!": "green water!", "pamuk": "cotton wool", "fasulye": "bean", "nemli pamuk": "damp cotton wool", "güneşli pencere önü": "sunny window", "kök": "root", "gövde ve yaprak": "stem and leaf", "kök çıktı!": "a root!", "kök aşağı uzuyor": "the root grows down", "ilk yapraklar!": "first leaves!", "sirke": "vinegar", "karbonat": "baking soda", "gaz balonu şişirdi!": "full of gas!", "iple kaldır!": "lift with string!", "süt": "milk", "gıda boyası": "food colouring", "deterjanlı çubuk": "soapy cotton bud", "çubuğu değdir": "touch the milk", "renkler dans ediyor!": "the colours dance!", "dans sürüyor!": "the dance goes on!", "su": "water", "tıraş köpüğü bulutu": "shaving foam cloud", "damla damla": "drop by drop", "yağmur yağıyor!": "it’s raining!", "düz su": "plain water", "tuzlu su": "salty water", "odayı karart": "make it dark", "feneri duvara tut": "torch at the wall", "gölge oluştu": "a shadow!", "fenere yakın: kocaman!": "near the torch: huge!", "duvara yakın: küçücük": "near the wall: tiny", "kuş gölgesi": "bird shadow", "karabiber serp": "sprinkle pepper", "parmağı batır": "dip your finger", "parmağa deterjan": "add soap", "değdir": "touch", "biberler kaçtı!": "pepper ran away!", "kâğıttan çiçek kes": "cut out a flower", "boya": "colour it", "yaprakları katla": "fold the petals", "suya bırak": "put it on water", "açılıyor…": "it’s opening…", "kocaman açıldı!": "wide open!"};
const ENDN=new WeakMap(),ENDA=new WeakMap(),ENA=['aria-label','title','placeholder','alt'];
const NOTX=/^[\s\d.,:;!?+\-–—=×÷/()%→←↑↓★☆•·…●○'"“”‘’#*|<>]*$/;
const SKIPSEL='[data-k=""],body [lang="en"],script,style,.veli:not(.keep)';
function enStr(v,rec=true){const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(v),s=m[2];if(!s||s.length<2||NOTX.test(s))return null;
 if(s!=='Misafir'&&store.kids.some(k=>k.name===s))return null;
 const e=enT(s);if(e==null){if(rec)UNTR.add(s);return null}
 const up=s.charAt(0)!==s.charAt(0).toLocaleLowerCase('tr');return m[1]+(up?enCap(e):e)+m[3]}
function enTN(n){const v=n.nodeValue;if(!v||ENDN.get(n)===v)return;const p=n.parentElement;if(!p||p.closest(SKIPSEL))return;
 const sg=p.closest('svg'),r=sg&&SVGEN[v.trim()]||enStr(v,!sg);if(r!=null&&r!==v){ENDN.set(n,r);n.nodeValue=r}else ENDN.set(n,v)}
function enEl(el){let d=ENDA.get(el);for(const a of ENA){const v=el.getAttribute(a);if(!v||(d&&d[a]===v))continue;if(!d){d={};ENDA.set(el,d)}const r=enStr(v);if(r!=null&&r!==v){d[a]=r;el.setAttribute(a,r)}else d[a]=v}}
function enTree(root){if(!root)return;if(root.nodeType===3){enTN(root);return}if(root.nodeType!==1||root.closest(SKIPSEL))return;enEl(root);
 const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeType===1&&n.matches(SKIPSEL)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 let n;while((n=w.nextNode())){if(n.nodeType===3)enTN(n);else enEl(n)}}
const ENMO=new MutationObserver(ms=>{if(!EM())return;for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(enTree);else if(m.type==='characterData')enTN(m.target);else if(m.target.nodeType===1&&!m.target.closest(SKIPSEL))enEl(m.target)}});
ENMO.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ENA});
/* ---------- konuşma: İngilizce modda her cümle İngilizce sesle söylenir ---------- */
/* "@" İngilizce, "^" çevirmeden Türkçe söyle */
SAYX=items=>items.flatMap(x=>{if(typeof x!=='string')return [x];if(x[0]==='^')return [x.slice(1)];if(x[0]==='@'||!EM())return [x];
 const e=enT(x);if(e==null){UNSP.add(x.replace(/^~/,''));return []}return ['@'+enCap(e)]});
/* ---------- dil düğmesi, başlık, öğretmen girişi ---------- */
function langApply(){const en=EM();document.body.classList.toggle('enm',en);document.documentElement.lang=en?'en':'tr';
 const t=(s,v)=>{const e=$(s);if(e)e.textContent=v};
 t('#backb span',en?'Back':'Geri');t('.home .nm',en?'Starino':'Starino');
 const hm=$('.home');if(hm)hm.setAttribute('aria-label',en?'Home':'Ana sayfa');
 const eb=$('#enb');if(eb){eb.innerHTML=en?'<span class="enflag tr" aria-hidden="true">TR</span><span class="ent">Turkish</span>':'<span class="enflag" aria-hidden="true">EN</span><span class="ent">English</span>';eb.setAttribute('aria-pressed',String(en));eb.setAttribute('aria-label',en?'Switch to Turkish':'İngilizceye geç: English')}
 const st=$('#stars');if(st)st.setAttribute('aria-label',en?'Stars':'Toplanan yıldız');document.title=en?'Starino':'Starino'}
function enIntro(on){const old=$('#enintro');if(old)old.remove();const o=document.createElement('div');o.id='enintro';o.className='enintro'+(on?'':' bye');o.setAttribute('data-k','');o.setAttribute('role','status');
 o.innerHTML=on?`<div class="eni" lang="en"><div class="enim">${mascot('teacher')}</div><b>English time!</b><span>Hello, children!</span></div>`:`<div class="eni"><div class="enim">${mascot('home')}</div><b lang="en">Goodbye!</b><span>Türkçeye döndük.</span></div>`;
 o.addEventListener('click',()=>o.remove());document.body.appendChild(o);setTimeout(()=>{o.classList.add('out');setTimeout(()=>o.remove(),450)},on?3400:2200)}

/* ---------- adım adım sahne (deney ve el yıkama) ---------- */
function stepStage(k,e){const st=S.exp[k]||(S.exp[k]={s:0,p:null});const s=st.s,last=e.steps.length-1,hasP=e.pi!==undefined;
 const blocked=hasP&&s===e.pi-1&&st.p===null;
 const q=hasP&&s===e.pi-1?`<div class="q" style="margin-top:14px"><p>${e.pq}</p><div class="row">${e.po.map((o,j)=>`<button data-act="spred" data-k="${k}" data-v="${j}" aria-pressed="${st.p===j}">${o}</button>`).join('')}</div>${blocked?'<p class="small" style="margin:8px 0 0">Bir tahmin seç, sonra devam et.</p>':''}</div>`:'';
 const res=hasP&&s===e.pi&&st.p!==null?`<p class="msg" style="color:${st.p===e.pa?'var(--green)':'var(--orange)'}">${st.p===e.pa?'Tahminin doğru çıktı!':`Şaşırtıcı! Senin tahminin: ${low(e.po[st.p])}.`}</p>`:'';
 const cnt=e.count&&s===e.count.s?`<div class="row" style="margin:4px 0 8px"><span class="cnt" id="cnt" aria-live="polite"></span><button class="big" style="--c:#7d3fb0" data-act="cnt" data-v="${e.count.n}">${e.count.n}’ye kadar sayalım</button></div>`:'';
 return `<div class="stage">${e.scene(s)}<div>
 <span class="stepno">Adım ${s+1} / ${e.steps.length}</span><div class="dots">${e.steps.map((_,i)=>`<span class="${i<=s?'on':''}"></span>`).join('')}</div>
 <p class="steptxt" aria-live="polite">${e.steps[s]}</p>${res}${q}${cnt}
 <div class="row" style="margin-top:16px"><button class="ghost" data-act="sstep" data-k="${k}" data-v="-1" ${s?'':'disabled'}>Geri</button>${s<last?`<button class="big" style="--c:#1e9a50" data-act="sstep" data-k="${k}" data-v="1" ${blocked?'disabled':''}>İleri</button>`:`<button class="big" style="--c:#1e9a50" data-act="sreset" data-k="${k}">Baştan başla</button>`}<button class="ghost" data-act="sayStep" data-k="${k}">Dinle</button></div></div></div>
 ${s===last?`<div class="why"><h3>${e.whyH||'Neden böyle oldu?'}</h3><p>${e.why}</p><div class="row" style="margin-top:10px">${sayBtn(e.why,'Açıklamayı dinle')}</div></div>`:''}`}
const STEPX=k=>k==='el-yikama'?HW:k==='dis'?TB:k==='tuvalet'?TW:EXP[k];

/* ---------- ana sayfa ---------- */
const TILES=[
 {k:'sayilar',n:'Matematik',d:'Say, rakam yaz, topla, çıkar, örüntü, geri say.',c:'#2166c4',art:`<svg viewBox="0 0 120 90" aria-hidden="true"><text x="60" y="72" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="66"><tspan fill="#e23744">1</tspan><tspan fill="#f0a500" dx="4">2</tspan><tspan fill="#1e9a50" dx="4">3</tspan></text></svg>`},
 {k:'sesler',n:'Türkçe',d:'Sesli harfler, hece, uyak, çizgi çalışması, hikâye, bilmece.',c:'#e23744',art:`<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="10" y="14" width="46" height="58" rx="10" fill="#e23744"/><rect x="64" y="14" width="46" height="58" rx="10" fill="#2166c4"/><text x="33" y="60" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="46" fill="#fff">A</text><text x="87" y="60" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="46" fill="#fff">e</text></svg>`},
 {k:'renkler',n:'Renkler',d:'Renkleri tanı, boyaları karıştır, yarış.',c:'#d1306f',art:`<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M60 8C30 8 8 26 8 46c0 18 16 32 34 32 8 0 10-6 10-11 0-6 6-9 12-9h10c18 0 38-8 38-26C112 18 88 8 60 8z" fill="#fff" stroke="#e3d6c2" stroke-width="3"/><circle cx="36" cy="34" r="9" fill="#e23744"/><circle cx="60" cy="24" r="9" fill="#ffcc00"/><circle cx="84" cy="30" r="9" fill="#2f7de1"/><circle cx="92" cy="50" r="8" fill="#2f9e44"/><circle cx="30" cy="56" r="8" fill="#7d3fb0"/></svg>`},
 {k:'sekiller',n:'Şekiller',d:'Daire, çember, kare… tanı ve çiz.',c:'#e07a12',art:`<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="58" y="10" width="44" height="44" fill="#2166c4"/><circle cx="40" cy="50" r="26" fill="#e23744"/><polygon points="80,40 108,84 52,84" fill="#ffcc00"/></svg>`},
 {k:'deneyler',n:'Fen',d:'Fen eğitimi: 18 resimli deney ve fen yarışması.',c:'#1e9a50',art:`<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M50 8h20v24l22 38c3 7-1 13-8 13H36c-7 0-11-6-8-13l22-38z" fill="#e6f3ff" stroke="#8fa6bd" stroke-width="3" stroke-linejoin="round"/><path d="M38 56h44l9 15c2 5-1 9-6 9H35c-5 0-8-4-6-9z" fill="#3aa655"/><circle cx="52" cy="46" r="4" fill="#3aa655"/><circle cx="64" cy="36" r="3" fill="#3aa655"/></svg>`},
 {k:'sanat',n:'Sanat',d:'Boyama sayfaları, resim yap, ayna resmi, sanat etkinlikleri.',c:'#b5338a',art:`<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M42 87L56 22M78 87L64 22M60 66v21" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round"/><rect x="26" y="6" width="68" height="54" rx="4" fill="#fff" stroke="#c9b48f" stroke-width="3"/><circle cx="80" cy="19" r="7" fill="#ffcc00"/><path d="M30 56l15-19 10 12 8-8 18 15z" fill="#2f9e44"/><path d="M34 22c6-6 14-6 20 0" stroke="#2f7de1" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="18" y="58" width="84" height="7" rx="3.5" fill="#a0612d"/><path d="M108 28L92 58" stroke="#e23744" stroke-width="5" stroke-linecap="round"/><path d="M92 58c-4 1-6 5-5 10 5 0 8-3 8-8z" fill="#b5338a"/></svg>`},
 {k:'hareket',n:'Hareket ve sağlık',d:'Beslenme, el yıkama, diş fırçalama, tuvalet, hareket.',c:'#7d3fb0',art:poseSvg('zipla').replace('viewBox="0 0 120 160"','viewBox="-20 0 160 160"')},
 {k:'muzik',n:'Müzik',d:'Çalgılar, ince–kalın, hızlı–yavaş, yüksek–kısık, ritim, şarkılar.',c:'#0f93a3',art:`<svg viewBox="0 0 120 90" aria-hidden="true">${['#e23744','#f08a24','#ffcc00','#2f9e44','#1aa6c4','#2f7de1','#7d3fb0'].map((c,i)=>`<rect x="${10+i*14.5}" y="${10+i*4}" width="11" height="${70-i*8}" rx="4" fill="${c}"/>`).join('')}</svg>`},
 {k:'veli',n:'Veliler için',d:'Nasıl kullanılır, evde neler yapılır.',c:'#5d584e',art:`<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M60 22c-14-8-30-8-46-4v58c16-4 32-4 46 4z" fill="#fff" stroke="#b9a7d6" stroke-width="3"/><path d="M60 22c14-8 30-8 46-4v58c-16-4-32-4-46 4z" fill="#fff" stroke="#b9a7d6" stroke-width="3"/><path d="M24 34h26M24 44h26M24 54h20M70 34h26M70 44h26M70 54h20" stroke="#cdbfe6" stroke-width="3" stroke-linecap="round"/></svg>`}];
TILES.push({k:'kavram',n:'Kavramlar',d:'Zıt kavramlar, üstünde–altında, sıralama.',c:'#5b4fd6'},{k:'dunya',n:'Dünyamız',d:'Mevsimler, hava durumu, hayvanlar, zaman, uzay, geri dönüşüm.',c:'#2f9e8f'},{k:'ben',n:'Ben ve çevrem',d:'Vücudum, iç organlar, kemikler, beş duyu, duygular, ailem, meslekler.',c:'#e8590c'},{k:'guven',n:'Güvenlik',d:'Trafik, taşıtlar, güvenli–tehlikeli, deprem, 112.',c:'#e67700'},{k:'zeka',n:'Dikkat oyunları',d:'Hafıza kartları, gölge, farklı olanı bul, ne önce?',c:'#5c940d'});
{const ORD=['sayilar','sesler','kavram','renkler','sekiller','deneyler','dunya','ben','guven','hareket','muzik','sanat','zeka','veli'];TILES.sort((a,b)=>ORD.indexOf(a.k)-ORD.indexOf(b.k))}
function vHome(){const k=K(),due=dueList().length;
 return `<section class="band homeband"><div class="wrap hero"><div class="htx"><h1>Starino</h1><p>Minik yıldızların oyun dünyası</p>
 </div>${sahne3()}</div></section>
<section class="band kbar"><div class="wrap"><div class="kidcard"><a class="kidav" href="#profil" aria-label="Oyuncuyu değiştir">${avHtml(k)}</a><div class="kidtx"><b>${esc(k.name)} oynuyor</b><span>${LVN[k.lvl-1]} düzeyi · ${k.stars} yıldız</span></div><div class="row"><a class="ghost sm" href="#profil">Değiştir</a><a class="ghost sm" href="#ilerleme">İlerleme</a></div>
 ${due?`<a class="duecard" href="#tekrar"><b>Tekrar zamanı!</b><span>${due} konu tekrar bekliyor. Birlikte çalışalım.</span></a>`:''}</div></div></section>
<section class="band"><div class="wrap tiles">${TILES.map(t=>`<a class="tile${{sayilar:' w4',deneyler:' w2',muzik:' w2',veli:' w2'}[t.k]||''}" href="#${t.k}" style="--c:${t.c};${krs(t.k)}">${im3(t.k,'ti3')}<span class="tt">${t.n}</span><span class="ts">${t.d}</span></a>`).join('')}</div></section>
<footer class="band"><div class="wrap"><p class="ftan">3–6 yaş çocuklar için oyunlar, deneyler, boyamalar ve yarışmalar. Okul öncesi programındaki alanlara göre hazırlandı.</p>Bu uygulama Millî Eğitim Bakanlığının resmî uygulaması değildir. Okul öncesi eğitim programındaki alanlar örnek alınarak öğretmenler ve veliler için hazırlanmıştır. Seslendirme, bilgisayarla üretilmiş doğal Türkçe sestir. Çocuk adları, fotoğraflar, yıldızlar ve cevaplar yalnızca bu cihazda tutulur; hiçbir yere gönderilmez.</div></footer>`}

/* ---------- çocuk profilleri ---------- */
const LVDESC=['1–5 arası sayılar, iki seçenekli sorular, temel renk ve şekiller, iki sepetli beslenme oyunu, çizimde geniş tolerans.','1–10 arası sayılar, üç seçenek, renk karışımı ve köşe soruları eklenir.','1–20 arası sayılar, üç seçenek, tüm renk ve şekiller, üç sepetli beslenme oyunu.','1–20 arası sayılar, dört seçenek, büyük harf, "hangisi daha ince, hangisi daha hızlı" soruları.'];
function vProfil(){const cur=K(),ed=G.ed;
 const cards=store.kids.map(k=>`<div class="kc${k.id===cur.id?' on':''}"><button class="kcsel" data-act="kidSel" data-v="${k.id}" aria-pressed="${k.id===cur.id}">${avHtml(k)}<span><b>${esc(k.name)}</b><small>${LVN[k.lvl-1]} düzeyi · ${k.stars} yıldız</small></span></button><div class="row"><button class="ghost sm" data-act="kidEd" data-v="${k.id}">Düzenle</button><button class="ghost sm" data-act="kidProg" data-v="${k.id}">İlerleme</button></div></div>`).join('');
 let form='';
 if(ed){const ex=store.kids.find(k=>k.id===ed.id);
  form=`<div class="kform" id="kform"><h2 class="h3" style="margin-top:0">${ex?'Bilgileri düzenle':'Yeni çocuk ekle'}</h2>
  <label class="fl" for="kname">Adı</label><input id="kname" class="tin" maxlength="20" autocomplete="off" value="${esc(ed.name)}" placeholder="Örneğin Elif">
  ${phForm(ed)}
  <p class="fl">${ed.ph?'Ya da bir resim seç':'Resmi'}</p><div class="avs" role="group" aria-label="Resim seç">${AV.map((a,i)=>`<button data-act="edAv" data-v="${i}" aria-pressed="${!ed.ph&&ed.av===i}" aria-label="${a[2]}">${avSvg(i)}</button>`).join('')}</div>
  <p class="fl">Gelişim düzeyi</p><div class="lvl">${LVN.map((n,i)=>`<button data-act="edLv" data-v="${i+1}" aria-pressed="${ed.lvl===i+1}">${n}</button>`).join('')}</div><p class="small" style="margin-top:-6px">${LVDESC[ed.lvl-1]}</p>
  <button class="tog" data-act="edAuto" aria-pressed="${ed.auto}"><span class="sw"></span>Düzeyi başarıya göre kendiliğinden ayarla</button><p class="small">Bir alanda son 8 cevabın 7’si doğruysa o alanın düzeyi bir basamak yükselir; 3 ya da daha azı doğruysa bir basamak düşer.</p>
  <div class="row" style="margin-top:16px"><button class="big" style="--c:#1e9a50" data-act="kidSave">Kaydet</button><button class="ghost" data-act="kidCancel">Vazgeç</button>${ex&&store.kids.length>1?(ed.del?`<button class="ghost danger" data-act="kidDel" data-v="2">Evet, ${esc(ex.name)} silinsin</button>`:`<button class="ghost" data-act="kidDel" data-v="1">Sil</button>`):''}</div></div>`}
 const lv=cur.auto?`<table class="stack" style="margin-top:8px"><thead><tr><th>Alan</th><th>Şu anki düzey</th></tr></thead><tbody>${LVAREA.map(a=>`<tr><td>${AREAN[a]}</td><td>${LVN[LV(a)-1]}${cur.ad[a]&&cur.ad[a]!==cur.lvl?(cur.ad[a]>cur.lvl?' (yükseldi)':' (kolaylaştı)'):''}</td></tr>`).join('')}</tbody></table>`:'';
 return head('profil','#2166c4','Kim oynuyor?','Oynayan çocuğu seç ya da yeni çocuk ekle. Adlar, fotoğraflar ve cevaplar yalnızca bu cihazda saklanır, hiçbir yere gönderilmez.')+
 `<section class="band"><div class="wrap"><div class="kcs">${cards}<button class="kc add" data-act="kidNew"><span class="plus">+</span><b>Yeni çocuk ekle</b></button></div>${form}
 <div class="two" style="margin-top:28px"><div><h2 class="h3" style="margin-top:0">${esc(cur.name)}: alanlara göre düzey</h2>${cur.auto?lv:`<p>Tüm alanlarda ${LVN[cur.lvl-1]} düzeyi kullanılıyor. Kendiliğinden ayarlama kapalı.</p>`}</div>
 <div><h2 class="h3" style="margin-top:0">Düzeyler ne değiştirir?</h2>${ul(LVN.map((n,i)=>`<b>${n}:</b> ${LVDESC[i]}`))}</div></div></div></section>`+
 veliBox('Öğretmenler ve veliler için','Sınıfta tek tablet kullanıyorsanız her çocuk için ayrı bir profil açın. Oyuna başlamadan önce üst çubuktaki resme dokunup çocuğu seçin.',[
 ['Neden profil?',`<p>Uygulama her çocuğun yanlış cevapladığı soruları ayrı ayrı not eder, grafikle gösterir ve bu soruları ilerleyen günlerde yeniden sorar.</p>`],
 ['Takım yarışması',`<p>İki takım modunda verilen cevaplar o anki çocuğun defterine yazılmaz; böylece sınıf oyunları bireysel kayıtları karıştırmaz.</p>`],
 ['Gizlilik',`<p>Tüm bilgiler, çocuğun fotoğrafı da dahil, yalnızca bu cihazın tarayıcısında tutulur; hiçbir yere gönderilmez. Fotoğraf küçültülerek kaydedilir. Profili silerseniz fotoğraf da silinir. Tarayıcı verilerini silerseniz kayıtlar da silinir.</p>`]])}

/* ---------- ilerleme ve grafikler ---------- */
const GUN=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'],AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const PAREAS=['sayilar','sesler','kavram','renkler','sekiller','bilim','dunya','ben','guven','hareket','muzik','zeka'];
const PCT=v=>EM()?v+'%':'%'+v;
function vIlerleme(){const k=K(),now=Date.now();
 const tot=PAREAS.map(a=>[a,...(k.tot[a]||[0,0])]),sumOk=tot.reduce((s,x)=>s+x[1],0),sumW=tot.reduce((s,x)=>s+x[2],0),n=sumOk+sumW;
 const due=dueList().length;
 const chips=store.kids.length>1?`<div class="tabs" role="group" aria-label="Çocuk seç">${store.kids.map(x=>`<button data-act="kidProg" data-v="${x.id}" aria-pressed="${x.id===k.id}">${esc(x.name)}</button>`).join('')}</div>`:'';
 const stat=(v,l)=>`<div class="stat"><b>${v}</b><span>${l}</span></div>`;
 const stats=`<div class="stats">${stat(n,'cevap')}${stat(n?PCT(Math.round(sumOk/n*100)):'–','doğru oranı')}${stat(k.stars,EM()?'stars':'yıldız')}${stat(due,'konu tekrar bekliyor')}</div>`;
 /* 1: alanlara göre doğru oranı (yatay çubuk, tek seri) */
 const hb=`<figure class="chart"><figcaption>Alanlara göre doğru oranı</figcaption><div class="hb">${tot.map(([a,o,w])=>{const t=o+w,p=t?Math.round(o/t*100):0;return `<div class="hbr"${t?` tabindex="0" data-tip="${AREAN[a]}: ${o} doğru, ${w} yanlış (${t} cevap)"`:''}><span class="hbl">${AREAN[a]}</span><span class="hbt">${p?`<span class="hbf" style="width:${p}%"></span>`:''}</span><span class="hbv${t?'':' none'}">${t?PCT(p):'henüz yok'}</span></div>`}).join('')}<div class="hbr ax" aria-hidden="true"><span class="hbl"></span><span class="hbt">${[0,50,100].map(v=>`<i style="left:${v}%">${PCT(v)}</i>`).join('')}</span><span class="hbv"></span></div></div></figure>`;
 /* 2: son 7 gün (yığılmış sütun: doğru + yanlış) */
 const days=[];for(let i=6;i>=0;i--){const d=new Date(now-i*DAY),key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),v=k.days[key]||{};let o=0,w=0;Object.values(v).forEach(c=>{o+=c[0];w+=c[1]});days.push({d,o,w,l:i===0?'Bugün':GUN[d.getDay()],f:`${d.getDate()} ${AY[d.getMonth()]}`})}
 const mx=Math.max(4,...days.map(x=>x.o+x.w)),top=Math.ceil(mx/4)*4;
 const cols=`<figure class="chart"><figcaption>Son 7 gün</figcaption><div class="legend"><span><i class="sw1"></i>Doğru</span><span><i class="sw2"></i>Yanlış</span></div>
 <div class="vc"><div class="vgrid" aria-hidden="true">${[1,.75,.5,.25,0].map(f=>`<span style="bottom:${f*100}%"><i>${Math.round(top*f)}</i></span>`).join('')}</div><div class="vcols">${days.map(x=>{const t=x.o+x.w;return `<div class="vcol" tabindex="0" data-tip="${x.l==='Bugün'?'Bugün':x.l}, ${x.f}: ${x.o} doğru, ${x.w} yanlış"><div class="stk" style="height:${t/top*100}%">${x.w?`<span class="seg s2" style="flex:${x.w}"></span>`:''}${x.o?`<span class="seg s1" style="flex:${x.o}"></span>`:''}</div><span class="cl">${x.l}</span></div>`}).join('')}</div></div>
 <button class="ghost sm" data-act="tblTog" aria-expanded="${!!G.tbl}" style="margin-top:12px">${G.tbl?'Tabloyu gizle':'Tablo olarak göster'}</button>
 ${G.tbl?`<table class="stack" style="margin-top:10px"><thead><tr><th>Gün</th><th>Doğru</th><th>Yanlış</th></tr></thead><tbody>${days.map(x=>`<tr><td>${x.l} (${x.f})</td><td>${x.o}</td><td>${x.w}</td></tr>`).join('')}</tbody></table>`:''}</figure>`;
 /* 3: zorlandığı konular */
 const hard=Object.entries(k.it).filter(([,it])=>it.w>0).sort((a,b)=>(isWeak(b[1])-isWeak(a[1]))||b[1].w-a[1].w).slice(0,24);
 const st=it=>!isWeak(it)?'<span class="tag ok">Öğrendi</span>':it.d<=now?'<span class="tag due">Tekrar zamanı</span>':`<span class="tag">${Math.max(1,Math.round((it.d-now)/DAY))} gün sonra</span>`;
 const tbl=hard.length?`<table class="stack hard"><thead><tr><th>Konu</th><th>Alan</th><th>Deneme</th><th>Yanlış</th><th>Durum</th><th></th></tr></thead><tbody>${hard.map(([key,it])=>`<tr><td><b>${esc(it.l)}</b></td><td>${AREAN[key.split('|')[0]]||''}</td><td>${it.a}</td><td>${it.w}</td><td>${st(it)}</td><td><button class="ghost sm" data-act="tkOne" data-v="${esc(key)}">Tekrar et</button></td></tr>`).join('')}</tbody></table>`:`<p>Henüz yanlış cevap yok. Oynadıkça burada zorlandığı konular listelenir.</p>`;
 return head('ilerleme','#2166c4',`${esc(k.name)}: ilerleme`,`${LVN[k.lvl-1]} düzeyi. Cevaplar, doğru oranı ve tekrar edilmesi gereken konular.`)+
 `<section class="band"><div class="wrap">${chips}${stats}
 <div class="row" style="margin:6px 0 22px">${due?`<a class="big" style="--c:#1e9a50;text-decoration:none;display:inline-flex;align-items:center" href="#tekrar">Tekrar et (${due} konu)</a>`:''}<a class="ghost" style="text-decoration:none;display:inline-flex;align-items:center" href="#profil">Profil ve düzey</a></div>
 <div class="charts">${hb}${cols}</div>
 <h2 class="h3" style="font-size:28px;margin-top:30px">Zorlandığı konular</h2><p class="small" style="margin-bottom:8px">Yanlış cevaplanan sorular burada toplanır. "Tekrar et" o soruyu hemen yeniden sorar.</p>${tbl}
 <div class="row" style="margin-top:24px">${G.rst?`<button class="ghost danger" data-act="kidReset" data-v="2">Evet, ${esc(k.name)} için tüm kayıtları sil</button><button class="ghost" data-act="kidReset" data-v="0">Vazgeç</button>`:`<button class="ghost" data-act="kidReset" data-v="1">Kayıtları sıfırla</button>`}</div></div></section>`+
 veliBox('Bu sayfa nasıl çalışır?','Uygulama tek kişilik oyunlarda ve yarışmalarda verilen her cevabı bu cihazda not eder.',[
 ['Tekrar sistemi',`<p>Yanlış cevaplanan soru "tekrar bekliyor" olur. Ana sayfada "Tekrar zamanı" kartı çıkar ve yarışmalarda bu sorular daha sık gelir. Doğru bilinince 1 gün, sonra 3 gün sonra yeniden sorulur. Üç kez üst üste doğru bilinen konu "öğrendi" sayılır.</p>`],
 ['Grafikler',`<p>Çubuklar her alandaki doğru oranını, sütunlar son 7 günde kaç soru cevaplandığını gösterir. Bir çubuğa dokununca ayrıntısı görünür.</p>`],
 ['Nasıl yorumlamalı?',`<p>Bu sayfa bir sınav sonucu değildir. Çocuğun hangi konuda desteğe ihtiyaç duyduğunu görmenize yardım eder. Zorlandığı konuyu ekranda değil, günlük hayatta oyunla çalışmak çoğu zaman daha etkilidir.</p>`]])}

/* ---------- tekrar ---------- */
const canQ=key=>{const i=key.indexOf('|'),a=key.slice(0,i);return !!(QUIZ[a]&&QUIZ[a].q(key.slice(i+1)))};
function vTekrar(){const z=QZ.tekrar,k=K();
 if(z&&z.mode)return head('tekrar','#1e9a50','Tekrar zamanı',`${esc(k.name)} için zorlandığı sorular`)+`<section class="band"><div class="wrap">${quizBody('tekrar',z,z.list.length)}</div></section>`;
 const due=dueList().filter(([key])=>canQ(key));
 return head('tekrar','#1e9a50','Tekrar zamanı',`${esc(k.name)} için zorlandığı sorular`)+`<section class="band"><div class="wrap">${due.length?`<p class="ins">${due.length} soru tekrar bekliyor. Hazır mısın?</p><ul class="mats" style="margin-bottom:16px">${due.slice(0,8).map(([,it])=>`<li>${esc(it.l)}</li>`).join('')}</ul><button class="big" style="--c:#1e9a50" data-act="tkStart">Başla</button>`:`<p class="ins">Şu an tekrar edilecek bir konu yok. Aferin!</p><p>Yanlış cevaplanan sorular burada toplanır ve zamanı gelince yeniden sorulur.</p><div class="row"><a class="big" style="--c:#2166c4;text-decoration:none;display:inline-flex;align-items:center" href="#">Ana sayfa</a><a class="ghost" style="text-decoration:none;display:inline-flex;align-items:center" href="#ilerleme">İlerleme</a></div>`}</div></section>`}
function tkBegin(keys){const list=keys.filter(canQ).slice(0,8);if(!list.length)return false;const z=QZ.tekrar={mode:'tekrar',i:0,sc:[0,0],hist:[],seen:new Set(),list};tkLoad(z);return true}
function tkLoad(z){const key=z.list[z.i],i=key.indexOf('|');z.q=qMake(key.slice(0,i),key.slice(i+1));z.ans=null}
/* çizim ve ritim gibi soru olmayan konular için ilgili ekrana git */
function tkNav(key){const [a,id]=key.split('|'),p=id.split(':');
 if(a==='sayilar'&&p[0]==='yaz'){S.wn=+p[1];S.tab.sayilar='yaz';location.hash='#sayilar';return true}
 if(a==='sayilar'&&p[0]==='d'){S.tab.sayilar='bakis';location.hash='#sayilar';return true}
 if(a==='sesler'&&p[0]==='harf'){S.wv=+p[1];S.wcase=p[2]||'lo';S.tab.sesler='yaz';location.hash='#sesler';return true}
 if(a==='sekiller'&&p[0]==='cizim'){S.wsh=+p[1];FREE=false;S.tab.sekiller='ciz';location.hash='#sekiller';return true}
 if(a==='muzik'&&p[0]==='r'){S.tab.muzik='ritim';G.rt={lvl:+p[1]||0,state:'idle',taps:[]};location.hash='#muzik';return true}
 return false}

/* ---------- küçük bildirim ---------- */
function toast(t){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),3800)}
function sayAfter(t){if(!S.snd)return;if(busy())QU.push(300,t);else say(t)}
function lvToast([area,dir]){if(dir>0){toast(`Harika! ${AREAN[area]} düzeyi yükseldi: ${LVN[LV(area)-1]}`);sayAfter(P.lvUp)}else toast(`${AREAN[area]} bölümünde biraz daha kolay sorularla devam ediyoruz.`);topbar()}
/* grafik ipucu */
function tipShow(el){const f=el.closest('.chart');if(!f)return;let t=f.querySelector('.tip');if(!t){t=document.createElement('div');t.className='tip';t.setAttribute('role','status');f.appendChild(t)}t.textContent=el.dataset.tip;const r=el.getBoundingClientRect(),fr=f.getBoundingClientRect();t.style.display='block';const w=t.offsetWidth;t.style.left=Math.max(0,Math.min(fr.width-w,r.left-fr.left+r.width/2-w/2))+'px';t.style.top=(r.top-fr.top-t.offsetHeight-8)+'px'}
function tipHide(el){const f=el.closest('.chart'),t=f&&f.querySelector('.tip');if(t)t.style.display='none'}
document.addEventListener('pointerover',e=>{const el=e.target.closest('[data-tip]');if(el)tipShow(el)});
document.addEventListener('pointerout',e=>{const el=e.target.closest('[data-tip]');if(el&&!el.contains(e.relatedTarget))tipHide(el)});
document.addEventListener('focusin',e=>{const el=e.target.closest('[data-tip]');if(el)tipShow(el)});
document.addEventListener('focusout',e=>{const el=e.target.closest('[data-tip]');if(el)tipHide(el)});
document.addEventListener('input',e=>{if(e.target.id==='kname'&&G.ed)G.ed.name=e.target.value});

/* profil fotoğrafı: kamera ya da galeri; yalnızca bu cihazda */
const phForm=ed=>`<p class="fl">Fotoğrafı</p><div class="phbox"><span class="phprev" id="phprev">${ed.ph?`<img class="avph" src="${ed.ph}" alt="Seçilen fotoğraf">`:avSvg(ed.av)}</span>
 <div><div class="phbtns"><label class="big" style="--c:#2166c4">Fotoğraf çek<input type="file" accept="image/*" capture="user" data-ph="1"></label><label class="ghost">Galeriden seç<input type="file" accept="image/*" data-ph="1"></label>${ed.ph?`<button class="ghost" data-act="phDel">Fotoğrafı kaldır</button>`:''}</div>
 <p class="small" id="phmsg">${ed.phErr?esc(ed.phErr):'Fotoğraf yalnızca bu cihazda saklanır.'}</p></div></div>`;
function phLoad(file){if(!G.ed||!file)return;if(!/^image\//.test(file.type||'image/')){G.ed.phErr='Bu dosya bir resim değil.';render(true);return}
 const url=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{try{const n=Math.min(im.naturalWidth,im.naturalHeight),S0=176,c=document.createElement('canvas');c.width=c.height=S0;const x=c.getContext('2d');
  x.imageSmoothingQuality='high';x.drawImage(im,(im.naturalWidth-n)/2,(im.naturalHeight-n)/2,n,n,0,0,S0,S0);
  const d=c.toDataURL('image/jpeg',.82);if(okPh(d)){G.ed.ph=d;G.ed.phErr=''}else G.ed.phErr='Fotoğraf okunamadı. Başka bir fotoğraf deneyin.'}catch(e){G.ed.phErr='Fotoğraf okunamadı. Başka bir fotoğraf deneyin.'}
  URL.revokeObjectURL(url);render(true);const p=$('#phprev');if(p)p.scrollIntoView({block:'center'})};
 im.onerror=()=>{URL.revokeObjectURL(url);G.ed.phErr='Fotoğraf açılamadı. Başka bir fotoğraf deneyin.';render(true)};
 im.src=url}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.matches&&t.matches('input[data-ph]')){const f=t.files&&t.files[0];t.value='';phLoad(f)}});

/* ilk açılış: hoş geldin, profil oluştur */
const firstRun=()=>!store.setup&&store.kids.length===1&&store.kids[0].name==='Misafir'&&!store.kids[0].stars;
function vWelcome(){if(!G.ed)G.ed={id:store.kids[0].id,name:'',av:store.kids[0].av,lvl:3,auto:true,ph:'',first:true};const ed=G.ed;
 return `<section class="band"><div class="wrap welcome">
 <img class="wlogo3" src="u/m_yildiz.webp" alt="">
 <h1>Hoş geldin, küçük yıldız!</h1><p class="lead">Önce seni tanıyalım. Adını yaz, istersen kendi fotoğrafını çek. Bilgiler yalnızca bu cihazda kalır.</p>
 <div class="kform" id="kform"><label class="fl" for="kname" style="margin-top:0">Adın</label><input id="kname" class="tin" maxlength="20" autocomplete="off" value="${esc(ed.name)}" placeholder="Örneğin Elif">
 ${phForm(ed)}
 <p class="fl">Ya da bir resim seç</p><div class="avs" role="group" aria-label="Resim seç">${AV.map((a,i)=>`<button data-act="edAv" data-v="${i}" aria-pressed="${!ed.ph&&ed.av===i}" aria-label="${a[2]}">${avSvg(i)}</button>`).join('')}</div>
 <p class="fl">Yaşın</p><div class="lvl">${LVN.map((n,i)=>`<button data-act="edLv" data-v="${i+1}" aria-pressed="${ed.lvl===i+1}">${n}</button>`).join('')}</div>
 <div class="row" style="margin-top:18px"><button class="big" style="--c:#1e9a50" data-act="kidSave">Başla</button><button class="ghost" data-act="skipSetup">Şimdilik geç</button></div></div>
 <p class="small" style="margin-top:14px">Sınıfta birden çok çocuk kullanacaksa diğer çocukları sonra “Kim oynuyor?” sayfasından ekleyebilirsiniz.</p></div></section>`}

/* ---------- SAYILAR ---------- */
function vSay(){const t=S.tab.sayilar;
 return head('sayilar','#2166c4','Matematik','Say, rakam yaz, topla, çıkar. Örüntüyü bul, sıra sayılarını öğren, geriye doğru say ve yarış.',[['ogren','Sayılar'],['yaz','Rakam yaz'],['kac','Kaç tane?'],['bakis','Bir bakışta'],['topla','Toplama'],['cikar','Çıkarma'],['oruntu','Örüntü'],['kacinci','Kaçıncı?'],['gerisay','Geri say'],['yarisma','Yarışma']])+
 `<section class="band"><div class="wrap">${t==='oruntu'?orView():t==='kacinci'?kacinciView():t==='gerisay'?geriView():t==='kac'?numGame():t==='bakis'?numDice():t==='yaz'?numWrite():t==='topla'?arView('+'):t==='cikar'?arView('-'):t==='yarisma'?quizView('sayilar'):numLearn()+pLink('balon')}</div></section>`+
 veliBox('Veliler için: matematiği nasıl öğretiriz?','Bu bölüm programın Matematik alanındaki sayma, matematiksel temsil ve işlem becerilerini destekler. Ezbere saymak (bir, iki, üç…) ile nesneleri gerçekten saymak farklı şeylerdir; çocuk ikincisini oyunla öğrenir.',[
 ['Öğren ekranı ne öğretir?',ul(['<b>Birebir eşleme:</b> Her nesneye yalnızca bir kez dokunup bir sayı söylemek.','<b>Son sayı kuralı:</b> En son söylenen sayının toplam miktarı gösterdiği ("Hepsi 7 tane").','<b>Onluk çerçeve:</b> 10’dan büyük sayılarda iki çerçeve görünür: "On yedi, bir onluk ve yedi birliktir." Bu, basamak fikrinin ilk adımıdır.'])],
 ['Rakam yazma',`<p>Turuncu çizgi rakamın nasıl yazıldığını gösterir; yeşil nokta başlama yeridir, numaralar çizgi sırasını belirtir. Çocuk parmağıyla noktalı çizginin üstünden gider ve "Bitti"ye basar. Ekranda yazmak kalem tutmanın yerini tutmaz; aynı rakamı kumda, un tepsisinde ya da kâğıtta da deneyin. Sayfa sayfa rakam yazdırmaya gerek yoktur.</p>`],
 ['Nasıl oynayın?',ul(['Çocuğunuzun her nesneye parmağıyla dokunarak saymasına fırsat verin; acele ettirmeyin.','Yanlış sayarsa düzeltmek yerine "Birlikte bir daha sayalım mı?" deyin.','"Bir bakışta" oyunu 1–5 arası noktaları saymadan tanımayı çalışır; toplama-çıkarmanın temelidir.','Sayı aralığını siz seçersiniz: 1–5, 1–10 ya da 1–20. Seçiminiz her çocuk için ayrı saklanır. Genellikle 3 yaş için 1–5, 4 yaş için 1–10, 5–6 yaş için 1–20 uygundur.'])],
 ['Toplama ve çıkarma nasıl öğretilir?',ul(['<b>Önce gerçek nesneler:</b> Toplamayı "bir araya getirme", çıkarmayı "ayırma, eksiltme" olarak gerçek nesnelerle oynayın: "Sepette 2 elma var, 1 elma daha koydum. Şimdi sepette kaç elma var?" Bir kutuya oyuncak koyup çıkararak da oynayabilirsiniz.','<b>Sonra resimler:</b> "Öğren" bölümü aynı adımları bir sepetle gösterir: sepette birkaç elma var, elmalar sepete konur ya da sepetten çıkarılır. Sonra çocuğa "Sepette kaç elma var?" diye sorulur; çocuk elmalara dokunarak sayar ve cevabı seçer. En son hep birlikte sayılır ve işlem yazılır.','<b>En son işaretler:</b> +, − ve = işaretlerini çocuk nesnelerle anlamı kavradıktan sonra tanıtın. Bu yaşta işaret ezberletmek gerekmez.','<b>Uygula bölümü:</b> Sorular sepet ya da kutu ile sorulur: "Kutuda üç top var. Kutuya iki top daha koyuyoruz. Şimdi kutuda kaç top var?" Çocuk nesnelere dokunarak sayar ve sonucu seçer. Parmaklarla saymak da tamamen doğaldır.','Önce 5’e kadar, sonra 10’a kadar çalışın. Aralığı "5’e kadar" ve "10’a kadar" düğmeleriyle siz seçersiniz.'])],
 ['Yaşa göre beklenti',`<p>3 yaşında çocuklar genellikle küçük miktarlarla (1–3) başlar; 4 yaşında 10’a kadar nesne sayma gelişir; 5–6 yaşında 20’ye kadar ritmik sayma ve 10’a kadar rakam tanıma yaygındır. Her çocuğun hızı farklıdır.</p>`]])}
function numLearn(){const n=S.n,o=CNT[(n-1)%CNT.length];
 return `<div class="numgrid">
 <div class="numbig" style="background:${NCOL[(n-1)%10]}"><span class="d">${n}</span><span class="w">${NW[n]}</span>${enTag(W(n))}<button data-act="sayN">${SPK}Dinle</button></div>
 <div><p class="ins">${cap(o.dat)} dokunarak say!</p>${objBtns(o,n).replace('class="objs','data-o="'+((n-1)%CNT.length)+'" class="objs')}<p class="msg" id="msg" aria-live="polite"></p>
 <h3 class="h3">Onluk çerçeve</h3><p class="small">${n>10?`${Wc(n)}: bir onluk (10) ve ${n===20?'bir onluk daha':`${n-10} birlik`}.`:n<10?`Her nokta bir nesne. ${10-n} göz boş.`:'Çerçeve doldu: 10, yani bir onluk!'}</p>${tenFrames(n)}</div></div>
 <div class="strip" role="group" aria-label="Sayı seç">${Array.from({length:20},(_,i)=>`<button data-act="setN" data-v="${i+1}" aria-current="${i+1===n}">${i+1}</button>`).join('')}</div>
 <div class="row" style="margin-top:14px"><button class="ghost" data-act="setN" data-v="${n>1?n-1:20}">Önceki sayı</button><button class="big" style="--c:#2166c4" data-act="setN" data-v="${n<20?n+1:1}">Sonraki sayı</button></div>`}
function numWrite(){const n=S.wn;const ds=String(n).split('').map(Number);const paths=ds.flatMap((d,i)=>DIG[d].map(p=>shiftD(p,i*100)));
 return `<div class="picker" role="group" aria-label="Rakam seç">${Array.from({length:21},(_,i)=>`<button data-act="setWn" data-v="${i}" aria-current="${i===n}">${i}</button>`).join('')}</div>
 <div class="trace"><div>${traceBox('n'+n,paths,[ds.length*100,140],{brush:8,area:'sayilar',rk:['sayilar|yaz:'+n,`${n} rakamını yazma`]})}</div>
 <div class="tside"><p class="steptxt"><b style="font-size:1.6em;color:var(--blue)">${n}</b> · ${NW[n]}</p><p class="steptxt" style="font-size:20px">${P.digT(n)}</p>${traceTools(P.digT(n))}</div></div>`}
const rngBtns=()=>`<div class="lvl" role="group" aria-label="Sayı aralığı"><span class="small" style="margin:0 4px 0 0">Sayı aralığı:</span>${[5,10,20].map(r=>`<button data-act="setRng" data-v="${r}" aria-pressed="${NMAX()===r}">1–${r}</button>`).join('')}</div>`;
function newKac(){const max=NMAX();let n=+(weakPick('sayilar',id=>/^c:\d+$/.test(id)&&+id.slice(2)<=max)||'').slice(2)||0;if(!n)do{n=1+rnd(max)}while(G.kac&&n===G.kac.n&&max>1);G.kac={n,o:rnd(CNT.length),opts:distinct(n,max,1,NOPT('sayilar')),done:false,miss:0}}
function numGame(){if(!G.kac||G.kac.n>NMAX())newKac();const q=G.kac,o=CNT[q.o];
 return `${rngBtns()}
 <p class="ins">Kaç tane ${o.n} var? Dokunarak say, sonra doğru sayıyı seç.</p>${objBtns(o,q.n,'g')}
 <div class="opts" style="--c:#2166c4">${q.opts.map(v=>`<button class="opt" data-act="ansKac" data-v="${v}">${v}</button>`).join('')}</div>
 <p class="msg" id="msg" aria-live="polite"></p><div class="row" style="margin-top:10px"><button class="ghost" data-act="sayKac">Soruyu dinle</button><button class="ghost" data-act="newKac">Yeni soru</button></div>`}
const DIE={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8]};
const dieSvg=n=>`<svg viewBox="0 0 120 120" aria-label="${n} nokta">${DIE[n].map(i=>`<circle cx="${30+(i%3)*30}" cy="${30+Math.floor(i/3)*30}" r="11" fill="#e23744"/>`).join('')}</svg>`;
const DMAX=()=>LV('sayilar')===1?3:5;
function numDice(){if(!G.die)G.die={n:1+rnd(DMAX()),state:'wait'};const d=G.die;
 return `<p class="ins">Noktalar bir an görünecek. Saymadan, bir bakışta kaç tane olduğunu bul!</p>
 <div class="row" style="gap:20px;align-items:center"><div class="die" id="die">${d.state==='show'||d.state==='ok'?dieSvg(d.n):'?'}</div><button class="big" style="--c:#2166c4" data-act="showDie">${d.state==='ok'?'Yeni noktalar':'Göster'}</button></div>
 <div class="opts" style="--c:#2166c4">${Array.from({length:DMAX()},(_,i)=>i+1).map(v=>`<button class="opt${d.state==='ok'&&v===d.n?' ok':''}" data-act="ansDie" data-v="${v}">${v}</button>`).join('')}</div><p class="msg" id="msg" aria-live="polite"></p>`}
/* ---------- TOPLAMA VE ÇIKARMA ---------- */
const ADDX=[[1,1],[2,1],[1,2],[2,2],[3,1],[2,3],[3,2],[4,1],[1,3],[3,3],[4,2],[5,2],[4,3],[3,5],[6,2],[4,4],[5,3],[6,3],[5,5],[7,3]];
const SUBX=[[2,1],[3,1],[3,2],[4,1],[4,2],[4,3],[5,1],[5,2],[5,3],[5,4],[6,2],[6,3],[7,2],[7,4],[8,3],[8,5],[9,4],[10,3],[10,5],[10,6]];
const AOBJ=CNT[0],SOBJ=CNT[4];
const arList=op=>op==='+'?ADDX.filter(([a,b])=>a+b<=ARNG()):SUBX.filter(([a])=>a<=ARNG());
const arSteps=(op,a,b)=>op==='+'?[P.bIn('s',a),P.bAdd('s',b),P.bHow('s'),P.bCnt,P.bAddEnd(a,b)]:[P.bIn('s',a),P.bOut('s',b),P.bLeft('s'),P.bCntL,P.bSubEnd(a,b)];
const arItems=(o,n,cls,tap,start=0)=>Array.from({length:n},(_,i)=>tap?`<button class="obj ${cls}" data-act="tapObj" aria-label="${o.n} ${start+i+1}">${ic(o.k,o.c)}<b class="badge"></b></button>`:`<span class="obj ${cls}">${ic(o.k,o.c)}<b class="badge"></b></span>`).join('');
const SGN={'+':'+','-':'−'};
const arPic=(a,b,op,o)=>op==='+'?`<div class="objs arq"><div class="grp g1">${arItems(o,a,'',false)}</div><span class="op">+</span><div class="grp g2">${arItems(o,b,'',false)}</div></div>`:`<div class="objs arq"><div class="grp g1">${arItems(o,a-b,'',false)}${arItems(o,b,'gone',false)}</div></div>`;
function arnBtns(){return `<div class="lvl" role="group" aria-label="Sayı aralığı"><span class="small" style="margin:0 4px 0 0">Sayılar:</span>${[5,10].map(r=>`<button data-act="setArng" data-v="${r}" aria-pressed="${ARNG()===r}">${r===5?'5’e kadar':'10’a kadar'}</button>`).join('')}</div>`}
function arView(op){const k=op==='+'?'adl':'sbl',g=G[k]||(G[k]={m:'ogren',i:0,s:0});
 const sub=`<div class="lvl" style="--blue:#2166c4"><button data-act="arMode" data-o="${op}" data-v="ogren" aria-pressed="${g.m==='ogren'}">1. Öğren</button><button data-act="arMode" data-o="${op}" data-v="uygula" aria-pressed="${g.m==='uygula'}">2. Uygula</button></div>`;
 return sub+arnBtns()+(g.m==='uygula'?arPractice(op):arLearn(op,g))}
/* sepet ve kutu: nesneler kabın içine konur, kabdan çıkarılır */
const BSK={s:{o:CNT[0],svg:`<svg class="bskbg" viewBox="0 0 300 210" aria-hidden="true"><path d="M44 96C44 6 256 6 256 96" fill="none" stroke="#7a4a1f" stroke-width="13" stroke-linecap="round"/><path d="M44 96C44 6 256 6 256 96" fill="none" stroke="#c8894a" stroke-width="5" stroke-linecap="round"/><ellipse cx="150" cy="94" rx="134" ry="16" fill="#6b3f19"/><path d="M18 94H282L254 200Q252 206 246 206H54Q48 206 46 200Z" fill="#d9a25c"/><g fill="none" stroke="#b07a38" stroke-width="4">${[114,134,154,174,194].map(y=>{const d=(y-94)/112*28;return `<path d="M${18+d} ${y}H${282-d}"/>`}).join('')}</g><g stroke="#c28a45" stroke-width="2.5">${Array.from({length:11},(_,i)=>{const x=40+i*22,b=54+i*19.2;return `<path d="M${x} 100L${b.toFixed(1)} 204"/>`}).join('')}</g><rect x="12" y="84" width="276" height="20" rx="10" fill="#b87a36"/><path d="M24 94H276" stroke="#e0b070" stroke-width="3" stroke-dasharray="10 8"/></svg>`},
 k:{o:{k:'top',n:'top'},svg:`<svg class="bskbg" viewBox="0 0 300 210" aria-hidden="true"><path d="M26 94L6 54L66 46L82 94Z" fill="#e8b97e" stroke="#9a6a35" stroke-width="3" stroke-linejoin="round"/><path d="M274 94L294 54L234 46L218 94Z" fill="#e8b97e" stroke="#9a6a35" stroke-width="3" stroke-linejoin="round"/><rect x="26" y="84" width="248" height="16" fill="#8c5a2b"/><rect x="26" y="94" width="248" height="112" rx="6" fill="#d99a5b" stroke="#9a6a35" stroke-width="3"/><rect x="128" y="94" width="44" height="112" fill="#e8c18a" opacity=".55"/><path d="M40 190h40M220 190h40" stroke="#b9803f" stroke-width="3" stroke-linecap="round"/></svg>`}};
const bItem=(o,cls,tap,i,d)=>tap?`<button class="obj ${cls}" data-act="tapObj" aria-label="${o.n} ${i}"${d!=null?` style="--d:${d}"`:''}>${ic(o.k,o.c)}<b class="badge"></b></button>`:`<span class="obj ${cls}"${d!=null?` style="--d:${d}"`:''}>${ic(o.k,o.c)}<b class="badge"></b></span>`;
/* kab: içinde "od" (önceden olan) ve "nw" (yeni konan) nesneler; dışarıda tabakta çıkarılanlar */
function bScene(c,od,nw,out,o2){const B=BSK[c],o=B.o,tap=o2.tap,cnt=o2.cnt;let h='',n=0;
 for(let i=0;i<od;i++){n++;h+=bItem(o,'od'+(cnt?' done':''),tap,n).replace('<b class="badge"></b>',`<b class="badge">${cnt?n:''}</b>`)}
 for(let i=0;i<nw;i++){n++;h+=bItem(o,'nw'+(o2.drop?' drop':'')+(cnt?' done':''),tap,n,o2.drop?i:null).replace('<b class="badge"></b>',`<b class="badge">${cnt?n:''}</b>`)}
 const plate=out?`<div class="bplate"><span class="small">${c==='k'?'Kutudan çıkanlar':'Sepetten çıkanlar'}</span><div class="bpl">${Array.from({length:out},(_,i)=>bItem(o,'ot'+(o2.drop?' leave':''),false,i+1,o2.drop?i:null)).join('')}</div></div>`:'';
 return `<div class="bscene"><div class="bsk${c==='k'?' box':''}" role="img" aria-label="${c==='k'?'Kutu':'Sepet'}: ${od+nw} ${o.n}">${B.svg}<div class="objs bin" id="arl" style="--w:${Math.max(1,od+nw<=5?od+nw:Math.ceil((od+nw)/2))*58+2}px">${h}</div></div>${plate}</div>`}
function arLearn(op,g){const L=arList(op);if(g.i>=L.length)g.i=0;const [a,b]=L[g.i],st=arSteps(op,a,b);if(g.s>=st.length)g.s=st.length-1;const s=g.s,add=op==='+',ans=add?a+b:a-b;
 const vis=add?bScene('s',a,s>=1?b:0,0,{drop:s===1,tap:s===2,cnt:s>3}):bScene('s',s>=1?a-b:a,0,s>=1?b:0,{drop:s===1,tap:s===2,cnt:s>3});
 if(!g.q||g.q.i!==g.i||g.q.op!==op)g.q={i:g.i,op,opts:distinct(ans,Math.max(ans+2,5),add?2:1,3),ok:false};
 const eq=`<div class="eqn${s>=4?'':' off'}"><b class="na">${a}</b><i>${SGN[op]}</i><b class="nb">${b}</b><i>=</i><b class="nc">${ans}</b></div>`;
 const ask=s===2?`<p class="small" style="margin:-4px 0 10px">${add?'Elmalara dokunarak sayabilirsin.':'Sepette kalan elmalara dokunarak sayabilirsin.'} Sonra doğru sayıyı seç.</p><div class="opts" style="--c:#2166c4">${g.q.opts.map(v=>`<button class="opt${g.q.ok&&v===ans?' ok':''}" data-act="arAns" data-o="${op}" data-v="${v}">${v}</button>`).join('')}</div><p class="msg" id="msg" aria-live="polite">${g.q.ok?`Evet! Sepette ${ans} elma ${add?'var':'kaldı'}.`:''}</p>`:'';
 return `<div class="arl"><div class="arbox">${vis}${eq}</div>
 <div><p class="stepno">Adım ${s+1} / ${st.length} · Örnek ${g.i+1} / ${L.length}</p><div class="dots">${st.map((_,i)=>`<span class="${i<=s?'on':''}"></span>`).join('')}</div>
 <p class="steptxt">${st[s]}</p>${ask}
 <div class="row"><button class="ghost" data-act="arStep" data-o="${op}" data-v="-1" ${s===0?'disabled':''}>Önceki adım</button><button class="big${s===2&&g.q.ok?' pulse2':''}" style="--c:#1e9a50" data-act="arStep" data-o="${op}" data-v="1" ${s===st.length-1?'disabled':''}>İleri</button><button class="ghost" data-act="arSay" data-o="${op}">Dinle</button></div>
 <div class="row" style="margin-top:10px"><button class="ghost" data-act="arNext" data-o="${op}">Başka örnek</button><button class="big" style="--c:#2166c4" data-act="arMode" data-o="${op}" data-v="uygula">Hazırım, uygulayalım</button></div></div></div>
 <div class="signs"><button data-act="say" data-t="${P.plusT}"><b>+</b><span><b>artı</b>Ekle, bir araya getir.</span></button><button data-act="say" data-t="${P.minusT}"><b>−</b><span><b>eksi</b>Çıkar, ayır.</span></button><button data-act="say" data-t="${P.equalT}"><b>=</b><span><b>eşittir</b>Sonucu gösterir.</span></button></div>`}
function newAr(op){const R=ARNG(),pre=op==='+'?'a:':'e:';
 const wk=weakPick('sayilar',id=>{if(!id.startsWith(pre))return false;const [x,y]=id.slice(2).split(/[+-]/).map(Number);return op==='+'?x+y<=R:x<=R});
 let a,b;if(wk)[a,b]=wk.slice(2).split(/[+-]/).map(Number);else{let g=0;do{if(op==='+'){a=1+rnd(R-1);b=1+rnd(R-a)}else{a=2+rnd(R-1);b=1+rnd(a-1)}}while(G.ar&&G.ar.a===a&&G.ar.b===b&&g++<10)}
 const ans=op==='+'?a+b:a-b,c=Math.random()<.5?'s':'k';
 return G.ar={op,R,a,b,ans,c,opts:distinct(ans,R,op==='+'?2:1,NOPT('sayilar')),done:false,miss:0,key:'sayilar|'+pre+a+op+b,lab:`${a} ${SGN[op]} ${b}`,t:op==='+'?[P.bIn(c,a),P.bAdd(c,b),P.bHow(c)]:[P.bIn(c,a),P.bOut(c,b),P.bLeft(c)],okS:op==='+'?P.addOk(a,b):P.subOk(a,b)}}
function arPractice(op){let q=G.ar;if(!q||q.op!==op||q.R!==ARNG()||!q.c)q=newAr(op);const add=op==='+',nm=BSK[q.c].o.n;
 const pic=add?bScene(q.c,q.a,q.b,0,{drop:!q.done,tap:true}):bScene(q.c,q.a-q.b,0,q.b,{drop:!q.done,tap:true});
 return `<p class="ins">${q.t.join(' ')}</p><p class="small" style="margin:-6px 0 10px">${add?`${q.c==='k'?'Kutudaki':'Sepetteki'} ${nm === 'top'?'toplara':'elmalara'} dokunarak say.`:`${q.c==='k'?'Kutuda':'Sepette'} kalanlara dokunarak say.`}</p><div class="arbox" style="min-height:0">${pic}</div>
 <div class="eqn sm"><b class="na">${q.a}</b><i>${SGN[op]}</i><b class="nb">${q.b}</b><i>=</i><b class="nc">${q.done?q.ans:'?'}</b></div>
 <div class="opts" style="--c:#2166c4">${q.opts.map(v=>`<button class="opt${q.done&&v===q.ans?' ok':''}" data-act="ansAr" data-v="${v}">${v}</button>`).join('')}</div>
 <p class="msg" id="msg" aria-live="polite"></p><div class="row" style="margin-top:10px"><button class="ghost" data-act="sayAr">Soruyu dinle</button><button class="ghost" data-act="newAr">Yeni soru</button></div>`}
/* yarışmaya toplama ve çıkarma soruları */
function mathQOpts(){const m=K().qop||0;return `${rngBtns()}<div class="lvl" role="group" aria-label="Toplama ve çıkarma soruları"><span class="small" style="margin:0 4px 0 0">Toplama–çıkarma soruları:</span>${[[0,'Yok'],[5,'5’e kadar'],[10,'10’a kadar']].map(([v,l])=>`<button data-act="setQop" data-v="${v}" aria-pressed="${m===v}">${l}</button>`).join('')}</div>`}
{const Q=QUIZ.sayilar,k0=Q.keys,q0=Q.q;Q.t='Matematik yarışması';
 Q.keys=()=>{const k=k0(),m=K().qop;if(m===5||m===10){const ad=[],sb=[];for(let a=1;a<m;a++)for(let b=1;a+b<=m;b++)ad.push(`a:${a}+${b}`);for(let a=2;a<=m;a++)for(let b=1;b<a;b++)sb.push(`e:${a}-${b}`);k.push(...shuf(ad).slice(0,12),...shuf(sb).slice(0,12))}return k};
 Q.q=id=>{const t=id[0];if((t==='a'||t==='e')&&id[1]===':'){const op=t==='a'?'+':'-',[x,y]=id.slice(2).split(op).map(Number);if(!(x>=1&&y>=1&&x<=20&&y<=20)||(op==='-'&&y>=x)||(op==='+'&&x+y>20))return null;
   const ans=op==='+'?x+y:x-y,o=CNT[rnd(CNT.length)];
   return {t:op==='+'?P.addQ(x,y):P.subQ(x,y),s:op==='+'?P.addQ(x,y):P.subQ(x,y),pic:arPic(x,y,op,o),opts:distinct(ans,Math.max(ans+2,5),op==='+'?2:1,NOPT('sayilar')).map(v=>opN(v,v)),ans,okS:op==='+'?P.addOk(x,y):P.subOk(x,y),lab:`${x} ${SGN[op]} ${y}`}}
  return q0(id)}}

/* ---------- SESLER ---------- */
function vSes(){const t=S.tab.sesler;
 return head('sesler','#e23744','Okuma yazma etkinlikleri','Sesli harfleri tanı, heceleri say, uyaklı sözcükleri bul, çizgi çalış, hikâye dinle, bilmeceleri çöz.',[['ogren','Öğren'],['bas','Hangi sesle?'],['yaz','Harf çiz'],['hece','Hece'],['uyak','Uyak'],['cizgi','Çizgi'],['hikaye','Hikâye'],['bilmece','Bilmece'],['yarisma','Yarışma']])+
 `<section class="band"><div class="wrap">${t==='hece'?heceView():t==='uyak'?uyakView():t==='cizgi'?cizgiView():t==='hikaye'?hikayeView():t==='bilmece'?bilmeceView():t==='bas'?vowGame():t==='yaz'?vowWrite():t==='yarisma'?quizView('sesler'):vowLearn()}</div></section>`+
 veliBox('Veliler için: seslerle nasıl tanışırız?','Bu bölüm programın Türkçe alanındaki erken okuryazarlık becerisini (ses, harf ve yazı farkındalığı) destekler. Okul öncesinde amaç çocuğa okumayı öğretmek değil; sesleri fark etmesini ve harflerle tanışmasını sağlamaktır. Resmî okuma-yazma öğretimi 1. sınıfta başlar.',[
 ['Harfin adını değil, sesini söyleyin',`<p>Türkçede 8 sesli harf vardır: a, e, ı, i, o, ö, u, ü. Bunları "a sesi", "e sesi" diye söyleyin. Sessiz harflerde de "be, ce" yerine sesin kendisini söylemek 1. sınıftaki ses temelli okuma yöntemine uygundur.</p>`],
 ['Ekranda ne var?',ul(['<b>Öğren:</b> her sesli harf için o sesle başlayan 5 resimli sözcük (toplam 40) ve ağız şekli ipucu.','<b>Hangi sesle?:</b> resmi görüp sözcüğü dinler, ilk sesi bulur. Bu, ilk ses farkındalığıdır.','<b>Harf çiz:</b> küçük ve büyük harfi parmağıyla çizgili sayfada, noktalı çizginin üstünden çizer.','<b>Hece:</b> sözcüğü dinler, her hecede el çırpar ve hece sayısını seçer.','<b>Uyak:</b> sonu aynı biten sözcükleri bulur (tuz–buz, inek–ördek).','<b>Çizgi:</b> dik, yatay, eğik, zikzak, dalgalı ve helezon çizgilerle yazıya hazırlık yapar.','<b>Hikâye ve bilmece:</b> kısa hikâyeyi dinler, resimli sorularla anladığını gösterir; bilmeceleri çözer.','<b>Yarışma:</b> tek başına ya da iki takım hâlinde 10 soru.'])],
 ['Ekranda çizmek kalem tutmanın yerini tutmaz',`<p>Parmakla çizmek harfin yönünü öğrenmeye yardım eder. Küçük kas gelişimi için kalemle, boya kalemiyle, kumda ya da un dolu bir tepside parmakla çizmek de gerekir. Çocuğu sayfa sayfa harf yazmaya zorlamayın; kısa ve oyunlu tutun.</p>`],
 ['Evde devam edin',ul(['Arabada "a sesiyle başlayan ne var?" oyunu oynayın.','Aile bireylerinin adlarının ilk sesini bulun: "Ayşe, a sesiyle başlıyor."','Kitap okurken parmağınızla yazıyı soldan sağa takip edin.','Tekerlemeler ve uyaklı şiirler söyleyin: kedi–dedi, kaz–yaz.'])],
 ['Kalın ve ince sesliler',`<p>a, ı, o, u kalın; e, i, ö, ü ince seslilerdir. Bunu çocuğa öğretmeniz gerekmez; ama ö, ü ve ı seslerinin sık karıştırıldığını bilmek sabırlı olmanıza yardım eder.</p>`]])}
const vowPicker=(act,cur)=>`<div class="picker" role="group" aria-label="Harf seç" style="--c:#e23744">${VOW.map((x,i)=>`<button data-act="${act}" data-v="${i}" aria-current="${i===cur}">${x.V} ${x.v}</button>`).join('')}</div>`;
function vowLearn(){const x=VOW[S.vow];
 return `<div class="row" style="margin-bottom:14px"><p class="ins" style="margin:0">Türkçede 8 sesli harf var.</p><button class="ghost" data-act="say" data-t="${P.vowIntro}">Dinle</button></div>${vowPicker('setVow',S.vow)}
 <div class="vgrid"><div class="letter">${x.V} ${x.v}<br><button data-act="say" data-t="${P.vow(x)}">${SPK}${x.v} sesi</button></div>
 <div><p class="ins">"${x.v}" sesiyle başlayan sözcükler. Resme dokun, dinle!</p><div class="words">${x.w.map(([k,w],i)=>{const B=i%2===1;return `<button class="wcard${B?' cap':''}" data-act="say" data-t="${w}">${ic(k)}<b>${B?w.charAt(0).toLocaleUpperCase('tr-TR'):w.charAt(0)}</b>${w.slice(1)}</button>`}).join('')}</div>
 <p class="small capnote"><b>${x.V}</b> ile <b>${x.v}</b> aynı sesi gösterir. Büyük harf ${x.V}, küçük harf ${x.v}. Bazı sözcükleri büyük harfle başlattık.</p>
 <p class="mouth"><b>Ağzımız nasıl olur?</b> ${x.m}</p>${x.v==='a'?pLink('ari'):x.v==='e'?pLink('elma'):''}
 <div class="row" style="margin-top:14px"><button class="ghost" data-act="setVow" data-v="${(S.vow+7)%8}">Önceki ses</button><button class="big" style="--c:#e23744" data-act="setVow" data-v="${(S.vow+1)%8}">Sonraki ses</button></div></div></div>`}
function newBas(){const wk=weakPick('sesler',id=>id.startsWith('w:'));let w=wk&&WORDS.find(x=>'w:'+x.k===wk);if(!w)do{w=pick(WORDS)}while(G.bas&&w===G.bas.w);G.bas={w,o:others(8,w.vi,NOPT('sesler')),done:false,miss:0,up:Math.random()<.5}}
function vowGame(){if(!G.bas)newBas();const q=G.bas;
 return `<p class="ins">Resme bak, sözcüğü dinle. Hangi sesle başlıyor?</p>
 <div class="row hsr" style="gap:20px;align-items:center"><div class="picbig">${ic(q.w.k)}</div><div>${q.done?`<p class="steptxt" style="margin:0 0 8px"><b style="color:var(--red)">${q.up?q.w.w.charAt(0).toLocaleUpperCase('tr-TR'):q.w.w.charAt(0)}</b>${q.w.w.slice(1)}</p>`:''}<button class="ghost" data-act="sayBas">Sözcüğü dinle</button></div></div>
 <div class="lopts">${q.o.map(i=>`<button class="${q.up?'two ':''}${q.done&&i===q.w.vi?'ok':''}" data-act="ansBas" data-v="${i}" aria-label="${VOW[i].v} sesi">${q.up?VOW[i].V+' ':''}${VOW[i].v}</button>`).join('')}</div>
 <p class="msg" id="msg" aria-live="polite"></p><div class="row" style="margin-top:10px"><button class="ghost" data-act="newBas">Yeni resim</button></div>`}
function vowWrite(){const x=VOW[S.wv],up=S.wcase==='up';const paths=LET[x.v][up?'up':'lo'];
 return `${vowPicker('setWv',S.wv)}<div class="lvl" style="--blue:#e23744">${[['lo','Küçük harf'],['up','Büyük harf']].map(([v,l])=>`<button data-act="wcase" data-v="${v}" aria-pressed="${S.wcase===v}">${l}</button>`).join('')}</div>
 <div class="trace"><div style="max-width:360px">${traceBox('v'+S.wv+S.wcase,paths,[100,140],{brush:8,lines:[18,56,125],area:'sesler',rk:['sesler|harf:'+S.wv+':'+S.wcase,`"${up?x.V:x.v}" harfini çizme`]})}</div>
 <div class="tside"><p class="steptxt"><b style="font-size:1.8em;color:var(--red)">${up?x.V:x.v}</b></p><p class="steptxt" style="font-size:20px">Yeşil noktadan başla. Numaralar hangi çizgiyi önce çizeceğini gösterir.</p>${traceTools(P.yazV(x.v))}</div></div>`}
/* ---------- v11: İngilizce modda "Türkçe" bölümünün yerine ABC: İngiliz alfabesi ---------- */
/* İngilizce yazılmış metin: çevirmeden aynen kullan (ekranda ve seste) */
const EO=s=>{if(typeof s==='string'&&s&&!TRX.has(s))TRX.set(s,s);return s};
/* yeni resimler */
Object.assign(I,{
 kralice:()=>`<path d="M12 40c-2 10 0 18 4 22M52 40c2 10 0 18-4 22" stroke="#6b3f1f" stroke-width="7" fill="none" stroke-linecap="round"/><g transform="translate(7 13) scale(.78)">${faceSvg('mutlu')}</g><path d="M15 20l3-13 8 8 6-11 6 11 8-8 3 13z" fill="#ffc21a" stroke="#e09b00" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="14" r="2.6" fill="#e23744"/><circle cx="22" cy="16" r="1.8" fill="#2f7de1"/><circle cx="42" cy="16" r="1.8" fill="#2f7de1"/>`,
 vazo:()=>`<path d="M32 32V14M32 32L21 17M32 32l11-15" stroke="#2f9e44" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M14 22c4-2 7 0 8 3M50 22c-4-2-7 0-8 3" stroke="#2f9e44" stroke-width="2" fill="none"/>${[[32,11,'#e23744'],[20,15,'#ffc21a'],[44,15,'#f59ab8']].map(([x,y,c])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle cx="${(4.6*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(4.6*Math.sin(a*Math.PI/180)).toFixed(1)}" r="3.6" fill="${c}"/>`).join('')}<circle r="2.6" fill="#ffe27a"/></g>`).join('')}<rect x="23" y="30" width="18" height="6" rx="2" fill="#1f5fb8"/><path d="M24 36h16c0 7 7 10 7 17 0 6-6 9-15 9s-15-3-15-9c0-7 7-10 7-17z" fill="#2f7de1"/><path d="M22 46c-2 4-2 8 0 11" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>`,
 yoyo:()=>`<path d="M36 40C31 26 24 15 19 6" stroke="#6b5f4b" stroke-width="2.2" fill="none"/><circle cx="18" cy="6" r="3.4" fill="none" stroke="#6b5f4b" stroke-width="2.2"/><circle cx="36" cy="42" r="19" fill="#e23744"/><circle cx="36" cy="42" r="13" fill="#ff7a7a"/><path d="M36 29a13 13 0 0 1 13 13" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="36" cy="42" r="4.5" fill="#fff"/>`,
 zebra:()=>`<path d="M19 16l3-12 8 9M45 16l-3-12-8 9" fill="#fff" stroke="#26303f" stroke-width="2.5" stroke-linejoin="round"/><path d="M27 9l2-7 3 5 3-5 2 7z" fill="#26303f"/><path d="M32 8c12 0 16 10 16 22 0 10-5 16-7 22-2 6-5 10-9 10s-7-4-9-10c-2-6-7-12-7-22 0-12 4-22 16-22z" fill="#fff" stroke="#26303f" stroke-width="2.5"/><path d="M17 21q7 3 10 0M47 21q-7 3-10 0M16.5 31q8 3 11-1M47.5 31q-8 3-11-1M20 41q6 2 8-2M44 41q-6 2-8-2M29 14q3 3 6 0" stroke="#26303f" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="25" cy="29" r="2.8" fill="#26303f"/><circle cx="39" cy="29" r="2.8" fill="#26303f"/><ellipse cx="32" cy="52" rx="9.5" ry="8.5" fill="#6b6359"/><circle cx="28.5" cy="51" r="1.6" fill="#26303f"/><circle cx="35.5" cy="51" r="1.6" fill="#26303f"/>`,
 meyvesuyu:()=>`<path d="M37 24L45 5h7" stroke="#e23744" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 16h30l-4 43H21z" fill="#eef7ff" stroke="#9fb3c8" stroke-width="2.4" stroke-linejoin="round"/><path d="M18.8 28h26.4l-3 30.8H21.8z" fill="#f08a24"/><path d="M23 33c-1 7-1 15 0 21" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="17" cy="18" r="9" fill="#ffb347" stroke="#f08a24" stroke-width="2.4"/><path d="M17 10v16M9 18h16M11.3 12.3l11.4 11.4M22.7 12.3L11.3 23.7" stroke="#fff3d6" stroke-width="1.3"/>`,
 anahtar:()=>`<circle cx="19" cy="32" r="11" fill="none" stroke="#e0a800" stroke-width="7"/><circle cx="19" cy="32" r="11" fill="none" stroke="#ffd24d" stroke-width="2.5"/><path d="M30 32h27M49 32v10M56 32v7" stroke="#e0a800" stroke-width="7" stroke-linecap="round"/>`});
/* harfler ve örnek sözcükler: [resim, sözcük] */
const ABCL='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const ABCW={A:[['elma','apple'],['ucak','aeroplane']],B:[['top','ball'],['ari','bee'],['ayi','bear'],['balon','balloon'],['muz','banana'],['otobus','bus'],['kus','bird'],['kitap','book']],
 C:[['kedi','cat'],['araba','car'],['pasta','cake'],['havuc','carrot'],['inek','cow'],['mum','candle']],D:[['kopek','dog'],['ordek','duck'],['davul','drum'],['yunus','dolphin'],['dinozor','dinosaur']],
 E:[['yumurta','egg'],['kulak','ear']],F:[['balik','fish'],['tilki','fox'],['kurbaga','frog'],['cicek','flower']],G:[['uzum','grapes'],['keci','goat'],['gozluk','glasses']],
 H:[['at','horse'],['ev','house'],['kalp','heart'],['kirpi','hedgehog'],['helikopter','helicopter'],['bal','honey']],I:[['dondurma','ice cream'],['buz','ice']],J:[['meyvesuyu','juice'],['kavanoz','jar']],
 K:[['ucurtma','kite'],['anahtar','key']],L:[['limon','lemon'],['yaprak','leaf']],M:[['ay','moon'],['sut','milk'],['mantar','mushroom'],['miknatis','magnet']],N:[['burun','nose'],['findik','nut'],['igne','needle']],
 O:[['portakal','orange'],['baykus','owl'],['ahtapot','octopus']],P:[['armut','pear'],['penguen','penguin'],['balkabagi','pumpkin'],['kalem','pencil'],['piyano','piano']],Q:[['kralice','queen']],
 R:[['tavsan','rabbit'],['roket','rocket'],['yagmur','rain']],S:[['gunes','sun'],['yildiz','star'],['kardanadam','snowman'],['kasik','spoon'],['sincap','squirrel'],['koyun','sheep'],['gemi','ship'],['sabun','soap']],
 T:[['agac','tree'],['tren','train'],['kaplumbaga','tortoise'],['domates','tomato'],['dis','tooth'],['cay','tea']],U:[['semsiye','umbrella'],['uniforma','uniform']],V:[['vazo','vase'],['menekse','violet']],
 W:[['karpuz','watermelon'],['balina','whale'],['su','water']],X:[['ksilofon','xylophone']],Y:[['yoyo','yo-yo'],['yogurt','yoghurt']],Z:[['zebra','zebra']]};
const LSAY=L=>EO(`The letter ${L}.`),LFOR=(L,w)=>EO(`${L} is for ${w}.`);
/* harf çizgileri: 100×140 kutu, üst çizgi 16, orta 54, taban 110, kuyruk 134 */
const LETEN={
 A:[['M50 16L18 110','M50 16L82 110','M31 76L69 76'],['M74 66C66 50 28 50 26 82C24 116 66 118 74 92','M75 54L75 110']],
 B:[['M28 16L28 110','M28 16L56 16C82 16 82 60 56 60L28 60','M28 60L60 60C88 60 88 110 60 110L28 110'],['M28 16L28 110','M28 84C28 50 76 48 76 82C76 118 28 116 28 88']],
 C:[['M78 32C68 10 22 10 22 63C22 116 68 116 78 94'],['M74 66C64 48 26 48 26 82C26 116 64 116 74 98']],
 D:[['M28 16L28 110','M28 16L48 16C92 16 92 110 48 110L28 110'],['M74 66C66 48 26 48 26 82C26 116 66 118 74 96','M74 16L74 110']],
 E:[['M28 16L28 110','M28 16L76 16','M28 62L68 62','M28 110L76 110'],['M28 84L74 84C74 54 30 46 27 80C24 116 62 122 76 102']],
 F:[['M28 16L28 110','M28 16L76 16','M28 62L68 62'],['M70 24C62 12 42 14 42 34L42 110','M26 56L62 56']],
 G:[['M78 32C68 10 22 10 22 63C22 116 70 118 80 90L80 66L56 66'],['M74 66C66 48 26 48 26 80C26 112 66 112 74 92','M74 54L74 118C74 140 32 140 26 124']],
 H:[['M24 16L24 110','M76 16L76 110','M24 62L76 62'],['M28 16L28 110','M28 80C28 48 74 46 74 76L74 110']],
 I:[['M50 16L50 110','M32 16L68 16','M32 110L68 110'],['M50 54L50 110','dot:50,34']],
 J:[['M64 16L64 86C64 116 28 116 26 92','M44 16L84 16'],['M56 54L56 118C56 138 32 138 26 124','dot:56,34']],
 K:[['M28 16L28 110','M74 16L28 68','M45 50L78 110'],['M30 16L30 110','M70 54L30 88','M44 78L72 110']],
 L:[['M30 16L30 110','M30 110L76 110'],['M50 16L50 110']],
 M:[['M18 110L18 16L50 76L82 16L82 110'],['M14 54L14 110','M14 76C14 50 48 50 48 72L48 110','M48 76C48 50 84 50 84 72L84 110']],
 N:[['M24 110L24 16L76 110L76 16'],['M26 54L26 110','M26 78C26 48 74 48 74 74L74 110']],
 O:[['M50 16C10 16 10 110 50 110C90 110 90 16 50 16'],['M50 54C22 54 22 110 50 110C78 110 78 54 50 54']],
 P:[['M28 16L28 110','M28 16L58 16C86 16 86 64 58 64L28 64'],['M28 54L28 134','M28 82C28 48 76 48 76 82C76 116 28 116 28 90']],
 Q:[['M50 16C10 16 10 110 50 110C90 110 90 16 50 16','M58 88L84 118'],['M74 66C66 48 26 48 26 82C26 116 66 118 74 96','M74 54L74 134']],
 R:[['M28 16L28 110','M28 16L58 16C86 16 86 64 58 64L28 64','M52 64L80 110'],['M32 54L32 110','M32 82C34 58 54 50 72 58']],
 S:[['M76 32C68 12 26 10 26 37C26 62 76 56 76 84C76 116 28 114 22 94'],['M70 63C62 50 30 50 30 66C30 82 72 78 72 94C72 114 34 114 26 100']],
 T:[['M18 16L82 16','M50 16L50 110'],['M44 24L44 98C44 112 58 114 70 106','M26 54L66 54']],
 U:[['M24 16L24 80C24 118 76 118 76 80L76 16'],['M26 54L26 88C26 116 72 116 74 86','M74 54L74 110']],
 V:[['M18 16L50 110L82 16'],['M22 54L50 110L78 54']],
 W:[['M10 16L30 110L50 40L70 110L90 16'],['M10 54L28 110L50 66L72 110L90 54']],
 X:[['M22 16L78 110','M78 16L22 110'],['M24 54L76 110','M76 54L24 110']],
 Y:[['M20 16L50 62L50 110','M80 16L50 62'],['M24 54L52 106','M78 54L40 134']],
 Z:[['M20 16L80 16L20 110L80 110'],['M24 54L76 54L24 110L76 110']]};
const LETW={i:56,j:60,l:56,t:62,f:62,r:62,m:100,w:100};
/* küçük harflerle bir sözcük (sayıların yazılışı için): yollar ve genişlik */
function wordPaths(w){let x=0;const out=[];for(const ch of w){const g=LETEN[ch.toUpperCase()];if(!g){x+=40;continue}const adv=LETW[ch]||80;out.push(...g[1].map(p=>shiftD(p,x+adv/2-50)));x+=adv}return {paths:out,w:x}}
/* ---------- ABC: ekran ---------- */
const ABCTABS=[['ogren','Letters'],['bas','First letter'],['yaz','Trace letters'],['uyak','Rhymes'],['hece','Clap'],['cizgi','Lines'],['hikaye','Stories'],['bilmece','Riddles'],['yarisma','Quiz']];
ABCTABS.forEach(t=>EO(t[1]));
function vAbc(){const t=S.tab.sesler||'ogren';
 return head('sesler','#e23744',EO('ABC'),EO('Learn the English alphabet from A to Z. Trace the letters, find first letters and rhymes, and listen to stories and riddles.'),ABCTABS)+
 `<section class="band"><div class="wrap">${t==='bas'?abcFirst():t==='yaz'?abcWrite():t==='uyak'?`<p class="ins">${EO('Find the word that rhymes.')}</p>`+pgView('abc:u'):t==='hece'?abcClap():t==='cizgi'?cizgiView():t==='hikaye'?hikayeView():t==='bilmece'?bilmeceView():t==='yarisma'?quizView('abc'):abcLearn()}</div></section>`}
const abcBtns=(act,cur,cls='')=>`<div class="abcgrid ${cls}" role="group" aria-label="${EO('Letters')}">${ABCL.map((x,j)=>`<button class="abcb" data-act="${act}" data-v="${j}" aria-pressed="${j===cur}" data-l="${x}">${x}<small>${x.toLowerCase()}</small></button>`).join('')}</div>`;
function abcLearn(){const i=S.abc|0,L=ABCL[i],ws=ABCW[L],w=ws[0];
 return `<p class="ins">${EO('Tap a letter. Listen and say it with me!')}</p>${abcBtns('abcSet',i)}
 <div class="abccard"><button class="abcbig" data-act="abcSay" aria-label="${LSAY(L)}"><span>${L}</span><span class="lo">${L.toLowerCase()}</span></button>
  <div class="abcex"><p class="abcis">${LFOR(L,w[1])}</p><div class="lgrid abcws">${ws.slice(0,4).map(x=>`<button class="lcard" data-act="say" data-t="${esc(LFOR(L,x[1]))}">${ic(x[0])}<b>${esc(EO(enCap(x[1])))}</b></button>`).join('')}</div>
  <div class="row"><button class="ghost" data-act="abcSay">${EO('Listen')}</button><button class="big" style="--c:#e23744" data-act="abcSong">${IC_PLAY}${EO('ABC song')}</button><button class="ghost" data-act="musStop">${EO('Stop')}</button></div></div></div>
 <p class="msg" id="msg" aria-live="polite"></p>`}
function abcFirst(){return `<p class="ins">${EO('Look at the picture. Which letter does the word start with?')}</p>`+pgView('abc:bas')}
function abcWrite(){const i=S.awi|0,L=ABCL[i],lo=S.acase!=='up',g=LETEN[L],paths=g[lo?1:0],ch=lo?L.toLowerCase():L;
 return `<p class="ins">${EO('Choose a letter. Trace it with your finger. Start at the green dot.')}</p>${abcBtns('awSet',i,'sm')}
 <div class="lvl" style="--blue:#e23744">${[['up','Big letter'],['lo','Small letter']].map(([v,l])=>`<button data-act="awCase" data-v="${v}" aria-pressed="${(lo?'lo':'up')===v}">${EO(l)}</button>`).join('')}</div>
 <div class="trace"><div style="max-width:360px">${traceBox('ae'+i+(lo?'l':'u'),paths,[100,140],{brush:8,lines:[16,54,134,110],area:'abc',rk:['abc|harf:'+ch,EO('Writing '+ch)]})}</div>
 <div class="tside"><p class="steptxt"><b style="font-size:1.8em;color:var(--red)">${ch}</b></p><p class="steptxt" style="font-size:20px">${EO('Start at the green dot. The numbers show which line to draw first.')}</p>${traceTools(abcWriteSay(L,lo),EO('Show me'))}</div></div>`}
const abcWriteSay=(L,lo)=>EO(`Let’s write ${lo?'small':'big'} ${L}. Start at the green dot.`);
function abcClap(){return `<p class="ins">${EO('Listen to the word. Clap once for each part. How many claps?')}</p>`+pgView('abc:h',`<button class="ghost" data-act="abcHc">${EO('Listen slowly')}</button>`)}
/* ---------- ABC oyunları ---------- */
const abcOpt=(x,lo)=>({v:x,h:`<span class="abco">${lo?x.toLowerCase():x}</span>`,tx:1,l:EO(`Letter ${x}`)});
function abcLetQ(L){const c=NOPT('abc'),w=pick(ABCW[L]),lo=LV('abc')>=3&&rnd(2),o=shuf([L,...shuf(ABCL.filter(x=>x!==L)).slice(0,c-1)]);
 return {k:'f'+L+w[1],t:EO(`${enCap(w[1])}. Which letter does ${w[1]} start with?`),s:EO(`${enCap(w[1])}. Which letter does ${w[1]} start with?`),pic:ic(w[0]),opts:o.map(x=>abcOpt(x,lo)),ans:L,okS:EO(`Yes! ${enCap(w[1])} starts with ${L}.`),lab:EO(`${enCap(w[1])}: first letter`)}}
function abcPicQ(L){const c=NOPT('abc'),w=pick(ABCW[L]),oth=shuf(ABCL.filter(x=>x!==L)).slice(0,c-1).map(x=>pick(ABCW[x])),o=shuf([w,...oth]);
 return {k:'w'+L+w[1],t:EO(`Which one starts with ${L}?`),s:EO(`Which one starts with ${L}?`),opts:o.map(x=>({v:x[0],h:ic(x[0]),cap:EO(enCap(x[1])),l:EO(enCap(x[1]))})),ans:w[0],okS:EO(`Yes! ${enCap(w[1])} starts with ${L}.`),lab:EO(`Words that start with ${L}`)}}
function abcFindQ(L){const c=NOPT('abc'),lo=LV('abc')>=2&&rnd(2),o=shuf([L,...shuf(ABCL.filter(x=>x!==L)).slice(0,c-1)]);
 return {k:'l'+L+lo,t:EO(`Find the letter ${L}!`),s:EO(`Find the letter ${L}!`),opts:o.map(x=>abcOpt(x,lo)),ans:L,okS:EO(`Yes! The letter ${L}.`),lab:EO(`Finding the letter ${L}`)}}
PG['abc:bas']=()=>rnd(2)?abcLetQ(pick(ABCL)):abcPicQ(pick(ABCL));
/* uyaklı sözcükler */
const RHY=[[['kedi','cat'],['bere','hat']],[['ari','bee'],['agac','tree'],['cay','tea']],[['yildiz','star'],['araba','car'],['kavanoz','jar']],[['ay','moon'],['kasik','spoon']],[['keci','goat'],['yelkenli','boat'],['mont','coat']],
 [['kurbaga','frog'],['kopek','dog'],['odun','log']],[['ayi','bear'],['armut','pear']],[['ev','house'],['fare','mouse']],[['yagmur','rain'],['tren','train']],[['saat','clock'],['tas','rock']],[['balik','fish'],['tabak','dish']]];
function abcRhyQ(){const set=pick(RHY),[a,b]=shuf(set),c=NOPT('abc'),oth=shuf(RHY.filter(s=>s!==set).map(s=>pick(s))).slice(0,Math.max(1,c-1)),o=shuf([b,...oth]);
 return {k:a[1]+b[1],t:EO(`Which one rhymes with ${a[1]}?`),s:EO(`Which one rhymes with ${a[1]}?`),pic:ic(a[0]),after:o.flatMap((x,j)=>j?[200,EO('or'),200,EO(enCap(x[1]))]:[EO(enCap(x[1]))]),
  opts:o.map(x=>({v:x[0],h:ic(x[0]),cap:EO(enCap(x[1])),l:EO(enCap(x[1]))})),ans:b[0],okS:EO(`Yes! ${enCap(a[1])}, ${b[1]}. They rhyme!`),lab:EO(`Rhymes with ${a[1]}`)}}
PG['abc:u']=abcRhyQ;
/* sözcükleri el çırparak bölme */
const CLAPW=[['kedi','cat','cat'],['kopek','dog','dog'],['gunes','sun','sun'],['balik','fish','fish'],['ordek','duck','duck'],['elma','apple','ap-ple'],['tavsan','rabbit','rab-bit'],['penguen','penguin','pen-guin'],['havuc','carrot','car-rot'],['roket','rocket','rock-et'],['balkabagi','pumpkin','pump-kin'],['zebra','zebra','ze-bra'],
 ['muz','banana','ba-na-na'],['domates','tomato','to-ma-to'],['dinozor','dinosaur','di-no-saur'],['ahtapot','octopus','oc-to-pus'],['semsiye','umbrella','um-brel-la'],['kelebek','butterfly','but-ter-fly'],['piyano','piano','pi-a-no'],['karpuz','watermelon','wa-ter-mel-on'],['helikopter','helicopter','hel-i-cop-ter']];
const clapN=w=>w[2].split('-').length,clapSlow=w=>'@~'+w[1];
function abcClapQ(){const mx=[2,3,4,4][LV('abc')-1],w=pick(CLAPW.filter(x=>clapN(x)<=mx)),n=clapN(w);
 return {k:w[1],t:`${EO(enCap(w[1]))}<span class="clapw">${w[2].split('-').join(' · ')}</span>`,s:EO(`${enCap(w[1])}.`),after:[clapSlow(w),400,EO('How many claps?')],pre:clapSlow(w),
  pic:`${ic(w[0])}<div class="claps" id="claps"><button class="clap" data-act="clap" aria-label="${EO('Clap')}"><svg viewBox="0 0 64 64">${I.el()}</svg></button><span id="clapn"></span></div>`,
  opts:Array.from({length:Math.max(3,mx)},(_,i)=>({v:i+1,h:`${i+1}<span class="hdots">${'●'.repeat(i+1)}</span>`,l:EO(`${i+1} ${i?'claps':'clap'}`)})),ans:n,okS:EO(`Yes! ${enCap(w[1])}: ${NE(n)} ${n===1?'clap':'claps'}!`),lab:EO(`Clapping: ${w[1]}`)}}
PG['abc:h']=abcClapQ;
/* ABC yarışması */
QUIZ.abc={t:'ABC quiz',keys:()=>{const l=LV('abc'),k=[];ABCL.forEach(L=>{k.push('l:'+L);if(l>=2)k.push('f:'+L,'w:'+L)});return k},
 q:id=>{const [t,L]=id.split(':');if(!ABCW[L])return null;return t==='l'?abcFindQ(L):t==='f'?abcLetQ(L):t==='w'?abcPicQ(L):null}};
AREAN.abc='ABC';
/* ABC şarkısı: geleneksel ezgi, harfler sırayla parlar, çocuk birlikte söyler */
const ABCSONG=[['A',72,1],['B',72,1],['C',79,1],['D',79,1],['E',81,1],['F',81,1],['G',79,2],['H',77,1],['I',77,1],['J',76,1],['K',76,1],['L',74,.5],['M',74,.5],['N',74,.5],['O',74,.5],['P',72,2],
 ['Q',79,1],['R',79,1],['S',77,2],['T',76,1],['U',76,1],['V',74,2],['W',79,1],['W',79,1],['W',77,1],['X',77,1],['Y',76,1],['',76,1],['Z',74,2],
 ['',72,1],['',72,1],['',79,1],['',79,1],['A',81,1],['B',81,1],['C',79,2],['',77,1],['',77,1],['',76,1],['',76,1],['',74,1],['',74,1],['',72,2]];
function abcSong(){const u=460;let x=300;const hl=L=>document.querySelectorAll('#app .abcb').forEach(b=>b.classList.toggle('sing',!!L&&b.dataset.l===L));
 ABCSONG.forEach(([L,n,d])=>{mlater(()=>{const c=ac();if(c&&S.snd)H.wood(c.currentTime+.01,F(n));hl(L)},x);x+=d*u});mlater(()=>hl(''),x+200);return x}
/* sekme açılınca söylenecekler */
const ABCI={
 ogren:()=>{const L=ABCL[S.abc|0];return [EO('Tap a letter. Listen and say it with me!'),300,LSAY(L),300,LFOR(L,ABCW[L][0][1])]},
 bas:()=>{const g=G.p8&&G.p8['abc:bas'];return g&&g.q?pgS(g.q):[]},
 yaz:()=>{const L=ABCL[S.awi|0];return [abcWriteSay(L,S.acase!=='up')]},
 uyak:()=>{const g=G.p8&&G.p8['abc:u'];return g&&g.q?[EO('Find the word that rhymes.'),300,...pgS(g.q)]:[]},
 hece:()=>{const g=G.p8&&G.p8['abc:h'];return g&&g.q?[EO('Listen to the word. Clap once for each part. How many claps?'),300,...pgS(g.q)]:[]}};
/* İngilizce moddaki veliler sayfasının başına (Türkçe) */
const enVeliNote=()=>`<section class="band veli keep"><div class="wrap"><h2>İngilizce modu nasıl kullanılır?</h2><p class="lead">Üst çubuktaki <b>EN English</b> düğmesine dokununca İngilizce öğretmeni “sınıfa girer”: bütün bölümler, yönergeler, sorular ve sesler İngilizceye döner. <b>TR Türkçe</b> düğmesi Türkçeye geri getirir. İngilizce modda bu sayfa da İngilizce açılır.</p><div class="vg">
 <div><h3>Önce Türkçe, sonra İngilizce</h3><p>Çocuk bir konuyu önce Türkçe öğrensin (örneğin renkler). Sonra aynı bölümü İngilizce modda açın: aynı resimler, aynı oyunlar bu kez İngilizce. Bildiği konu üzerinden yeni dili daha kolay öğrenir.</p></div>
 <div><h3>ABC bölümü</h3><p>İngilizce modda “Türkçe” bölümünün yerine <b>ABC</b> gelir: A’dan Z’ye harfler (A is for apple), harflerin İngilizce adları, ilk harf oyunu, büyük ve küçük harf çizme, uyaklı sözcükler, el çırparak sözcük bölme ve ABC şarkısı.</p></div>
 <div><h3>Sayılar</h3><p>Matematikte sayıların yanında İngilizce yazılışı da görünür (10 · ten). “Rakam yaz” bölümünde 1’den 10’a kadar sayıların İngilizce sözcüğünü de parmakla yazabilir.</p></div>
 <div><h3>Evde devam edin</h3><ul><li>Gün içinde bildiği İngilizce sözcükleri kullanın: “Red apple!”, “Thank you!”.</li><li>Çocuğun sesleri tekrar etmesini isteyin; doğru telaffuz için kulağına güvenin, hecelemeyle zorlamayın.</li><li>Kısa tutun: günde 10–15 dakika yeterlidir.</li></ul></div></div></div></section>`;
/* İngilizce modda sayıların sözcüğünü yazma (0–10) */
const wordSay=n=>EO(`${NEc(n)}. Let’s write the word ${ENUM[n]}: ${ENUM[n].split('').join(', ')}.`);
{const nw0=numWrite;numWrite=function(){if(!EM())return nw0();const md=S.wmode==='w'?'w':'d';
 const tg=`<div class="lvl" style="--blue:#2166c4" role="group">${[['d','Write the number'],['w','Write the word']].map(([v,l])=>`<button data-act="wMode" data-v="${v}" aria-pressed="${md===v}">${EO(l)}</button>`).join('')}</div>`;
 if(md==='d')return tg+nw0();
 const n=Math.min(S.wn|0,10);S.wn=n;const w=ENUM[n],wp=wordPaths(w);
 return tg+`<div class="picker" role="group" aria-label="${EO('Choose a number')}">${Array.from({length:11},(_,i)=>`<button data-act="setWn" data-v="${i}" aria-current="${i===n}">${i}</button>`).join('')}</div>
 <div class="trace"><div>${traceBox('nw'+n,wp.paths,[wp.w,140],{brush:7,lines:[16,54,134,110],area:'sayilar',rk:['sayilar|kelime:'+n,EO('Writing the word '+w)]})}</div>
 <div class="tside"><p class="steptxt"><b style="font-size:1.6em;color:var(--blue)">${n}</b> · <b lang="en" style="font-size:1.6em">${w}</b></p><p class="steptxt" style="font-size:20px">${wordSay(n)}</p>${traceTools(wordSay(n),EO('Show me'))}</div></div>`}}

/* ---------- RENKLER ---------- */
function vRen(){const t=S.tab.renkler;
 return head('renkler','#d1306f','Renkler','Renkleri tanı, hangi renklerin karışımı olduğunu öğren, yarış.',[['ogren','Öğren'],['bul','Balonu bul'],['karistir','Karıştır'],['olur','Hangi renk olur?'],['yarisma','Yarışma']])+
 `<section class="band"><div class="wrap">${t==='bul'?colFind():t==='karistir'?colMix():t==='olur'?colQ():t==='yarisma'?quizView('renkler'):colLearn()+pLink('gokkusagi')}</div></section>`+
 veliBox('Veliler için: renkleri nasıl öğretiriz?','Renk adları programın Türkçe alanında kelime dağarcığını, renklere göre gruplama Fen ve Matematik alanındaki sınıflandırmayı, boya karıştırma ise Sanat alanındaki sanatsal uygulamayı destekler.',[
 ['Önce eşleştir, sonra göster, en son söyle',`<p>Çocuklar renkleri bu sırayla öğrenir: önce "aynısını bul" (eşleştirme), sonra "kırmızıyı göster" (tanıma), en son "bu ne renk?" (adlandırma). Sürekli "Bu ne renk?" diye sınamak yerine renk adlarını günlük konuşmada kullanın.</p>`],
 ['Ana renkler ve karışımlar',`<p>Kırmızı, sarı ve mavi ana renklerdir; başka renkleri karıştırarak elde edilmezler. Turuncu (kırmızı + sarı), yeşil (sarı + mavi) ve mor (kırmızı + mavi) ara renklerdir. Beyaz eklemek rengi açar (kırmızı + beyaz = pembe); üç ana rengi karıştırmak kahverengiye yakın bir renk verir.</p>`],
 ['Evde devam edin',ul(['Parmak boyasıyla iki rengi karıştırın: önce tahmin etsin, sonra görsün.','Çamaşır katlarken çorapları renklerine göre eşleştirin.','Yürüyüşte "Yeşil olan 5 şey bulalım" oyunu oynayın.'])],
 ['Dikkat edilecekler',`<p>Bazı renkleri (özellikle kırmızı–yeşil) sürekli karıştırıyorsa ve ailede renk körlüğü varsa göz doktoruna danışın; renk körlüğü erkek çocuklarda daha sık görülür. 3 yaşındaki bir çocuğun renk adlarını karıştırması ise çoğunlukla normaldir.</p>`]])}
const dotC=c=>`<i style="background:${c}"></i>`;
function colLearn(){const c=COLS[S.col];
 const rec=c.mix?`<div class="recipe">${c.mix.map(k=>`<span>${dotC(PN(k).c)}${PN(k).n}</span>`).join('<span>+</span>')}<span>=</span><span>${dotC(c.c)}${c.n}</span></div>`:`<div class="recipe"><span>${dotC(c.c)}${c.n} bir <b>ana renktir.</b></span></div><p class="small">Ana renk, başka renkleri karıştırarak elde edilmez.</p>`;
 return `<div class="pal" role="group" aria-label="Renk seç">${COLS.map((x,i)=>`<button data-act="setCol" data-v="${i}" aria-pressed="${i===S.col}" aria-label="${x.n}" style="background:${x.c}"></button>`).join('')}</div>
 <div class="colshow"><div class="blob">${blob(c.c)}</div>
 <div><div class="colname" style="color:${c.c==='#ffcc00'?'#c99a00':c.c}">${c.n}${enTag(c.n)}</div><p class="small" style="margin:10px 0 6px">${c.n} olan şeyler. Resme dokun, dinle!</p><div class="colobjs">${c.os.map(([k,t])=>`<button class="cobj" data-act="say" data-t="${t}">${ic(k)}<span>${t}</span></button>`).join('')}</div>${rec}
 <div class="row" style="margin-top:16px"><button class="big" style="--c:#d1306f" data-act="say" data-t="${P.col(c)}">Dinle</button><button class="ghost" data-act="setCol" data-v="${(S.col+1)%COLS.length}">Sonraki renk</button></div></div></div>`}
function newFind(){const n=colSet(),wk=weakPick('renkler',id=>/^b:\d$/.test(id)&&+id.slice(2)<n);let t=wk?+wk.slice(2):-1;if(t<0)do{t=rnd(n)}while(G.fnd&&t===G.fnd.t&&n>1);G.fnd={t,opts:others(n,t,Math.min(n,NOPT('renkler')+1)),miss:0}}
function colFind(){if(!G.fnd)newFind();const f=G.fnd;
 return `<p class="ins">${COLS[f.t].n} balonu bul!</p><div class="row" style="margin-bottom:12px"><button class="ghost" data-act="say" data-t="${P.balQ(COLS[f.t])}">Tekrar dinle</button></div>
 <div class="balloons">${f.opts.map(i=>`<button class="bal" data-act="ansFind" data-v="${i}" aria-label="${COLS[i].n} balon"><svg viewBox="0 0 64 64" aria-hidden="true">${I.balon(COLS[i].c)}</svg></button>`).join('')}</div><p class="msg" id="msg" aria-live="polite"></p>`}
function colMix(){const m=G.mix||(G.mix=[]),r=G.mixRes;const fill=r?r[1]:m.length===1?PN(m[0]).c:'#f4efe6';
 return `<p class="ins">${P.mixIns}</p><div class="pots" role="group" aria-label="Boyalar">${POTS.map(p=>`<button class="pot" data-act="pot" data-v="${p.k}" aria-pressed="${m.includes(p.k)}">${potSvg(p.c)}${p.n}</button>`).join('')}</div>
 <div class="mixrow"><svg viewBox="0 0 240 150" class="bowl" id="bowl" aria-hidden="true"><ellipse cx="120" cy="60" rx="104" ry="22" fill="#cfd6dd"/>
 ${!r&&m.length===2?`<path d="M24 64a96 20 0 0 0 96 18V44a96 20 0 0 0-96 20z" fill="${PN(m[0]).c}"/><path d="M216 64a96 20 0 0 1-96 18V44a96 20 0 0 1 96 20z" fill="${PN(m[1]).c}"/>`:`<ellipse cx="120" cy="64" rx="96" ry="18" fill="${fill}"/>`}
 <g class="swirl"><path d="M100 62c10-8 30-6 34 2s-12 12-20 6" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/></g>
 <path d="M16 60c0 46 46 80 104 80s104-34 104-80" fill="#fff" stroke="#c7cdd4" stroke-width="3"/><path d="M40 92c20 22 50 32 80 32" stroke="#e8ecf0" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M168 10l-26 52" stroke="#a0612d" stroke-width="6" stroke-linecap="round"/></svg>
 <div><div class="eq" aria-live="polite">${r?`${PN(m[0]).n} + ${PN(m[1]).n} = <span style="color:${r[1]==='#fff09a'?'#c9a400':r[1]}">${cap(r[0])}</span>`:m.length===2?'Şimdi karıştır!':m.length===1?'Bir boya daha seç.':'Boyalardan ikisine dokun.'}</div>
 <div class="row" style="margin-top:14px"><button class="big" style="--c:#d1306f" data-act="mix" ${m.length===2?'':'disabled'}>Karıştır</button><button class="ghost" data-act="mixReset">Temizle</button></div></div></div>`}
function newColQ(){const wk=weakPick('renkler',id=>id.startsWith('x:'));let qi=wk?+wk.slice(2):-1;if(!(qi>=0))do{qi=rnd(MIXQ.length)}while(G.cq&&qi===G.cq.qi);const q=MIXQ[qi],ans=q[q.length-1];G.cq={q,qi,ans,o:shuf([ans,...shuf([0,1,2,3,4,5,6,7].filter(i=>i!==ans&&!q.slice(0,-1).some(k=>COLS[i].n===PN(k).n))).slice(0,NOPT('renkler')-1)]),done:false,miss:0}}
function colQ(){if(!G.cq)newColQ();const c=G.cq;
 return `<p class="ins">${P.mixQ(c.q)}</p><div class="mixq">${c.q.slice(0,-1).map(k=>potSvg(PN(k).c)).join('<span>+</span>')}<span>=</span>${c.done?`<span style="width:84px;height:84px;display:inline-block">${blob(COLS[c.ans].c)}</span>`:'<span>?</span>'}</div>
 <div class="row" style="margin-top:10px"><button class="ghost" data-act="say" data-t="${P.mixQ(c.q)}">Soruyu dinle</button></div>
 <div class="blobs">${c.o.map(i=>`<button class="${c.done&&i===c.ans?'ok':''}" data-act="ansColQ" data-v="${i}" aria-label="${COLS[i].n}">${blob(COLS[i].c)}</button>`).join('')}</div>
 <p class="msg" id="msg" aria-live="polite"></p><div class="row" style="margin-top:10px"><button class="ghost" data-act="newColQ">Yeni soru</button></div>`}

/* ---------- ŞEKİLLER ---------- */
function vSek(){const t=S.tab.sekiller;
 return head('sekiller','#e07a12','Şekiller','Şekilleri tanı, köşelerini say, parmağınla çiz, yarış.',[['ogren','Öğren'],['ciz','Şekil çiz'],['bul','Şekli bul'],['yarisma','Yarışma']])+
 `<section class="band"><div class="wrap">${t==='bul'?shpFind():t==='ciz'?shpDraw():t==='yarisma'?quizView('sekiller'):shpLearn()+pLink('ev')}</div></section>`+
 veliBox('Veliler için: şekilleri nasıl öğretiriz?','Bu bölüm programın Matematik alanında geometrik şekilleri tanıma, adlandırma ve özelliklerini (köşe, kenar) fark etmeyi destekler.',[
 ['Daire mi, çember mi?',`<p>Daire içi dolu yuvarlaktır (madeni para, tabak). Çember ise içi boş yuvarlaktır; dairenin kenar çizgisidir (simit, bilezik, hulahop). Çocuğa şöyle anlatabilirsiniz: "Çemberin içinden geçebilirsin, dairenin içinden geçemezsin."</p>`],
 ['Sık görülen yanılgı',`<p>Çocuklar üçgeni hep sivri ucu yukarıda görürse ters duran üçgeni tanımayabilir. Şekilleri farklı yönlerde, boyutlarda ve renklerde gösterin. Bir şekli şekil yapan rengi ya da büyüklüğü değil, köşe ve kenar sayısıdır.</p>`],
 ['Şekil çizme',`<p>"Şekil çiz" bölümünde noktalı çizginin üstünden gider ya da "Serbest çizim" ile istediğini çizer. Çizdiği şekli adlandırmasını ve köşelerini saymasını isteyin.</p>`],
 ['Evde devam edin',ul(['Evde şekil avına çıkın: saat daire, kapı dikdörtgen, pencere kare.','Oyun hamurundan şekiller yapın ya da kurabiye kalıplarını kullanın.','Yere iple büyük bir üçgen ya da çember yapıp üzerinde yürüyün; bu Hareket alanını da destekler.'])]])}
const shpPicker=(act,cur)=>`<div class="picker" role="group" aria-label="Şekil seç" style="--c:#e07a12">${SH.map((x,i)=>`<button class="sv" data-act="${act}" data-v="${i}" aria-current="${i===cur}" aria-label="${x.n}" style="${i===cur?'border-color:var(--orange)':''}">${shapeSvg(x.k,x.c)}</button>`).join('')}</div>`;
function shpLearn(){const s=SH[S.shp];G.crn=0;
 const inner=shapeSvg(s.k,s.c).replace(/^<svg[^>]*>|<\/svg>$/g,'');
 const cmp=s.k==='daire'||s.k==='cember'?`<div class="cmp"><div>${shapeSvg('daire','#e23744')}Daire: içi dolu</div><div>${shapeSvg('cember','#0f93a3')}Çember: içi boş</div></div>`:'';
 return `${shpPicker('setShp',S.shp)}
 <div class="shp"><svg viewBox="0 0 100 100" class="bigs" aria-label="${s.n}">${inner}${s.pts.map((p,i)=>`<g class="crn" data-act="crn" role="button" tabindex="0" aria-label="köşe ${i+1}"><circle cx="${p[0]}" cy="${p[1]}" r="7" fill="#fff" stroke="#1d1b16" stroke-width="2"/><text x="${p[0]}" y="${p[1]+3.5}" text-anchor="middle" font-size="9" font-weight="800" fill="#fff"></text></g>`).join('')}</svg>
 <div><div class="sname">${s.n}${enTag(s.n)}</div><p class="steptxt">${s.t}</p>${s.kose?`<p class="small">Beyaz noktalara dokunarak köşeleri say.</p>`:''}<p class="msg" id="msg" aria-live="polite"></p>
 <div class="colobj">${ic(s.o)}<span>${s.ex}</span></div>${cmp}
 <div class="row" style="margin-top:16px"><button class="big" style="--c:#e07a12" data-act="say" data-t="${P.shp(s)}">Dinle</button><button class="ghost" data-act="setShp" data-v="${(S.shp+1)%SH.length}">Sonraki şekil</button></div></div></div>${sub('Cisimler')}<div class="lgrid g4">${CISIM.map(x=>lcard(`<svg viewBox="0 0 100 100" class="ic" aria-hidden="true">${x[3]}</svg>`,x[1],x[1]+'. '+x[2])).join('')}</div>`}
function shpDraw(){const s=SH[S.wsh];TR.free=FREE;
 return `${shpPicker('setWsh',S.wsh)}<div class="lvl" style="--blue:#e07a12"><button data-act="free" data-v="0" aria-pressed="${!FREE}">Noktalı çizgiyle</button><button data-act="free" data-v="1" aria-pressed="${FREE}">Serbest çizim</button></div>
 <div class="trace"><div style="max-width:440px">${traceBox('s'+S.wsh+FREE,[SHG[s.k]],[100,100],{brush:6,free:FREE,area:'sekiller',rk:['sekiller|cizim:'+S.wsh,`${s.n} çizme`]})}</div>
 <div class="tside"><p class="steptxt"><b style="font-size:1.4em;color:var(--orange)">${s.n}</b></p><p class="steptxt" style="font-size:20px">${FREE?'İstediğin şekli çiz! Sonra adını söyle.':`Yeşil noktadan başla, çizginin üstünden git.${s.k==='daire'?' Daire içi dolu olduğu için sonra içini de boyayabilirsin!':''}`}</p>${traceTools(FREE?P.free:P.ciz(s),'Nasıl çizilir?')}</div></div>`}
function newShp(){const set=shpSet(),wk=weakPick('sekiller',id=>/^f:\d$/.test(id)&&set.includes(+id.slice(2)));let t=wk?+wk.slice(2):-1;if(t<0)do{t=pick(set)}while(G.sf&&t===G.sf.t);const pair={0:1,1:0,2:4,4:2}[t];const s=new Set([t]);if(pair!==undefined&&set.includes(pair))s.add(pair);const want=Math.min(set.length,NOPT('sekiller')+1);while(s.size<want)s.add(pick(set));const cols=shuf(['#e23744','#2166c4','#1e9a50','#7d3fb0','#e07a12','#d1306f']);G.sf={t,miss:0,opts:shuf([...s]).map((k,i)=>({k,c:cols[i],r:[0,30,90,180,200][rnd(5)]}))}}
function shpFind(){if(!G.sf)newShp();const f=G.sf;
 return `<p class="ins">${SH[f.t].n} hangisi? Dokun!</p><div class="shapebtns">${f.opts.map(o=>`<button data-act="ansShp" data-v="${o.k}" aria-label="${SH[o.k].n}">${shapeSvg(SH[o.k].k,o.c,o.r)}</button>`).join('')}</div><p class="msg" id="msg" aria-live="polite"></p><div class="row" style="margin-top:10px"><button class="ghost" data-act="say" data-t="${P.shpQ(SH[f.t])}">Soruyu dinle</button><button class="ghost" data-act="newShp">Yeni soru</button></div>`}

/* ---------- DENEYLER ---------- */
const ecard=k=>{const e=EXP[k];return `<a class="ecard" href="#deney-${k}">${ic(e.ic,e.ic==='balon'?'#e23744':undefined)}<div><b>${e.t}</b><span class="kind">${e.type==='sort'?'Tahmin et ve dene':'Adım adım resimli'}</span><span>${e.sure}</span></div></a>`};
function vDenList(){
 return head('deneyler','#1e9a50','Fen eğitimi','Bir deney seç. Önce tahmin et, sonra adım adım ne olduğunu gör. Sonra evde gerçeğini yap!')+
 `<section class="band"><div class="wrap"><h2 class="h3" style="margin-top:0;font-size:28px">Tahmin et ve dene</h2><p class="small" style="margin-bottom:12px">Nesneleri iki gruba ayırma deneyleri</p><div class="elist">${EORD.filter(k=>EXP[k].type==='sort').map(ecard).join('')}<a class="ecard quiz" href="#bilim">${CUP('#e07a12')}<div><b>Fen yarışması</b><span class="kind">10 soru, tek kişi ya da iki takım</span><span>Deneylerden sorular</span></div></a></div>
 <h2 class="h3" style="font-size:28px;margin-top:34px">Adım adım resimli deneyler</h2><p class="small" style="margin-bottom:12px">Önce tahmin et, sonra adım adım ne olduğunu gör</p><div class="elist">${EORD.filter(k=>EXP[k].type==='step').map(ecard).join('')}</div>${pCatLink()}</div></section>`+
 `<section class="band veli"><div class="wrap"><h2>Veliler için: deneyleri nasıl yaparız?</h2><p class="lead">Deneyler programın Fen alanındaki bilimsel gözlem, tahmin, sınıflandırma ve deney yapma becerilerini destekler. Her deney aynı yolu izler:</p>
 <ol class="flow"><li>Soru sor<small>"Sence ne olur?"</small></li><li>Tahmin et<small>Cevabı söylemeden önce</small></li><li>Dene<small>Gerçek malzemeyle</small></li><li>Gözle<small>Ne oldu? Ne değişti?</small></li><li>Anlat<small>Gördüğünü kendi sözleriyle</small></li></ol>
 <div class="vg" style="margin-top:22px"><div><h3>Yanlış tahmin yoktur</h3><p>Tahmin tutmazsa "Yanıldın" demeyin; "Bak, şaşırtıcı bir şey oldu! Neden olabilir?" deyin. Önemli olan doğru cevap değil, düşünme sürecidir.</p></div>
 <div><h3>Önce ekranda, sonra gerçekte</h3><p>Uygulamadaki deneyi birlikte izleyin, ardından malzemeleri hazırlayıp gerçeğini yapın. Ekran yalnızca hazırlıktır; asıl öğrenme dokunarak, deneyerek olur.</p></div>
 <div><h3>Güvenlik</h3><p>Her deney yetişkin gözetiminde yapılmalıdır. Küçük parçalar (bozuk para, ataş, tohum) ağza, buruna, kulağa kaçabilir. Su başında çocuğu yalnız bırakmayın.</p></div></div></div></section>`}
function vBilim(){return `<section class="band mh" style="--c:#e07a12"><div class="wrap"><p style="margin:0 0 8px"><a href="#deneyler" style="font-weight:800">Fen eğitimi: tüm deneyler</a></p><h1>Fen yarışması</h1><p>Batar mı, yüzer mi? Işık geçer mi? Güneşte erir mi? 10 soruda bil bakalım!</p></div></section><section class="band"><div class="wrap">${quizView('bilim')}</div></section>`}
function vDen(k){const e=EXP[k];
 const top=`<section class="band mh" style="--c:#1e9a50"><div class="wrap"><p style="margin:0 0 8px"><a href="#deneyler" style="font-weight:800">Fen eğitimi: tüm deneyler</a></p><h1>${e.t}</h1><p>${e.sure}</p><div class="alanlar">${e.alan.map(a=>`<span>${a}</span>`).join('')}</div></div></section>`;
 const mats=`<div><h3 class="h3" style="margin-top:0">Malzemeler</h3><ul class="mats">${e.mats.map(m=>`<li>${m}</li>`).join('')}</ul></div>`;
 const v=e.veli;
 const veli=veliBox('Veliler için','Deneyi yaparken çocuğunuza cevabı söylemeyin; sorularla düşünmesine yardım edin.',[['Sorabileceğiniz sorular',ul(v.sor)],['Yeni sözcükler',`<p>${v.kelime}</p>`],['Güvenlik',`<p>${v.guv}</p>`]].concat(v.not?[['İpucu',`<p>${v.not}</p>`]]:[]));
 const pl=pLink('f-'+k,'Bu deneyin boyama sayfası'),addPl=h=>h.replace(/<\/div><\/section>$/,pl+'</div></section>');
 if(e.type==='step'){const last=(S.exp[k]&&S.exp[k].s)===e.steps.length-1;return top+addPl(`<section class="band"><div class="wrap">${stepStage(k,e)}${last&&k==='yuruyen-su'?`<p style="margin-top:12px"><a href="#renkler" data-act="goMix" style="font-weight:800">Renkler bölümünde boyaları sen karıştır</a></p>`:''}<div class="two" style="margin-top:28px">${mats}<div><h3 class="h3" style="margin-top:0">Tüm adımlar</h3><ol class="how">${e.steps.map(x=>`<li>${x}</li>`).join('')}</ol></div></div></div></section>`)+veli}
 return top+addPl(sortBody(k,e,mats))+veli}
function sortBody(k,e,mats){const st=G.sort[k]||(G.sort[k]={p:{},run:false});
 const n=Object.keys(st.p).length,all=n===e.items.length;
 let h=`<section class="band"><div class="wrap"><div class="two">${mats}<div><h3 class="h3" style="margin-top:0">Gerçek hayatta nasıl yapılır?</h3><ol class="how">${e.how.map(x=>`<li>${x}</li>`).join('')}</ol></div></div>`;
 if(!st.run){
  h+=`<h2 class="h3" style="font-size:30px;margin-top:30px">1. Önce tahmin et</h2><p class="ins" style="font-size:20px">${e.q} ${P.sortTap}</p>
  <div class="pred">${e.items.map(([ik,nm],i)=>`<div class="pi"><button class="pib" data-act="say" data-t="${e.qq?e.qq(e.items[i]):nm}" aria-label="${nm}: dinle">${ic(ik)}</button><div><b>${nm}</b><div class="pb">${e.a.map((a,j)=>`<button data-act="pred" data-k="${k}" data-i="${i}" data-v="${j}" aria-pressed="${st.p[i]===j}">${a}</button>`).join('')}</div></div></div>`).join('')}</div>
  <div class="row" style="margin-top:20px"><button class="big" style="--c:#1e9a50" data-act="run" data-k="${k}" ${all?'':'disabled'}>2. Deneyelim!</button><span class="small">${all?'Hazırsın!':`${e.items.length-n} tahmin kaldı.`}</span></div>`;
 }else{
  const ok=e.items.filter((it,i)=>st.p[i]===it[2]).length;
  const scn=(ik,r,i)=>{const d=`animation-delay:${i*.45}s`;
   if(e.kind==='water')return `<div class="tank"><div class="it ${r?'sink':'float'}" style="${d}">${ic(ik)}</div><div class="wat"></div></div>`;
   if(e.kind==='magnet')return `<div class="tank magnet"><svg class="mag" viewBox="0 0 64 64" aria-hidden="true">${I.miknatis()}</svg><div class="it ${r?'stay':'pull'}" style="${d};animation-duration:1.2s">${ic(ik)}</div></div>`;
   if(e.kind==='light')return `<div class="tank light"><svg class="fen" viewBox="0 0 64 64" aria-hidden="true">${I.fener()}</svg><div class="beam ${r?'short':''}" style="animation-delay:${i*.45}s"></div><div class="wall"></div><div class="${r?'shd':'lit'}" style="animation-delay:${i*.45+.6}s"></div><div class="it mid">${ic(ik)}</div></div>`;
   if(e.kind==='absorb')return `<div class="tank dry"><div class="it base">${ic(ik)}</div>${r?'':`<div class="wet" style="animation-delay:${i*.45+.9}s"></div>`}<div class="drop ${r?'bead':'soak'}" style="${d}"></div></div>`;
   if(e.kind==='wind')return `<div class="tank air"><div class="gust" style="${d}"><i></i><i></i><i></i></div><div class="it ${r?'wob':'fly'}" style="animation-delay:${i*.45+.3}s">${ic(ik)}</div></div>`;
   if(e.kind==='melt')return `<div class="tank sun"><div class="sunb"></div>${r?'':`<div class="pud" style="animation-delay:${i*.45+.4}s"></div>`}<div class="it ${r?'hold':'melt'}" style="animation-delay:${i*.45+.4}s">${ic(ik)}</div></div>`;
   if(e.kind==='ramp')return `<div class="tank slope"><div class="rmp"></div><div class="it ${r?'stop':'roll'}" style="animation-delay:${i*.45+.2}s">${ic(ik)}</div></div>`;
   return `<div class="tank glass"><div class="wat"></div>${!r&&ik==='boya'?`<div class="tint" style="background:#e23744;animation-delay:${i*.45+.8}s"></div>`:''}<div class="it ${r?'set':'dis'}" style="${d};animation-duration:${r?1.2:2}s">${ic(ik)}</div><div class="gl"></div></div>`};
  h+=`<h2 class="h3" style="font-size:30px;margin-top:30px">Bak, ne oldu?</h2><div class="res">${e.items.map(([ik,nm,r],i)=>`<div class="rc">${scn(ik,r,i)}<b>${nm}: ${e.res[r]}</b><span class="verdict" style="animation-delay:${i*.45+1.3}s;color:${st.p[i]===r?'var(--green)':'var(--orange)'}">${st.p[i]===r?'Tahminin doğru!':'Şaşırtıcı! Tahminin farklıydı.'}</span></div>`).join('')}</div>
  <div class="sumbox"><h3>${ok} tahminin doğru çıktı, ${e.items.length-ok} tanesi seni şaşırttı.</h3><div class="cls">${e.res.map((rr,j)=>`<div><b>${rr} (${e.items.filter(x=>x[2]===j).length})</b>${e.items.filter(x=>x[2]===j).map(x=>x[1]).join(', ')}</div>`).join('')}</div></div>
  <div class="why"><h3>Neden böyle oldu?</h3><p>${e.why}</p></div>
  <div class="row" style="margin-top:16px"><button class="big" style="--c:#1e9a50" data-act="say" data-t="${e.why}">Açıklamayı dinle</button><button class="ghost" data-act="again" data-k="${k}">Yeniden dene</button></div>`}
 return h+`</div></section>`}

/* ---------- HAREKET VE SAĞLIK ---------- */
const stepExtra=(when,mats)=>`<div class="two" style="margin-top:24px"><div><h3 class="h3" style="margin-top:0">${when[0]}</h3><ul class="mats">${when[1].map(x=>`<li>${x}</li>`).join('')}</ul></div><div><h3 class="h3" style="margin-top:0">Gerekenler</h3><ul class="mats">${mats.map(m=>`<li>${m}</li>`).join('')}</ul></div></div>`;
function vHar(){const t=S.tab.hareket;
 const body=t==='beslenme'?foodGame():t==='el'?stepStage('el-yikama',HW)+stepExtra(['Ne zaman yıkarız?',['Yemekten önce ve sonra','Tuvaletten sonra','Dışarıdan eve gelince','Hapşırınca, öksürünce, burnunu silince','Hayvanları sevdikten sonra']],HW.mats)
  :t==='dis'?stepStage('dis',TB)+brushTimer()+stepExtra(['Ne zaman fırçalarız?',['Her sabah kahvaltıdan sonra','Her akşam yatmadan önce','Yatmadan önce fırçaladıktan sonra artık bir şey yemeyiz, yalnızca su içeriz']],TB.mats)
  :t==='tuvalet'?stepStage('tuvalet',TW)+stepExtra(['Unutma!',['Tuvalete gitmek istediğinde bir büyüğüne söyleyebilirsin.','Kapıyı kapatmak senin hakkındır.','Okulda da evdeki gibi yaparız.','Kaza olursa üzülme; herkesin başına gelebilir.']],TW.mats)
  :t==='oyun'?moveGame():t==='yarisma'?quizView('hareket'):foodLearn();
 return head('hareket','#7d3fb0','Hareket ve sağlık','Önce ne zaman, ne sıklıkla yiyeceğimizi öğren. Sonra oyna, ellerini yıka, dişlerini fırçala, hareket et!',[['ogren','Öğren'],['beslenme','Beslenme oyunu'],['el','El yıkama'],['dis','Diş fırçalama'],['tuvalet','Tuvalet'],['oyun','Hareket zarı'],['yarisma','Yarışma']])+
 `<section class="band"><div class="wrap">${body}</div></section>`+
 veliBox('Veliler için: hareket ve sağlık','Bu bölüm programın Hareket ve Sağlık alanındaki aktif yaşam için psikomotor beceriler ile aktif ve zinde yaşam için sağlık becerilerini destekler.',[
 ['Beslenme: önce öğren, sonra oyna',`<p>"Öğren" bölümü yiyecekleri üç gruba ayırır: her gün (meyve, sebze, süt ürünleri, ekmek, su), haftada birkaç kez (balık, kuru baklagiller) ve ara sıra ve az (şekerli, tuzlu, yağlı yiyecekler). Bu gruplar Sağlık Bakanlığının Türkiye Beslenme Rehberi’ndeki (TÜBER 2022) genel önerilerin çocuklar için sadeleştirilmiş hâlidir; porsiyon miktarları için rehbere ve çocuk doktorunuza danışın. Yiyecekleri "iyi–kötü" diye ayırmak yerine "her gün–ara sıra" diye ayırmak, çocuğun hiçbir yiyecekten korkmadan dengeyi öğrenmesine yardım eder.</p>`],
 ['Diş fırçalama',`<p>Çocuk diş hekimleri günde iki kez (sabah kahvaltıdan sonra ve akşam yatmadan önce) yaklaşık iki dakika fırçalamayı önerir. 2–6 yaş için bezelye tanesi kadar florürlü diş macunu yeterlidir; daha küçük çocuklarda pirinç tanesi kadar kullanılır (bazı kaynaklar bezelye tanesini 3 yaştan sonra önerir). Fırçalamadan sonra macunu tükürmek yeterlidir; ağzı bol suyla çalkalamaya gerek yoktur. Çocuk kendi fırçalasa da bu yaşta bir yetişkinin ardından fırçalaması ya da kontrol etmesi gerekir. "Fırçalama saati" iki dakikayı dört bölüme ayırarak sayar.</p>`],
 ['Tuvalet alışkanlığı',`<p>Tuvalet adımları resimlerde yalnızca eşyalarla gösterilir. Kızlarda önden arkaya silmek idrar yolu enfeksiyonlarını önlemeye yardım eder; bunu tüm çocuklara aynı şekilde öğretmek kolaylık sağlar. Kazaları cezalandırmayın, başarıları kutlayın.</p>`],
 ['El yıkama',`<p>Sağlık kuruluşları ellerin sabunla en az 20 saniye ovulmasını önerir. Uygulamadaki sayma düğmesi bu süreyi oyuna çevirir.</p>`],
 ['Ne kadar hareket?',`<p>Dünya Sağlık Örgütü, 3–4 yaş çocukların gün boyunca toplam en az 180 dakika, farklı türde fiziksel etkinlik yapmasını öneriyor. Hareket zarı ekrana bakarak değil, kalkıp hareket ederek oynanır.</p>`]])}
function foodLearn(){
 return `<div class="row" style="margin-bottom:12px"><p class="ins" style="margin:0">Ne sıklıkla yemeliyiz?</p><button class="ghost" data-act="say" data-t="${P.besIntro}">Dinle</button></div>
 <div class="freq">${FREQ.map(g=>`<div class="fq" style="--c:${g.c}"><h3>${g.n}</h3><div class="fqi">${g.items.map(([k,n])=>`<span>${ic(k)}<b>${n}</b></span>`).join('')}</div><button class="big" style="--c:${g.c}" data-act="say" data-t="${g.t}">Dinle</button></div>`).join('')}</div>
 <div class="row" style="margin:30px 0 12px"><p class="ins" style="margin:0">Ne zaman yemeliyiz?</p><button class="ghost" data-act="say" data-t="${P.neZaman}">Dinle</button></div>
 <ol class="meals">${MEAL.map(m=>`<li><button data-act="say" data-t="${m[2]}. ${m[3]}">${ic(m[0])}<span><small>${m[1]}</small><b>${m[2]}</b>${m[3]}</span></button></li>`).join('')}</ol>
 <div class="why" style="display:grid;grid-template-columns:64px 1fr;gap:12px;align-items:center"><span style="width:64px;height:64px">${ic('su')}</span><div><h3>Su</h3><p>${SUTXT}</p></div></div>
 <div class="row" style="margin-top:18px"><button class="ghost" data-act="say" data-t="${SUTXT}">Dinle</button><button class="big" style="--c:#7d3fb0" data-act="tab" data-m="hareket" data-v="beslenme">Şimdi oyuna geç</button></div>`}
function brushTimer(){return `<div class="btimer"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" stroke-width="12"/><circle id="bring" cx="60" cy="60" r="50" fill="none" stroke="#1e9a50" stroke-width="12" stroke-linecap="round" stroke-dasharray="314.16" stroke-dashoffset="314.16" transform="rotate(-90 60 60)"/></svg><div><h3 class="h3" style="margin-top:0">İki dakika fırçalama saati</h3><p class="cnt" id="btime" aria-live="off" style="font-size:56px">2:00</p><p class="steptxt" id="bphase" aria-live="polite" style="font-size:20px">Hazır olunca başlat. Her 30 saniyede başka bir yeri fırçalarız.</p><button class="big" style="--c:#1e9a50" data-act="bStart">Başlat</button></div></div>`}
function moveGame(){const m=G.mv!=null?MOVES[G.mv]:null;
 return `<p class="ins">${P.moveIns}</p>
 <div class="row" style="margin-bottom:16px"><button class="big" style="--c:#7d3fb0" data-act="roll">Zarı at</button>${m?`<button class="big" style="--c:#1e9a50" data-act="moveGo">Başla</button><button class="ghost" data-act="say" data-t="${P.move(m)}">Dinle</button>`:''}</div>
 ${m?`<div class="movecard" id="mc">${poseSvg(m.k)}<div><p class="steptxt">${m.t}</p><div class="cnt" id="cnt" aria-live="polite"></div><p class="msg" id="msg" aria-live="polite"></p></div></div>`:`<div class="movecard">${poseSvg('ucak')}<div><p class="steptxt">Hazır mısın? Zara dokun!</p></div></div>`}`}
function newFood(){const pool=foodSet(),three=LV('hareket')>=3,n=Math.min(10,pool.length);const pk=[];const w=dueList('hareket').map(x=>x[0].slice(8)).filter(id=>id.startsWith('y:')).map(id=>id.slice(2)).filter(k=>pool.some(f=>f[0]===k)).slice(0,3);w.forEach(k=>pk.push(k));
 shuf(pool).forEach(f=>{if(pk.length<n&&!pk.includes(f[0]))pk.push(f[0])});G.fd={o:shuf(pk),i:0,ans:null,ok:0,three}}
function foodGame(){if(!G.fd||(G.fd.i===0&&G.fd.ans===null&&G.fd.three!==(LV('hareket')>=3)))newFood();const f=G.fd,ks=f.three?[2,1,0]:[2,0];
 if(f.i>=f.o.length){const pk=j=>f.o.map(FD).filter(x=>x[2]===j);return `<div class="sumbox"><h3>Bitti! ${f.o.length} yiyecekten ${f.ok} tanesini doğru yerleştirdin.</h3><div class="cls">${ks.map(k=>`<div><b>${FQN[k]}</b>${pk(k).map(x=>x[1]).join(', ')||'–'}</div>`).join('')}</div></div><div class="row" style="margin-top:14px"><button class="big" style="--c:#7d3fb0" data-act="foodReset">Yeniden oyna</button><button class="ghost" data-act="tab" data-m="hareket" data-v="ogren">Öğren bölümüne dön</button></div>`}
 const it=FD(f.o[f.i]),done=f.ans!==null,ok=done&&f.ans===it[2];
 return `<p class="ins">${ICEC.has(it[0])?'Bunu ne sıklıkla içmeliyiz?':'Bu yiyeceği ne sıklıkla yemeliyiz?'}</p><p class="small" style="margin-bottom:12px">${f.i+1} / ${f.o.length} · ${f.three?'Üç sepet':'İki sepet'} (${LVN[LV('hareket')-1]} düzeyi)</p>
 <div class="food"><div class="fp">${ic(it[0])}</div><div><p class="steptxt">${it[1]}</p><div class="row"><button class="ghost" data-act="say" data-t="${f.three?P.food3(it):P.food(it)}">Dinle</button></div>
 <div class="baskets">${ks.map(k=>`<button class="basket b${k}${done&&it[2]===k?' ok':''}" data-act="food" data-v="${k}"><span class="fqd" aria-hidden="true">${[0,1,2,3,4,5,6].map(i=>`<i class="${i<[1,3,7][k]?"on":""}"></i>`).join("")}</span>${FQN[k]}</button>`).join('')}</div>
 ${done?`<p class="msg${ok?'':' no'}">${ok?'Doğru!':'Bir daha düşünelim.'} ${FOODR[it[2]]}</p><div class="row" style="margin-top:10px"><button class="big" style="--c:#7d3fb0" data-act="foodNext">Sonraki</button></div>`:''}</div></div>`}

/* ---------- MÜZİK ---------- */
function vMuz(){const t=S.tab.muzik;
 return head('muzik','#0f93a3','Müzik','Çalgıları dinle. Önce ince–kalın sesi ve hızlı–yavaş müziği öğren, sonra soruları cevapla. Ritim tut, şarkı çal!',[['calgi','Çalgılar'],['ince','İnce–kalın'],['hiz','Hızlı–yavaş'],['yuksek','Yüksek–kısık'],['ritim','Ritim'],['ksilofon','Şarkılar'],['yarisma','Yarışma']])+
 `<section class="band"><div class="wrap">${t==='yuksek'?ykView():t==='ritim'?rhythm():t==='ince'?pitchView():t==='hiz'?tempoView():t==='ksilofon'?xylo():t==='yarisma'?quizView('muzik'):instView()+pLink('davul')}</div></section>`+
 veliBox('Veliler için: müzik','Bu bölüm programın Müzik alanındaki müziksel dinleme, müziksel çalma ve müziksel hareket becerilerini destekler.',[
 ['Çalgılar',`<p>Yedi çalgının sesini 3–4 saniyelik kısa ezgiler ve ritimlerle dinler. Sesler cihazda üretilir; gerçek çalgıya benzer ama aynı değildir. Fırsat olursa gerçek bir davul, darbuka ya da tef gösterin.</p>`],
 ['Önce öğren, sonra soru',`<p>İnce–kalın ve hızlı–yavaş bölümlerinde çocuk önce örnekleri dinler: kuş ve ayı, kalından inceye çıkan ksilofon, aynı şarkının hızlı ve yavaş hâli. Sorular ancak bundan sonra gelir. 6 yaş düzeyinde "hangisi daha ince, hangisi daha hızlı" diye iki sesi karşılaştırma soruları eklenir.</p>`],
 ['Şarkılar',`<p>Ksilofonla çalınan ezgilerin hepsi telif süresi dolmuş geleneksel ezgilerdir. "Daha dün annemizin" şarkısının ezgisi, dünyada "Twinkle Twinkle Little Star" adıyla bilinen eski Fransız ezgisiyle aynıdır. "Dinle" düğmesi şarkıyı doğru süreleriyle çalar; "Sen çal" bölümünde parlayan çubuğa dokunarak çocuk çalar. "Benim şarkım" ile öğretmen kendi ezgisini kaydedebilir.</p>`],
 ['Ritmi tekrarla',`<p>Büyük daire uzun vuruşu (ta), küçük daire kısa vuruşu (ti) gösterir. Önce dinler, sonra davula dokunarak tekrarlar. Bu oyun dikkati, belleği ve ritim duygusunu geliştirir.</p>`],
 ['Evde devam edin',ul(['Tencere, kapak ve tahta kaşıkla ritim tutun.','Kuru fasulyeyi bir şişeye doldurup marakas yapın; ağzını sıkıca kapatın.','Bildiğiniz çocuk şarkılarını önce hızlı, sonra yavaş söyleyin.','Müzik çalarken dans edin; müzik durunca heykel olun.'])]])}
function instView(){return `<p class="ins">Bir çalgıya dokun, sesini dinle!</p><div class="inst">${INS.map(x=>`<div class="ib" id="ib-${x.k}"><button data-act="inst" data-v="${x.k}" aria-label="${x.n} çal" style="border:0;background:none;padding:0">${ic(x.k)}</button>${x.n}<button class="ghost" style="min-height:44px;padding:6px 12px;font-size:14px" data-act="say" data-t="${x.t}">Adını dinle</button></div>`).join('')}</div>`}
/* ince–kalın: önce öğren, sonra sor */
function pitchView(){const g=G.pk||(G.pk={m:'ogren'});
 const sub=`<div class="lvl" style="--blue:#0f93a3"><button data-act="pkMode" data-v="ogren" aria-pressed="${g.m==='ogren'}">1. Öğren</button><button data-act="pkMode" data-v="soru" aria-pressed="${g.m==='soru'}">2. Sorular</button></div>`;
 if(g.m==='ogren')return sub+`<div class="teach"><button class="tcard" data-act="teach" data-v="ince">${ic('kus')}<b>İnce ses</b><span>Kuş sesi gibi yüksek, cıvıl cıvıl</span></button><button class="tcard" data-act="teach" data-v="kalin">${ic('ayicik')}<b>Kalın ses</b><span>Ayı sesi gibi tok ve derin</span></button></div>
 <h3 class="h3">Kalından inceye merdiven</h3><p class="small">Uzun çubuklar kalın, kısa çubuklar ince ses verir. Dinle ve çubukların yanışını izle.</p>
 <div class="xylo sm" id="lad">${XN.map(([m,n,o],i)=>`<span class="xb" style="background:${NCLR[n]};height:${100-i*6.5}%">${n}</span>`).join('')}</div>
 <div class="row" style="margin-top:12px"><button class="big" style="--c:#0f93a3" data-act="ladder" data-v="1">Kalından inceye</button><button class="ghost" data-act="ladder" data-v="0">İnceden kalına</button><button class="ghost" data-act="musStop">Durdur</button></div>
 <h3 class="h3">Çalgılarda ince ve kalın</h3><div class="teach"><button class="tcard" data-act="teach" data-v="davul">${ic('davul')}<b>Davul</b><span>Kalın ses</span></button><button class="tcard" data-act="teach" data-v="zil">${ic('ucgenzil')}<b>Üçgen zil</b><span>İnce ses</span></button></div>
 <div class="row" style="margin-top:18px"><button class="big" style="--c:#1e9a50" data-act="pkMode" data-v="soru">Hazırım, sorulara geç</button></div>`;
 if(!g.q)pkNew(g);const q=g.q;
 return sub+`<p class="ins">${q.t}</p><div class="row"><button class="big" style="--c:#0f93a3" data-act="pkPlay">Sesi dinle</button><button class="ghost" data-act="pkNext">Yeni soru</button></div>
 <div class="two-pics">${q.opts.map(o=>`<button class="${q.done&&o.v===q.ans?'ok':''}" data-act="pkAns" data-v="${o.v}">${o.i?ic(o.i):`<span class="bign">${o.h}</span>`}${o.l}</button>`).join('')}</div><p class="msg" id="msg" aria-live="polite"></p>`}
function pkNew(g){const cmp=LV('muzik')>=3&&rnd(3)===0;const wk=weakPick('muzik',id=>id==='pp'||/^p:/.test(id));const id=wk||(cmp?'pp':'p:'+rnd(2));const q=QUIZ.muzik.q(id);q.id=id;q.opts=id==='pp'?[{v:0,h:'1',l:'Birinci'},{v:1,h:'2',l:'İkinci'}]:[{v:1,i:'kus',l:'İnce ses (kuş)'},{v:0,i:'ayicik',l:'Kalın ses (ayı)'}];g.q=q}
/* hızlı–yavaş: önce öğren, sonra sor */
function tempoView(){const g=G.tp||(G.tp={m:'ogren'});
 const sub=`<div class="lvl" style="--blue:#0f93a3"><button data-act="tpMode" data-v="ogren" aria-pressed="${g.m==='ogren'}">1. Öğren</button><button data-act="tpMode" data-v="soru" aria-pressed="${g.m==='soru'}">2. Sorular</button></div>`;
 if(g.m==='ogren')return sub+`<div class="teach"><button class="tcard" data-act="teach" data-v="hizli">${ic('tavsan')}<b>Hızlı</b><span>Tavşan gibi koşar</span></button><button class="tcard" data-act="teach" data-v="yavas">${ic('kaplumbaga')}<b>Yavaş</b><span>Kaplumbağa gibi ağır ağır yürür</span></button></div>
 <h3 class="h3">Aynı şarkı: hızlı ve yavaş</h3><p class="small">"Daha dün annemizin" ezgisini önce hızlı, sonra yavaş dinle. Ezgi aynı, yalnızca hızı değişiyor.</p>
 <div class="row" style="margin-top:8px"><button class="big" style="--c:#0f93a3" data-act="teach" data-v="sarki">Önce hızlı, sonra yavaş</button><button class="ghost" data-act="teach" data-v="sarkiH">Hızlı çal</button><button class="ghost" data-act="teach" data-v="sarkiY">Yavaş çal</button><button class="ghost" data-act="musStop">Durdur</button></div>
 <h3 class="h3">Davulla hızlı ve yavaş</h3><div class="row"><button class="ghost" data-act="teach" data-v="davulH">Hızlı davul</button><button class="ghost" data-act="teach" data-v="davulY">Yavaş davul</button><button class="ghost" data-act="musStop">Durdur</button></div>
 <div class="row" style="margin-top:18px"><button class="big" style="--c:#1e9a50" data-act="tpMode" data-v="soru">Hazırım, sorulara geç</button></div>`;
 if(!g.q)tpNew(g);const q=g.q;
 return sub+`<p class="ins">${q.t}</p><div class="row"><button class="big" style="--c:#0f93a3" data-act="tpPlay">Sesi dinle</button><button class="ghost" data-act="tpNext">Yeni soru</button></div>
 <div class="two-pics">${q.opts.map(o=>`<button class="${q.done&&o.v===q.ans?'ok':''}" data-act="tpAns" data-v="${o.v}">${o.i?ic(o.i):`<span class="bign">${o.h}</span>`}${o.l}</button>`).join('')}</div><p class="msg" id="msg" aria-live="polite"></p>`}
function tpNew(g){const cmp=LV('muzik')>=3&&rnd(3)===0;const wk=weakPick('muzik',id=>id==='tt'||/^t:/.test(id));const id=wk||(cmp?'tt':'t:'+rnd(2));const q=QUIZ.muzik.q(id);q.id=id;q.opts=id==='tt'?[{v:0,h:'1',l:'Birinci'},{v:1,h:'2',l:'İkinci'}]:[{v:1,i:'tavsan',l:'Hızlı (tavşan)'},{v:0,i:'kaplumbaga',l:'Yavaş (kaplumbağa)'}];g.q=q}
function rhythm(){const r=G.rt||(G.rt={lvl:0,state:'idle',taps:[]});const pat=RT[r.lvl];
 const sym=pat.map((t,i)=>((pat[i+1]===undefined?1:pat[i+1]-t)>=1?'ta':'ti'));
 return `<p class="ins">Önce dinle, sonra davula dokunarak aynı ritmi çal!</p><p class="small">Seviye ${r.lvl+1} / ${RT.length} · Büyük daire uzun (ta), küçük daire kısa (ti) vuruş.</p>
 <div class="beats" id="beats">${sym.map((c,i)=>`<span class="${c}${r.state==='you'&&i<r.taps.length?' you':''}"></span>`).join('')}</div>
 <div class="row" style="gap:24px;align-items:center"><button class="big" style="--c:#0f93a3" data-act="rtPlay" ${r.state==='play'?'disabled':''}>Dinle</button><button class="drum" id="drum" data-act="drum">Davul</button></div>
 <p class="msg" id="msg" aria-live="polite">${r.state==='you'?'Şimdi sen çal!':''}</p>`}
/* ksilofon ve şarkılar */
const allSongs=()=>SONGS.concat(store.songs.map(x=>({n:x.n,bpm:x.bpm||100,s:x.s,own:1})));
function xylo(){const x=G.xy||(G.xy={song:-1,i:0,mode:'cal'});const L=allSongs(),sg=x.song>=0?L[x.song]:null,rc=G.rec;
 const list=`<div class="songs" role="group" aria-label="Şarkı seç"><button data-act="xySong" data-v="-1" aria-pressed="${x.song<0&&!rc}">Serbest çal</button>${L.map((s,i)=>`<button data-act="xySong" data-v="${i}" aria-pressed="${x.song===i}">${s.own?'★ ':''}${esc(s.n)}</button>`).join('')}<button data-act="recOpen" aria-pressed="${!!rc}">+ Benim şarkım</button></div>`;
 let top='';
 if(rc){top=rc.state==='name'?`<div class="kform"><p class="ins" style="margin:0 0 8px">Şarkına bir ad ver</p><input id="rname" class="tin" maxlength="24" value="${esc(rc.name||'')}" placeholder="Örneğin Sınıf şarkımız"><div class="row" style="margin-top:10px"><button class="big" style="--c:#1e9a50" data-act="recSave">Kaydet</button><button class="ghost" data-act="recCancel">Vazgeç</button></div></div>`
  :`<div class="recbar"><span class="recdot${rc.state==='on'?' on':''}"></span><b>${rc.state==='on'?`Kayıt sürüyor: ${rc.s.length} nota`:'Kendi şarkını kaydet'}</b>${rc.state==='on'?`<button class="big" style="--c:#1e9a50" data-act="recStop" ${rc.s.length<2?'disabled':''}>Kaydı bitir</button>`:`<button class="big" style="--c:#e23744" data-act="recStart">Kaydı başlat</button>`}<button class="ghost" data-act="recCancel">Vazgeç</button></div><p class="small">Kaydı başlat, çubuklara sırayla dokun, sonra "Kaydı bitir". Notalar ve aralarındaki süreler kaydedilir.</p>`}
 else if(sg)top=`<div class="lvl" style="--blue:#0f93a3;margin-top:4px"><button data-act="xyMode" data-v="dinle" aria-pressed="${x.mode==='dinle'}">Dinle</button><button data-act="xyMode" data-v="cal" aria-pressed="${x.mode==='cal'}">Sen çal</button>${sg.own?`<button data-act="recDel" data-v="${x.song-SONGS.length}">${x.del?'Evet, sil':'Şarkıyı sil'}</button>`:''}</div>
  <p class="ins">${x.mode==='dinle'?'Dinle ve çubukları izle.':'Parlayan çubuğa dokun, şarkıyı çal!'}</p><div class="song" id="songd">${sg.s.map(([n,d],i)=>`<span class="${i<x.i?'done':''}" style="background:${NCLR[XN[n][1]]};width:${Math.max(14,d*20)}px"></span>`).join('')}</div>${x.mode==='dinle'?`<div class="row">${x.play?'<button class="big" style="--c:#e23744" data-act="musStop">Durdur</button>':'<button class="big" style="--c:#0f93a3" data-act="xyPlay">Şarkıyı çal</button>'}</div>`:''}`;
 else top='<p class="ins">Renkli çubuklara dokun, kendi ezgini çal! Soldaki uzun çubuklar kalın, sağdaki kısa çubuklar ince ses verir.</p>';
 const nx=sg&&x.mode==='cal'&&x.i<sg.s.length?sg.s[x.i][0]:-1;
 return list+top+`<div class="xylo" id="xy">${XN.map(([m,n,o],i)=>`<button data-act="xy" data-v="${i}" class="${nx===i?'next':''}" style="background:${NCLR[n]};height:${100-i*5.5}%" aria-label="${n}${o===1?' (kalın)':o===2?' (ince)':''}">${n}${o===1?'<i>kalın</i>':o===2?'<i>ince</i>':''}</button>`).join('')}</div>
 <p class="msg" id="msg" aria-live="polite">${sg&&x.mode==='cal'&&x.i>=sg.s.length?'Şarkı bitti! Bravo!':''}</p>`}
function playSong(sg,onNote){const c=ac();if(!c||!S.snd)return 0;const u=60/(sg.bpm||100),t0=c.currentTime+.1;let x=0;sg.s.forEach(([n,d],i)=>{H.wood(t0+x*u,F(XN[n][0]));if(onNote)mlater(()=>onNote(i,n),(x*u+.1)*1000);x+=d});return x*u}
/* ---------- SANAT ---------- */
const PALC=[['#e23744','Kırmızı'],['#f08a24','Turuncu'],['#ffcc00','Sarı'],['#8bd346','Açık yeşil'],['#2f9e44','Yeşil'],['#7cc4f4','Açık mavi'],['#2f7de1','Mavi'],['#7d3fb0','Mor'],['#f59ab8','Pembe'],['#8b5a2b','Kahverengi'],['#9aa3ac','Gri'],['#2b2b2b','Siyah'],['#ffffff','Silgi']];
/* boyama sayfası parçaları: açık etiketler; boyanabilir bölgeler */
const cR=(x,y,w,h,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"`;
const cC=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"`;
const cE=(x,y,rx,ry)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"`;
const cP=d=>`<path d="${d}"`;
const cG=p=>`<polygon points="${p}"`;
const f1=n=>(+n.toFixed(1)).toString();
/* elips içinde dikey şerit */
const ebd=(cx,cy,rx,ry,x1,x2)=>{const y=(x,s)=>f1(cy+s*ry*Math.sqrt(Math.max(0,1-((x-cx)/rx)**2)));const xs=[];for(let i=0;i<=8;i++)xs.push(x1+(x2-x1)*i/8);
 return 'M'+xs.map(x=>`${f1(x)} ${y(x,-1)}`).join(' L')+' L'+[...xs].reverse().map(x=>`${f1(x)} ${y(x,1)}`).join(' L')+' Z'};
const cloudD=(x,y,s=1)=>{const p=(a,b)=>`${f1(x+a*s)} ${f1(y+b*s)}`;return `M${p(-36,14)}C${p(-52,14)} ${p(-52,-8)} ${p(-34,-8)}C${p(-32,-26)} ${p(-8,-30)} ${p(0,-16)}C${p(10,-32)} ${p(36,-26)} ${p(34,-6)}C${p(52,-6)} ${p(52,14)} ${p(36,14)}Z`};
const dropD=(x,y)=>`M${x} ${y}C${x+9} ${y+13} ${x+11} ${y+19} ${x} ${y+24}C${x-11} ${y+19} ${x-9} ${y+13} ${x} ${y}Z`;
const BG=cR(0,0,300,300);
const DK='#2b2b2b',ln=(d,w=3)=>`<path d="${d}" fill="none" stroke="${DK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,dot=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${DK}"/>`;
const ring=(cx,cy,n,r,d,a0=0)=>Array.from({length:n},(_,i)=>{const a=(a0+i*360/n)*Math.PI/180;return cC(f1(cx+d*Math.cos(a)),f1(cy+d*Math.sin(a)),r)});
const SANP=[
 {k:'balon',t:'Üç balon',a:'Matematik',s:'Üç balonu boyayalım. Her balonu başka bir renge boya. Bir, iki, üç!',
  r:[BG,cP('M0 236C70 206 230 206 300 236V300H0Z'),cC(262,42,22),cE(90,104,32,40),cE(150,82,32,40),cE(212,108,32,40),cG('85,151 95,151 90,143'),cG('145,129 155,129 150,121'),cG('207,155 217,155 212,147')],
  d:ln('M90 151C96 180 136 196 150 226M150 129C146 170 156 200 150 226M212 155C206 186 164 202 150 226',2.5)},
 {k:'ev',t:'Şekillerden ev',a:'Matematik',s:'Bu ev şekillerden yapıldı: kare, üçgen, dikdörtgen ve daire. Şekilleri boya!',
  r:[BG,cR(0,248,300,52),cC(256,50,24),cP(cloudD(78,52,1.1)),cR(186,76,20,44),cR(80,140,140,108),cG('62,144 150,66 238,144'),cR(132,188,36,60,3),cR(96,160,30,30),cR(174,160,30,30)],
  d:ln('M111 160v30M96 175h30M189 160v30M174 175h30',2.5)+dot(160,220,3.5)},
 {k:'ari',t:'A: arı',a:'Türkçe',s:'Arı, a sesiyle başlar. Arıyı sarı ve siyah boyayabilirsin.',
  r:[BG,`${cE(140,104,26,40)} transform="rotate(-20 140 104)"`,`${cE(184,108,24,36)} transform="rotate(18 184 108)"`,cG('222,162 254,171 222,182'),cE(150,172,76,52),cP(ebd(150,172,76,52,120,142)),cP(ebd(150,172,76,52,166,188)),cC(80,160,32),cC(62,104,7),cC(94,100,7),...ring(256,252,5,10,13,-90),cC(256,252,8)],
  d:dot(70,153,5)+ln('M64 172c7 7 15 7 22 0')+ln('M72 130C68 120 64 112 62 111M88 129C90 118 93 110 94 107',2.5)+ln('M256 275v25',3)},
 {k:'elma',t:'E: elma',a:'Türkçe',s:'Elma, e sesiyle başlar. Elmayı kırmızı, sarı ya da yeşil boyayabilirsin.',
  r:[BG,cE(150,262,124,24),cP('M150 92C120 70 62 78 62 150C62 210 110 252 150 238C190 252 238 210 238 150C238 78 180 70 150 92Z'),cP('M146 92C144 72 148 58 158 46L167 52C159 61 155 76 155 92Z'),cP('M162 68C178 42 214 40 230 52C214 74 182 80 162 68Z'),`${cE(98,140,10,24)} transform="rotate(15 98 140)"`],
  d:ln('M166 66C186 58 206 54 224 53',2)},
 {k:'yagmur',t:'Bulut ve yağmur',a:'Fen',s:'Bulutlardan yağmur yağıyor. Bulutu, yağmur damlalarını ve şemsiyeyi boya.',
  r:[BG,cR(0,276,300,24),cE(80,278,58,10),cP(cloudD(140,78,2)),...[[64,136],[108,160],[42,196],[96,212],[140,138]].map(([x,y])=>cP(dropD(x,y))),cP('M150 240A50 50 0 0 1 200 190L183 240Q166 232 150 240Z'),cP('M183 240L200 190L217 240Q200 232 183 240Z'),cP('M217 240L200 190A50 50 0 0 1 250 240Q234 232 217 240Z')],
  d:ln('M200 240V280c0 10-14 10-14 0',5)},
 {k:'filiz',t:'Saksıda çiçek',a:'Fen',s:'Tohum filizlendi ve çiçek açtı. Saksıyı, yaprakları ve çiçeği boya.',
  r:[BG,cC(258,44,22),cR(146,104,8,100),cP('M150 172C120 150 98 160 90 178C112 188 134 186 150 172Z'),cP('M150 150C180 128 202 138 210 156C188 166 166 164 150 150Z'),...ring(150,92,6,17,23),cC(150,92,14),cG('100,212 200,212 188,286 112,286'),cR(90,198,120,22,5)],
  d:''},
 {k:'dis',t:'Pırıl pırıl diş',a:'Hareket ve Sağlık',s:'Dişlerimizi günde iki kez fırçalarız. Dişi ve diş fırçasını boya.',
  r:[BG,cP('M70 70C70 40 110 36 130 48C140 54 160 54 170 48C190 36 230 40 230 70C230 110 214 130 208 170C204 200 200 240 186 244C172 248 168 200 150 200C132 200 128 248 114 244C100 240 96 200 92 170C86 130 70 110 70 70Z'),cC(108,142,10),cC(192,142,10),cR(132,262,150,18,9),cR(66,256,70,28,9),cR(70,232,60,24,5),cP('M80 232c-2-12 10-18 20-13 10-9 26-1 22 13z')],
  d:dot(122,112,7)+dot(178,112,7)+'<circle cx="124" cy="109" r="2.2" fill="#fff"/><circle cx="180" cy="109" r="2.2" fill="#fff"/>'+ln('M128 146c12 14 32 14 44 0')+ln('M82 238v16M94 238v16M106 238v16M118 238v16',2)+ln('M246 40v20M236 50h20M58 30v14M51 37h14',3)},
 {k:'meyve',t:'Meyve tabağı',a:'Hareket ve Sağlık',s:'Meyveler bizi sağlıklı tutar. Her gün meyve yeriz. Meyveleri boya.',
  r:[BG,cR(0,252,300,48),cE(150,236,134,40),cE(150,230,106,26),...[[145,132],[167,132],[134,150],[156,150],[178,150],[145,168],[167,168],[156,186]].map(([x,y])=>cC(x,y,12)),cP('M100 150C86 140 64 146 64 172C64 196 84 212 100 206C116 212 136 196 136 172C136 146 114 140 100 150Z'),cP('M104 142C110 132 120 130 128 132C122 140 112 144 104 142Z'),cP('M212 120C204 120 202 130 202 140C202 148 190 154 190 176C190 196 202 208 216 208C230 208 242 196 242 176C242 154 230 148 230 140C230 130 222 120 214 120Z'),cP('M78 214C110 238 190 238 226 206C230 203 236 206 233 211C200 252 104 252 72 220C69 216 73 212 78 214Z')],
  d:ln('M100 150c0-8 1-12 3-15M214 120c0-6 2-10 6-12M156 120c0-6 4-10 8-12',3)},
 {k:'davul',t:'Davul',a:'Müzik',s:'Davul çalalım: güm, güm, güm! Davulu ve tokmakları boya.',
  r:[BG,cP('M70 120V214C70 242 230 242 230 214V120Z'),...[0,1,2,3,4].map(i=>cG(`${70+32*i},214 ${86+32*i},146 ${102+32*i},214`)),cE(150,120,80,22),`${cR(210,30,10,84,5)} transform="rotate(35 215 72)"`,`${cC(215,30,11)} transform="rotate(35 215 72)"`,`${cR(80,30,10,84,5)} transform="rotate(-35 85 72)"`,`${cC(85,30,11)} transform="rotate(-35 85 72)"`],
  d:'<ellipse cx="150" cy="120" rx="68" ry="15" fill="none" stroke="#2b2b2b" stroke-width="2"/>'+ln('M36 196v-34l18-5v30',3)+'<ellipse cx="31" cy="197" rx="7" ry="5" fill="#2b2b2b"/><ellipse cx="49" cy="188" rx="7" ry="5" fill="#2b2b2b"/>'+ln('M262 180v-30',3)+'<ellipse cx="257" cy="181" rx="7" ry="5" fill="#2b2b2b"/>'},
 {k:'gokkusagi',t:'Gökkuşağı',a:'Renkler',s:'Gökkuşağında kırmızı, turuncu, sarı, yeşil, mavi ve mor renkler vardır. Dıştan içe sırayla boya.',
  r:[BG,cC(252,50,24),...[140,122,104,86,68,50].map(r=>{const q=r-18;return cP(`M${150-r} 236A${r} ${r} 0 0 1 ${150+r} 236L${150+q} 236A${q} ${q} 0 0 0 ${150-q} 236Z`)}),cP(cloudD(36,232,.95)),cP(cloudD(264,232,.95)),cR(0,262,300,38)],
  d:''},
 {k:'kelebek',t:'Kelebek',a:'Sanat',s:'Kelebeğin iki kanadı birbirinin aynısıdır. İki tarafı aynı renklerle boya.',
  r:[BG,cP('M146 140C110 70 40 60 40 110C40 150 90 160 146 150Z'),cP('M154 140C190 70 260 60 260 110C260 150 210 160 154 150Z'),cP('M146 155C100 160 60 190 76 226C92 254 136 220 146 170Z'),cP('M154 155C200 160 240 190 224 226C208 254 164 220 154 170Z'),cC(88,108,14),cC(212,108,14),cC(118,130,8),cC(182,130,8),cC(104,206,11),cC(196,206,11),cE(150,162,9,52),cC(150,104,12)],
  d:ln('M146 94C140 76 130 68 120 62M154 94C160 76 170 68 180 62',2.5)+dot(120,62,4)+dot(180,62,4)+ln('M143 150h14M143 166h14M143 182h14',2)},
 {k:'balik',t:'Balık',a:'Fen',s:'Balık suda yaşar. Balığı, yosunları ve kabarcıkları boya.',
  r:[BG,cP('M0 262C60 250 120 272 180 260C230 250 270 264 300 258V300H0Z'),cP('M36 262C26 234 50 214 38 184C56 204 62 232 50 262Z'),cP('M256 262C246 236 270 216 258 188C276 206 280 234 270 262Z'),cP('M218 140L266 104C256 128 256 152 266 176Z'),cP('M118 102C136 74 172 74 188 100Z'),cP('M134 180C146 202 168 206 182 180Z'),cE(146,140,80,46),cP(ebd(146,140,80,46,118,134)),cP(ebd(146,140,80,46,158,174)),cP('M180 140c10 10 22 12 30 6-6-12-18-14-30-6z'),cC(54,98,9),cC(44,70,6),cC(58,48,4)],
  d:dot(96,128,6)+'<circle cx="98" cy="126" r="2" fill="#fff"/>'+ln('M70 148c6 2 10 1 14-3',2.5)}
];
const PIDX=k=>SANP.findIndex(p=>p.k===k);
/* çizgi resim: bölgeler beyaz, çizgiler koyu; boyanın üstüne "çarpma" karışımıyla biner, böylece boya çizgilerin altında kalır */
const rgs=pg=>pg.r.map((t,i)=>`${t} class="${i?'rg':'bg'}" fill="#fff"/>`).join('')+`<g class="dec">${pg.d||''}</g>`;
const lineArt=pg=>`<svg viewBox="0 0 300 300" class="cline" aria-hidden="true">${rgs(pg)}</svg>`;
const stSvg=L=>(L||[]).map(s=>{const p=s.p,n=p.length,st=Math.max(1,Math.ceil(n/40)),q=[];for(let i=0;i<n;i+=st)q.push(p[i]);if(q[q.length-1]!==p[n-1])q.push(p[n-1]);if(q.length===1)q.push([q[0][0]+.5,q[0][1]]);
 return `<polyline points="${q.map(([x,y])=>`${Math.round(x)},${Math.round(y)}`).join(' ')}" fill="none" stroke="${s.c}" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round"/>`}).join('');
const CS=()=>G.cs||(G.cs={});
const thumb=(pg,id)=>`<svg viewBox="0 0 300 300" class="pth" aria-hidden="true"${id?` id="th-${pg.k}"`:''}><g class="ts">${stSvg(CS()[pg.k])}</g><g class="tl">${rgs(pg)}</g></svg>`;
const palBtns=(act,cur)=>`<div class="pal2" role="group" aria-label="Boya rengi">${PALC.map(([c,n])=>`<button data-act="${act}" data-v="${c}" data-t="${n}" aria-pressed="${cur===c}" aria-label="${n}" style="--pc:${c}"${c==='#ffffff'?' class="eraser"':''}>${c==='#ffffff'?'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 22l12-12 8 8-8 8H10z" fill="#f59ab8" stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"/><path d="M14 14l8 8" stroke="#2b2b2b" stroke-width="2"/></svg>':''}</button>`).join('')}</div>`;
const CSZ=[[8,'İnce'],[16,'Orta'],[30,'Kalın']];
const PCAT=[['alan','Alanlar'],['fen','Fen deneyleri']];
const pgCat=()=>G.pgc==='fen'?'fen':'alan';
function sanBoya(){let i=Math.max(0,Math.min(SANP.length-1,G.pg||0));const cat=pgCat();if(SANP[i].g!==cat){i=SANP.findIndex(p=>p.g===cat);G.pg=i}
 const pg=SANP[i],pc=G.pc||PALC[0][0],cw=G.cw||16,L=SANP.map((p,j)=>[p,j]).filter(([p])=>p.g===cat),pos=L.findIndex(([,j])=>j===i),nx=L[(pos+1)%L.length][1],ex=pg.x&&EXP[pg.x];
 return `<p class="ins">Bir sayfa seç. Rengi ve fırçanın kalınlığını seç, sonra parmağınla boya. Çizgilerin dışına taşmamaya çalış!</p>
 <div class="lvl" role="group" aria-label="Boyama sayfası grubu">${PCAT.map(([v,n])=>`<button data-act="setCat" data-v="${v}" aria-pressed="${cat===v}">${n} (${SANP.filter(p=>p.g===v).length})</button>`).join('')}</div>
 <div class="pgpick" role="group" aria-label="Boyama sayfaları">${L.map(([p,j])=>`<button data-act="setPg" data-v="${j}" aria-pressed="${j===i}">${thumb(p,1)}<span>${p.t}</span></button>`).join('')}</div>
 <div class="sanbox"><div><div class="cbox" id="cbox" data-k="${pg.k}"><canvas id="ccv" aria-label="Boyama alanı: ${pg.t}"></canvas>${lineArt(pg)}</div>${palBtns('pcol',pc)}</div>
 <div><p class="tagline"><span class="tag2">${pg.a}</span></p><p class="steptxt">${pg.t}</p><p class="small" style="margin:-4px 0 12px">${pg.s}</p>
 <div class="sizes" role="group" aria-label="Fırça kalınlığı">${CSZ.map(([v,n])=>`<button data-act="csize" data-v="${v}" aria-pressed="${cw===v}"><i style="width:${Math.round(v*.7+4)}px;height:${Math.round(v*.7+4)}px"></i>${n}</button>`).join('')}</div>
 <div class="row" style="margin-top:14px"><button class="ghost" data-act="say" data-t="${pg.s}">Dinle</button><button class="ghost" data-act="cUndo">Geri al</button><button class="ghost" data-act="pgClear">Temizle</button><button class="big" style="--c:#1e9a50" data-act="pgDone">Bitti</button></div>
 <div class="row" style="margin-top:10px"><button class="ghost" data-act="setPg" data-v="${nx}">Sonraki sayfa</button>${ex?`<a class="ghost lnkbtn" href="#deney-${pg.x}">Deneye git: ${ex.t}</a>`:''}</div>
 <p class="msg" id="msg" aria-live="polite"></p></div></div>`}
/* parmakla boyama tuvali (300 x 300 birim) */
let CCV=null,CRO=null,CCUR=null;
function initColor(){const cv=$('#ccv');CRO&&CRO.disconnect();CCV=null;CCUR=null;if(!cv)return;CCV=cv;const box=$('#cbox'),k=box.dataset.k;
 const fit=()=>{const r=box.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));cRedraw()};
 CRO=new ResizeObserver(fit);CRO.observe(box);fit();
 const pt=e=>{const r=cv.getBoundingClientRect();return [Math.max(0,Math.min(300,(e.clientX-r.left)/r.width*300)),Math.max(0,Math.min(300,(e.clientY-r.top)/r.height*300))]};
 cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}const L=CS()[k]||(CS()[k]=[]);CCUR={c:G.pc||PALC[0][0],w:G.cw||16,p:[pt(e)]};L.push(CCUR);cSeg(CCUR,0)});
 cv.addEventListener('pointermove',e=>{if(!CCUR)return;const ev=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const x of(ev.length?ev:[e])){const q=pt(x),l=CCUR.p[CCUR.p.length-1];if(Math.abs(q[0]-l[0])+Math.abs(q[1]-l[1])<1.2)continue;CCUR.p.push(q);cSeg(CCUR,CCUR.p.length-2)}});
 const up=()=>{if(!CCUR)return;CCUR=null;cThumb(k)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up)}
function cSeg(s,i){const cv=CCV;if(!cv)return;const g=cv.getContext('2d'),k=cv.width/300;g.lineCap='round';g.lineJoin='round';g.strokeStyle=s.c;g.lineWidth=s.w*k;
 const a=s.p[Math.max(0,i)],b=s.p[i+1]||a;g.beginPath();g.moveTo(a[0]*k,a[1]*k);g.lineTo(b[0]*k+.01,b[1]*k);g.stroke()}
function cRedraw(){const cv=CCV;if(!cv)return;const k=$('#cbox')&&$('#cbox').dataset.k;cv.getContext('2d').clearRect(0,0,cv.width,cv.height);(CS()[k]||[]).forEach(s=>{for(let i=0;i<Math.max(1,s.p.length-1);i++)cSeg(s,i)})}
function cThumb(k){const t=document.querySelector(`#th-${k} .ts`);if(t)t.innerHTML=stSvg(CS()[k])}
/* serbest resim ve ayna resmi */
const PT={sets:{resim:[],ayna:[]},color:'#2f7de1',size:10,cur:null,mode:'resim'};
const PSZ=[[5,'İnce'],[10,'Orta'],[20,'Kalın']];
const IDEAS=['Ailemizin resmini çizelim.','En sevdiğin hayvanı çiz.','Bir ev ve bir ağaç çiz.','Güneşli bir gün çiz.','Yağmurlu bir gün çiz.','En sevdiğin meyveyi çiz.','Denizde yüzen bir balık çiz.','Kendi yüzünü çiz: gözler, burun, ağız.','Bir gökkuşağı çiz.','Gece gökyüzünü çiz: ay ve yıldızlar.'];
function sanCiz(mode){PT.mode=mode;const mir=mode==='ayna';
 return `<p class="ins">${mir?'Ayna resmi: bir tarafa çiz, öbür tarafta aynısı çıksın!':'Ne istersen çiz! Rengi ve kalem kalınlığını seç.'}</p>
 <div class="sanbox"><div><div class="pbox${mir?' mir':''}" id="pbox"><canvas id="pcv" aria-label="Resim alanı"></canvas></div>${palBtns('pcolor',PT.color)}</div>
 <div><div class="sizes" role="group" aria-label="Kalem kalınlığı">${PSZ.map(([v,n])=>`<button data-act="psize" data-v="${v}" aria-pressed="${PT.size===v}"><i style="width:${v+4}px;height:${v+4}px"></i>${n}</button>`).join('')}</div>
 <div class="row" style="margin-top:14px">${mir?`<button class="ghost" data-act="say" data-t="${P.mirrorT}">Nasıl?</button>`:`<button class="ghost" data-act="idea">Bana fikir ver</button>`}<button class="ghost" data-act="pUndo">Geri al</button><button class="ghost" data-act="pClear">Temizle</button><button class="big" style="--c:#1e9a50" data-act="pDone">Bitti</button></div>
 <p class="msg" id="msg" aria-live="polite"></p></div></div>`}
let PCV=null,PRO=null;
function initPaint(){const cv=$('#pcv');PRO&&PRO.disconnect();PCV=null;if(!cv)return;PCV=cv;const box=$('#pbox');
 const fit=()=>{const r=box.getBoundingClientRect(),d=window.devicePixelRatio||1;cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));pRedraw()};
 PRO=new ResizeObserver(fit);PRO.observe(box);fit();
 const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*400,(e.clientY-r.top)/r.height*300]};
 cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}PT.cur={c:PT.color,w:PT.size,m:PT.mode==='ayna',p:[pt(e)]};PT.sets[PT.mode].push(PT.cur);pSeg(PT.cur,0)});
 cv.addEventListener('pointermove',e=>{if(!PT.cur)return;const ev=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const x of(ev.length?ev:[e])){PT.cur.p.push(pt(x));pSeg(PT.cur,PT.cur.p.length-2)}});
 const up=()=>{PT.cur=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
function pSeg(s,i){const cv=PCV;if(!cv)return;const g=cv.getContext('2d'),k=cv.width/400;g.lineCap='round';g.lineJoin='round';g.strokeStyle=s.c;g.lineWidth=s.w*k;
 const a=s.p[Math.max(0,i)],b=s.p[i+1]||a;const line=(ax,bx)=>{g.beginPath();g.moveTo(ax*k,a[1]*k);g.lineTo(bx*k+.01,b[1]*k);g.stroke()};line(a[0],b[0]);if(s.m)line(400-a[0],400-b[0])}
function pRedraw(){const cv=PCV;if(!cv)return;cv.getContext('2d').clearRect(0,0,cv.width,cv.height);PT.sets[PT.mode].forEach(s=>{for(let i=0;i<Math.max(1,s.p.length-1);i++)pSeg(s,i)})}
/* sanat etkinlikleri (ekran dışı) */
const ARTS=[
 {k:'agac',t:'Parmak boyasıyla ağaç',a:'Sanat · Fen',m:['Beyaz kâğıt','Kahverengi boya kalemi','Parmak boyası: kırmızı, sarı, turuncu, yeşil','Islak mendil'],s:['Kâğıda kahverengi bir ağaç gövdesi ve dallar çiz.','Parmağını boyaya batır.','Dalların ucuna parmağınla yapraklar bas.','Sonbahar için sarı ve turuncu, ilkbahar için yeşil ve pembe kullan.','Kurumaya bırak, sonra ellerini yıka.'],o:'Renkler, mevsimler, parmak kasları.'},
 {k:'yaprak',t:'Yaprak baskısı',a:'Fen · Sanat',m:['Farklı şekillerde yapraklar','Guaj ya da sulu boya','Fırça','Kâğıt'],s:['Bahçeden farklı şekillerde yapraklar topla.','Yaprağın damarlı arka yüzünü boya.','Boyalı yüzü kâğıda koy, üstüne elinle hafifçe bastır.','Yaprağı yavaşça kaldır ve izine bak.','Yaprakları büyükten küçüğe sırala.'],o:'Doğayı gözlemleme, büyük ve küçük, desen.'},
 {k:'ucgen',t:'Şekillerden resim',a:'Matematik · Sanat',m:['Bir büyüğün kestiği renkli kâğıt şekiller: daire, kare, üçgen, dikdörtgen','Yapıştırıcı','Büyük bir kâğıt'],s:['Şekilleri masaya koy ve adlarını söyle.','Şekilleri birleştirip bir ev, araba ya da robot yap.','Beğenince şekilleri kâğıda yapıştır.','Kaç tane üçgen kullandığını say.'],o:'Geometrik şekiller, sayma, hayal gücü.'},
 {k:'kelebek',t:'Kelebek simetrisi',a:'Matematik · Sanat',m:['Kâğıt','İki ya da üç renk guaj boya'],s:['Kâğıdı ortadan ikiye katla, sonra aç.','Kâğıdın yalnızca bir yarısına boya damlat.','Kâğıdı yeniden katla ve üstüne elinle bastır.','Aç ve bak: iki taraf aynı oldu! Buna simetri denir.','Kuruyunca ortasına kelebeğin gövdesini çiz.'],o:'Simetri, renk karışımı, sebep ve sonuç.'},
 {k:'hamur',t:'Oyun hamurundan rakam ve harf',a:'Matematik · Türkçe',m:['Oyun hamuru: 2 su bardağı un, 1 su bardağı tuz, yeteri kadar su, birkaç damla gıda boyası','Büyük yazılmış bir rakam ya da harf'],s:['Hamurdan uzun yılanlar yuvarla.','Yılanları rakamın ya da harfin üstüne yerleştir.','Rakamı söyle ve o kadar küçük top yap: üç için üç top.','Harfin sesini söyle: a, arının a sesi.'],o:'Rakam ve harf şekli, el kasları, sayma.',n:'Tuzlu hamur yenmez; oynarken bir büyük yanında olsun.'},
 {k:'marakas',t:'Artık malzemeden marakas',a:'Müzik · Sanat',m:['Temiz, boş, küçük bir plastik şişe','Bir avuç nohut ya da pirinç','Bant','Renkli kâğıt ya da çıkartma'],s:['Şişeye bir avuç nohut koy.','Bir büyük kapağı sıkıca kapatıp bantlasın.','Şişeyi renkli kâğıtlarla süsle.','Şarkı söylerken ritim tut: önce yavaş, sonra hızlı salla.'],o:'Ritim, hızlı ve yavaş, geri dönüşüm.',n:'Nohut ve pirinç küçük çocukların ağzına gidebilir; bir büyük gözetiminde yapın.'},
 {k:'bulut',t:'Pamuklu bulut ve yağmur',a:'Fen · Sanat',m:['Mavi ya da beyaz kâğıt','Pamuk','Yapıştırıcı','Mavi boya kalemi'],s:['Kâğıda yapıştırıcıyla bir bulut şekli çiz.','Pamukları küçük parçalara ayırıp buluta yapıştır.','Bulutun altına mavi kalemle yağmur damlaları çiz.','Yağmurun nereden geldiğini konuşun: su buhar olur, buluta çıkar, yağmur olur.'],o:'Hava durumu, dokunma duyusu, su döngüsü.'},
 {k:'boya',t:'Yırt, yapıştır: mozaik',a:'Sanat · Renkler',m:['Eski dergi ya da renkli kâğıtlar','Yapıştırıcı','Üstüne büyük bir elma ya da balık çizilmiş kâğıt'],s:['Renkli kâğıtları küçük parçalara yırt.','Parçaları renklerine göre grupla.','Resmin içini parçalarla doldur.','Kırmızı elma için kırmızı, mavi deniz için mavi parçalar seç.'],o:'Parmak kasları, renklere göre gruplama, sabır.'}];
const artSay=a=>`${a.t}. ${a.s.join(' ')}`;
function sanEtk(){return `<p class="ins">Ekranı kapat, malzemeleri hazırla! Evde ya da sınıfta yapılacak sanat etkinlikleri.</p>
 <div class="acts">${ARTS.map(a=>`<article class="act"><div class="acth">${ic(a.k)}<div><h3>${a.t}</h3><span class="tag2">${a.a}</span></div></div>
 <h4>Malzemeler</h4>${ul(a.m)}<h4>Nasıl yapılır?</h4><ol>${a.s.map(x=>`<li>${x}</li>`).join('')}</ol><p class="small"><b>Ne öğrenir?</b> ${a.o}</p>${a.n?`<p class="small note"><b>Dikkat:</b> ${a.n}</p>`:''}
 <button class="ghost" data-act="say" data-t="${artSay(a)}">Dinle</button></article>`).join('')}</div>`}
function vSan(){const t=S.tab.sanat||'boya';
 return head('sanat','#b5338a','Sanat','Boya, çiz, ayna resmi yap ve evde sanat etkinlikleri hazırla.',[['boya','Boyama'],['resim','Resim yap'],['ayna','Ayna resmi'],['etkinlik','Sanat etkinlikleri']])+
 `<section class="band"><div class="wrap">${t==='resim'?sanCiz('resim'):t==='ayna'?sanCiz('ayna'):t==='etkinlik'?sanEtk():sanBoya()}</div></section>`+
 veliBox('Veliler için: sanat etkinliklerini nasıl yaparız?','Bu bölüm programın Sanat alanındaki sanatsal ifade ve sanatsal uygulama becerilerini destekler. Okul öncesinde sanatta amaç güzel bir ürün değil, keşfetme ve kendini ifade etme sürecidir.',[
 ['Ürüne değil, sürece bakın',`<p>"Ne güzel!" yerine "Burada neler var, anlatır mısın?" diye sorun. Çocuğun kullandığı renkleri ve çizgileri adlandırın: "Burada çok sarı kullanmışsın." Resmi düzeltmeyin, onun yerine çizmeyin.</p>`],
 ['Ekranda ne var?',ul([`<b>Boyama:</b> ${SANP.length} sayfa: ${SANP.filter(p=>p.g==='alan').length} tanesi alanlarla (şekillerden ev, arı ve elma, meyve tabağı, davul...), ${SANP.filter(p=>p.g==='fen').length} tanesi fen deneyleriyle ilgili. Çocuk rengi ve fırça kalınlığını seçer, parmağıyla kendisi boyar; çizginin dışına taşmamaya çalışır.`,'<b>Resim yap:</b> serbest çizim; renk ve kalem kalınlığı seçilir, "Bana fikir ver" konu önerir.','<b>Ayna resmi:</b> bir tarafa çizilen öbür tarafta aynen çıkar; simetriyi sezdirir.','<b>Sanat etkinlikleri:</b> ekran dışında yapılacak 8 etkinlik; malzemeler ve adımlar yazılıdır.'])],
 ['Ekran kâğıdın yerini tutmaz',`<p>Ekranda boyamak renk seçmeyi ve neden–sonuç ilişkisini sevdirir; ama kalem tutma, makas kullanma ve yapıştırma gibi küçük kas becerileri ancak gerçek malzemeyle gelişir. Ekrandaki sayfayı kâğıda çizip birlikte boyayabilirsiniz.</p>`],
 ['Güvenlik',ul(['Boyalar ve yapıştırıcı çocuklara uygun, zehirsiz olsun.','Makası yalnızca bir büyük yanındayken ve ucu küt olarak kullanın.','Küçük parçalar (nohut, boncuk) 3 yaş altında boğulma tehlikesi taşır.'])]])}
const pLink=(k,lab)=>{const p=SANP[PIDX(k)];if(!p)return '';return `<div class="plink"><span>${lab||'Bununla ilgili boyama sayfası'}</span><button class="ghost" data-act="goPaint" data-v="${k}">${thumb(p)}Boya: ${p.t}</button></div>`};
const pCatLink=()=>{const p=SANP.find(x=>x.g==='fen');return `<div class="plink"><span>Deneylerle ilgili ${SANP.filter(x=>x.g==='fen').length} boyama sayfası</span><button class="ghost" data-act="goPaint" data-v="${p.k}">${thumb(p)}Fen boyamalarına git</button></div>`};
/* v5: fen deneyleriyle ilgili boyama sayfaları */
SANP.forEach(p=>{p.g=p.g||'alan'});
{
const TB=cR(0,252,300,48);
const oel=(x,y,rx,ry,w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${DK}" stroke-width="${w}"/>`;
const ocl=(x,y,r,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${DK}" stroke-width="${w}"/>`;
const pol=(cx,cy,r,a)=>[f1(cx+r*Math.cos(a*Math.PI/180)),f1(cy+r*Math.sin(a*Math.PI/180))];
const wdg=(cx,cy,r,a1,a2)=>{const [x1,y1]=pol(cx,cy,r,a1),[x2,y2]=pol(cx,cy,r,a2);return cP(`M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z`)};
const rays=(cx,cy,n,r1,r2,w=3)=>ln(Array.from({length:n},(_,i)=>{const a=i*360/n,[x1,y1]=pol(cx,cy,r1,a),[x2,y2]=pol(cx,cy,r2,a);return `M${x1} ${y1}L${x2} ${y2}`}).join(''),w);
const rot=(el,a,x,y)=>`${el} transform="rotate(${a} ${x} ${y})"`;
const glass=(x1,x2,top,bot,ins=8)=>cG(`${x1},${top} ${x2},${top} ${x2-ins},${bot} ${x1+ins},${bot}`);
const water=(x1,x2,top,bot,wt,ins=8)=>{const k=(wt-top)/(bot-top),a=f1(x1+ins*k+2),b=f1(x2-ins*k-2);return cG(`${a},${wt} ${b},${wt} ${x2-ins-1},${bot-2} ${x1+ins+1},${bot-2}`)};
const FEN=[
 {x:'batan-yuzen',s:'Ördek ve yaprak suyun üstünde yüzüyor. Taş ve kaşık dibe battı. Resmi boya.',
  r:[BG,TB,cR(34,84,232,170,10),cP('M42 132C66 122 90 142 114 132S162 122 186 132S234 142 258 132V246H42Z'),cE(112,128,34,18),cC(138,100,15),cG('151,97 168,102 151,108'),cP('M190 128C202 112 232 114 240 126C228 138 202 138 190 128Z'),cE(204,230,28,14),cE(240,238,13,8),cR(104,233,56,7,3),cE(92,236,16,9)],
  d:dot(142,96,2.6)+ln('M98 126c8 9 22 9 30-1',2.5)+ln('M194 128C210 124 224 123 237 125',2)+ocl(160,186,5)+ocl(172,170,3.5)+ocl(70,200,4)+ln('M204 172v34M195 197l9 10 9-10',2.5)+ln('M48 96v24',3)},
 {x:'miknatis',s:'Mıknatıs ataşı ve vidayı çekiyor. Tahta blok ve top çekilmiyor. Mıknatısı kırmızı ve maviye boyayabilirsin.',
  r:[BG,TB,cP('M86 170V100A64 64 0 0 1 214 100V170H174V100A24 24 0 0 0 126 100V170Z'),cR(86,168,40,30,3),cR(174,168,40,30,3),cR(97,206,18,42,9),cR(181,206,26,9,3),cR(189,215,10,34,2),cR(18,212,48,40,4),cC(262,228,23)],
  d:ln('M106 240V216',2.5)+ln('M187 222l14-4M187 230l14-4M187 238l14-4',2)+ln('M96 202q-7-4 0-8M116 202q7-4 0-8M180 202q-7-4 0-8M210 202q7-4 0-8',2)+ln('M24 226h36M24 238h36',1.8)+ln('M240 226c14 6 30 6 44 0',2.5)+ln('M140 60c6-6 14-8 20-8',2)},
 {x:'cozunme',s:'Şeker suda kayboluyor, taşlar ise dipte kalıyor. Bardakları ve şekerleri boya.',
  r:[BG,TB,glass(38,130,100,250),water(38,130,100,250,132),rot(cR(66,168,18,18,2),20,75,177),cG('106,56 115,58 96,204 87,202'),rot(cE(88,214,10,15),8,88,214),glass(170,262,100,250),water(170,262,100,250,132),cE(200,236,15,8),cE(230,238,13,7),cE(216,226,10,6),cR(136,226,28,26,3),cR(141,202,22,24,3)],
  d:[[58,196],[90,186],[70,220],[100,230],[56,238],[84,240]].map(([x,y])=>dot(x,y,2)).join('')+ln('M54 210c12 8 38 8 52-2',2)},
 {x:'isik',s:'Fenerin ışığı cam bardaktan geçiyor ve duvarı aydınlatıyor. Feneri ve ışığı sarıya boyayabilirsin.',
  r:[BG,cR(0,256,300,44),cR(236,16,64,240),cG('118,122 236,72 236,232 118,186'),cE(258,152,15,62),cR(18,138,72,30,8),cG('90,128 116,116 116,190 90,178'),cE(116,153,6,37),cR(42,129,18,10,3),cG('150,128 192,128 187,198 155,198')],
  d:ln('M160 138v50',2.5)+ln('M182 138v12',2.5)+ln('M30 146v14M40 146v14',2)},
 {x:'emer',s:'Sünger suyu emer, metal kaşık emmez. Süngeri, pamuğu ve damlalığı boya.',
  r:[BG,TB,cP('M16 216H284L268 248H32Z'),cR(10,204,280,16,8),cR(32,164,92,44,8),cR(32,150,92,18,7),cP(cloudD(170,192,.7)),cR(238,183,48,8,4),cE(222,188,24,13),cP(dropD(222,164)),cG('74,60 86,60 83,112 77,112'),cE(80,44,14,18),cP(dropD(80,120))],
  d:oel(52,182,5,3)+oel(76,192,6,3.5)+oel(102,180,5,3)+oel(110,198,4,2.5)+oel(62,198,4,2.5)+ln('M28 232h12M260 232h12',2)},
 {x:'ruzgar',s:'Yelpazeyle rüzgâr yaptık. Tüy, peçete ve yaprak uçuyor; taş ve elma yerinde duruyor. Resmi boya.',
  r:[BG,TB,cE(164,240,26,13),cC(238,228,22),cP('M240 206C244 196 254 192 262 194C258 202 250 206 240 206Z'),...[0,1,2,3,4].map(i=>wdg(56,196,88,-95+18*i,-77+18*i)),cG('48,192 62,200 40,262 28,256'),cP('M184 76C204 56 248 52 266 60C254 82 214 94 184 76Z'),cG('142,118 180,106 190,142 152,154'),cP('M206 172C218 150 254 150 262 164C250 182 220 184 206 172Z')],
  d:ln('M186 76C214 70 240 64 262 61',2)+ln('M210 172C228 166 244 162 259 164',2)+ln('M150 70c16-8 28 8 44 0M120 180c18-8 32 8 50 0M200 118c16-8 30 8 46 0',2.5)+ln('M238 206v-8',2.5)},
 {x:'gunes',s:'Güneşte buz ve çikolata eriyor, taş erimiyor. Güneşi sarı, çikolatayı kahverengi boyayabilirsin.',
  r:[BG,TB,cC(58,58,28),cE(72,238,56,12),cP('M28 238C36 226 108 226 116 238C108 246 36 248 28 238Z'),cR(48,198,40,34,7),cE(160,238,50,12),cR(130,206,58,26,4),cP('M168 232C168 242 176 246 180 240C182 236 182 232 180 230Z'),cE(250,238,42,12),cE(250,220,24,15)],
  d:rays(58,58,10,36,48)+ln('M140 206v26M159 206v26M130 219h58',1.8)+ln('M56 206l10-2',2)+ln('M120 100c8-8 16 8 24 0s16 8 24 0M150 130c8-8 16 8 24 0s16 8 24 0',2.5)+ln('M240 214c4-3 10-3 14 0',2)},
 {x:'yuvarlan',s:'Top rampadan yuvarlanıyor, küp yuvarlanmıyor. Rampayı, topu ve küpü boya.',
  r:[BG,TB,cG('20,252 20,124 270,252'),`${cR(0,0,32,32,3)} transform="translate(46 137) rotate(27.1) translate(0 -32)"`,cC(170,171,26),cP(ebd(170,171,26,26,161,179)),cC(284,238,13)],
  d:ln('M132 150l-20-10M126 172l-26-12M140 132l-14-8',2.5)+ln('M284 225c2-4 5-6 8-6',2)+ln('M40 160l50 25M40 200l120 52',1.5)},
 {x:'yuruyen-su',s:'Kırmızı ve mavi su, kâğıt havlu üzerinden yürüyüp ortadaki bardakta buluştu. Ortadaki suyu mora boya!',
  r:[BG,TB,glass(27,93,120,250,5),water(27,93,120,250,150,5),glass(117,183,120,250,5),water(117,183,120,250,208,5),glass(207,273,120,250,5),water(207,273,120,250,150,5),cP('M64 214C64 60 146 60 146 238L134 238C134 78 76 78 76 214Z'),cP('M154 238C154 60 236 60 236 214L224 214C224 78 166 78 166 238Z')],
  d:ln('M74 118l-6 4M92 92l-6 3M118 80v6M140 106l6 3M162 106l-6 3M184 80v6M210 92l6 3M226 118l6 4',2)},
 {x:'fasulye',s:'Fasulye pamukta filizlendi: kökleri, gövdesi ve yaprakları çıktı. Yaprakları yeşil boya.',
  r:[BG,TB,cC(258,44,22),cR(86,122,128,130,18),cR(80,110,140,18,6),cP('M94 248C90 222 110 212 126 220C134 206 160 206 168 220C184 210 208 220 206 248Z'),rot(cE(128,214,16,11),-15,128,214),cP('M132 206C126 170 150 140 146 88L154 88C158 140 138 170 142 206Z'),cP('M148 102C130 76 104 78 94 90C108 106 132 110 148 102Z'),cP('M152 94C166 64 196 62 208 72C196 92 172 100 152 94Z')],
  d:rays(258,44,8,28,38)+ln('M122 224c-4 10-12 14-14 22M132 226c0 10 4 14 2 20M140 222c6 8 8 14 14 18',2)+ln('M98 132v40',3)+ln('M110 96C126 98 138 100 146 100M200 74C186 82 170 90 154 92',1.8)},
 {x:'balon',s:'Sirke ile karbonat buluşunca balon kendi kendine şişti. Balonu en sevdiğin renge boya.',
  r:[BG,TB,cP('M110 252V172C110 152 130 144 134 126V110H166V126C170 144 190 152 190 172V252Z'),cP('M112 208H188V250H112Z'),cE(150,60,48,54),cR(132,104,36,16,4),cR(214,176,64,76,4),cR(214,198,64,30),cR(14,232,40,7,3),cE(66,235,20,10),cE(66,229,13,5)],
  d:ln('M126 34c-8 10-10 22-8 32',3)+ocl(132,224,5)+ocl(152,232,4)+ocl(170,222,6)+ocl(146,214,3)+ln('M226 212h40',2.5)+ocl(246,186,4)},
 {x:'sut-renk',s:'Sütteki renkler deterjanla dans ediyor. Renk damlalarını kırmızı, sarı, mavi ve yeşil boya.',
  r:[BG,TB,cE(130,214,114,40),cE(130,210,92,30),cE(98,208,16,8),cE(162,206,16,8),cE(128,226,16,7),cE(130,192,14,7),cG('140,198 228,84 234,90 146,204'),rot(cE(142,200,6,10),39,142,200),rot(cE(231,86,6,10),39,231,86),cR(246,140,44,112,12),cR(257,120,22,22,4),cR(263,106,10,16,3),cE(268,196,14,22),cG('64,54 76,54 73,98 67,98'),cE(70,40,13,16),cP(dropD(70,106))],
  d:ln('M80 210c-6-12 4-20 14-18M182 204c4-10-4-18-14-16M110 232c-10 2-16-4-14-10M146 186c8-6 18-2 18 6',2)},
 {x:'bulut',s:'Kavanozdaki köpük bulut, renkli damlalarla ağırlaştı ve yağmur yağdı. Damlaları maviye boya.',
  r:[BG,TB,cR(70,92,160,160,20),cR(64,80,172,18,6),cR(77,132,146,114,14),cP(cloudD(150,138,1.45)),cP(dropD(108,172)),cP(dropD(150,190)),cP(dropD(192,170)),cP(dropD(126,212)),cP(dropD(174,214)),cG('181,38 191,38 189,70 183,70'),cE(186,26,12,14),cP(dropD(186,76))],
  d:ln('M108 160v10M150 160v28M192 160v8M126 166v44M174 166v46',1.6)+ln('M84 104v40',3)},
 {x:'yumurta',s:'Düz suda yumurta battı, tuzlu suda yumurta yüzüyor. Bardakları ve yumurtaları boya.',
  r:[BG,TB,glass(36,126,96,250),water(36,126,96,250,124),cE(82,222,19,24),glass(164,254,96,250),water(164,254,96,250,124),cE(208,150,19,24),cP('M264 252V214C264 204 270 198 274 196H288C292 198 296 204 296 214V252Z'),cR(268,182,24,16,6)],
  d:dot(274,188,1.6)+dot(281,186,1.6)+dot(287,189,1.6)+[[190,200],[220,214],[234,186],[184,230],[204,236]].map(([x,y])=>dot(x,y,1.8)).join('')+ln('M82 170v22M74 184l8 9 8-9',2.5)+ln('M208 206v-22M200 192l8-9 8 9',2.5)+ln('M70 210c3-4 7-6 11-6',2)+ln('M196 138c3-4 7-6 11-6',2)},
 {x:'golge',s:'Fenerin ışığı duvara düşüyor. Elimizle tavşan gölgesi yaptık. Gölgeyi gri ya da siyah boya.',
  r:[BG,cR(0,256,300,44),cR(196,16,104,240),cG('102,154 196,58 196,252 102,216'),cE(244,154,42,92),rot(cE(224,124,8,28),-12,224,124),rot(cE(250,122,8,28),10,250,122),cE(238,176,30,22),cC(248,170,4),cR(14,170,62,28,8),cG('76,160 100,148 100,220 76,208'),cR(34,162,16,9,3)],
  d:ln('M226 190c6 4 14 4 20 0',2)+ln('M26 178v12M36 178v12',2)},
 {x:'buz',s:'Tuz serptiğimiz buz daha çabuk eriyor. Buzları açık maviye boyayabilirsin.',
  r:[BG,TB,cE(76,238,60,14),cR(48,184,56,52,8),cE(214,238,60,14),cP('M162 238C170 228 256 228 266 238C258 246 170 248 162 238Z'),cR(188,196,52,40,8),cR(200,64,32,46,8),cR(204,48,24,18,6)],
  d:ln('M58 196l10-6M58 210l6-4',2.5)+oel(202,212,6,4)+oel(222,220,5,3)+oel(214,204,4,2.5)+ln('M214 196C212 172 230 150 250 140',2.5)+[[208,124],[220,134],[212,146],[226,154],[204,160],[218,170],[230,120]].map(([x,y])=>dot(x,y,2)).join('')+dot(210,57,1.6)+dot(216,54,1.6)+dot(222,57,1.6)},
 {x:'biber',s:'Deterjanlı parmağı suya değdirince karabiberler kenarlara kaçtı. Resmi boya.',
  r:[BG,TB,cE(140,214,122,40),cE(140,210,100,30),cR(110,0,80,34,8),rot(cE(114,74,10,22),-25,114,74),cR(116,26,70,76,26),cR(146,84,40,18,9),cR(148,100,36,16,8),cR(150,114,30,14,7),cR(122,88,24,110,12),cP(cloudD(134,198,.33)),cP('M18 252V172C18 160 28 152 38 152C48 152 58 160 58 172V252Z'),cC(38,144,10),cR(252,150,38,102,10),cR(261,132,20,20,4),cE(271,200,12,20)],
  d:ln('M127 184c4 5 14 5 18 0',2)+ln('M110 24h80',2)+oel(134,210,22,7)+oel(134,210,40,13,1.6)+[[52,212],[60,200],[74,226],[86,192],[98,232],[200,212],[212,200],[226,218],[190,228],[180,192],[118,186],[164,186],[146,236],[124,236],[70,214],[216,226]].map(([x,y])=>dot(x,y,2.2)).join('')},
 {x:'cicek',s:'Kâğıt çiçek suyun üstünde yavaş yavaş açılıyor. Çiçeği rengârenk boya.',
  r:[BG,TB,cE(150,216,134,42),cE(150,212,114,32),...[0,1,2,3,4,5,6,7].map(i=>rot(cE(150,148,13,24),i*45,150,178)),cC(150,178,15),cG('48,206 70,190 92,206 70,222'),cG('208,206 230,190 252,206 230,222')],
  d:ln('M48 206h44M70 190v32',2)+ln('M208 206h44M230 190v32M214 196l32 20',2)+oel(70,216,30,6,1.6)+oel(230,216,30,6,1.6)}
];
FEN.forEach(p=>{const e=EXP[p.x];if(e)SANP.push({k:'f-'+p.x,t:e.t,a:'Fen',g:'fen',x:p.x,s:p.s,r:p.r,d:p.d})});
}
/* ---------- v8: yeni bölümler ---------- */
const lcard=(h,n,t,cls='')=>{const e=enW(n);return `<button class="lcard ${cls}" data-act="say" data-t="${esc(t)}"${e?` data-en="${esc(enCap(e))}"`:''}>${h}<b>${n||(cls==='tx'?t:'')}</b>${e?`<i class="en" lang="en">${esc(enCap(e))}</i>`:''}</button>`};
const lgrid=(cards,cls='')=>`<div class="lgrid ${cls}">${cards.join('')}</div>`;
const sub=(t,s='')=>`<h2 class="h3 sub">${t}</h2>${s?`<p class="small" style="margin:-4px 0 12px">${s}</p>`:''}`;
const modeBtns=(act,cur,list)=>`<div class="modes2" role="group">${list.map(([v,n,icn])=>`<button data-act="${act}" data-v="${v}" aria-pressed="${cur===v}">${icn||''}${n}</button>`).join('')}</div>`;
const IC_SEARCH='<svg viewBox="0 0 24 24" class="bic" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
const IC_PLAY='<svg viewBox="0 0 24 24" class="bic" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>';
const IC_BOOK='<svg viewBox="0 0 24 24" class="bic" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 6c-2-1.6-5-2-8-1.4v13c3-.6 6-.2 8 1.4 2-1.6 5-2 8-1.4v-13c-3-.6-6-.2-8 1.4zM12 6v13"/></svg>';
const KM=[['ogren','Öğren',IC_BOOK],['oyna','Oyna',IC_PLAY]];

/* ===== KAVRAMLAR ===== */
function vKav(){const t=S.tab.kavram;
 const body=t==='konum'?konView():t==='hangisi'?pgView('kavram:h'):t==='sirala'?srlView():t==='yarisma'?quizView('kavram'):zitView();
 return head('kavram','#5b4fd6','Kavramlar','Zıt kavramları öğren: büyük–küçük, dolu–boş, sıcak–soğuk… Nesnelerin yerini söyle: üstünde, altında, içinde. Sırala ve yarış.',[['ogren','Zıt kavramlar'],['konum','Nerede?'],['hangisi','Hangisi?'],['sirala','Sırala'],['yarisma','Yarışma']])+
 `<section class="band"><div class="wrap">${body}</div></section>`+
 veliBox('Veliler için: kavramlar','Kavramlar, çocuğun dünyayı anlatmak için kullandığı temel sözcüklerdir. Okul öncesi programında Türkçe ve Matematik alanlarının içinde yer alır.',[
 ['Zıt kavramlar',`<p>Her çift önce resim ve cümleyle tanıtılır ("Bardak dolu. Bardak boş."). Evde gerçek nesnelerle tekrar edin: dolu ve boş bir bardak, ıslak ve kuru bir havlu. Çocuğun iki durumu karşılaştırabilmesi için ikisini yan yana göstermek önemlidir.</p>`],
 ['Mekânda konum',`<p>"Nerede?" bölümünde çocuk masanın ve kutunun etrafına dokunur, top oraya gider ve cümle söylenir. Oyna kısmında sözlü yönergeyi dinleyip topu doğru yere koyar. Sağ–sol 6 yaş düzeyinde eklenir; birçok çocuk bunu ilkokulda oturtur, acele etmeyin.</p>`],
 ['Sıralama',`<p>Nesneleri küçükten büyüğe, kısadan uzuna dizmek, ölçmenin ve sayı doğrusunun ilk adımıdır. Evde kaşıkları, ayakkabıları, kalemleri boylarına göre dizdirin.</p>`]])}
function zitView(){const i=Math.min(S.zi|0,ZIT.length-1),z=ZIT[i];
 return `<p class="ins">${P.zitIns}</p><div class="zpair">${lcard(zArt(i,0),cap(z[0]),z[2],'big')}<span class="zvs">↔</span>${lcard(zArt(i,1),cap(z[1]),z[3],'big')}</div>
 <div class="row" style="margin:14px 0 18px"><button class="ghost" data-act="zitNav" data-v="-1" ${i?'':'disabled'}>Önceki</button><span class="pill">${i+1} / ${ZIT.length}</span><button class="big" style="--c:#5b4fd6" data-act="zitNav" data-v="1" ${i<ZIT.length-1?'':'disabled'}>Sonraki</button></div>
 <div class="chips">${ZIT.map((x,j)=>`<button class="chip" data-act="zitGo" data-v="${j}" aria-pressed="${i===j}">${x[0]} – ${x[1]}</button>`).join('')}</div>`}
function konView(){const g=G.kn||(G.kn={m:'ogren',pos:'ust',cmd:null,done:false});
 if(g.m==='oyna'&&!g.cmd)g.cmd=pick(konSet()).k;const c=g.cmd&&KON.find(x=>x.k===g.cmd),cur=KON.find(x=>x.k===g.pos);
 return `${modeBtns('konMode',g.m,KM)}<p class="ins">${g.m==='ogren'?P.konIns:c.c}</p>
 <div class="kwrap">${konScene(g.pos,true)}</div>
 <div class="row" style="margin-top:12px">${g.m==='ogren'?(cur?sayBtn(cur.s,'Cümleyi dinle'):''):`<button class="ghost" data-act="konSay">Yönergeyi dinle</button>${g.done?`<button class="big" style="--c:#1e9a50" data-act="konNext">Sonraki</button>`:''}`}</div>
 <p class="msg${g.m==='oyna'&&!g.done&&g.wrong?' no':''}" id="msg" aria-live="polite">${g.m==='ogren'?(cur?cur.s+enTag(cur.s):''):g.done?c.s:g.wrong?P.again:''}</p>`}
function srlNew(){const l=LV('kavram'),n=[3,3,4,5][l-1],types=l>=3?['k','u','b']:['k','u'],tp=pick(types),k=pick(SRL),sz=Array.from({length:n},(_,i)=>i);
 return {tp,k,n,order:shuf(sz),placed:[],bad:-1}}
function srlArt(g,s){const f=.45+.55*s/(g.n-1);return g.tp==='u'?`<svg viewBox="0 0 64 64" class="ic" aria-hidden="true">${pencil(12+44*s/(g.n-1))}</svg>`:`<svg viewBox="0 0 64 64" class="ic" aria-hidden="true">${sc(g.k,f,0,32*(1-f)*.9)}</svg>`}
function srlView(){const g=G.sr||(G.sr=srlNew()),done=g.placed.length===g.n,ins=g.tp==='k'?P.srlK:g.tp==='u'?P.srlU:P.srlB;
 return `<p class="ins">${ins}</p><div class="srow">${g.order.map(s=>g.placed.includes(s)?`<span class="sslot"></span>`:`<button class="sitem${g.bad===s?' shake':''}" data-act="srlTap" data-v="${s}" aria-label="Boy ${s+1}">${srlArt(g,s)}</button>`).join('')}</div>
 <div class="shelf">${Array.from({length:g.n},(_,i)=>{const s=g.placed[i];return `<span class="sbox">${s===undefined?`<i>${i+1}</i>`:srlArt(g,s)}</span>`}).join('')}</div>
 <div class="row" style="margin-top:14px"><button class="ghost" data-act="srlSay">Yönergeyi dinle</button>${done?`<button class="big" style="--c:#1e9a50" data-act="srlNew">Yeni oyun</button>`:''}</div><p class="msg" id="msg" aria-live="polite">${done?P.srlOk:''}</p>`}

/* ===== BEN VE ÇEVREM ===== */
function vBen(){const t=S.tab.ben;
 const body=t==='organ'?icView('organ'):t==='kemik'?icView('kemik'):t==='duyu'?duyuView():t==='duygu'?duyguView():t==='deger'?`<p class="ins">${P.degIns}</p>`+pgView('ben:g'):t==='soz'?sozView():t==='aile'?aileView():t==='meslek'?meslekView():t==='bana'?banaView():t==='yarisma'?quizView('ben'):vucutView();
 return head('ben','#e8590c','Ben ve çevrem','Vücudunu, iç organlarını, kemiklerini ve beş duyunu tanı. Duygularını adlandır. Güzel sözleri, doğru davranışları, aileni ve meslekleri öğren.',[['vucut','Vücudum'],['organ','İç organlar'],['kemik','Kemikler'],['duyu','Beş duyu'],['duygu','Duygular'],['bana','Vücudum bana ait'],['deger','Doğru mu?'],['soz','Güzel sözler'],['aile','Ailem'],['meslek','Meslekler'],['yarisma','Yarışma']])+
 `<section class="band"><div class="wrap">${body}</div></section>`+
 veliBox('Veliler için: ben ve çevrem','Bu bölüm programın Sosyal Duygusal Öğrenme Becerileri, Değerler ve Sosyal alanlarındaki kendini tanıma, duyguları fark etme, ilişki kurma ve sorumluluk alma becerilerini destekler.',[
 ['Duygular',`<p>Altı temel duygu yüz ifadeleriyle tanıtılır. "Sen olsan nasıl hissederdin?" sorularında birden çok cevap doğru kabul edilir; çünkü aynı olayda farklı hissetmek doğaldır. Çocuğa "Kızmak kötü bir şey değil, kızınca ne yapabiliriz?" diye sorun. Balon nefesi sakinleşmek için basit bir yöntemdir.</p>`],
 ['Değerler ve güzel sözler',`<p>Paylaşma, yardımlaşma, sorumluluk, doğruluk ve saygı kısa durumlarla sorulur; her cevaptan sonra nedeni açıklanır. Ceza ya da utandırma yoktur. Güzel sözleri en iyi, büyüklerin her gün kullandığını görerek öğrenir.</p>`],
 ['İç organlar ve kemikler',`<p>Organlar ve iskelet, çocuğun anlayabileceği kadar basit çizildi; adları ve birer cümlelik görevleri söylenir. Kalp atışını birlikte dinleyin: çocuk elini göğsüne koysun, sonra yerinde on kez zıplayıp tekrar dinlesin. Kemiklerin içinin bal peteği gibi olduğunu, süt ürünlerinin ve hareketin kemikleri güçlendirdiğini konuşun. Tavuk budu yerken kemiği birlikte inceleyebilirsiniz.</p>`],
 ['Vücudum bana ait',`<p>“Hayır de, uzaklaş, anlat” kuralını sakin bir sesle, korkutmadan, oyun gibi tekrar edin. Çocuğu kimseye sarılmaya ya da öpmeye zorlamayın. Bir şey anlatırsa sözünü kesmeden dinleyin, “İyi ki anlattın, senin suçun değil” deyin; ayrıntı için sıkıştırmayın. Şüpheniz varsa okul rehberlik servisine, Alo 183 Sosyal Destek Hattı’na, acil durumda 112’ye başvurun.</p>`],
 ['Vücudum ve meslekler',`<p>Vücut bölümleri, beş duyu ve meslekler resimlerle tanıtılır. Mahremiyet: Çocuğa vücudunun ona ait olduğunu, istemediği bir dokunuşa "Hayır!" diyebileceğini ve bunu hemen güvendiği bir büyüğe anlatması gerektiğini sakin bir dille söyleyin.</p>`]])}
function vucutView(){const g=G.bd||(G.bd={m:'ogren',hl:null,q:null,done:false,wrong:0});if(g.m==='oyna'&&!g.q)g.q=pick(BODY)[0];
 const b=g.hl&&BODY.find(x=>x[0]===g.hl),q=g.q&&BODY.find(x=>x[0]===g.q);
 return `${modeBtns('bodyMode',g.m,KM)}<p class="ins">${g.m==='ogren'?P.bodyIns:P.bodyQ(q[1])}</p><div class="vuc"><div class="bodyw">${bodySvg(g.hl,true)}</div><div class="vucy">
 ${g.m==='ogren'?`<div class="vucb">${BODY.map(x=>`<button data-act="bodyTap" data-v="${x[0]}" aria-pressed="${g.hl===x[0]}">${x[1]}</button>`).join('')}</div>`:''}<div class="row" style="margin-top:10px">${g.m==='oyna'?`<button class="ghost" data-act="bodySay">Soruyu dinle</button>${g.done?`<button class="big" style="--c:#1e9a50" data-act="bodyNext">Sonraki</button>`:''}`:b?sayBtn(b[3],'Dinle'):''}</div>
 <p class="msg${g.m==='oyna'&&g.wrong&&!g.done?' no':''}" id="msg" aria-live="polite">${g.m==='ogren'?(b?b[3]+enTag(b[1]):''):g.done?q[3]:g.wrong?P.again:''}</p></div></div>`}function duyuView(){return `<p class="ins">${P.duyuIns}</p>`+lgrid(DUYU.map(d=>lcard(ics(d[0]),d[1],d[2])))+sub('Hangisiyle?')+pgView('ben:d')}
function duyguView(){return `<p class="ins">${P.emoIns}</p>`+lgrid(EMO.map(e=>lcard(face(e[0]),e[1],e[2])),'g3')+
 `<div class="nefes"><div class="nbal" id="nb" aria-hidden="true"><svg viewBox="0 0 64 64">${I.balon('#f27ab0')}</svg></div><div><h3 class="h3" style="margin-top:0">Balon nefesi</h3><p class="small">Kızgın, korkmuş ya da üzgün olduğunda balon gibi nefes al: Burnundan nefes al, balon büyüsün. Ağzından yavaşça ver, balon küçülsün.</p><button class="big" style="--c:#f27ab0" data-act="nefes">${IC_PLAY}Başla</button></div></div>`+
 sub('Sen olsan nasıl hissederdin?','Birden çok cevap doğru olabilir.')+pgView('ben:f')}
function sozView(){return `<p class="ins">${P.sozIns}</p>`+lgrid(SOZ.map(s=>lcard(ics(s[0]),s[1],`${s[1]}. ${s[2]}`)))+sub('Ne dersin?')+pgView('ben:s')}
function aileView(){return `<p class="ins">${P.aileIns}</p>`+lgrid(AILE.map(a=>lcard(pers(a[2]),a[1],a[1])),'g4')+sub('Evde neler yaparım?','Evde herkesin bir görevi vardır.')+lgrid(SORUM.map(s=>lcard(s[0]==='poset'?i3('e_cop'):s[0]==='uyku'?i3('e_yatak'):s[0]==='tabak'?i3('s_afiyet'):ic(s[0]),'',s[1],'tx')),'g3')}
function meslekView(){return `<p class="ins">${P.meslekIns}</p>`+lgrid(JOB.map(j=>lcard(pers(j[2]),j[1],j[4])),'g4')+sub('Kim yapar?')+pgView('ben:m')}

/* ===== DÜNYAMIZ ===== */
function vDun(){const t=S.tab.dunya;
 const body=t==='hava'?havaView():t==='hayvan'?hayvanView():t==='zaman'?zamanView():t==='uzay'?uzayView():t==='atik'?atikView():t==='neden'?nedenView():t==='ozel'?ozelView():t==='yarisma'?quizView('dunya'):mevsimView();
 return head('dunya','#2f9e8f','Dünyamız','Mevsimleri, hava durumunu, hayvanların nerede yaşadığını, günün bölümlerini, uzayı, geri dönüşümü ve bayramlarımızı öğren. Merak ettiğin “Neden?” sorularının cevabını dinle.',[['mevsim','Mevsimler'],['hava','Hava durumu'],['hayvan','Hayvanlar'],['zaman','Zaman'],['uzay','Uzay'],['atik','Geri dönüşüm'],['neden','Neden?'],['ozel','Özel günler'],['yarisma','Yarışma']])+
 `<section class="band"><div class="wrap">${body}</div></section>`+
 veliBox('Veliler için: dünyamız','Bu bölüm programın Fen ve Sosyal alanlarındaki doğayı gözlemleme, zamanı algılama, canlıları tanıma ve çevreyi koruma becerilerini destekler.',[
 ['Hava durumu günlüğü',`<p>Her gün pencereden birlikte bakıp havayı seçin. Uygulama son 7 günü bu cihazda saklar. Hafta sonunda "Kaç gün güneşliydi?" diye sayın; bu hem fen hem matematik çalışmasıdır.</p>`],
 ['Hayvanlar ve zaman',`<p>Hayvanlar yaşadıkları yere göre (çiftlik, orman, deniz, kutup, ev) gruplanır; kış uykusu ve nesli tükenen dinozorlar da tanıtılır. Zaman bölümünde günün tarihi ve haftanın günleri sesli söylenir. "Dün, bugün, yarın" sözcüklerini günlük konuşmada sık kullanın.</p>`],
 ['Bayramlar ve özel günler',`<p>Bayramların anlamı yaşa uygun, kısa cümlelerle anlatılır. O gün geldiğinde kart çerçeveyle belirir. Dini bayramların tarihi her yıl değişir. Atatürk’ün fotoğrafını ve bayrağımızı sınıfta ya da evde gerçekten gösterin; bayramda birlikte bayrak asın, şiir okuyun.</p>`],
 ['Geri dönüşüm',`<p>Türkiye’de geri dönüşüm kutuları genellikle kâğıt için mavi, plastik için sarı, cam için yeşil, metal için gri renktedir; belediyenize göre değişebilir. Evde atıkları birlikte ayırın.</p>`]])}
function mevsimView(){const n=seasonNow();return `<p class="ins">${P.mevsimIns}</p><p class="nowb">${ic(MEVSIM[n].ic)}<span>${P.mevsimNow(MEVSIM[n].n)}</span></p>`+
 lgrid(MEVSIM.map((m,i)=>lcard(seasonArt(m.k),m.n,`${m.n}. ${m.t}`,i===n?'now':'')+'').map((c,i)=>c.replace('</b>',`</b><span class="lsm">${MEVSIM[i].ay}</span>`)),'g4')+sub('Hangi mevsim?')+pgView('dunya:m')}
function havaView(){const k=K(),hv=k.hava||{},td=today(),days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');return [key,d]});
 return `<p class="ins">${P.havaIns}</p>`+lgrid(HAVA.map(h=>lcard(ic(h[0]),h[1],h[2])),'g3')+
 `<div class="diary"><h3 class="h3" style="margin-top:0">Bugün hava nasıl?</h3><div class="hsel">${HAVA.map((h,i)=>`<button data-act="havaSet" data-v="${i}" aria-pressed="${hv[td]===i}" aria-label="${h[1]}">${ic(h[0])}</button>`).join('')}</div>
 <div class="week">${days.map(([key,d])=>`<span class="${key===td?'td':''}"><i>${['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'][d.getDay()]}</i>${hv[key]!==undefined?ic(HAVA[hv[key]][0]):'<b>?</b>'}</span>`).join('')}</div></div>`+sub('Ne giyeriz?')+pgView('dunya:h')}
function hayvanView(){const f=S.hf===undefined?-2:S.hf,list=HAYV.filter(h=>f===-2||h[2]===f);
 return `<p class="ins">${P.hayvIns}</p><div class="chips">${[[-2,'Hepsi','yildiz'],...YASAM.map((y,i)=>[i,y[1],y[0]]),[-1,'Dinozorlar','dinozor']].map(([v,n,k])=>`<button class="chip ic2" data-act="hfSet" data-v="${v}" aria-pressed="${f===v}">${ic(k)}${n}</button>`).join('')}</div>`+
 lgrid(list.map(h=>lcard(ic(h[0]),h[1],h[3]+(h[4]?' '+h[4]:''),h[2]<0?'old':'')),'g4')+
 `<div class="modes2" role="group" style="margin-top:26px"><button data-act="hgSet" data-v="y" aria-pressed="${S.hg!=='s'}">Nerede yaşar?</button><button data-act="hgSet" data-v="s" aria-pressed="${S.hg==='s'}">Kim böyle der?</button></div>`+pgView(S.hg==='s'?'dunya:s':'dunya:y')}
function zamanView(){const d=new Date(),td=d.getDay();
 return `<div class="today"><div class="cal"><b>${d.getDate()}</b><span>${AYAD[d.getMonth()]}</span></div><div><p class="ins" style="margin:0">Bugün ${d.getDate()} ${AYAD[d.getMonth()]} ${d.getFullYear()}, ${GUNAD[td]}.</p><button class="ghost" data-act="bugun" style="margin-top:8px">Dinle</button></div></div>
 <p class="ins">${P.zamanIns}</p>`+lgrid(GUNB.map((g,i)=>lcard(gunArt(i),g.n,`${g.n}. ${g.t}`)),'g4')+
 sub('Haftanın günleri',P.haftaT)+`<div class="days">${[1,2,3,4,5,6,0].map(i=>`<button data-act="say" data-t="${GUNAD[i]}" class="${i===td?'td':''}">${GUNAD[i]}${i===td?'<i>Bugün</i>':''}</button>`).join('')}</div>`+sub('Ne zaman?')+pgView('dunya:z')}
function uzayView(){return `<p class="ins">${P.uzayIns}</p><div class="space">${GEZ.map(([k,n,c,r,t])=>`<button class="pl" data-act="say" data-t="${esc(n+'. '+t)}" aria-label="${n}"><svg viewBox="-34 -34 68 68" aria-hidden="true" style="width:${Math.max(30,r*2.4)}px">${k==='gunes'?`<circle r="30" fill="#ffc21a"/><circle r="22" fill="#ffd95a"/>`:`<circle r="${r}" fill="${c}"/>${k==='saturn'?`<ellipse rx="${r*1.9}" ry="${r*.5}" fill="none" stroke="#c9a868" stroke-width="3"/>`:''}${k==='dunya'?`<path d="M${-r*.5} ${-r*.3}q${r*.4} ${-r*.5} ${r*.7} 0t${r*.2} ${r*.6}" fill="#3fa34d"/>`:''}`}</svg><span>${n}</span></button>`).join('')}</div>
 <div class="two" style="margin-top:22px">${lcard(`<svg viewBox="0 0 64 64" class="ic" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="12" fill="#1d2a5c"/><circle cx="32" cy="32" r="18" fill="#e8e4d4"/><circle cx="26" cy="26" r="4" fill="#cfcab6"/><circle cx="38" cy="38" r="5" fill="#cfcab6"/><circle cx="37" cy="24" r="2.5" fill="#cfcab6"/></svg>`,'Ay',AYT)}${lcard(`<svg viewBox="0 0 64 64" class="ic" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="12" fill="#10183a"/><circle cx="10" cy="32" r="8" fill="#ffc21a"/><circle cx="40" cy="32" r="16" fill="#3b8fd1"/><path d="M40 16a16 16 0 0 1 0 32z" fill="#0b1e44" opacity=".75"/><path d="M33 26q5-5 9 0t3 8" fill="#3fa34d"/></svg>`,'Gece ve gündüz',GECET)}</div>`}
function atikView(){return `<p class="ins">${P.atikIns}</p>`+lgrid(KUTU.map((b,i)=>lcard(binSvg(i),b[0],`${b[0]} atıklar ${['mavi','sarı','yeşil','gri'][i]} kutuya.`)),'g4 binl')+pgView('dunya:a')}
function nedenView(){const o=S.nd===undefined?-1:S.nd;return `<p class="ins">${P.nedenIns}</p><div class="whys">${NEDEN.map(([k,q,a],i)=>`<div class="wq${o===i?' open':''}"><button data-act="ndOpen" data-v="${i}" aria-expanded="${o===i}">${ic(k)}<b>${q}</b></button>${o===i?`<p>${a}</p>`:''}</div>`).join('')}</div>`}

/* ===== GÜVENLİK ===== */
function vGuv(){const t=S.tab.guven;
 const body=t==='tasit'?tasitView():t==='guvenli'?pgView('guven:s'):t==='deprem'?depremView():t==='acil'?acilView():t==='yarisma'?quizView('guven'):trafikView();
 return head('guven','#e67700','Güvenlik','Trafik ışıklarını ve kurallarını öğren. Taşıtları tanı. Güvenli ve tehlikeli durumları ayır. Depremde ne yapacağını ve 112’yi öğren.',[['trafik','Trafik'],['tasit','Taşıtlar'],['guvenli','Güvenli mi?'],['deprem','Deprem'],['acil','Acil 112'],['yarisma','Yarışma']])+
 `<section class="band"><div class="wrap">${body}</div></section>`+
 veliBox('Veliler için: güvenlik','Bu bölüm programın Hareket ve Sağlık alanındaki güvenli yaşam becerilerini ve Sosyal alandaki trafik ve afet bilincini destekler.',[
 ['Trafik',`<p>Trafik kurallarını en iyi, yolda birlikte yürürken uygulayarak öğrenir. Her karşıya geçişte "Sola bak, sağa bak, yine sola bak" diye yüksek sesle söyleyin. Okul öncesi çocuklar hızı ve mesafeyi doğru tahmin edemez; yolda her zaman elinden tutun.</p>`],
 ['Deprem: Çök, kapan, tutun',`<p>AFAD’ın önerdiği "çök, kapan, tutun" hareketini evde oyun gibi deneyin. Evinizdeki güvenli yerleri ve mahallenizin toplanma alanını birlikte belirleyin (e-Devlet’te "Acil Toplanma Alanı Sorgulama"). Ailece bir deprem çantası hazırlayın.</p>`],
 ['112 Acil Çağrı',`<p>Bu sayfadaki tuşlar gerçek bir arama yapmaz; yalnızca rol oyunudur. Çocuğunuza adınızı, adresinizi ve bir büyüğün telefon numarasını ezberletin. 112’nin şaka için aranmayacağını anlatın.</p>`]])}
function trafikView(){const tl=S.tl|0,yl=S.yl|0;
 return `<p class="ins">${P.trafikIns}</p><div class="lights"><button class="lb" data-act="tlNext" aria-label="Taşıt ışığı: ${ISIK[tl][0]}">${lightSvg(tl)}<span>Taşıt ışığı</span></button><button class="lb" data-act="ylNext" aria-label="Yaya ışığı">${yayaSvg(yl)}<span>Yaya ışığı</span></button>
 <div class="lt"><p class="steptxt">${ISIK[tl][2]}</p><p class="small">${YAYAI[yl][0]}</p></div></div>`+
 sub('Trafik kuralları')+lgrid(KURAL.map(k=>lcard(ic(k[0]),'',k[1],'tx')),'g3')+sub('Ne yaparsın?')+pgView('guven:t')}
function tasitView(){return `<p class="ins">${P.tasitIns}</p>`+YER.map(([k,n],j)=>`<h3 class="h3 tgrp">${ic(k)}${n}</h3>`+lgrid(TASIT.filter(x=>x[2]===j).map(x=>lcard(ic(x[0]),x[1],`${x[1]} ${low(n)} gider.`)),'g4')).join('')+
 sub('Acil durum taşıtları',P.acilT)+`<div class="lgrid g3">${ACILT.map((a,i)=>`<button class="lcard" data-act="siren" data-v="${i}">${ic(a[0])}<b>${a[1]}</b></button>`).join('')}</div>`+sub('Nerede gider?')+pgView('guven:v')}
function depremView(){return stepStage('deprem',EXP.deprem)+`<div class="two" style="margin-top:24px"><div class="dnote"><h3 class="h3" style="margin-top:0">Deprem çantasında neler olur?</h3><ul class="mats"><li>Su ve paketli yiyecek</li><li>El feneri ve pil</li><li>Düdük</li><li>İlk yardım malzemeleri</li><li>Battaniye ve yedek giysi</li></ul></div><div class="dnote"><h3 class="h3" style="margin-top:0">Unutma!</h3><ul class="mats"><li>Pencere, ayna ve dolap yanından uzak dur.</li><li>Asansöre binme, merdivenden koşma.</li><li>Sarsıntı bitince bir büyüğünle toplanma alanına git.</li></ul></div></div>`}
function acilView(){const d=S.dial||'';return `<p class="ins">${P.acilIns}</p><div class="phone"><div class="scr" aria-live="polite">${d||'&nbsp;'}</div><div class="keys">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-act="dial" data-v="${n}">${n}</button>`).join('')}<button data-act="dial" data-v="x" aria-label="Sil">⌫</button><button data-act="dial" data-v="0">0</button><button class="call" data-act="dial" data-v="c" aria-label="Ara"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1z" fill="#fff"/></svg></button></div></div>
 <p class="msg" id="msg" aria-live="polite"></p>`+sub('Ne zaman 112’yi ararız?')+lgrid([lcard(ic('itfaiye'),'Yangın','Yangın çıkarsa 112’yi ararız.'),lcard(ic('ambulans'),'Biri çok hasta','Biri çok hasta olursa ya da yaralanırsa 112’yi ararız.'),lcard(ic('polis'),'Tehlike','Bir tehlike olursa 112’yi ararız.')],'g3')+`<p class="small" style="margin-top:14px">${P.acilT2}</p>`}

/* ===== DİKKAT VE HAFIZA ===== */
function vZeka(){const t=S.tab.zeka;
 const body=t==='golge'?pgView('zeka:g'):t==='farkli'?pgView('zeka:f'):t==='sirala'?siraView():hafizaView();
 return head('zeka','#5c940d','Dikkat oyunları','Hafıza kartlarını eşleştir, gölgeleri bul, farklı olanı seç, olayları sıraya koy.',[['hafiza','Hafıza'],['golge','Gölge'],['farkli','Farklı olan'],['sirala','Ne önce?']])+
 `<section class="band"><div class="wrap">${body}</div></section>`+
 veliBox('Veliler için: dikkat oyunları','Bu oyunlar programın bilişsel becerilerini (dikkat, bellek, sınıflama, sıralama, neden–sonuç ilişkisi) destekler. Kart sayısı ve seçenekler çocuğun düzeyine göre artar.',[
 ['Nasıl oynanır?',ul(['<b>Hafıza:</b> iki kart çevirir, aynıysa açık kalır. 3 yaşta 3 çift, 6 yaşta 8 çift.','<b>Gölge:</b> resmi siyah gölgesiyle eşleştirir.','<b>Farklı olan:</b> diğerlerinden farklı gruptakini bulur (meyve, taşıt, hayvan, giysi, sebze). 6 yaşta yönü farklı olanı da arar.','<b>Ne önce?:</b> tohum–filiz–çiçek gibi olayları sıraya koyar.'])],
 ['Evde',`<p>Sofrayı kurarken "Önce tabak, sonra kaşık" deyin; çamaşırları renklerine göre ayırın; "Bu odada kırmızı ne var?" diye dikkat oyunları oynayın.</p>`]])}
function mmNew(){const n=[3,4,6,8][LV('zeka')-1],ks=shuf(MEMP).slice(0,n);return {cards:shuf([...ks,...ks]),open:[],got:[],moves:0,lock:false}}
function hafizaView(){const g=G.mm||(G.mm=mmNew()),n=g.cards.length,done=g.got.length*2===n;
 return `<p class="ins">${P.hafizaIns}</p><div class="mm c${n}">${g.cards.map((k,i)=>{const up=g.open.includes(i)||g.got.includes(k);return `<button class="mmc${up?' up':''}${g.got.includes(k)?' got':''}" data-act="mmTap" data-v="${i}" aria-label="${up?ICNM[k]:'Kapalı kart'}">${up?ic(k):'<span class="back"></span>'}</button>`}).join('')}</div>
 <div class="row" style="margin-top:14px"><span class="pill">Hamle: ${g.moves}</span><button class="${done?'big':'ghost'}" ${done?'style="--c:#1e9a50"':''} data-act="mmNew">Yeni oyun</button></div><p class="msg" id="msg" aria-live="polite">${done?P.hafizaOk:''}</p>`}
function sqNew(){const l=LV('zeka'),pool=SIRA.filter(s=>l>=3||s.k.length===3),old=G.sq&&G.sq.s;let s;do{s=pick(pool)}while(pool.length>1&&s===old);return {s,order:shuf(s.k.map((_,i)=>i)),placed:[],bad:-1}}
function siraView(){const g=G.sq||(G.sq=sqNew()),n=g.s.k.length,done=g.placed.length===n;
 return `<p class="ins">${P.siraIns}</p><div class="srow">${g.order.map(i=>g.placed.includes(i)?`<span class="sslot"></span>`:`<button class="sitem${g.bad===i?' shake':''}" data-act="sqTap" data-v="${i}" aria-label="Resim">${ic(g.s.k[i])}</button>`).join('')}</div>
 <div class="shelf seq">${Array.from({length:n},(_,j)=>{const i=g.placed[j];return `<span class="sbox">${i===undefined?`<i>${j+1}</i>`:ic(g.s.k[i])}</span>`}).join('<span class="arr">→</span>')}</div>
 <div class="row" style="margin-top:14px"><button class="ghost" data-act="sqSay">Yönergeyi dinle</button>${done?`<button class="big" style="--c:#1e9a50" data-act="sqNew">Yeni oyun</button>`:''}</div><p class="msg" id="msg" aria-live="polite">${done?P.siraOk:''}</p>`}

/* ---------- v8: matematik, Türkçe ve müzik ekleri ---------- */
PG['kavram:h']=PGQ('kavram','z:','k:');
/* örüntü */
function orQ(){const tp=pick(orTypes()),pat=ORP[tp],set=pick(ORS),m=Math.max(...pat)+1,p=pat.length,n=p*2+rnd(p),seq=Array.from({length:n},(_,i)=>pat[i%p]),ans=pat[n%p];
 const extra=LV('sayilar')>=3&&m<set.items.length?1:0,optI=shuf(Array.from({length:m+extra},(_,i)=>i));
 return {k:tp+set.n+n,t:P.orIns,s:P.orIns,cls:'orx',pic:`<div class="orrow">${seq.map(i=>`<span>${set.items[i][0]}</span>`).join('')}<span class="orq">?</span></div>`,opts:optI.map(i=>({v:i,h:set.items[i][0],l:set.items[i][1],n:set.items[i][1]})),ans,okS:P.orOk}}
PG['sayilar:or']=orQ;
/* kaçıncı */
function kcQ(){const n=LV('sayilar')<=2?3:5,an=shuf(YARIS).slice(0,n),k=rnd(n);
 return {k:an.join()+k,t:P.kacinciQ(SIRAN[k]),s:P.kacinciQ(SIRAN[k]),cls:'race',opts:an.map((a,i)=>({v:i,h:ic(a),l:ICNM[a],n:ICNM[a]})),ans:k,okS:P.kacinciOk(ICNM[an[k]],SIRAN[k])}}
PG['sayilar:kc']=kcQ;
function orView(){return pgView('sayilar:or')}
function kacinciView(){return pgView('sayilar:kc')}
/* geri sayma */
function geriView(){const top=LV('sayilar')<=1?5:10,g=G.gs&&G.gs.top===top?G.gs:(G.gs={top,next:top,fly:false}),nums=Array.from({length:top+1},(_,i)=>top-i);
 return `<p class="ins">${P.geriIns}</p><div class="rocketw"><div class="rocket${g.fly?' fly':''}" aria-hidden="true"><svg viewBox="0 0 64 64">${I.roket()}</svg></div><div class="pad"></div></div>
 <div class="nline">${nums.map(n=>`<button data-act="gsTap" data-v="${n}" class="${n>g.next?'done':''}${n===g.next?' nx':''}" aria-label="${n}">${n}</button>`).join('')}</div>
 <div class="row" style="margin-top:14px"><button class="big" style="--c:#2166c4" data-act="gsAuto">${IC_PLAY}Birlikte sayalım</button><button class="ghost" data-act="gsReset">Baştan başla</button></div><p class="msg" id="msg" aria-live="polite">${g.fly?P.geriKalk:''}</p>
 <div class="zero"><div class="zbsk" aria-hidden="true"><svg viewBox="0 0 120 80"><path d="M10 30h100l-10 44H20z" fill="#d9a066" stroke="#a8763f" stroke-width="3"/><path d="M25 30q35-40 70 0" fill="none" stroke="#a8763f" stroke-width="4"/><path d="M20 44h80M24 58h72" stroke="#c38f55" stroke-width="2"/></svg><b>0</b></div><div><h3 class="h3" style="margin-top:0">Sıfır</h3><p>${P.sifirT}</p>${sayBtn(P.sifirT,'Dinle')}</div></div>`}

/* hece */
function heceQ(){const mx=heceMax(),pool=HECE.filter(h=>hN(h)<=mx),h=pick(pool),w=hW(h),n=hN(h);
 return {k:h[0],t:`${P.heceQ}`,s:hSl(h),after:[P.heceQ],pic:`${ic(h[0])}<div class="claps" id="claps"><button class="clap" data-act="clap" aria-label="El çırp"><svg viewBox="0 0 64 64">${I.el()}</svg></button><span id="clapn"></span></div>`,opts:Array.from({length:Math.max(3,mx)},(_,i)=>({v:i+1,h:`${i+1}<span class="hdots">${'●'.repeat(i+1)}</span>`,l:`${i+1} hece`,n:W(i+1)})),ans:n,okS:P.heceOk(n),pre:hSl(h)}}
PG['sesler:h']=heceQ;
function heceView(){return `<p class="ins">${P.heceIns}</p>`+pgView('sesler:h',`<button class="ghost" data-act="hcSay">Heceleyerek dinle</button>`)}
/* uyak */
function uyakQ(){const set=pick(UYAK),[a,b]=shuf(set),c=NOPT('sesler'),others=shuf(UYAK.filter(s=>s!==set).map(s=>pick(s))).slice(0,Math.max(1,c-1)),o=shuf([b,...others]);
 return {k:a+b,t:P.uyakQ(UYN[a]),s:P.uyakQ(UYN[a]),pic:ic(a),after:o.flatMap((k,j)=>j?[200,P.ya,200,UYN[k]]:[UYN[k]]),opts:o.map(k=>({v:k,h:ic(k),cap:cap(UYN[k]),l:UYN[k],n:UYN[k]})),ans:b,okS:P.uyakOk(UYN[a],UYN[b])}}
PG['sesler:u']=uyakQ;
function uyakView(){return `<p class="ins">${P.uyakIns}</p>`+pgView('sesler:u')}
/* çizgi çalışması */
function cizgiView(){const i=Math.min(S.cz|0,CIZ.length-1),c=CIZ[i];
 return `<p class="ins">${P.cizgiIns}</p><div class="chips czs">${CIZ.map((x,j)=>`<button class="chip czc" data-act="czSet" data-v="${j}" aria-pressed="${i===j}" aria-label="${x[1]}"><svg viewBox="0 0 220 140" aria-hidden="true">${x[3].map(d=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg></button>`).join('')}</div>
 <h3 class="h3" style="margin:6px 0 10px">${c[1]}</h3><div class="trace"><div style="max-width:620px">${traceBox('cz'+i,c[3],[220,140],{brush:7,area:'sesler'})}</div>${traceTools(c[2],'Nasıl çizilir?')}</div>`}
/* hikâye */
function stQ(){const st=STORY[S.sti|0],n=(G.stn|0)%st.q.length,[qt,os]=st.q[n];G.stn=n+1;const ans=os[0],o=shuf(os.map((x,j)=>j));
 return {k:(S.sti|0)+':'+n,t:qt,s:qt,opts:o.map(j=>({v:j,h:stOpt(os[j]),cap:stOptN(os[j]),l:stOptN(os[j]),n:stOptN(os[j])})),ans:0,okS:n===st.q.length-1?P.dogru+' '+P.hikBitti:P.dogru,step:`${n+1} / ${st.q.length}`}}
PG['sesler:st']=stQ;
function hikayeView(){const i=S.sti|0,st=STORY[i];
 return `<p class="ins">${P.hikIns}</p><div class="chips">${STORY.map((x,j)=>`<button class="chip" data-act="stSet" data-v="${j}" aria-pressed="${i===j}">${x.t}</button>`).join('')}</div>
 <div class="story2"><div>${storyScene(st)}</div><div><h3 class="h3" style="margin-top:0">${st.t}</h3><div class="stx">${st.s.map((x,j)=>`<p data-sn="${j}">${x}</p>`).join('')}</div><button class="big" style="--c:#e23744" data-act="stPlay">${IC_PLAY}${P.hikDinle}</button></div></div>`+sub(P.hikSoru)+pgView('sesler:st')}
/* bilmece */
function bilQ(){const b=pick(BIL),o=shuf([b[0],...b[3]]);return {k:b[0],t:b[2],s:b[2],opts:o.map(k=>({v:k,h:ic(k),l:ICNM[k]||k,n:ICNM[k]||k})),ans:b[0],okS:`Evet! ${b[1]}.`}}
PG['sesler:b']=bilQ;
function bilmeceView(){return `<p class="ins">${P.bilIns}</p>`+pgView('sesler:b')}

/* müzik: yüksek – kısık */
function loud(v){const c=ac();if(!c||!S.snd)return;const t=c.currentTime+.05;[60,64,67,72,67,64,60].forEach((n,i)=>H.pno(t+i*.3,F(n),v,1.2));[0,.6,1.2,1.8].forEach(d=>H.bum(t+d,v))}
function ykView(){const g=G.yk||(G.yk={m:'ogren',q:null,ans:null});
 if(g.m==='ogren')return `${modeBtns('ykMode','ogren',[['ogren','Öğren',IC_BOOK],['soru','Soru',IC_PLAY]])}<p class="ins">${P.ykIns}</p><div class="two-pics"><button data-act="ykPlay" data-v="1"><svg viewBox="0 0 64 64" class="ic big2" aria-hidden="true">${I.davul()}</svg><b>${P.yuksek}</b><span class="small">Güçlü, gür ses. Aslan kükremesi gibi.</span></button><button data-act="ykPlay" data-v="0"><svg viewBox="0 0 64 64" class="ic sm2" aria-hidden="true">${I.fare()}</svg><b>${P.kisik}</b><span class="small">Hafif, alçak ses. Fare tıkırtısı gibi.</span></button></div>`;
 return `${modeBtns('ykMode','soru',[['ogren','Öğren',IC_BOOK],['soru','Soru',IC_PLAY]])}<p class="qq">${P.ykQ}</p><div class="row" style="margin-bottom:8px"><button class="big" style="--c:#0f93a3" data-act="ykHear">${IC_PLAY}Sesi dinle</button></div>
 <div class="qopts">${[[1,'davul',P.yuksek],[0,'fare',P.kisik]].map(([v,k,n])=>`<button class="qopt${g.ans!==null&&v===g.q?' right':''}${g.ans!==null&&v===g.ans&&g.ans!==g.q?' wrong':''}" data-act="ykAns" data-v="${v}" aria-label="${n}">${ic(k)}<span class="ol">${n}</span></button>`).join('')}</div>
 ${g.ans!==null?`<p class="msg${g.ans===g.q?'':' no'}">${g.ans===g.q?P.dogru:P.again}</p><div class="row" style="margin-top:10px"><button class="big" style="--c:#1e9a50" data-act="ykNext">Sonraki</button></div>`:'<p class="msg"></p>'}`}
/* ---------- v9: Ben ve çevrem: iç organlar ve kemikler ---------- */
function icState(kind){G.ic=G.ic||{};return G.ic[kind]||(G.ic[kind]={m:'ogren',hl:null,q:null,done:false,wrong:0})}
const icList=kind=>kind==='organ'?ORGAN:KEMIK;
function icView(kind){const g=icState(kind),L=icList(kind);if(g.m==='oyna'&&!g.q)g.q=pick(L)[0];
 const b=g.hl&&L.find(x=>x[0]===g.hl),q=g.q&&L.find(x=>x[0]===g.q);
 const ins=g.m==='ogren'?(kind==='organ'?P.orgIns:P.kemIns):P.bodyQ(q[1]);
 const pic=k=>k==='eklem'?`<svg class="ic" viewBox="40 136 34 34" aria-hidden="true">${KEM_D.kol}<circle cx="57" cy="153" r="7" fill="#ffd23f" stroke="#e0a800" stroke-width="2"/></svg>`:icIcon(kind,k);
 const side=g.m==='ogren'
  ?`${b?`<div class="icsel"><span class="ici">${pic(b[0])}</span><div><h3>${b[1]}${enTag(b[1])}</h3><p>${b[2]}</p>${sayBtn(b[2],'Dinle')}</div></div>`:`<p class="icnone">${kind==='organ'?'Resimde bir organa ya da aşağıdaki düğmelere dokun.':'Resimde bir kemiğe ya da aşağıdaki düğmelere dokun.'}</p>`}
   <div class="icchips">${L.map(x=>`<button data-act="icTap" data-k="${kind}" data-v="${x[0]}" aria-pressed="${g.hl===x[0]}">${pic(x[0])}<span>${x[1]}</span></button>`).join('')}</div>`
  :`<div class="icq"><p class="big2">${P.bodyQ(q[1])}</p><div class="row"><button class="ghost" data-act="icSay">Soruyu dinle</button>${g.done?`<button class="big" style="--c:#1e9a50" data-act="icNext">Sonraki</button>`:''}</div></div>`;
 const extra=kind==='organ'
  ?`<h2 class="h3 sub" style="margin-top:28px">Kalbini dinle</h2><div class="hbcard"><svg class="hbeat" id="hbeat" viewBox="86 120 42 38" aria-hidden="true">${ORG_D.kalp}</svg>
    <div><p>${P.hbHand}</p><div class="row"><button class="ghost" data-act="hb" data-v="0">${IC_PLAY}Dinlenirken</button><button class="ghost" data-act="hb" data-v="1">${IC_PLAY}Koşunca</button></div></div></div>`
  :`<h2 class="h3 sub" style="margin-top:28px">Kemik nasıl yapılmış?</h2><div class="kycard"><p class="ins">${P.kyapIns}</p>${kyapSvg(G.ky)}
    <div class="kyleg">${KYAP.map(([k,n,c])=>`<button data-act="kyap" data-v="${k}" aria-pressed="${G.ky===k}"><i style="background:${c}"></i>${n}</button>`).join('')}</div></div>
    <h2 class="h3 sub" style="margin-top:28px">Biliyor musun?</h2><div class="kbil">${KBIL.map(([i,t,s],j)=>`<button data-act="say" data-t="${esc(s)}">${j?ic(i):icIcon('kemik','kafatasi')}<span>${t}</span></button>`).join('')}</div>`;
 return `${modeBtns('icMode',g.m,KM)}<p class="ins">${ins}</p><div class="icwrap"><div class="icfig">${icSvg(kind,g.hl,true)}</div><div class="icside">${side}</div></div>${extra}`}

/* ---------- YAZDIR ---------- */
const PRN=[["cizgi", "Çizgi çalışması", "Lines", "9 çizgi", "9 kinds of lines"], ["rakam", "Rakam yazma", "Writing numbers", "0’dan 10’a", "0 to 10"], ["harf", "Sesli harfler", "Letters", "8 sesli harf", "A to Z"], ["sekil", "Şekiller", "Shapes", "8 şekil", "8 shapes"], ["boyama", "Boyama sayfaları", "Colouring pages", "30 sayfa", "30 pages"]];
const prnIc={cizgi:'zig',rakam:'kalem',harf:'aa',sekil:'shp',boyama:'boya'};
const prnBox=()=>{const e=EM()?1:0;return `<h2 class="h3" id="yazdir" style="font-size:30px;margin-top:34px">${e?'Pages to print':'Yazdırılabilir sayfalar'}</h2><p class="small" style="margin-bottom:12px">${e?'Tap to open the PDF, then print it. Your child can trace with a pencil and colour with crayons.':'Dokun, PDF açılsın, sonra yazdır. Çocuk kurşun kalemle çizgilerin üstünden gider, boya kalemiyle boyar.'}</p><div class="prn">${PRN.map(p=>`<a href="pdf/${p[0]}-${e?'en':'tr'}.pdf" target="_blank" rel="noopener"${e?' lang="en"':''}>${TG[prnIc[p[0]]]||ic(prnIc[p[0]])}<b>${p[1+e]}</b><span>${p[3+e]}</span><i>PDF</i></a>`).join('')}</div>`};
/* ---------- VELİLER ---------- */
function vVeli(){
 const rows=[['Matematik: sayılar (1–5, 1–10, 1–20 aralığı seçilir), kaç tane, bir bakışta','Matematik','Sayma, matematiksel temsil'],['Toplama ve çıkarma: sepete koy, sepetten çıkar; önce öğren, sonra uygula','Matematik','İşlem: ekleme ve eksiltme, sembolleri tanıma'],['Rakam yazma','Matematik','Matematiksel temsil; el-göz koordinasyonu'],['Örüntü, kaçıncı, geriye sayma','Matematik','Örüntü kurma, sıra bildirme, ritmik sayma'],['Türkçe (okuma yazma etkinlikleri): 8 sesli harf, 40 resimli sözcük, büyük ve küçük harf, hangi sesle başlıyor','Türkçe','Erken okuryazarlık: ses ve harf farkındalığı'],['Heceleme, uyak, çizgi çalışması, 9 hikâye ve bilmeceler','Türkçe','Dinlediğini anlama, ses farkındalığı, yazıya hazırlık'],['Harf çizme','Türkçe','Erken okuryazarlık: yazı farkındalığı'],['Renkler ve renk karışımı','Sanat, Fen, Türkçe','Sanatsal uygulama, gözleme dayalı tahmin, kelime dağarcığı'],['Şekiller, cisimler ve şekil çizme','Matematik','Geometrik şekilleri ve cisimleri tanıma, köşe ve kenar sayma'],['Fen eğitimi: 18 deney ve fen yarışması','Fen','Bilimsel gözlem, tahmin, sınıflandırma, deney yapma'],['Beslenme (öğren ve oyna), el yıkama, diş fırçalama, tuvalet','Hareket ve Sağlık','Sağlık becerileri, öz bakım'],['Hareket zarı','Hareket ve Sağlık','Psikomotor beceriler'],['Çalgılar, ince–kalın, hızlı–yavaş, yüksek–kısık, ritim, şarkılar','Müzik','Müziksel dinleme, müziksel çalma'],['Sanat: 30 boyama sayfası (18’i fen deneyleriyle ilgili), parmakla boyama, resim yap, ayna resmi, 8 sanat etkinliği','Sanat','Sanatsal ifade, sanatsal uygulama; simetri, el-göz koordinasyonu'],['Kavramlar: zıtlar, yer–yön, sıralama','Türkçe, Matematik','Kelime dağarcığı, karşılaştırma ve sıralama, mekânda konum'],['Dünyamız: mevsimler, hava, hayvanlar, zaman, uzay, geri dönüşüm, “Neden?” soruları, bayramlar ve özel günler','Fen, Sosyal','Doğayı gözlemleme, canlıları tanıma, zamanı algılama, çevreyi koruma'],['Ben ve çevrem: vücudum, iç organlar, kemikler, duyular, duygular, güzel sözler, ailem, meslekler, beden güvenliği','Sosyal, Fen','Kendini tanıma, duyguları fark etme, sorumluluk'],['Güvenlik: trafik, taşıtlar, tehlikeler, deprem, 112','Sosyal, Hareket ve Sağlık','Güvenli yaşam, trafik ve afet bilinci'],['Dikkat oyunları: hafıza, gölge, farklı olan, ne önce','Tüm alanlar','Dikkat, bellek, sınıflama, sıralama'],['Yarışmalar (tek kişi, iki takım)','Tüm alanlar','Sıra bekleme, iş birliği, kazanmayı ve kaybetmeyi kabullenme']];
 return head('veli','#7d3fb0','Veliler için','Bu uygulamayı çocuğunuzla birlikte nasıl kullanabilirsiniz?')+
 `<section class="band"><div class="wrap"><div class="vg">
 <div><h3>Birlikte oynayın</h3><p>Çocuğunuzu ekranla yalnız bırakmak yerine yanında oturun. Soru sorun, birlikte sevinin, gördüklerini anlatmasını isteyin.</p></div>
 <div><h3>Kısa tutun</h3><p>Bir oturumda bir ya da iki etkinlik, 10–15 dakika yeterlidir. Çocuk sıkılmadan bitirin; bir sonraki sefere istekle gelsin.</p></div>
 <div><h3>Ekrandan gerçeğe geçin</h3><p>Uygulamada saydığınız elmaları mutfakta da sayın; deneyleri malzemeleri hazırlayıp gerçekten yapın; rakamları kumda da çizin.</p></div>
 <div><h3>Profil, ilerleme ve tekrar</h3><p>Her çocuk için bir profil açın ve gelişim düzeyini (3–6 yaş) seçin. Uygulama yanlış cevapları not eder, <a href="#ilerleme">İlerleme</a> sayfasında grafikle gösterir ve bu soruları sonraki günlerde yeniden sorar. Düzey isterseniz başarıya göre kendiliğinden ayarlanır.</p></div>
 <div><h3>Yarışmalar</h3><p>Tek kişilik modda her doğru cevap 1 yıldızdır. İki takım modunda sorular sırayla Kırmızı ve Mavi takıma gelir; sınıfta iki gruba ayırıp tahtaya yansıtarak oynayabilirsiniz. Kazanan kadar kaybeden takımı da alkışlayın.</p></div>
 </div>
 <div class="why" style="margin-top:26px"><h3>Kaynaklar</h3><p>Beslenme grupları: <a href="https://hsgm.saglik.gov.tr/media/attachments/2025/05/12/turkiye-beslenme-rehberi-2022.pdf">Sağlık Bakanlığı, Türkiye Beslenme Rehberi (TÜBER 2022)</a> genel önerilerinden sadeleştirildi. Diş fırçalama: çocuk diş hekimlerinin günde iki kez, yaklaşık iki dakika ve 2–6 yaş için bezelye tanesi kadar florürlü macun önerisi. Hareket ve ekran süresi: Dünya Sağlık Örgütü.</p></div>
 <div class="why" style="margin-top:16px"><h3>Ekran süresi</h3><p>Dünya Sağlık Örgütü, 2–4 yaş arası çocuklar için hareketsiz ekran süresinin günde 1 saati geçmemesini, daha azının daha iyi olduğunu önerir. <a href="https://www.who.int/news/item/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more">Kaynak: Dünya Sağlık Örgütü (2019)</a></p></div>
 ${prnBox()}<h2 class="h3" style="font-size:30px;margin-top:34px">Hangi etkinlik hangi alana hizmet eder?</h2><p class="small" style="margin-bottom:10px">Alan adları, Türkiye Yüzyılı Maarif Modeli Okul Öncesi Eğitim Programındaki 7 alana göredir.</p>
 <table class="stack"><thead><tr><th>Etkinlik</th><th>Alan</th><th>Desteklediği beceri</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>
 </div></section>`+
 veliBox('Evde 7 alan için birer fikir','Uygulamanın dışında, günlük hayatta her alan için yapabileceğiniz kolay etkinlikler:',[
 ['Türkçe','<p>Her akşam resimli bir kitap okuyun. Sayfayı çevirmeden önce "Sonra ne olacak?" diye sorun.</p>'],
 ['Matematik','<p>Sofrayı kurarken tabak ve çatalları sayın; çorapları ikişer ikişer eşleştirin.</p>'],
 ['Fen','<p>Balkonda ya da pencere önünde bir bitki yetiştirin, her gün sulayıp gözleyin.</p>'],
 ['Sosyal','<p>Aile fotoğraflarını bebeklikten bugüne doğru sıraya dizin; "önce, sonra" konuşun.</p>'],
 ['Hareket ve Sağlık','<p>Her gün dışarıda koşma, atlama, top oyunu oynayın; yemekten önce birlikte el yıkayın.</p>'],
 ['Sanat','<p>Kutu, kapak, rulo gibi atık malzemelerden birlikte bir şey yapın; ne yapacağına çocuk karar versin.</p>'],
 ['Müzik','<p>Tencere ve kapaklarla ritim tutun, birlikte şarkı söyleyin, müzikle dans edin.</p>']])+
 `<footer class="band"><div class="wrap">Bu uygulama Millî Eğitim Bakanlığının resmî uygulaması değildir. Okul öncesi eğitim programındaki alanlar örnek alınarak hazırlanmıştır. Seslendirme, bilgisayarla üretilmiş doğal Türkçe sestir; cihazın robot sesi kullanılmaz. iPhone ve iPad’de ses gelmiyorsa cihazın yanındaki sessiz düğmesini ve ses düzeyini kontrol edin. Çocuk adları, yıldızlar ve cevaplar yalnızca bu cihazda tutulur.</div></footer>`}

/* ---------- veliler sayfasının İngilizcesi ---------- */
function vVeliEn(){
 const rows=[['Maths: numbers (choose 1–5, 1–10 or 1–20), how many, at a glance','Maths','Counting, showing numbers'],['Adding and taking away: put in the basket, take out of the basket; learn first, then practise','Maths','Adding and taking away, knowing the signs'],['Writing numbers','Maths','Showing numbers; hand–eye coordination'],['Patterns, ordinal numbers, counting down','Maths','Making patterns, saying the order, counting in rhythm'],['ABC: letters A to Z, first letters, rhymes, clapping words, lines, 9 stories and riddles','Language','Early literacy: awareness of sounds and letters'],['Drawing letters','Language','Early literacy: awareness of writing'],['Colours and mixing colours','Art, Science, Language','Making art, guessing from what we see, vocabulary'],['Shapes, solid shapes and drawing shapes','Maths','Knowing shapes, counting corners and sides'],['Science: 18 experiments and a science quiz','Science','Observing, guessing, sorting, experimenting'],['Food (learn and play), washing hands, brushing teeth, using the toilet','Movement and Health','Health skills, self-care'],['Movement dice','Movement and Health','Movement skills'],['Instruments, high and low, fast and slow, loud and quiet, rhythm, songs','Music','Listening to music, playing music'],['Art: 30 colouring pages (18 about the experiments), finger painting, drawing, mirror pictures, 8 art activities','Art','Expressing ideas, making art; symmetry, hand–eye coordination'],['Concepts: opposites, where things are, putting in order','Language, Maths','Vocabulary, comparing and ordering, position'],['Our world: seasons, weather, animals, time, space, recycling, “Why?” questions, holidays and special days','Science, Social studies','Looking at nature, knowing living things, understanding time, caring for the environment'],['Me and my world: my body, organs, bones, senses, feelings, kind words, family, jobs, body safety','Social studies, Science','Knowing myself, naming feelings, responsibility'],['Safety: traffic, vehicles, dangers, earthquakes, 112','Social studies, Movement and Health','Safe living, road and disaster awareness'],['Brain games: memory, shadows, odd one out, what comes first','All areas','Attention, memory, sorting, putting in order'],['Quizzes (one player or two teams)','All areas','Taking turns, working together, winning and losing kindly']];
 const box=(t,b)=>`<div><h3>${t}</h3>${b}</div>`;
 return head('veli','#7d3fb0','For parents','How can you use this app together with your child?').replace('<section','<section lang="en"')+
 `<div lang="en"><section class="band"><div class="wrap"><h2>How does English mode work?</h2><p class="lead">When you tap <b>EN English</b> at the top, an English teacher “comes into the classroom”: all the sections, instructions, questions and voices change to English. Tap <b>TR Turkish</b> to go back to Turkish.</p><div class="vg">
 ${box('First language first','<p>Let your child learn a topic in their first language first (colours, for example). Then open the same section in English: the same pictures and games, now in English. Learning is easier when the topic is already known.</p>')}
 ${box('The ABC section','<p>Letters from A to Z (A is for apple), the names of the letters, a first-letter game, drawing big and small letters, rhyming words, clapping out words and the ABC song.</p>')}
 ${box('Numbers','<p>In Maths, the English word is shown next to each number (10 · ten). In “Write numbers”, children can also write the words from one to ten with a finger.</p>')}
 ${box('Carry on at home','<ul><li>Use English words your child knows during the day: “Red apple!”, “Thank you!”.</li><li>Ask your child to repeat the sounds, and don’t push them to spell.</li><li>Keep it short: 10–15 minutes a day is enough.</li></ul>')}
 </div></div></section>
 <section class="band"><div class="wrap"><div class="vg">
 ${box('Play together','<p>Sit next to your child instead of leaving them alone with the screen. Ask questions, celebrate together and ask them to tell you what they see.</p>')}
 ${box('Keep it short','<p>One or two activities, 10–15 minutes, is enough for one session. Stop before your child gets bored, so they are keen to come back next time.</p>')}
 ${box('From the screen to real life','<p>Count real apples in the kitchen too. Get the materials ready and really do the experiments. Draw the numbers in sand as well.</p>')}
 ${box('Player, progress and review','<p>Make a player for each child and choose their level (age 3 to 6). The app remembers wrong answers, shows them in charts on the <a href="#ilerleme">Progress</a> page and asks those questions again on later days. If you like, the level can change by itself with your child’s success.</p>')}
 ${box('Quizzes','<p>With one player, every right answer is 1 star. With two teams, the questions go to the Red team and the Blue team in turn; in class you can make two groups and show the game on the board. Clap for the losing team as much as for the winners.</p>')}
 </div>
 <div class="why" style="margin-top:26px"><h3>Sources</h3><p>Food groups: simplified from the general advice in the <a href="https://hsgm.saglik.gov.tr/media/attachments/2025/05/12/turkiye-beslenme-rehberi-2022.pdf">Turkish Ministry of Health, Türkiye Nutrition Guide (TÜBER 2022)</a>. Brushing teeth: children’s dentists advise twice a day, for about two minutes, with a pea-sized amount of fluoride toothpaste for ages 2–6. Movement and screen time: World Health Organization.</p></div>
 <div class="why" style="margin-top:16px"><h3>Screen time</h3><p>The World Health Organization advises that children aged 2–4 should have no more than 1 hour of sitting screen time a day, and that less is better. <a href="https://www.who.int/news/item/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more">Source: World Health Organization (2019)</a></p></div>
 ${prnBox()}<h2 class="h3" style="font-size:30px;margin-top:34px">Which activity helps which area?</h2><p class="small" style="margin-bottom:10px">The areas follow the 7 areas of Türkiye’s national preschool programme.</p>
 <table class="stack"><thead><tr><th>Activity</th><th>Area</th><th>Skills it helps</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div></section>
 <section class="band"><div class="wrap"><h2>One idea at home for each of the 7 areas</h2><p class="lead">Easy things to do in daily life, away from the app:</p><div class="vg">
 ${box('Language','<p>Read a picture book every evening. Before you turn the page, ask “What will happen next?”</p>')}
 ${box('Maths','<p>Count the plates and forks when you set the table. Match the socks in pairs.</p>')}
 ${box('Science','<p>Grow a plant on the balcony or by the window. Water it and look at it every day.</p>')}
 ${box('Social studies','<p>Put family photos in order, from baby to today. Talk about “before” and “after”.</p>')}
 ${box('Movement and Health','<p>Run, jump and play ball outside every day. Wash your hands together before you eat.</p>')}
 ${box('Art','<p>Make something together from boxes, lids and rolls. Let your child decide what to make.</p>')}
 ${box('Music','<p>Tap a rhythm with pots and lids, sing together and dance to music.</p>')}
 </div></div></section>
 <footer class="band"><div class="wrap">This is not an official app of the Turkish Ministry of National Education. It was made using the areas of the preschool programme as an example. The voices are natural, computer-made voices; the device’s robot voice is not used. If there is no sound on an iPhone or iPad, check the silent switch on the side and the volume. Children’s names, photos, stars and answers stay only on this device.</div></footer></div>`}

/* ---------- yönlendirme ---------- */
function render(keep){const y=window.scrollY,h=location.hash.slice(1);let html;clearT();langApply();
 if(h==='sayilar')html=vSay();else if(h==='sesler')html=EM()?vAbc():vSes();else if(h==='renkler')html=vRen();else if(h==='sekiller')html=vSek();
 else if(h==='deneyler')html=vDenList();else if(h==='bilim')html=vBilim();else if(h.startsWith('deney-')&&EORD.includes(h.slice(6)))html=vDen(h.slice(6));
 else if(h==='hareket')html=vHar();else if(h==='muzik')html=vMuz();else if(h==='veli')html=EM()?vVeliEn():vVeli();else if(h==='sanat')html=vSan();
 else if(h==='kavram')html=vKav();else if(h==='ben')html=vBen();else if(h==='dunya')html=vDun();else if(h==='guven')html=vGuv();else if(h==='zeka')html=vZeka();
 else if(h==='profil')html=vProfil();else if(h==='ilerleme')html=vIlerleme();else if(h==='tekrar')html=vTekrar();else html=firstRun()?vWelcome():vHome();
 app.innerHTML=html;const sk=h.startsWith('deney-')||h==='bilim'?'deneyler':h;document.body.style.setProperty('--sc',(TILES.find(x=>x.k===sk)||{c:'#2166c4'}).c);document.body.dataset.sec=sk||'home';document.body.classList.toggle('bol',!!ZM[sk]);document.body.style.setProperty('--zm',ZM[sk]||'#fff');initTrace();initPaint();initColor();decorate();const bb=$('#backb');if(bb)bb.hidden=!h;const bs=$('#app .mh h1')||(h&&$('#app h1'));if(h&&bs&&bs.textContent.trim()&&!$('.homeband')&&!$('.tiles')){const ad=EM()?(enT(bs.textContent)||bs.textContent):bs.textContent;document.title=ad.trim()+' – '+(EM()?'Starino':'Starino')}window.scrollTo(0,keep?y:0)}
/* geri düğmesi için gezinme geçmişi */
const NAV=[];let navB=false,prevH=location.hash.slice(1);
const parentOf=h=>h.startsWith('deney-')||h==='bilim'?'deneyler':h==='ilerleme'?'profil':'';
addEventListener('hashchange',()=>{const nh=location.hash.slice(1);if(!navB&&prevH!==nh){NAV.push(prevH);if(NAV.length>40)NAV.shift()}navB=false;prevH=nh;musStop();stopSay();G.ed=null;G.rst=0;if(location.hash!=='#tekrar'&&QZ.tekrar&&QZ.tekrar.i>=QZ.tekrar.list.length)QZ.tekrar=null;render(false)});

/* ---------- eylemler ---------- */
const A={
 snd(){S.snd=!S.snd;save();topbar();if(!S.snd)stopSay();else{ac();say(P.sndOn)}},
 tab(b){S.tab[b.dataset.m]=b.dataset.v;stopSay();render(true)},
 say(b){ac();say(b.dataset.t,...(b.dataset.en&&enOn()?[450,'@'+b.dataset.en]:[]))},
 setN(b){S.n=+b.dataset.v;render(true);say(Wc(S.n),...enS(W(S.n)))},
 tapObj(b){if(b.classList.contains('done'))return;const box=b.closest('.objs'),k=box.querySelectorAll('.obj.done').length+1;b.classList.add('done');b.querySelector('.badge').textContent=k;say(W(k));
  if(box.dataset.n&&k===+box.dataset.n&&box.dataset.o!==undefined){const o=CNT[+box.dataset.o];later(()=>{say(P.hepsi(k,o));msg(`Hepsi ${k} tane: ${NW[k]} ${o.n}!`);chime(true);star()},600)}},
 sayKac(){say(P.kac(CNT[G.kac.o]))},
 ansKac(b){const q=G.kac,v=+b.dataset.v,o=CNT[q.o];if(q.done)return;
  if(!q.miss)rec('sayilar|c:'+q.n,`${q.n} nesneyi sayma`,v===q.n);if(v!==q.n)q.miss=1;
  if(v===q.n){q.done=true;b.classList.add('ok');chime(true);star();say(P.dogruN(v));msg(`Aferin! ${v} tane ${o.n}.`);later(()=>{if(G.kac===q){newKac();render(true);say(P.kac(CNT[G.kac.o]))}},2400)}
  else{shake(b);chime(false);say(P.sayAgain,P.dokSay(o));msg(P.sayAgain+' '+P.dokSay(o),1)}},
 newKac(){newKac();render(true);say(P.kac(CNT[G.kac.o]))},
 showDie(){const d=G.die;if(d.state==='ok'){G.die={n:1+rnd(DMAX()),state:'wait'};render(true);return A.showDie()}
  d.state='show';$('#die').innerHTML=dieSvg(d.n);msg('');later(()=>{if(G.die===d&&d.state==='show'){d.state='hid';const e=$('#die');if(e)e.textContent='?'}},1300)},
 ansDie(b){const d=G.die,v=+b.dataset.v;if(d.state==='wait'){say(P.dieWait);msg(P.dieWait,1);return}if(d.state==='ok')return;
  if(!d.miss)rec('sayilar|d:'+d.n,`${d.n} noktayı bir bakışta tanıma`,v===d.n);if(v!==d.n)d.miss=1;
  if(v===d.n){d.state='ok';chime(true);star();say(P.dogruN(v));render(true);msg(`Evet, ${v} nokta! Bir bakışta buldun.`)}
  else{chime(false);say(P.lookAgain);msg('Bir daha bakalım!',1);d.state='show';$('#die').innerHTML=dieSvg(d.n);later(()=>{if(G.die===d&&d.state==='show'){d.state='hid';const e=$('#die');if(e)e.textContent='?'}},1300)}},
 setWn(b){S.wn=+b.dataset.v;render(true);say(P.digT(S.wn))},
 /* çizim */
 cray(b){TR.color=b.dataset.v;document.querySelectorAll('.crayons button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===TR.color))},
 tDemo(b){if(TR.free){say(P.free);msg(P.free);return}traceDemo();if(b.dataset.say)say(b.dataset.say)},
 tClear(){TR.strokes=[];redraw();msg('')},
 tDone(){if(TR.free){if(TR.strokes.length){chime(true);star();say(P.freeOk);msg('Çok güzel çizdin!')}else{say(P.drawEmpty);msg('Önce parmağınla çiz.',1)}return}
  const r=traceCheck(),shp=location.hash==='#sekiller'||(location.hash==='#sesler'&&S.tab.sesler==='cizgi');if(r!=='empty'&&TR.rk&&TR.recd!==TR.key){TR.recd=TR.key;rec(TR.rk[0],TR.rk[1],r==='ok')}if(r==='ok'){chime(true);star();say(shp?P.freeOk:P.drawOk);msg(shp?'Çok güzel çizdin!':'Harika yazdın!')}else if(r==='empty'){say(P.drawEmpty);msg('Önce parmağınla çiz.',1)}else{chime(false);say(P.drawNo);msg('Biraz daha dene: noktalı çizginin üstünden git.',1)}},
 free(b){FREE=b.dataset.v==='1';render(true);say(FREE?P.free:P.ciz(SH[S.wsh]))},
 /* sesler */
 setVow(b){S.vow=+b.dataset.v;render(true);say(P.vow(VOW[S.vow]))},
 sayBas(){say(P.basQ(G.bas.w))},
 ansBas(b){const q=G.bas,v=+b.dataset.v;if(q.done)return;
  if(!q.miss)rec('sesler|w:'+q.w.k,`${cap(q.w.w)}: ilk ses`,v===q.w.vi);if(v!==q.w.vi)q.miss=1;
  if(v===q.w.vi){q.done=true;chime(true);star();render(true);say(P.basOk(q.w));msg(`Evet! "${q.w.w}" ${VOW[v].v} sesiyle başlıyor.`);later(()=>{if(G.bas===q){newBas();render(true);say(P.basQ(G.bas.w))}},3400)}
  else{shake(b);chime(false);say(P.listenAgain,P.basQ(q.w));msg('Bir daha dinleyelim.',1)}},
 newBas(){newBas();render(true);say(P.basQ(G.bas.w))},
 setWv(b){S.wv=+b.dataset.v;render(true);say(P.yazV(VOW[S.wv].v))},
 wcase(b){S.wcase=b.dataset.v;render(true)},
 /* renkler */
 setCol(b){S.col=+b.dataset.v;render(true);say(P.col(COLS[S.col]),...enS(COLS[S.col].n))},
 ansFind(b){const f=G.fnd,v=+b.dataset.v;if(f.done)return;
  if(!f.miss)rec('renkler|b:'+f.t,`${COLS[f.t].n} rengini tanıma`,v===f.t);if(v!==f.t)f.miss=1;
  if(v===f.t){f.done=true;b.classList.add('pop');chime(true);star();say(P.balOk(COLS[v]));msg(`Aferin! ${COLS[v].n} balonu buldun.`);later(()=>{if(G.fnd===f){newFind();render(true);say(P.balQ(COLS[G.fnd.t]))}},1800)}
  else{shake(b);chime(false);say(P.buRenk(COLS[v]),P.balQ(COLS[f.t]));msg(`Bu ${low(COLS[v].n)}. ${COLS[f.t].n} olanı bul!`,1)}},
 pot(b){const k=b.dataset.v,m=G.mix||(G.mix=[]);G.mixRes=null;const i=m.indexOf(k);if(i>=0)m.splice(i,1);else{if(m.length===2)m.shift();m.push(k)}render(true);say(PN(k).n)},
 mix(){const m=G.mix;if(!m||m.length!==2)return;m.sort((a,b)=>POTS.findIndex(p=>p.k===a)-POTS.findIndex(p=>p.k===b));const r=MIX[[...m].sort().join('+')];G.mixRes=r;render(true);const bw=$('#bowl');if(bw)bw.classList.add('go');chime(true);star();say(P.mixed(m[0],m[1]))},
 mixReset(){G.mix=[];G.mixRes=null;render(true)},
 ansColQ(b){const c=G.cq,v=+b.dataset.v;if(c.done)return;
  if(!c.miss)rec('renkler|x:'+c.qi,`${cap(mixList(c.q.slice(0,-1)))} karışımı`,v===c.ans);if(v!==c.ans)c.miss=1;
  if(v===c.ans){c.done=true;chime(true);star();render(true);say(P.mixOk(c.q));msg(`Evet! ${COLS[v].n} olur.`);later(()=>{if(G.cq===c){newColQ();render(true);say(P.mixQ(G.cq.q))}},3000)}
  else{shake(b);chime(false);say(P.buRenk(COLS[v]),P.again);msg(`Bu ${low(COLS[v].n)}. Bir daha dene!`,1)}},
 newColQ(){newColQ();render(true);say(P.mixQ(G.cq.q))},
 /* şekiller */
 setShp(b){S.shp=+b.dataset.v;render(true);say(P.shp(SH[S.shp]),...enS(SH[S.shp].n))},
 setWsh(b){S.wsh=+b.dataset.v;render(true);say(FREE?P.free:P.ciz(SH[S.wsh]))},
 crn(b){if(b.classList.contains('done'))return;G.crn=(G.crn||0)+1;b.classList.add('done');b.querySelector('text').textContent=G.crn;say(W(G.crn));const s=SH[S.shp];if(G.crn===s.kose)later(()=>{say(P.kose(s.kose));msg(`${s.kose} köşe! ${s.n} ${s.kose} köşeli.`);chime(true);star()},600)},
 ansShp(b){const f=G.sf,v=+b.dataset.v;if(f.done)return;
  if(!f.miss)rec('sekiller|f:'+f.t,`${SH[f.t].n} şeklini tanıma`,v===f.t);if(v!==f.t)f.miss=1;
  if(v===f.t){f.done=true;b.classList.add('ok');chime(true);star();say(P.shpOk(SH[v]));msg(`Aferin! Bu bir ${low(SH[v].n)}.`);later(()=>{if(G.sf===f){newShp();render(true);say(P.shpQ(SH[G.sf.t]))}},2000)}
  else{shake(b);chime(false);say(P.shpBu(SH[v]),P.shpQ(SH[f.t]));msg(`Bu bir ${low(SH[v].n)}. Tekrar bak!`,1)}},
 newShp(){newShp();render(true);say(P.shpQ(SH[G.sf.t]))},
 /* deneyler */
 pred(b){const st=G.sort[b.dataset.k];st.p[+b.dataset.i]=+b.dataset.v;render(true)},
 run(b){const st=G.sort[b.dataset.k];st.run=true;render(true);const r=$('.res');if(r)r.scrollIntoView({block:'start'});later(()=>{chime(true);star()},EXP[b.dataset.k].items.length*450+1400)},
 again(b){G.sort[b.dataset.k]={p:{},run:false};render(true)},
 spred(b){S.exp[b.dataset.k].p=+b.dataset.v;render(true)},
 sstep(b){const k=b.dataset.k,e=STEPX(k),st=S.exp[k];st.s=Math.max(0,Math.min(e.steps.length-1,st.s+ +b.dataset.v));render(true);const sg=$('.stage');if(sg&&sg.getBoundingClientRect().top<60)sg.scrollIntoView({block:'start'});say(e.steps[st.s]);if(st.s===e.steps.length-1&&+b.dataset.v>0){chime(true);star()}},
 sreset(b){S.exp[b.dataset.k]={s:0,p:null};render(true)},
 sayStep(b){const k=b.dataset.k;say(STEPX(k).steps[S.exp[k].s])},
 goMix(){S.tab.renkler='karistir'},
 goTab(b){S.tab[b.dataset.m]=b.dataset.v},
 cnt(b){const n=+b.dataset.v;b.disabled=true;countUp(n,'#cnt',()=>{chime(true);star();const x=$('[data-act=cnt]');if(x)x.disabled=false})},
 /* hareket */
 roll(){let i;do{i=rnd(MOVES.length)}while(i===G.mv);G.mv=i;render(true);const mc=$('#mc');if(mc)mc.classList.add('roll');snd('tef');say(400,P.move(MOVES[i]))},
 moveGo(b){const m=MOVES[G.mv];b.disabled=true;say(P.move(m));const wait=()=>{if(busy())return later(wait,300);countUp(m.n,'#cnt',()=>{say(P.moveEnd);msg('Süper! Hareket bitti.');chime(true);star();const x=$('[data-act=moveGo]');if(x)x.disabled=false})};later(wait,600)},
 food(b){const f=G.fd;if(f.ans!==null)return;const it=FD(f.o[f.i]);f.ans=+b.dataset.v;const ok=f.ans===it[2];rec('hareket|y:'+it[0],`${it[1]}: ne sıklıkla?`,ok);if(ok){f.ok++;chime(true);star()}else chime(false);render(true);say(ok?P.foodOk(it):P.foodWrong,FOODR[it[2]])},
 foodNext(){const f=G.fd;f.i++;f.ans=null;render(true);if(f.i<f.o.length){const it=FD(f.o[f.i]);say(f.three?P.food3(it):P.food(it))}},
 foodReset(){G.fd=null;render(true)},
 /* müzik */
 inst(b){ac();const k=b.dataset.v;snd(k);const c=$('#ib-'+k);if(c){c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit')}},
 rtPlay(){ac();const r=G.rt;r.state='play';r.taps=[];render(true);const pat=RT[r.lvl],u=.55;
  say(P.rtListen,600,()=>{const c=ac();if(!c||!S.snd){r.state='you';render(true);return}const t0=c.currentTime+.1;pat.forEach((t,i)=>{H.bum(t0+t*u);later(()=>{const s=document.querySelectorAll('#beats span')[i];if(s){s.classList.add('on');later(()=>s.classList.remove('on'),220)}},100+t*u*1000)});
   later(()=>{r.state='you';r.taps=[];render(true);say(P.rtYou)},(pat[pat.length-1]*u+.9)*1000)})},
 drum(b){const c=ac();if(c&&S.snd)H.bum(c.currentTime+.01);b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');later(()=>b.classList.remove('hit'),120);const r=G.rt;if(!r||r.state!=='you')return;
  r.taps.push(performance.now());const sp=document.querySelectorAll('#beats span')[r.taps.length-1];if(sp)sp.classList.add('you');const pat=RT[r.lvl];
  if(r.taps.length===pat.length){r.state='idle';const p=pat.slice(1).map((t,i)=>t-pat[i]),q=r.taps.slice(1).map((t,i)=>(t-r.taps[i])/1000);const sp_=q.reduce((a,b)=>a+b,0)/p.reduce((a,b)=>a+b,0);
   const ok=sp_>.2&&sp_<1.6&&p.every((x,i)=>Math.abs(q[i]-sp_*x)<=.4*sp_*x+.07);
   rec('muzik|r:'+r.lvl,`Ritim tekrarı, seviye ${r.lvl+1}`,ok);
   later(()=>{if(ok){chime(true);star();say(P.rtOk);msg('Harika! Ritmi tuttun.');if(r.lvl<RT.length-1)later(()=>{r.lvl++;render(true);say(P.rtLevel);msg(P.rtLevel)},1800)}else{chime(false);say(P.rtAgain);msg(P.rtAgain,1);r.taps=[];later(()=>render(true),1400)}},350)}},
 pkMode(b){const g=G.pk||(G.pk={});g.m=b.dataset.v;g.q=null;render(true);if(g.m==='soru'){pkNew(g);render(true);later(()=>say(P.pitchReady,500,G.pk.q.s,400,()=>G.pk.q.play()),50)}},
 pkPlay(){ac();const q=G.pk.q;if(q.id==='pp')say(q.s,400,q.play);else q.play()},
 pkNext(){const g=G.pk;pkNew(g);render(true);say(g.q.s,400,()=>g.q.play())},
 pkAns(b){const g=G.pk,q=g.q,v=+b.dataset.v;if(q.done)return;const ok=v===q.ans;if(!q.miss)rec('muzik|'+q.id,q.lab,ok);
  if(ok){q.done=true;chime(true);star();render(true);say(q.okS);later(()=>{if(G.pk===g&&g.q===q)A.pkNext()},3200)}
  else{q.miss=1;shake(b);chime(false);say(P.listenAgain,300,()=>q.id==='pp'?A.pkPlay():q.play())}},
 tpMode(b){const g=G.tp||(G.tp={});g.m=b.dataset.v;g.q=null;render(true);if(g.m==='soru'){tpNew(g);render(true);later(()=>say(P.pitchReady,500,G.tp.q.s,400,()=>G.tp.q.play()),50)}},
 tpPlay(){ac();const q=G.tp.q;if(q.id==='tt')say(q.s,400,q.play);else q.play()},
 tpNext(){const g=G.tp;tpNew(g);render(true);say(g.q.s,400,()=>g.q.play())},
 tpAns(b){const g=G.tp,q=g.q,v=+b.dataset.v;if(q.done)return;const ok=v===q.ans;if(!q.miss)rec('muzik|'+q.id,q.lab,ok);
  if(ok){q.done=true;chime(true);star();render(true);say(q.okS);later(()=>{if(G.tp===g&&g.q===q)A.tpNext()},3600)}
  else{q.miss=1;shake(b);chime(false);say(P.listenAgain,300,()=>q.id==='tt'?A.tpPlay():q.play())}},
 teach(b){ac();const v=b.dataset.v,c=ac(),t=c?c.currentTime+.05:0;
  if(v==='ince')say(P.inceT,()=>{bird(ac().currentTime+.05);mlater(()=>motif(1),2400)});
  else if(v==='kalin')say(P.kalinT,()=>{bear(ac().currentTime+.05);mlater(()=>motif(0),2000)});
  else if(v==='davul'||v==='zil')say(P.insPitch,()=>{snd(v==='davul'?'davul':'ucgenzil')});
  else if(v==='hizli')say(P.hizliT,()=>tune(1));else if(v==='yavas')say(P.yavasT,()=>tune(0));
  else if(v==='sarki')say(P.ayniSarki,()=>{const d=tune(1);mlater(()=>tune(0),d*1000+900)});
  else if(v==='sarkiH')tune(1);else if(v==='sarkiY')tune(0);else if(v==='davulH')tune(1,1);else if(v==='davulY')tune(0,1)},
 ladder(b){ac();const up=b.dataset.v==='1';say(up?P.ladderUp:P.ladderDown,()=>{const c=ac();if(!c||!S.snd)return;const t0=c.currentTime+.1,ord=XN.map((_,i)=>i);if(!up)ord.reverse();ord.forEach((n,j)=>{H.wood(t0+j*.42,F(XN[n][0]));mlater(()=>{const e=document.querySelectorAll('#lad .xb')[n];if(e){e.classList.add('on');later(()=>e.classList.remove('on'),380)}},100+j*420)})})},
 xySong(b){G.rec=null;G.xy={song:+b.dataset.v,i:0,mode:'dinle'};render(true);if(G.xy.song>=0)say(P.xyListen)},
 xyMode(b){const x=G.xy;x.mode=b.dataset.v;x.i=0;x.del=0;render(true);if(x.mode==='cal')say(P.xyYou)},
 xyPlay(){ac();const x=G.xy,sg=allSongs()[x.song];if(!sg)return;x.play=S.snd?1:0;render(true);const bars=document.querySelectorAll('#xy button'),dots=document.querySelectorAll('#songd span');dots.forEach(d=>d.classList.remove('done'));
  const d=playSong(sg,(i,n)=>{const e=bars[n];if(e){e.classList.add('hit');later(()=>e.classList.remove('hit'),220)}if(dots[i])dots[i].classList.add('done')});if(d)mlater(()=>{x.play=0;if(G.xy===x&&$('#xy'))render(true);chime(true)},d*1000+600)},
 musStop(){stopSay()},
 xy(b){ac();const i=+b.dataset.v;if(S.snd){const c=ac();if(c)H.wood(c.currentTime+.02,F(XN[i][0]))}b.classList.add('hit');later(()=>b.classList.remove('hit'),150);
  const rc=G.rec;if(rc&&rc.state==='on'){const now=performance.now();if(rc.s.length){const prev=rc.s[rc.s.length-1];prev[1]=Math.max(.5,Math.min(4,Math.round((now-rc.t)/600*2)/2))}rc.s.push([i,2]);rc.t=now;const m=$('.recbar b');if(m)m.textContent=`Kayıt sürüyor: ${rc.s.length} nota`;const sb=$('[data-act=recStop]');if(sb)sb.disabled=rc.s.length<2;return}
  const x=G.xy;if(!x||x.song<0||x.mode!=='cal')return;const sg=allSongs()[x.song];if(x.i<sg.s.length&&sg.s[x.i][0]===i){x.i++;if(x.i>=sg.s.length){render(true);chime(true);star();later(()=>say(P.xyDone),700)}else{const cur=$('#xy .next');if(cur)cur.classList.remove('next');const nb=document.querySelectorAll('#xy button')[sg.s[x.i][0]];if(nb)nb.classList.add('next');const dt=document.querySelectorAll('#songd span')[x.i-1];if(dt)dt.classList.add('done')}}},
 recOpen(){G.rec={state:'idle',s:[]};G.xy={song:-1,i:0,mode:'cal'};render(true)},
 recStart(){ac();G.rec={state:'on',s:[],t:0};render(true);say(P.recStart)},
 recStop(){const rc=G.rec;if(!rc||rc.s.length<2)return;rc.state='name';rc.name='';render(true);const e=$('#rname');if(e)e.focus()},
 recSave(){const rc=G.rec;if(!rc)return;const e=$('#rname');const n=(e&&e.value.trim())||`Benim şarkım ${store.songs.length+1}`;store.songs.push({n:n.slice(0,24),bpm:100,s:rc.s});save();G.rec=null;G.xy={song:SONGS.length+store.songs.length-1,i:0,mode:'dinle'};render(true);chime(true);say(P.recSaved)},
 recCancel(){G.rec=null;render(true)},
 recDel(b){const x=G.xy;if(!x.del){x.del=1;render(true);return}store.songs.splice(+b.dataset.v,1);save();G.xy={song:-1,i:0,mode:'cal'};render(true)},
 bStart(b){ac();b.disabled=true;const t0=performance.now(),ph=[P.timerStart,P.timer2,P.timer3,P.timer4];let lastPh=-1;say(ph[0]);
  const tick=()=>{const el=(performance.now()-t0)/1000,left=Math.max(0,120-el),r=$('#bring'),tx=$('#btime'),pe=$('#bphase');if(!r)return;
   r.setAttribute('stroke-dashoffset',(314.16*(1-el/120)).toFixed(1));tx.textContent=`${Math.floor(left/60)}:${String(Math.floor(left%60)).padStart(2,'0')}`;
   const p=Math.min(3,Math.floor(el/30));if(p!==lastPh){lastPh=p;pe.textContent=['Üstteki dişler','Alttaki dişler','İç yüzler','Çiğneme yüzleri ve dil'][p];if(p>0){chime(true);say(ph[p])}}
   if(el>=120){pe.textContent='Bitti! Dişlerin pırıl pırıl.';chime(true);star();say(P.timerEnd);const x=$('[data-act=bStart]');if(x){x.disabled=false;x.textContent='Yeniden başlat'}return}
   if(Math.floor(el)%2===0&&S.snd){const c=ac();if(c&&!busy())osc(880,c.currentTime+.01,.05,'sine',.03)}
   later(tick,500)};tick()},
 /* profil */
 kidSel(b){store.cur=b.dataset.v;save();G.ed=null;G.kac=G.bas=G.fnd=G.cq=G.sf=G.fd=G.die=null;topbar();render(true)},
 kidProg(b){store.cur=b.dataset.v;save();G.tbl=0;G.rst=0;topbar();if(location.hash==='#ilerleme')render(true);else location.hash='#ilerleme'},
 kidNew(){G.ed={id:null,name:'',av:rnd(AV.length),lvl:3,auto:true,ph:''};render(true);const f=$('#kform');if(f)f.scrollIntoView({block:'start'});const e=$('#kname');if(e)e.focus()},
 kidEd(b){const k=store.kids.find(x=>x.id===b.dataset.v);if(!k)return;G.ed={id:k.id,name:k.name,av:k.av,lvl:k.lvl,auto:k.auto,ph:okPh(k.ph)?k.ph:''};render(true);const f=$('#kform');if(f)f.scrollIntoView({block:'start'})},
 edAv(b){G.ed.av=+b.dataset.v;G.ed.ph='';render(true)},phDel(){G.ed.ph='';G.ed.phErr='';render(true)},skipSetup(){store.setup=1;G.ed=null;save();render(false)},edLv(b){G.ed.lvl=+b.dataset.v;render(true)},edAuto(){G.ed.auto=!G.ed.auto;render(true)},
 kidSave(){const ed=G.ed,e=$('#kname');const name=((e&&e.value)||ed.name||'').trim().slice(0,20)||(ed.first?'Misafir':'Çocuk '+(store.kids.length+(ed.id?0:1)));const first=ed.first;
  let k=store.kids.find(x=>x.id===ed.id);if(!k){k=newKid(name,ed.av,ed.lvl,0);store.kids.push(k)}
  if(k.lvl!==ed.lvl||!ed.auto)k.ad={};Object.assign(k,{name,av:ed.av,lvl:ed.lvl,auto:ed.auto});if(okPh(ed.ph))k.ph=ed.ph;else delete k.ph;store.cur=k.id;store.setup=1;G.ed=null;G.kac=G.bas=G.fnd=G.cq=G.sf=G.fd=G.die=null;save();topbar();if(first){window.scrollTo(0,0);render(false)}else render(true);chime(true)},
 kidCancel(){G.ed=null;render(true)},
 kidDel(b){if(b.dataset.v==='1'){G.ed.del=1;render(true);return}store.kids=store.kids.filter(x=>x.id!==G.ed.id);if(!store.kids.some(x=>x.id===store.cur))store.cur=store.kids[0].id;G.ed=null;save();topbar();render(true)},
 kidReset(b){const v=b.dataset.v;if(v==='1'){G.rst=1;render(true);return}if(v==='2'){const k=K();Object.assign(k,{it:{},days:{},tot:{},rc:{},ad:{}});save();topbar()}G.rst=0;render(true)},
 tblTog(){G.tbl=!G.tbl;render(true)},
 tkStart(){ac();const ok=tkBegin(dueList().map(x=>x[0]));render(true);if(ok)qSpeak('tekrar',P.tekrarIntro);else say(P.tekrarNone)},
 tkOne(b){ac();const key=b.dataset.v;if(canQ(key)){const rest=dueList().map(x=>x[0]).filter(x=>x!==key);tkBegin([key,...rest]);if(location.hash==='#tekrar')render(true);else location.hash='#tekrar';later(()=>qSpeak('tekrar',P.tekrarIntro),300)}else tkNav(key)},
 /* yarışma */
 qStart(b){ac();const a=b.dataset.a,z=QZ[a];Object.assign(z,{mode:b.dataset.v,i:0,sc:[0,0],hist:[],seen:new Set()});qNew(a);render(true);qSpeak(a,P.qStart)},
 qReset(b){QZ[b.dataset.a].mode=null;render(true)},
 qSay(b){ac();qSpeak(b.dataset.a)},
 qAns(b){const a=b.dataset.a,z=QZ[a],q=z.q;if(z.ans!==null)return;let v=b.dataset.v;if(typeof q.ans==='number')v=+v;z.ans=v;const ok=v===q.ans;if(z.mode!=='takim')rec(q.key,q.lab,ok);
  if(ok){z.sc[z.mode==='takim'?z.i%2:0]++;chime(true);star()}else chime(false);z.hist.push(ok);render(true);say(ok?(q.okS||P.dogru):P.qWrong)},
 qNext(b){const a=b.dataset.a,z=QZ[a];z.i++;if(a==='tekrar'){if(z.i<z.list.length){tkLoad(z);render(true);qSpeak(a)}else{render(true);say(P.tekrarEnd)}return}if(z.i<10){qNew(a);render(true);qSpeak(a)}else{render(true);const [x,y]=z.sc;say(z.mode==='tek'?(x>=9?P.qGold:x>=6?P.qSilver:P.qBronze):(x>y?P.qRedWin:y>x?P.qBlueWin:P.qTie))}}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const n=b.dataset.act,f=A[n];if(n!=='drum')musStop();if(/^(teach|ladder|inst|xyPlay|xySong|xyMode|recOpen|recStart)$/.test(n))stopSay();if(f)f(b)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){musStop();stopSay()}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('g[data-act]')){e.preventDefault();A[e.target.dataset.act](e.target)}});
/* v4: matematik eylemleri */
const arG=op=>{const k=op==='+'?'adl':'sbl';return G[k]||(G[k]={m:'ogren',i:0,s:0})};
Object.assign(A,{
 setRng(b){K().rng=+b.dataset.v;save();G.kac=null;render(true);say(P.rngSet(+b.dataset.v))},
 setArng(b){K().arng=+b.dataset.v;save();G.ar=null;['adl','sbl'].forEach(k=>{if(G[k]){G[k].i=0;G[k].s=0}});render(true)},
 setQop(b){K().qop=+b.dataset.v;save();render(true)},
 arMode(b){const op=b.dataset.o,g=arG(op);g.m=b.dataset.v;stopSay();if(g.m==='uygula'){G.ar=null;render(true);A.sayAr()}else{g.s=0;render(true);A.arSay(b)}},
 arStep(b){const op=b.dataset.o,g=arG(op),L=arList(op),[x,y]=L[g.i]||L[0],st=arSteps(op,x,y),d=+b.dataset.v;
  g.s=Math.max(0,Math.min(st.length-1,g.s+d));render(true);A.arSay(b);if(d>0&&g.s===st.length-1){chime(true);star()}},
 arNext(b){const op=b.dataset.o,g=arG(op),L=arList(op);g.i=(g.i+1)%L.length;g.s=0;render(true);A.arSay(b)},
 arSay(b){const op=b.dataset.o,g=arG(op),L=arList(op),[x,y]=L[g.i]||L[0],st=arSteps(op,x,y),cs=3;
  if(g.s!==cs){say(st[g.s]);return}
  const objs=[...document.querySelectorAll('#arl .obj:not(.gone)')],it=[st[g.s],250];
  objs.forEach(e=>{e.classList.remove('done');const bd=e.querySelector('.badge');if(bd)bd.textContent=''});
  objs.forEach((e,i)=>it.push(()=>{e.classList.add('done');const bd=e.querySelector('.badge');if(bd)bd.textContent=i+1},W(i+1),120));
  say(it)},
 arAns(b){const op=b.dataset.o,g=arG(op),L=arList(op),[x,y]=L[g.i]||L[0],ans=op==='+'?x+y:x-y,v=+b.dataset.v;if(!g.q||g.q.ok)return;
  if(v===ans){g.q.ok=true;chime(true);star();render(true);say(op==='+'?P.bYesA(ans):P.bYesS(ans))}else{shake(b);chime(false);say(P.sayAgain,P.dokSay(CNT[0]));msg(P.sayAgain+' '+P.dokSay(CNT[0]),1)}},
 sayAr(){if(G.ar)say(G.ar.t)},
 newAr(){const op=G.ar?G.ar.op:'+';newAr(op);render(true);say(G.ar.t)},
 ansAr(b){const q=G.ar,v=+b.dataset.v;if(!q||q.done)return;const ok=v===q.ans;
  if(!q.miss)rec(q.key,q.lab,ok);if(!ok)q.miss=1;
  if(ok){q.done=true;chime(true);star();render(true);say(q.okS);msg(`Aferin! ${q.a} ${SGN[q.op]} ${q.b} = ${q.ans}`);later(()=>{if(G.ar===q){newAr(q.op);render(true);say(G.ar.t)}},3600)}
  else{shake(b);chime(false);{const ob=q.c==='k'?TOPO:CNT[0];say(P.sayAgain,P.dokSay(ob));msg(P.sayAgain+' '+P.dokSay(ob),1)}}}
});
/* v4: sanat eylemleri */
const popS=()=>{if(!S.snd)return;const c=ac();if(c)osc(560+rnd(240),c.currentTime+.01,.09,'sine',.05)};
const pressIn=(b,sel)=>{const g=b.closest(sel);if(g)g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))};
Object.assign(A,{
 setPg(b){G.pg=+b.dataset.v;render(true);say(SANP[G.pg].s)},
 pcol(b){G.pc=b.dataset.v;pressIn(b,'.pal2');say(b.dataset.t)},
 setCat(b){G.pgc=b.dataset.v;const i=SANP.findIndex(p=>p.g===G.pgc);if(i>=0)G.pg=i;render(true);say(SANP[G.pg].s)},
 csize(b){G.cw=+b.dataset.v;pressIn(b,'.sizes')},
 cUndo(){const pg=SANP[G.pg||0],L=CS()[pg.k];if(L&&L.length){L.pop();cRedraw();cThumb(pg.k)}},
 pgClear(){const pg=SANP[G.pg||0];CS()[pg.k]=[];cRedraw();cThumb(pg.k);msg('')},
 pgDone(){const pg=SANP[G.pg||0],L=CS()[pg.k]||[],sig=pg.k+L.length;if(!L.length){say(P.paintEmpty);msg('Önce bir renk seç, sonra parmağınla boya.',1);return}
  chime(true);if(G.pgd!==sig){G.pgd=sig;star()}say(P.paintOk);msg('Çok güzel boyadın!')},
 pcolor(b){PT.color=b.dataset.v;pressIn(b,'.pal2');say(b.dataset.t)},
 psize(b){PT.size=+b.dataset.v;pressIn(b,'.sizes')},
 pUndo(){PT.sets[PT.mode].pop();pRedraw()},
 pClear(){PT.sets[PT.mode]=[];pRedraw();msg('')},
 pDone(){const n=PT.sets[PT.mode].length,sig=PT.mode+n;if(!n){say(P.drawEmpty);msg('Önce parmağınla çiz.',1);return}chime(true);if(PT.sig!==sig){PT.sig=sig;star()}say(P.artOk);msg('Harika bir resim!')},
 idea(){const t=pick(IDEAS);say(t);msg(t)},
 goPaint(b){const i=PIDX(b.dataset.v);if(i<0)return;S.tab.sanat='boya';G.pg=i;G.pgc=SANP[i].g;ac();location.hash='#sanat';setTimeout(()=>say(SANP[i].s),450)}
});
/* v5: geri düğmesi */
Object.assign(A,{back(){const h=location.hash.slice(1);let t;while(NAV.length&&(t=NAV.pop())===h);if(t===undefined||t===h)t=parentOf(h);if(t===h)return;navB=true;stopSay();location.hash=t?'#'+t:''}});
/* ---------- v7: okuma bilmeyen çocuklar için ---------- */
/* 1) yazılı düğmelere tanıdık simgeler */
const BIC={
 spk:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
 nx:'<path d="M5 12h13M13 6l6 6-6 6"/>',
 pv:'<path d="M19 12H6M11 6l-6 6 6 6"/>',
 nw:'<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>',
 er:'<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
 und:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
 ok:'<path d="M4 12.5l5 5L20 6"/>',
 eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
 dur:'<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>',
 play:'<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
 die:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
 mix:'<path d="M4 12h16l-1.5 6a3 3 0 0 1-3 2.3h-7a3 3 0 0 1-3-2.3z"/><path d="M14 12l5-8"/>'
};
const BRULE=[[/^(Durdur|Stop)$/,'dur'],[/^Geri al$/,'und'],[/dinle$/i,'spk'],[/^(Sil|Temizle)$/,'er'],[/^Bitti$/,'ok'],[/^(Göster|Yeni noktalar)$/,'eye'],[/^Zarı at$/,'die'],[/^Karıştır$/,'mix'],
 [/^(Başla|Başlat|Şarkıyı çal|Nasıl yazılır\?|Nasıl çizilir\?|Nasıl\?|2\. Deneyelim!)$/,'play'],
 [/^(Yeni soru|Yeni resim|Başka örnek|Yeniden dene|Yeniden oyna|Baştan başla)$/,'nw'],
 [/^(Sonraki|İleri$|Hazırım|Şimdi oyuna geç)/,'nx'],[/^(Önceki|Geri$)/,'pv'],[/^Listen/,'spk'],[/^Show me$/,'play']];
function decorate(){document.querySelectorAll('#app button').forEach(b=>{if(b.querySelector('svg,img'))return;const t=b.textContent.trim();
 for(const [re,k] of BRULE)if(re.test(t)){b.insertAdjacentHTML('afterbegin',`<svg class="bic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${BIC[k]}</svg>`);break}})}

/* 2) her bölüm ve sekme açılınca ne yapılacağını sesli söyle */
const $a=s=>document.querySelector('#app '+s);
const callBtn=sel=>{const b=$a(sel);return b?[()=>A[b.dataset.act](b)]:[]};
const quizI=()=>{const b=$a('[data-act=qSay]');if(b)return [()=>A.qSay(b)];return $a('[data-act=qStart]')?[P.quizIns]:[]};
function stepI(k){const e=STEPX(k),st=S.exp[k]||{s:0,p:null},s=st.s,r=[e.steps[s]];
 if(e.pi!==undefined&&s===e.pi-1)r.push(400,e.pq,300,P.predAsk);
 if(e.pi!==undefined&&s===e.pi&&st.p!==null&&st.p!==undefined)r.push(300,st.p===e.pa?P.predOk:P.predNo);
 return r}
function deneyI(k){const e=EXP[k];if(e.type==='step')return stepI(k);const st=G.sort[k];if(st&&st.run)return [];return [e.q,300,P.sortTap]}
const learnOrQ=(g,a,b)=>g&&g.m==='soru'&&g.q?[()=>say(g.q.s,400,()=>g.q.play())]:[a,300,b,300,P.teachTap];
const INTRO={
 'sayilar:ogren':()=>[Wc(S.n),300,P.dokSay(CNT[(S.n-1)%CNT.length])],
 'sayilar:yaz':()=>[P.yazR,300,P.digT(S.wn)],
 'sayilar:kac':()=>G.kac?[P.kac(CNT[G.kac.o]),300,P.kacHint]:[],
 'sayilar:bakis':()=>[P.dieIns,300,P.dieGo],
 'sayilar:topla':()=>callBtn('[data-act=arSay],[data-act=sayAr]'),
 'sayilar:cikar':()=>callBtn('[data-act=arSay],[data-act=sayAr]'),
 'sesler:ogren':()=>[P.vow(VOW[S.vow]),300,P.vowTap],
 'sesler:bas':()=>G.bas?[P.basQ(G.bas.w)]:[],
 'sesler:yaz':()=>[P.yazV(VOW[S.wv].v)],
 'renkler:ogren':()=>[P.col(COLS[S.col])],
 'renkler:bul':()=>G.fnd?[P.balQ(COLS[G.fnd.t])]:[],
 'renkler:karistir':()=>[P.mixIns],
 'renkler:olur':()=>G.cq?[P.mixQ(G.cq.q)]:[],
 'sekiller:ogren':()=>[P.shp(SH[S.shp])],
 'sekiller:ciz':()=>[FREE?P.free:P.ciz(SH[S.wsh])],
 'sekiller:bul':()=>G.sf?[P.shpQ(SH[G.sf.t])]:[],
 'hareket:ogren':()=>[P.besIntro],
 'hareket:beslenme':()=>{const f=G.fd;if(!f||f.i>=f.o.length)return [];const it=FD(f.o[f.i]);return [f.three?P.food3(it):P.food(it),300,f.three?P.fq3:P.fq2]},
 'hareket:el':()=>stepI('el-yikama'),'hareket:dis':()=>stepI('dis'),'hareket:tuvalet':()=>stepI('tuvalet'),
 'hareket:oyun':()=>G.mv!=null?[P.move(MOVES[G.mv])]:[P.moveIns],
 'muzik:calgi':()=>[P.calgiIns],
 'muzik:ince':()=>learnOrQ(G.pk,P.inceT,P.kalinT),
 'muzik:hiz':()=>learnOrQ(G.tp,P.hizliT,P.yavasT),
 'muzik:ritim':()=>[P.rtIns],
 'muzik:ksilofon':()=>{const x=G.xy;if(G.rec)return [];if(!x||!(x.song>=0))return [P.xyFree];return [x.mode==='cal'?P.xyYou:P.xyWatch]},
 'sanat:boya':()=>[P.boyaIns,300,SANP[G.pg|0].s],
 'sanat:resim':()=>[P.resimIns],'sanat:ayna':()=>[P.aynaIns],'sanat:etkinlik':()=>[P.etkIns],
 'deneyler:':()=>[P.denList],
 'bilim:':quizI,
 'tekrar:':()=>{const b=$a('[data-act=qSay]');if(b)return [()=>A.qSay(b)];return $a('[data-act=tkStart]')?[P.tekrarIntro]:[P.tekrarNone]}
};
function autoSay(sec){if(!S.snd)return;const h=location.hash.slice(1);if($a('.welcome'))return;
 const tb=$a('.tabs button[aria-pressed=true]'),t=tb?tb.dataset.v:'',dk=h.startsWith('deney-')&&EXP[h.slice(6)]?h.slice(6):null;
 const f=dk?()=>deneyI(dk):(EM()&&h==='sesler'&&ABCI[t])||INTRO[h+':'+t]||(t==='yarisma'?quizI:null);
 let items=[];try{items=f?f():[]}catch(e){items=[]}
 if(sec){if(!h)items=[P.home];else{const nm=dk?EXP[dk].t:SECN[h];if(nm)items=[nm,350,...items]}}
 if(items.length)say(...items)}
addEventListener('hashchange',()=>setTimeout(()=>autoSay(true),30));

/* 3) eylemler: eksik konuşmaları tamamla */
{const o={...A};
 A.tab=b=>{o.tab(b);autoSay(false)};
 A.setN=b=>{S.n=+b.dataset.v;render(true);say(Wc(S.n),...enS(W(S.n)),300,P.dokSay(CNT[(S.n-1)%CNT.length]))};
 A.sayN=()=>{ac();say(Wc(S.n),...enS(W(S.n)),300,P.dokSay(CNT[(S.n-1)%CNT.length]))};
 A.sayKac=()=>{if(G.kac)say(P.kac(CNT[G.kac.o]),300,P.kacHint)};
 A.arMode=b=>{o.arMode(b);if(b.dataset.v!=='uygula'){const x=$a('[data-act=arSay]');if(x)A.arSay(x)}};
 A.pkMode=b=>{o.pkMode(b);if(b.dataset.v==='ogren')say(P.inceT,300,P.kalinT,300,P.teachTap)};
 A.tpMode=b=>{o.tpMode(b);if(b.dataset.v==='ogren')say(P.hizliT,300,P.yavasT,300,P.teachTap)};
 A.foodReset=b=>{o.foodReset(b);autoSay(false)};
 A.pot=b=>{o.pot(b);const m=G.mix;if(m&&m.length===2&&!G.mixRes)say(PN(b.dataset.v).n,300,()=>A.mix())};
 A.sstep=b=>{o.sstep(b);say(...stepI(b.dataset.k))};
 A.sreset=b=>{o.sreset(b);say(...stepI(b.dataset.k))};
 A.spred=b=>{o.spred(b);const e=STEPX(b.dataset.k);say(e.po[+b.dataset.v])};
 A.pred=b=>{o.pred(b);say(EXP[b.dataset.k].a[+b.dataset.v])};
 A.again=b=>{o.again(b);const e=EXP[b.dataset.k];say(e.q,300,P.sortTap)};
 A.run=b=>{o.run(b);const e=EXP[b.dataset.k],r=[P.lookRes,700];e.items.forEach(([,nm,x])=>r.push(`${nm}: ${e.res[x]}`,350));say(...r)};
}
/* ---------- v8: yeni bölümlerin eylemleri, açılış yönergeleri ---------- */
Object.assign(S.tab,{kavram:'ogren',ben:'vucut',dunya:'mevsim',guven:'trafik',zeka:'hafiza'});
Object.assign(SECN,{kavram:'Kavramlar',ben:'Ben ve çevrem',dunya:'Dünyamız',guven:'Güvenlik',zeka:'Dikkat oyunları'});
const KN=k=>KON.find(x=>x.k===k),BD=k=>BODY.find(x=>x[0]===k);
const dateSay=(d=new Date())=>[P.bugun,150,NW2(d.getDate()),150,AYAD[d.getMonth()],150,GUNAD[d.getDay()]];
const HFN=v=>v===-2?'Hepsi':v===-1?'Dinozorlar':YASAM[v][1];
function siren(i){const c=ac();if(!c||!S.snd)return;const t=c.currentTime+.05;
 if(i===0)for(let k=0;k<6;k++)osc(k%2?770:960,t+k*.42,.4,'triangle',.16);
 else if(i===1)for(let k=0;k<2;k++)osc(600,t+k*1.3,1.25,'triangle',.16,1250,.25);
 else for(let k=0;k<14;k++)osc(k%2?1500:700,t+k*.17,.16,'triangle',.14,k%2?700:1500)}
function clapS(){const c=ac();if(!c||!S.snd)return;const t=c.currentTime+.02;nz(t,.09,'bandpass',1400,.7,1.2);nz(t+.012,.07,'bandpass',2400,.4,1.5)}
const nbSet=cls=>()=>{const n=$('#nb');if(n){n.classList.remove('in','out');void n.offsetWidth;n.classList.add(cls)}};
Object.assign(A,{
 /* ortak resimli soru */
 pgSay(b){ac();const g=G.p8&&G.p8[b.dataset.g];if(g&&g.q)say(...pgS(g.q))},
 pgNew(b){const k=b.dataset.g;pgNew(k);G.clp=0;render(true);const g=G.p8[k];if(g&&g.q)say(...pgS(g.q))},
 pgAns(b){const key=b.dataset.g,g=G.p8&&G.p8[key];if(!g||g.done||!g.q)return;const q=g.q,v=b.dataset.v,V=typeof q.ans==='number'?+v:v;
  const ok=V===q.ans||(q.alt||[]).includes(V),o=q.opts.find(x=>String(x.v)===v);
  if(g.first&&q.key)rec(q.key,q.lab,ok);g.first=false;
  if(ok){g.done=true;g.pick=v;g.okT=V!==q.ans?P.feelOther:null;chime(true);star();render(true);say(...(q.pre?[q.pre,350]:[]),g.okT||q.okS||P.dogru)}
  else{if(!g.wrong.includes(v))g.wrong.push(v);chime(false);render(true);say(...(o&&o.n?[o.n,300]:[]),P.again,400,q.s)}},
 /* kavramlar */
 zitNav(b){S.zi=Math.max(0,Math.min(ZIT.length-1,(S.zi|0)+ +b.dataset.v));render(true);const z=ZIT[S.zi];say(z[2],400,z[3],...enS(z[0],z[1]))},
 zitGo(b){S.zi=+b.dataset.v;render(true);const z=ZIT[S.zi];say(z[2],400,z[3],...enS(z[0],z[1]))},
 konMode(b){const g=G.kn;g.m=b.dataset.v;g.cmd=null;g.done=false;g.wrong=0;render(true);say(g.m==='ogren'?P.konIns:KN(g.cmd).c)},
 konTap(b){const g=G.kn,v=b.dataset.v;if(g.m==='ogren'){g.pos=v;render(true);say(KN(v).s,...enS(KN(v).s));return}if(g.done)return;g.pos=v;
  if(v===g.cmd){g.done=true;chime(true);star();render(true);say(P.dogru,300,KN(v).s)}else{g.wrong=1;chime(false);render(true);say(KN(v).s,300,P.konNo,300,KN(g.cmd).c)}},
 konSay(){const g=G.kn;if(g&&g.cmd)say(KN(g.cmd).c)},
 konNext(){const g=G.kn,old=g.cmd,set=konSet();let c;do{c=pick(set).k}while(set.length>1&&c===old);g.cmd=c;g.done=false;g.wrong=0;render(true);say(KN(c).c)},
 srlTap(b){const g=G.sr,s=+b.dataset.v,exp=g.tp==='b'?g.n-1-g.placed.length:g.placed.length;
  if(s===exp){g.placed.push(s);g.bad=-1;render(true);if(g.placed.length===g.n){chime(true);star();say(W(g.n),300,P.srlOk)}else say(W(g.placed.length))}
  else{g.bad=s;chime(false);render(true);g.bad=-1;say(g.tp==='k'?P.srlNo:g.tp==='u'?P.srlNoU:P.srlNoB)}},
 srlSay(){const g=G.sr;say(g.tp==='k'?P.srlK:g.tp==='u'?P.srlU:P.srlB)},
 srlNew(){G.sr=srlNew();render(true);A.srlSay()},
 /* ben ve çevrem */
 bodyMode(b){const g=G.bd;g.m=b.dataset.v;g.q=null;g.hl=null;g.done=false;g.wrong=0;render(true);say(g.m==='ogren'?P.bodyIns:P.bodyQ(BD(g.q)[1]))},
 bodyTap(b){const g=G.bd,v=b.dataset.v,x=BD(v);if(g.m==='ogren'){g.hl=v;render(true);say(x[3],...enS(x[1]));return}if(g.done)return;g.hl=v;
  if(v===g.q){g.done=true;chime(true);star();rec('ben|b:'+v,`Vücudum: ${low(x[1])}`,!g.wrong);render(true);say(P.bodyOk(x[1]))}else{if(!g.wrong)rec('ben|b:'+g.q,`Vücudum: ${low(BD(g.q)[1])}`,false);g.wrong=1;chime(false);render(true);say(x[1],300,P.again,300,P.bodyQ(BD(g.q)[1]))}},
 bodySay(){const g=G.bd;if(g&&g.q)say(P.bodyQ(BD(g.q)[1]))},
 bodyNext(){const g=G.bd,old=g.q;let q;do{q=pick(BODY)[0]}while(q===old);g.q=q;g.hl=null;g.done=false;g.wrong=0;render(true);say(P.bodyQ(BD(q)[1]))},
 nefes(){ac();const r=[P.nefes,300];for(let i=0;i<3;i++)r.push(nbSet('in'),P.nefesAl,2600,nbSet('out'),P.nefesVer,2600);r.push(P.nefesSon);say(...r)},
 /* dünyamız */
 havaSet(b){const k=K(),i=+b.dataset.v;k.hava=k.hava||{};k.hava[today()]=i;const ks=Object.keys(k.hava).sort();while(ks.length>40)delete k.hava[ks.shift()];save();chime(true);render(true);say(P.havaKay(HAVA[i][1]))},
 hfSet(b){S.hf=+b.dataset.v;render(true);say(HFN(S.hf))},
 hgSet(b){S.hg=b.dataset.v;render(true);const g=G.p8[S.hg==='s'?'dunya:s':'dunya:y'];if(g&&g.q)say(...pgS(g.q))},
 bugun(){ac();say(...dateSay())},
 ndOpen(b){const i=+b.dataset.v;S.nd=S.nd===i?-1:i;render(true);if(S.nd===i)say(NEDEN[i][1],400,NEDEN[i][2]);else stopSay()},
 /* güvenlik */
 tlNext(){S.tl=[2,0,1][S.tl|0];render(true);say(ISIK[S.tl][2])},
 ylNext(){S.yl=1-(S.yl|0);render(true);say(YAYAI[S.yl][0])},
 siren(b){const i=+b.dataset.v;say(()=>siren(i),2700,ACILT[i][2])},
 dial(b){const v=b.dataset.v;let d=S.dial||'';
  if(v==='x'){S.dial=d.slice(0,-1);render(true);return}
  if(v==='c'){if(d==='112'){chime(true);star();S.dial='';render(true);msg('112 Acil Çağrı Merkezi (oyun)');say(P.acil112)}else{S.dial='';render(true);msg('1 1 2',1);say(P.acilNo)}return}
  S.dial=(d+v).slice(-6);render(true);say(W(+v))},
 /* dikkat */
 mmTap(b){const g=G.mm,i=+b.dataset.v,k=g.cards[i];if(g.lock||g.open.includes(i)||g.got.includes(k))return;ac();g.open.push(i);
  if(g.open.length<2){render(true);say(ICNM[k]);return}
  g.moves++;const [a,c]=g.open;
  if(g.cards[a]===g.cards[c]){g.got.push(k);g.open=[];render(true);chime(true);if(g.got.length*2===g.cards.length){star();say(ICNM[k],400,P.hafizaOk)}else say(ICNM[k])}
  else{g.lock=true;render(true);say(ICNM[k]);setTimeout(()=>{if(G.mm!==g)return;g.open=[];g.lock=false;if(location.hash==='#zeka')render(true)},1400)}},
 mmNew(){G.mm=mmNew();render(true);say(P.hafizaIns)},
 sqTap(b){const g=G.sq,i=+b.dataset.v,exp=g.placed.length;
  if(i===exp){g.placed.push(i);render(true);if(g.placed.length===g.s.k.length){chime(true);star();say(g.s.t[i],400,P.siraOk)}else say(g.s.t[i])}
  else{g.bad=i;chime(false);render(true);g.bad=-1;say(P.siraNo)}},
 sqSay(){say(P.siraIns)},
 sqNew(){G.sq=sqNew();render(true);say(P.siraIns)},
 /* matematik: geri sayma */
 gsTap(b){const g=G.gs,n=+b.dataset.v;if(!g||g.fly)return;
  if(n===g.next){g.next--;if(n===0){g.fly=true;chime(true);star();render(true);say(W(0),300,P.geriKalk)}else{render(true);say(W(n))}}
  else if(n>g.next)say(W(n));else{chime(false);say(P.geriNo)}},
 gsAuto(){const g=G.gs;if(!g)return;g.next=g.top;g.fly=false;render(true);const r=[];for(let n=g.top;n>=0;n--){r.push(W(n),()=>{g.next=n-1;if(n===0){g.fly=true;chime(true)}render(true)},250)}r.push(P.geriKalk);say(...r)},
 gsReset(){G.gs=null;render(true);say(P.geriIns)},
 /* Türkçe */
 clap(){clapS();G.clp=(G.clp|0)+1;const e=$('#clapn');if(e)e.textContent='●'.repeat(Math.min(6,G.clp))},
 hcSay(){const g=G.p8&&G.p8['sesler:h'];if(!g||!g.q)return;G.clp=0;const e=$('#clapn');if(e)e.textContent='';say(g.q.s)},
 czSet(b){S.cz=+b.dataset.v;render(true);say(CIZ[S.cz][2])},
 stSet(b){S.sti=+b.dataset.v;G.stn=0;if(G.p8)G.p8['sesler:st']=null;render(true);say(STORY[S.sti].t,300,P.hikIns)},
 stPlay(){const st=STORY[S.sti|0],hl=j=>()=>document.querySelectorAll('.stx p').forEach(p=>p.classList.toggle('on',+p.dataset.sn===j)),r=[st.t,500];
  st.s.forEach((x,j)=>r.push(hl(j),x,450));r.push(hl(-1),P.hikSoru);const g=G.p8&&G.p8['sesler:st'];if(g&&g.q&&!g.done)r.push(300,g.q.s);say(...r)},
 /* müzik: yüksek–kısık */
 ykMode(b){const g=G.yk;g.m=b.dataset.v;if(g.m==='soru'){g.q=rnd(2);g.ans=null;render(true);say(P.ykQ,400,()=>loud(g.q?1:.16))}else{render(true);say(P.ykIns)}},
 ykPlay(b){const v=+b.dataset.v;ac();say(v?P.yuksekT:P.kisikT,300,()=>loud(v?1:.16))},
 ykHear(){const g=G.yk;ac();loud(g.q?1:.16)},
 ykAns(b){const g=G.yk;if(g.ans!==null)return;g.ans=+b.dataset.v;const ok=g.ans===g.q;rec('muzik|yk:'+g.q,'Yüksek mi, kısık mı?',ok);if(ok){chime(true);star()}else chime(false);render(true);say(ok?(g.q?P.yuksekT:P.kisikT):P.qWrong)},
 ykNext(){const g=G.yk;g.q=rnd(2);g.ans=null;render(true);say(P.ykQ,400,()=>loud(g.q?1:.16))}
});
/* yarışmada birden çok doğru cevap (duygular) */
{const oq=A.qAns;A.qAns=b=>{const z=QZ[b.dataset.a],q=z&&z.q;if(q&&q.alt&&q.alt.includes(b.dataset.v))b.dataset.v=String(q.ans);oq(b)}}
/* müzik yarışması yüksek–kısık sorusunu da tanısın */
{const mq=QUIZ.muzik.q,mk=QUIZ.muzik.keys;QUIZ.muzik.keys=()=>mk().concat(['y:0','y:1']);
 QUIZ.muzik.q=id=>{const [t,v]=id.split(':');if(t==='y'){const hi=+v;return {t:P.ykQ,s:P.ykQ,play:()=>loud(hi?1:.16),opts:[{v:1,h:ic('davul'),l:P.yuksek},{v:0,h:ic('fare'),l:P.kisik}],ans:hi,okS:hi?P.yuksekT:P.kisikT,lab:'Yüksek mi, kısık mı?'}}return mq(id)}}

/* açılış yönergeleri */
const pgI=k=>()=>{const g=G.p8&&G.p8[k];return g&&g.q?pgS(g.q):[]};
Object.assign(INTRO,{
 'kavram:ogren':()=>{const z=ZIT[S.zi|0];return [P.zitIns,300,z[2],400,z[3]]},
 'kavram:konum':()=>{const g=G.kn;return !g||g.m==='ogren'?[P.konIns]:[KN(g.cmd).c]},
 'kavram:hangisi':pgI('kavram:h'),
 'kavram:sirala':()=>G.sr?[G.sr.tp==='k'?P.srlK:G.sr.tp==='u'?P.srlU:P.srlB]:[],
 'ben:vucut':()=>{const g=G.bd;return !g||g.m==='ogren'?[P.bodyIns]:[P.bodyQ(BD(g.q)[1])]},
 'ben:duyu':()=>[P.duyuIns],'ben:duygu':()=>[P.emoIns],'ben:deger':()=>[P.degIns,300,...pgI('ben:g')()],
 'ben:soz':()=>[P.sozIns],'ben:aile':()=>[P.aileIns],'ben:meslek':()=>[P.meslekIns],
 'dunya:mevsim':()=>[P.mevsimIns,300,P.mevsimNow(MEVSIM[seasonNow()].n)],'dunya:hava':()=>[P.havaIns],'dunya:hayvan':()=>[P.hayvIns],
 'dunya:zaman':()=>[...dateSay(),400,P.zamanIns],'dunya:uzay':()=>[P.uzayIns],'dunya:atik':()=>[P.atikIns,300,...pgI('dunya:a')()],'dunya:neden':()=>[P.nedenIns],
 'guven:trafik':()=>[P.trafikIns],'guven:tasit':()=>[P.tasitIns],'guven:guvenli':pgI('guven:s'),'guven:deprem':()=>stepI('deprem'),'guven:acil':()=>[P.acilIns],
 'zeka:hafiza':()=>[P.hafizaIns],'zeka:golge':pgI('zeka:g'),'zeka:farkli':pgI('zeka:f'),'zeka:sirala':()=>[P.siraIns],
 'sayilar:oruntu':pgI('sayilar:or'),'sayilar:kacinci':pgI('sayilar:kc'),'sayilar:gerisay':()=>[P.geriIns],
 'sesler:hece':()=>[P.heceIns,300,...pgI('sesler:h')()],'sesler:uyak':()=>[P.uyakIns,300,...pgI('sesler:u')()],'sesler:cizgi':()=>[P.cizgiIns,300,CIZ[S.cz|0][2]],
 'sesler:hikaye':()=>[P.hikIns],'sesler:bilmece':()=>[P.bilIns,300,...pgI('sesler:b')()],
 'muzik:yuksek':()=>[!G.yk||G.yk.m==='ogren'?P.ykIns:P.ykQ]
});

/* sekmelerde küçük simgeler: okuma bilmeyen çocuk hangi sekmede olduğunu resimden anlar */
const TG={
 plus:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#1e9a50"/><path d="M32 18v28M18 32h28" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg>',
 minus:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#e23744"/><path d="M18 32h28" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg>',
 cup:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 8h28v14c0 10-6 17-14 17S18 32 18 22z" fill="#ffc21a"/><path d="M18 13H9c0 9 4 14 10 14M46 13h9c0 9-4 14-10 14" fill="none" stroke="#ffc21a" stroke-width="4"/><rect x="28" y="38" width="8" height="10" fill="#e0a800"/><rect x="18" y="48" width="28" height="9" rx="3" fill="#8b5a2b"/></svg>',
 die:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="48" height="48" rx="12" fill="#fff" stroke="#7d3fb0" stroke-width="4"/><circle cx="22" cy="22" r="5" fill="#7d3fb0"/><circle cx="32" cy="32" r="5" fill="#7d3fb0"/><circle cx="42" cy="42" r="5" fill="#7d3fb0"/></svg>',
 aa:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="10" width="30" height="40" rx="9" fill="#e23744"/><text x="19" y="40" text-anchor="middle" font-family="Lexend,Nunito,sans-serif" font-weight="700" font-size="28" fill="#fff">A</text><rect x="30" y="18" width="30" height="40" rx="9" fill="#2166c4"/><text x="45" y="47" text-anchor="middle" font-family="Lexend,Nunito,sans-serif" font-weight="700" font-size="28" fill="#fff">a</text></svg>',
 q:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="#ffc21a"/><text x="32" y="45" text-anchor="middle" font-family="Lexend,Nunito,sans-serif" font-weight="700" font-size="38" fill="#7a4b00">?</text></svg>',
 pat:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="11" cy="32" r="8" fill="#e23744"/><rect x="24" y="24" width="16" height="16" rx="3" fill="#2166c4"/><circle cx="53" cy="32" r="8" fill="#e23744"/></svg>',
 zig:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 44L18 20 30 44 42 20 58 44" fill="none" stroke="#e23744" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 bars:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="40" width="12" height="16" rx="3" fill="#5b4fd6"/><rect x="26" y="28" width="12" height="28" rx="3" fill="#5b4fd6"/><rect x="44" y="12" width="12" height="44" rx="3" fill="#5b4fd6"/></svg>',
 bigsm:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="24" cy="34" r="18" fill="#e23744"/><circle cx="52" cy="46" r="8" fill="#e23744"/></svg>',
 shp:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="18" cy="20" r="12" fill="#e23744"/><rect x="34" y="8" width="24" height="24" rx="4" fill="#2166c4"/><path d="M32 36l16 22H16z" fill="#f5a524"/></svg>',
 sil:'<svg viewBox="0 0 64 64" aria-hidden="true"><g filter="brightness(0)" style="filter:brightness(0)">'+'</g></svg>',
 mix:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="24" cy="26" r="15" fill="#e23744" fill-opacity=".85"/><circle cx="40" cy="26" r="15" fill="#ffcc00" fill-opacity=".85"/><circle cx="32" cy="42" r="15" fill="#f08a24"/></svg>',
 cards:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="14" width="24" height="34" rx="5" fill="#5c940d"/><rect x="34" y="14" width="24" height="34" rx="5" fill="#fff" stroke="#5c940d" stroke-width="3"/><circle cx="46" cy="31" r="6" fill="#e23744"/></svg>',
 light:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="20" y="4" width="24" height="56" rx="8" fill="#2b3340"/><circle cx="32" cy="16" r="6" fill="#e23744"/><circle cx="32" cy="32" r="6" fill="#ffc21a"/><circle cx="32" cy="48" r="6" fill="#1e9a50"/></svg>',
 shake:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 30L32 14l18 16v24H14z" fill="#e2b07a"/><path d="M10 32L32 12l22 20" fill="none" stroke="#c2410c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 44l-3 3 3 3M60 44l3 3-3 3" stroke="#e07a12" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'
};
TG.sil=`<svg viewBox="0 0 64 64" aria-hidden="true"><g style="filter:brightness(0)">${I.kedi()}</g></svg>`;
const ti=k=>D3[k]?i3(D3[k]):k==='mutlu'?i3('y_mutlu'):TG[k]||(I[k]?`<svg viewBox="0 0 64 64" aria-hidden="true">${I[k]()}</svg>`:'');
const TABI={sayilar:{ogren:'balon',yaz:'kalem',kac:'elma',bakis:'die',topla:'plus',cikar:'minus',oruntu:'pat',kacinci:'tavsan',gerisay:'roket'},
 sesler:{ogren:'aa',bas:'kulak',yaz:'kalem',hece:'el',uyak:'buz',cizgi:'zig',hikaye:'kitap',bilmece:'q'},
 renkler:{ogren:'boya',bul:'balon',karistir:'mix',olur:'mix'},sekiller:{ogren:'shp',ciz:'kalem',bul:'yildiz'},
 hareket:{ogren:'elma',beslenme:'havuc',el:'sabun',dis:'disfircasi',tuvalet:'klozet',oyun:'die'},
 muzik:{calgi:'davul',ince:'kus',hiz:'tavsan',yuksek:'fare',ritim:'tef',ksilofon:'ksilofon'},
 sanat:{boya:'boya',resim:'kalem',ayna:'kelebek',etkinlik:'makas'},
 kavram:{ogren:'bigsm',konum:'karton',hangisi:'q',sirala:'bars'},
 ben:{vucut:'el',duyu:'goz',duygu:'mutlu',deger:'iyi',soz:'kalp',aile:'ev',meslek:'kask'},
 dunya:{mevsim:'yaprakd',hava:'bulutlu',hayvan:'kedi',zaman:'saat',uzay:'roket',atik:'pet',neden:'q'},
 guven:{trafik:'light',tasit:'araba',guvenli:'kask',deprem:'shake',acil:'ambulans'},
 zeka:{hafiza:'cards',golge:'sil',farkli:'q',sirala:'civciv'}};
TG.mutlu=`<svg viewBox="0 0 64 64" aria-hidden="true">${faceSvg('mutlu')}</svg>`;
/* ---------- v9: iç organlar ve kemikler: eylemler, giriş sesleri, yarışma ---------- */
TABI.ben=Object.assign(TABI.ben||{},{organ:'kalp',kemik:'kemik'});
/* kalp atışı: kısa ve yumuşak "küt küt" */
function beats(bpm,n){const c=ac();if(!c)return;const t0=c.currentTime+.05,per=60/bpm;
 const th=(t,v)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(72,t);o.frequency.exponentialRampToValueAtTime(38,t+.13);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g);g.connect(FXG||c.destination);o.start(t);o.stop(t+.18)};
 for(let i=0;i<n;i++){th(t0+i*per,.95);th(t0+i*per+.17,.6)}
 document.querySelectorAll('#hbeat,.icsvg .heart').forEach(h=>{h.style.setProperty('--per',per+'s');h.classList.remove('go');void h.getBoundingClientRect();h.classList.add('go');setTimeout(()=>h.classList.remove('go'),n*per*1000+200)})}
const icFx=(kind,v)=>kind==='organ'&&v==='kalp'?[()=>beats(80,4)]:kind==='organ'&&v==='akciger'?[()=>{const l=$('.icsvg .lung');if(l){l.classList.remove('br');void l.getBoundingClientRect();l.classList.add('br')}}]:[];
const icRec=(kind,v,ok)=>{const x=icList(kind).find(y=>y[0]===v);rec(`ben|${kind==='organ'?'o':'k'}:${v}`,`${kind==='organ'?'İç organlar':'Kemikler'}: ${low(x[1])}`,ok)};
Object.assign(A,{
 icMode(b){const kind=S.tab.ben,g=icState(kind);g.m=b.dataset.v;g.q=null;g.hl=null;g.done=false;g.wrong=0;render(true);say(INTRO['ben:'+kind]())},
 icTap(b){const kind=b.dataset.k||S.tab.ben,v=b.dataset.v,L=icList(kind),x=L.find(y=>y[0]===v),g=icState(kind);if(!x)return;
  if(g.m==='ogren'){g.hl=v;render(true);say(x[2],...enS(x[1]),...icFx(kind,v));return}
  if(g.done)return;g.hl=v;const q=L.find(y=>y[0]===g.q);
  if(v===g.q){g.done=true;chime(true);star();icRec(kind,v,!g.wrong);render(true);say(P.bodyOk(x[1]),...icFx(kind,v))}
  else{if(!g.wrong)icRec(kind,g.q,false);g.wrong=1;chime(false);render(true);say(x[1],300,P.again,300,P.bodyQ(q[1]))}},
 icSay(){const kind=S.tab.ben,g=icState(kind),q=g.q&&icList(kind).find(y=>y[0]===g.q);if(q)say(P.bodyQ(q[1]))},
 icNext(){const kind=S.tab.ben,g=icState(kind),L=icList(kind),old=g.q;let q;do{q=pick(L)[0]}while(q===old);g.q=q;g.hl=null;g.done=false;g.wrong=0;render(true);say(P.bodyQ(L.find(y=>y[0]===q)[1]))},
 hb(b){const f=b.dataset.v==='1';say(f?P.hbFast:P.hbSlow,300,()=>beats(f?140:72,f?8:5))},
 kyap(b){G.ky=b.dataset.v;render(true);say(KYAP.find(x=>x[0]===G.ky)[3])}});
Object.assign(INTRO,{
 'ben:organ':()=>{const g=G.ic&&G.ic.organ;return !g||g.m==='ogren'||!g.q?[P.orgIns]:[P.bodyQ(ORGAN.find(x=>x[0]===g.q)[1])]},
 'ben:kemik':()=>{const g=G.ic&&G.ic.kemik;return !g||g.m==='ogren'||!g.q?[P.kemIns]:[P.bodyQ(KEMIK.find(x=>x[0]===g.q)[1])]}});
/* yarışma: organı ve kemiği resimden bul, görevinden bul */
{const Q=QUIZ.ben,k0=Q.keys,q0=Q.q,KQ=KEMIK.filter(x=>x[0]!=='eklem');
 Q.keys=()=>{const l=LV('ben'),k=k0();ORGAN.forEach(o=>k.push('o:'+o[0]));if(l>=2){KQ.forEach(x=>k.push('k:'+x[0]));ORGQ.forEach((_,i)=>k.push('n:'+i))}if(l>=3)KEMQ.forEach((_,i)=>k.push('r:'+i));return k};
 const mk=(kind,ans,q,lab)=>{const L=kind==='organ'?ORGAN:KQ,x=L.find(y=>y[0]===ans);if(!x)return null;const o=pickN(L.map(y=>y[0]),ans,Math.max(2,NOPT('ben')));
  return {t:q,s:q,opts:o.map(k=>pOpt(k,icIcon(kind,k),L.find(y=>y[0]===k)[1])),ans,okS:P.bodyOk(x[1]),lab}};
 Q.q=id=>{const [t,v]=id.split(':');
  if(t==='o'){const x=ORGAN.find(y=>y[0]===v);return x?mk('organ',v,P.hangisiOrg(x[1]),`İç organlar: ${low(x[1])}`):null}
  if(t==='k'){const x=KQ.find(y=>y[0]===v);return x?mk('kemik',v,P.hangisiOrg(x[1]),`Kemikler: ${low(x[1])}`):null}
  if(t==='n'){const x=ORGQ[+v];return x?mk('organ',x[0],x[1],x[1]):null}
  if(t==='r'){const x=KEMQ[+v];return x?mk('kemik',x[0],x[1],x[1]):null}
  return q0(id)}}

/* ===== ÖZEL GÜNLER ===== */
const BAYR='<rect x="2" y="12" width="60" height="40" rx="2" fill="#e30a17"/><circle cx="22" cy="32" r="10" fill="#fff"/><circle cx="24.500" cy="32" r="8" fill="#e30a17"/><path d="'+(()=>{let p='';for(let i=0;i<10;i++){const R=i%2?5*.382:5,t=Math.PI+i*Math.PI/5;p+=(i?'L':'M')+(34.83+R*Math.cos(t)).toFixed(2)+' '+(32+R*Math.sin(t)).toFixed(2)}return p+'z'})()+'" fill="#fff"/>';
const im6=(f,x,y,w)=>`<image href="u/i/${f}.webp" x="${x}" y="${y}" width="${w}" height="${w}"/>`;
const S6=o=>`<svg viewBox="0 0 64 64" class="ic d3" aria-hidden="true">${o}</svg>`;
const BLN=(x,y,w,q,c='#fff')=>`<path d="M${x+5} ${y}h${w-10}a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h${-(w-10)*.4}l-5 5v-5h${-(w-10)*.6+5}a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5z" fill="${c}" stroke="#1b2559" stroke-width="1.500" stroke-linejoin="round"/>${q}`;
const VATS={bayrak:()=>S6(BAYR),
 mars:()=>S6(`<rect x="11" y="4" width="3" height="58" rx="1.500" fill="#a9b0b8"/><circle cx="12.500" cy="4" r="3" fill="#ffc21a"/><g transform="translate(12.500 -3) scale(.78)">${BAYR}</g><g fill="#1b2559"><circle cx="31" cy="55" r="4"/><circle cx="47" cy="52" r="4"/><path d="M33.500 41l17.500-3v14h-2.500v-9l-12.500 2v10h-2.500z"/></g>`),
 anit:()=>S6(`<rect x="3" y="52" width="58" height="4" fill="#b98f55"/><rect x="6" y="48" width="52" height="4" fill="#cda56a"/><rect x="9" y="44" width="46" height="4" fill="#dcb87f"/><rect x="11" y="15" width="42" height="7" rx="1" fill="#dcb87f"/><rect x="15" y="10" width="34" height="5" rx="1" fill="#cda56a"/><rect x="14" y="22" width="36" height="22" fill="#8a6335"/>${[13,20.6,28.2,35.8,43.4].map(x=>`<rect x="${x}" y="22" width="5" height="22" fill="#edd3a4"/>`).join('')}<circle cx="32" cy="59.500" r="2.500" fill="#e23744"/><circle cx="26" cy="60" r="2" fill="#e23744"/><circle cx="38" cy="60" r="2" fill="#e23744"/>`)};
const GUNS=[["c29", "cumhur", "Cumhuriyet Bayramı", "29 Ekim", "Yirmi dokuz Ekim Cumhuriyet Bayramı. Cumhuriyetimizi Atatürk ve arkadaşları kurdu. Bu gün Cumhuriyetimizin doğum günüdür."], ["n23", "cocuk", "Çocuk Bayramı", "23 Nisan", "Yirmi üç Nisan Ulusal Egemenlik ve Çocuk Bayramı. Atatürk bu bayramı çocuklara armağan etti."], ["m19", "genc", "Gençlik ve Spor Bayramı", "19 Mayıs", "On dokuz Mayıs Atatürk’ü Anma, Gençlik ve Spor Bayramı. Gençler koşar, oynar, gösteriler yapar."], ["a30", "zafer", "Zafer Bayramı", "30 Ağustos", "Otuz Ağustos Zafer Bayramı. Atatürk ve askerlerimizin kazandığı büyük zaferi kutlarız."], ["k10", "karanfil", "Atatürk’ü Anma", "10 Kasım", "On Kasım’da Atatürk’ü sevgi ve saygıyla anarız. Saat dokuzu beş geçe sessizce ayakta dururuz."], ["k24", "ogretmen", "Öğretmenler Günü", "24 Kasım", "Yirmi dört Kasım Öğretmenler Günü. Öğretmenimize teşekkür ederiz."], ["ram", "seker", "Ramazan Bayramı", "Her yıl değişir", "Ramazan Bayramı’nda büyüklerimizi ziyaret ederiz. Şeker ve tatlı ikram ederiz. İyi bayramlar deriz."], ["kur", "kuzu", "Kurban Bayramı", "Her yıl değişir", "Kurban Bayramı’nda ailemizle bir araya geliriz. Yemeğimizi komşularımızla ve ihtiyacı olanlarla paylaşırız."], ["ann", "annegun", "Anneler Günü", "Mayıs’ın ikinci pazarı", "Anneler Günü’nde annemize sarılır, onu sevdiğimizi söyleriz."], ["bab", "babagun", "Babalar Günü", "Haziran’ın üçüncü pazarı", "Babalar Günü’nde babamıza sarılır, onu sevdiğimizi söyleriz."], ["yer", "yerli", "Yerli Malı Haftası", "12–18 Aralık", "Yerli Malı Haftası’nda ülkemizde yetişen elmayı, inciri, fındığı ve üzümü tanırız."], ["orm", "fidan", "Orman Haftası", "21–26 Mart", "Orman Haftası’nda fidan dikeriz. Ağaçlar havamızı temizler, hayvanlara yuva olur."]],GUNV=[["bayrak", "Bayrağımız", "Bu bizim bayrağımız. Kırmızı zeminde beyaz bir ay ve bir yıldız vardır. Bayrağımızı severiz, onu yere düşürmeyiz."], ["mars", "İstiklal Marşı", "İstiklal Marşı bizim ulusal marşımızdır. Okunurken ayağa kalkar, dik dururuz."], ["anit", "Atatürk", "Atatürk Cumhuriyetimizi kurdu ve ilk cumhurbaşkanımız oldu. Çocukları çok severdi. Anıtkabir Ankara’dadır."]],GUNSQ=[["Cumhuriyetimizin doğum günü hangisi?", "c29", []], ["Atatürk çocuklara hangi bayramı armağan etti?", "n23", ["m19"]], ["Gençlerin ve sporun bayramı hangisi?", "m19", []], ["Büyük zaferi hangi bayramda kutlarız?", "a30", ["c29"]], ["Atatürk’ü sessizce ayakta durarak andığımız gün hangisi?", "k10", ["m19"]], ["Öğretmenimize teşekkür ettiğimiz gün hangisi?", "k24", []], ["Şeker ve tatlı ikram ettiğimiz bayram hangisi?", "ram", ["kur", "c29", "n23"]], ["Annemizin günü hangisi?", "ann", []], ["Babamızın günü hangisi?", "bab", []], ["Hangi haftada fidan dikeriz?", "orm", []], ["Ülkemizde yetişen yiyecekleri hangi haftada tanırız?", "yer", []]];
const GS=k=>GUNS.find(g=>g[0]===k);
const gunNow=k=>{const d=new Date(),m=d.getMonth()+1,g=d.getDate(),w=d.getDay(),n=Math.ceil(g/7);return {c29:m===10&&g===29,n23:m===4&&g===23,m19:m===5&&g===19,a30:m===8&&g===30,k10:m===11&&g===10,k24:m===11&&g===24,ann:m===5&&w===0&&n===2,bab:m===6&&w===0&&n===3,yer:m===12&&g>=12&&g<=18,orm:m===3&&g>=21&&g<=26}[k]};
function ozelView(){return `<p class="ins">Bayrağımıza ve özel günlere dokun, dinle.</p>`+sub('Bayrağımız ve Atatürk')+lgrid(GUNV.map(v=>lcard(VATS[v[0]](),v[1],v[2])),'g3 vatan')+sub('Bayramlar ve özel günler')+
 lgrid(GUNS.map(g=>lcard(i3('g_'+g[1]),g[2],g[4],gunNow(g[0])?'now':'').replace('</b>',`</b><span class="lsm">${gunNow(g[0])?'Bugün!':g[3]}</span>`)),'g4')+sub('Hangi gün?')+pgView('dunya:o')}
/* ===== VÜCUDUM BANA AİT ===== */
const BANAS={hayir:()=>S6(`<circle cx="32" cy="32" r="29" fill="#fff" stroke="#e23744" stroke-width="5"/>${im6('o_el',14,13,38)}`),
 uzak:()=>S6(`${im6('vucut',0,2,60)}<path d="M42 32h12m-6-7l7 7-7 7" fill="none" stroke="#1e9a50" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
 anlat:()=>S6(`${im6('i_kardes',-1,26,36)}${im6('i_anne',26,18,40)}<g transform="translate(12 0)">${BLN(4,3,28,'<g fill="#1b2559"><circle cx="12" cy="12.500" r="1.800"/><circle cx="18" cy="12.500" r="1.800"/><circle cx="24" cy="12.500" r="1.800"/></g>')}</g>`),
 benim:()=>S6(`${im6('vucut',2,2,60)}${im6('e_kalp',40,4,20)}`),doktor:()=>i3('i_doktor'),sarilma:()=>i3('g_annegun'),
 sir:()=>S6(`${im6('y_uzgun',2,16,46)}${BLN(32,3,30,'<path d="M43 11v-1.500a4 4 0 0 1 8 0v1.500" fill="none" stroke="#1b2559" stroke-width="1.800"/><rect x="41.500" y="10.500" width="11" height="8" rx="2" fill="#e23744"/>')}`),
 suc:()=>i3('s_kalp'),sus:()=>i3('y_korkmus'),dur:()=>ics('dur'),sekerci:()=>i3('g_seker'),oyun:()=>i3('e_top')};
const BANA3=[["hayir", "Hayır de", "Biri sana istemediğin gibi dokunursa yüksek sesle Hayır! de."], ["uzak", "Uzaklaş", "Hemen oradan uzaklaş ve güvendiğin birinin yanına git."], ["anlat", "Anlat", "Olanı güvendiğin bir büyüğe anlat. Seni dinlemezse başka bir büyüğe anlat."]],BANAK=[["benim", "Vücudum benim", "Vücudum bana ait. Mayomun kapattığı yerler özeldir. Oralara başkası bakamaz ve dokunamaz."], ["doktor", "Doktorda", "Doktor beni muayene ederken güvendiğim bir büyüğüm yanımda olur. Doktor bana ne yapacağını anlatır."], ["sarilma", "Sarılmak", "Sarılmak istersem sarılırım. İstemezsem hayır diyebilirim, el sallayabilirim."], ["sir", "Kötü sır", "Beni üzen ya da korkutan bir sırrı saklamam. Hemen anlatırım."], ["suc", "Senin suçun değil", "Biri sana kötü davranırsa bu senin suçun değildir. Anlatırsan sana yardım ederiz."]],BANAW=[["anne", "Annem"], ["baba", "Babam"], ["nine", "Ninem"], ["dede", "Dedem"], ["ogretmen", "Öğretmenim"]],BANAO={"hayirim": ["hayir", "Hayır derim, anlatırım."], "susarim": ["sus", "Susarım."], "anlatirim": ["anlat", "Büyüğüme anlatırım."], "saklarim": ["sus", "Kimseye söylemem."], "gitmem": ["uzak", "Gitmem, uzaklaşırım."], "giderim": ["sekerci", "Onunla giderim."], "dururum": ["dur", "Dururum."], "devam": ["oyun", "Devam ederim."], "elsalla": ["hayir", "Hayır derim, el sallarım."], "mecbur": ["sus", "Mecbur sarılırım."], "baska": ["anlat", "Başka bir büyüğe anlatırım."]},BANAQ=[["Biri sana istemediğin gibi dokundu. Ne yaparsın?", "hayirim", "susarim", "Evet! Hayır derim ve güvendiğim bir büyüğe anlatırım."], ["Tanımadığın biri gel, sana şeker vereyim dedi. Ne yaparsın?", "gitmem", "giderim", "Evet! Tanımadığım kişiyle gitmem. Hemen büyüğümün yanına giderim."], ["Biri bu bizim sırrımız, kimseye söyleme dedi. Sen korktun. Ne yaparsın?", "anlatirim", "saklarim", "Evet! Beni korkutan bir sırrı saklamam, anlatırım."], ["Misafir sana sarılmak istiyor ama sen istemiyorsun. Ne yaparsın?", "elsalla", "mecbur", "Evet! Sarılmak istemezsem hayır diyebilirim."], ["Arkadaşın oyunda dur, istemiyorum dedi. Ne yaparsın?", "dururum", "devam", "Evet! Arkadaşımın vücudu da ona ait. Dur derse dururum."], ["Bir büyüğe anlattın ama seni dinlemedi. Ne yaparsın?", "baska", "susarim", "Evet! Beni dinleyen birini bulana kadar anlatırım."]];
function banaView(){const c=x=>lcard(BANAS[x[0]](),x[1],x[1]+'. '+x[2]);
 return `<p class="ins">Vücudun senin. Resimlere dokun ve dinle.</p>`+sub('Üç kural')+lgrid(BANA3.map(c).map((s,i)=>s.replace('<b>',`<i class="kno">${i+1}</i><b>`)),'g3 kural')+sub('Bunları da bil')+lgrid(BANAK.map(c),'g3')+
 sub('Kime anlatabilirim?','Yanında kendini güvende hissettiğin ve seni dinleyen büyüklere anlat.')+lgrid(BANAW.map(w=>lcard(i3('i_'+w[0]),w[1],w[1])),'g3')+sub('Ne yaparsın?')+pgView('ben:v')}
{const Q=QUIZ.dunya,k0=Q.keys,q0=Q.q;Q.keys=()=>{const k=k0(),l=LV('dunya');k.push('o:b');GUNSQ.forEach((q,i)=>{if(l>=2||['n23','k24','ann','bab'].includes(q[1]))k.push('o:'+i)});return k};
 const op=g=>pOpt(g[0],i3('g_'+g[1]),g[2]),ses=o=>o.flatMap((x,j)=>j?[200,P.ya,200,x]:[x]);
 Q.q=id=>{const [t,v]=id.split(':');if(t!=='o')return q0(id);
  if(v==='b'){const o=shuf([[1,S6('<rect x="2" y="2" width="60" height="60" rx="12" fill="#e30a17"/><g transform="translate(-12 -13) scale(1.450)">'+BAYR.slice(BAYR.indexOf('<circle'))+'</g>'),'Ay ve yıldız'],[0,S6(im6('e_gunes',2,2,32)+im6('e_agac',28,24,38)),'Güneş ve ağaç']]);return {t:'Bayrağımızda hangileri var?',s:'Bayrağımızda hangileri var?',opts:o.map(x=>pOpt(...x)),ans:1,okS:'Evet! Bayrağımızda ay ve yıldız var.',after:ses(o.map(x=>x[2])),lab:'Bayrağımız'}}
  const q=GUNSQ[+v];if(!q)return null;const o=pickN(GUNS.map(g=>g[0]),q[1],Math.max(2,Math.min(3,NOPT('dunya'))),q[2]).map(GS);
  return {t:q[0],s:q[0],opts:o.map(op),ans:q[1],okS:`Evet! ${GS(q[1])[2]}.`,after:ses(o.map(g=>g[2])),lab:q[0]}}}
{const Q=QUIZ.ben,k0=Q.keys,q0=Q.q;Q.keys=()=>{const k=k0();BANAQ.forEach((_,i)=>k.push('v:'+i));return k};
 Q.q=id=>{const [t,v]=id.split(':');if(t!=='v')return q0(id);const s=BANAQ[+v];if(!s)return null;const o=shuf([s[1],s[2]]);
  return {t:s[0],s:s[0],opts:o.map(k=>pOpt(k,BANAS[BANAO[k][0]](),BANAO[k][1])),ans:s[1],okS:s[3],after:o.flatMap((k,j)=>j?[200,P.ya,200,BANAO[k][1]]:[BANAO[k][1]]),lab:s[0]}}}
Object.assign(PG,{'dunya:o':PGQ('dunya','o:'),'ben:v':PGQ('ben','v:')});
Object.assign(INTRO,{'dunya:ozel':()=>['Bayrağımıza ve özel günlere dokun, dinle.'],'ben:bana':()=>['Vücudun senin. Resimlere dokun ve dinle.']});
TG.bayrak=`<svg viewBox="0 0 64 64" aria-hidden="true">${BAYR}</svg>`;TABI.dunya.ozel='bayrak';TG.dur1=`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#fff" stroke="#e23744" stroke-width="6"/>${im6('o_el',13,12,40)}</svg>`;TABI.ben.bana='dur1';
window.__qz=(a,id)=>id?qMake(a,id):QUIZ[a].keys();
/* ---------- v11: İngilizce mod düğmesi — İngilizce öğretmeni gelir, her şey İngilizce olur ---------- */
Object.assign(A,{
 enTog(){const k=K();k.en=!k.en;save();stopSay();topbar();render(true);ac();enIntro(k.en);
  if(k.en)say('^Şimdi İngilizce zamanı! İngilizce öğretmenimiz geldi.',350,'@Hello, children! I am your English teacher. Let’s learn English together!');
  else say('@Goodbye, children! See you soon!',350,'^Türkçeye döndük.')}
});
/* ---------- v11: ABC bölümü ve İngilizce sayı yazma ---------- */
Object.assign(A,{
 abcSet(b){S.abc=+b.dataset.v;render(true);const L=ABCL[S.abc];say(LSAY(L),300,LFOR(L,ABCW[L][0][1]))},
 abcSay(){const L=ABCL[S.abc|0];ac();say(LSAY(L),300,LFOR(L,ABCW[L][0][1]))},
 abcSong(){ac();say(EO('Let’s sing the ABC song! Sing along with me.'),300,()=>abcSong())},
 awSet(b){S.awi=+b.dataset.v;render(true);say(abcWriteSay(ABCL[S.awi],S.acase!=='up'))},
 awCase(b){S.acase=b.dataset.v;render(true);say(abcWriteSay(ABCL[S.awi|0],S.acase!=='up'))},
 abcHc(){const g=G.p8&&G.p8['abc:h'];if(!g||!g.q)return;G.clp=0;const e=$('#clapn');if(e)e.textContent='';ac();say(g.q.pre)},
 wMode(b){S.wmode=b.dataset.v;if(S.wmode==='w'&&S.wn>10)S.wn=10;render(true);ac();say(S.wmode==='w'?wordSay(S.wn):P.digT(S.wn))}
});
{const o=A.setWn;A.setWn=b=>{if(EM()&&S.wmode==='w'){S.wn=Math.min(10,+b.dataset.v);render(true);say(wordSay(S.wn))}else o(b)}}
{const o=INTRO['sayilar:yaz'];INTRO['sayilar:yaz']=()=>EM()&&S.wmode==='w'?[wordSay(S.wn)]:o()}

/* ---------- tüm konuşma metinleri (ses dosyalarını üretmek için) ---------- */
window.__phrases=()=>{const L=new Set(),add=x=>{if(typeof x==='string'&&x.trim())L.add(x)};
 Object.values(P).forEach(v=>add(v));
 for(let n=0;n<=20;n++){add(W(n));add(Wc(n));add(P.digT(n))}
 for(let n=1;n<=20;n++){add(P.dogruN(n));CNT.forEach(o=>add(P.hepsi(n,o)));add(P.hangisiN(n));if(n<20)add(P.sonra(n))}
 CNT.forEach(o=>add(P.kac(o)));
 VOW.forEach(x=>{add(P.vow(x));add(P.hangisiV(x.v));add(P.harfQ(x.v));add(P.yazV(x.v))});
 WORDS.forEach(w=>{add(w.w);add(P.basQ(w));add(P.basOk(w))});
 COLS.forEach(c=>{add(P.col(c));add(P.balQ(c));add(P.balOk(c));add(P.buRenk(c));add(P.neRenk(c))});
 POTS.forEach(p=>add(p.n));
 POTS.forEach(x=>POTS.forEach(y=>{if(x.k<y.k&&MIX[[x.k,y.k].sort().join('+')]){const o=[x.k,y.k].sort((u,v)=>POTS.findIndex(p=>p.k===u)-POTS.findIndex(p=>p.k===v));add(P.mixed(o[0],o[1]))}}));
 MIXQ.forEach(q=>{add(P.mixQ(q));add(P.mixOk(q))});
 SH.forEach(s=>{add(P.shp(s));add(P.shpQ(s));add(P.shpOk(s));add(P.shpBu(s));add(P.ciz(s))});[3,4].forEach(n=>add(P.kose(n)));
 MOVES.forEach(m=>add(P.move(m)));FOOD.forEach(f=>{add(P.food(f));add(P.food3(f));add(P.foodOk(f))});FOODR.forEach(add);
 FREQ.forEach(g=>add(g.t));MEAL.forEach(m=>add(`${m[2]}. ${m[3]}`));add(SUTXT);
 TOOLS.forEach(t=>add(t[1]));HQ.forEach(h=>add(h[0]));INS.forEach(x=>add(x.t));
 Object.values(EXP).forEach(e=>{add(e.why);if(e.steps)e.steps.forEach(add);if(e.qq)e.items.forEach(it=>add(e.qq(it)))});
 [HW,TB,TW].forEach(x=>{x.steps.forEach(add);add(x.why)});
 /* v7: açılış yönergeleri */
 CNT.forEach(o=>add(P.dokSay(o)));add(P.dokSay(TOPO));Object.values(SECN).forEach(add);
 Object.values(EXP).forEach(e=>{add(e.t);if(e.q)add(e.q);if(e.a)e.a.forEach(add);if(e.res&&e.items)e.items.forEach(it=>{add(it[1]);add(`${it[1]}: ${e.res[it[2]]}`)});if(e.pq){add(e.pq);e.po.forEach(add)}});
 [HW,TB,TW].forEach(x=>{if(x.pq){add(x.pq);x.po.forEach(add)}});
 /* her düzeydeki yarışma soruları */
 const k=K(),sv={lvl:k.lvl,auto:k.auto};k.auto=false;
 for(let l=1;l<=4;l++){k.lvl=l;Object.keys(QUIZ).forEach(a=>QUIZ[a].keys().forEach(id=>{for(let r=0;r<3;r++){const q=qMake(a,id);if(q){add(q.s);add(q.okS)}}}))}
 /* ekranlardaki "Dinle" düğmeleri */
 const dec=t=>t.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const grab=h=>{for(const m of h.matchAll(/data-t="([^"]*)"/g))add(dec(m[1]))};
 const st={tab:{...S.tab},pk:G.pk,tp:G.tp},V={sayilar:vSay,sesler:vSes,renkler:vRen,sekiller:vSek,hareket:vHar,muzik:vMuz,deneyler:vDenList,bilim:vBilim,veli:vVeli,sanat:vSan,home:vHome};
 for(let l=1;l<=4;l++){k.lvl=l;Object.entries(V).forEach(([r,f])=>{const h=f();grab(h);const tb=new Set();for(const m of h.matchAll(/data-act="tab" data-m="([a-z]+)" data-v="([a-z]+)"/g))tb.add(m[1]+' '+m[2]);
  tb.forEach(x=>{const [m,v]=x.split(' ');S.tab[m]=v;grab(f());if(r==='muzik'){G.pk={m:'ogren'};G.tp={m:'ogren'};grab(f())}})})}
 EORD.forEach(e=>grab(vDen(e)));
 /* v4: toplama, çıkarma, renk nesneleri, sanat */
 for(let x=1;x<=10;x++)for(let y=1;y<=10;y++){if(x+y<=10){add(P.addQ(x,y));add(P.addOk(x,y))}if(y<x){add(P.subQ(x,y));add(P.subOk(x,y))}}
 ADDX.forEach(([x,y])=>arSteps('+',x,y).forEach(add));['s','k'].forEach(c=>{for(let n=1;n<=10;n++){add(P.bIn(c,n));if(n<10){add(P.bAdd(c,n));add(P.bOut(c,n))}}add(P.bHow(c));add(P.bLeft(c))});for(let n=1;n<=10;n++){if(n>1)add(P.bYesA(n));if(n<10)add(P.bYesS(n))}SUBX.forEach(([x,y])=>arSteps('-',x,y).forEach(add));
 [5,10,20].forEach(n=>add(P.rngSet(n)));
 COLS.forEach(c=>c.os.forEach(([,t,on])=>{add(t);add(P.neRenk({on}))}));
 SANP.forEach(pg=>add(pg.s));PALC.forEach(c=>add(c[1]));IDEAS.forEach(add);ARTS.forEach(a=>add(artSay(a)));
 Object.assign(k,sv);S.tab=st.tab;G.pk=st.pk;G.tp=st.tp;G.kac=G.bas=G.fnd=G.cq=G.sf=G.fd=G.die=G.ar=G.adl=G.sbl=null;
 return [...L].map(t=>[hk(t),t])};

window.__dbg=()=>({EORD,EXP,G,S,store,allSongs,newKac,render,K,clip,SES,sT:sTeeth,ic,I,SANP,lineArt,thumb});
/* ---------- v8: yeni bölümlerin konuşma metinleri (ses dosyaları için) ---------- */
{const base=window.__phrases;window.__phrases=()=>{const L=new Set(base().map(x=>x[1])),add=x=>{if(typeof x==='string'&&x.trim())L.add(x)};
 const dec=t=>t.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const grab=h=>{for(const m of h.matchAll(/data-t="([^"]*)"/g))add(dec(m[1]))};
 const k=K(),sv={lvl:k.lvl,auto:k.auto},st={tab:{...S.tab},hg:S.hg,hf:S.hf};k.auto=false;
 Object.values(P).forEach(add);
 /* ekranlar: her sekme, her düzey */
 const V={kavram:vKav,ben:vBen,dunya:vDun,guven:vGuv,zeka:vZeka,home:vHome};
 for(let l=1;l<=4;l++){k.lvl=l;G.p8={};Object.entries(V).forEach(([,f])=>{const h=f();grab(h);for(const m of h.matchAll(/data-act="tab" data-m="([a-z]+)" data-v="([a-z]+)"/g)){S.tab[m[1]]=m[2];grab(f())}});
  [-2,-1,0,1,2,3,4].forEach(v=>{S.hf=v;S.tab.dunya='hayvan';grab(vDun())})}
 /* yarışma ve oyun soruları: soru, cevap, seçenek adları */
 const q2=q=>{if(!q)return;add(q.s);add(q.okS);add(q.pre);(q.after||[]).forEach(add);(q.opts||[]).forEach(o=>add(o.n))};
 for(let l=1;l<=4;l++){k.lvl=l;['kavram','ben','dunya','guven','zeka','muzik'].forEach(a=>QUIZ[a].keys().forEach(id=>{for(let r=0;r<4;r++)q2(qMake(a,id))}))}
 for(let l=1;l<=4;l++){k.lvl=l;for(let r=0;r<40;r++)[orQ,kcQ,heceQ,uyakQ,bilQ].forEach(f=>q2(f()))}
 YARIS.forEach(a=>{add(ICNM[a]);SIRAN.forEach(s=>{add(P.kacinciQ(s));add(P.kacinciOk(ICNM[a],s))})});
 ORS.forEach(o=>o.items.forEach(it=>add(it[1])));
 HECE.forEach(h=>{add(hW(h));add(hSl(h))});[1,2,3,4].forEach(n=>add(P.heceOk(n)));
 UYAK.forEach(s=>s.forEach(a=>{add(UYN[a]);add(P.uyakQ(UYN[a]));s.forEach(b=>{if(a!==b)add(P.uyakOk(UYN[a],UYN[b]))})}));
 BIL.forEach(b=>{add(b[2]);add(`Evet! ${b[1]}.`);[b[0],...b[3]].forEach(x=>add(ICNM[x]||x))});
 STORY.forEach((st,i)=>{add(st.t);st.s.forEach(add);st.q.forEach(([qt,os])=>{add(qt);os.forEach(o=>add(stOptN(o)))})});add(P.dogru+' '+P.hikBitti);
 /* veriler */
 ZIT.forEach(z=>{add(z[2]);add(z[3]);add(P.zitQ(z[0]));add(P.zitQ(z[1]))});
 KON.forEach(p=>{add(p.s);add(p.c);add(p.s+' '+P.hangiResim)});
 BODY.forEach(b=>{add(b[1]);add(b[3]);add(P.bodyQ(b[1]));add(P.bodyOk(b[1]))});
 [...ORGAN,...KEMIK].forEach(b=>{add(b[1]);add(b[2]);add(P.bodyQ(b[1]));add(P.bodyOk(b[1]));add(P.hangisiOrg(b[1]))});KYAP.forEach(x=>add(x[3]));KBIL.forEach(x=>add(x[2]));
 MEVSIM.forEach(m=>{add(P.mevsimNow(m.n));add(`${m.n}. ${m.t}`)});HAVA.forEach(h=>{add(P.havaKay(h[1]));add(h[2])});
 [-2,-1,0,1,2,3,4].forEach(v=>add(HFN(v)));
 add(P.bugun);for(let n=1;n<=31;n++)add(NW2(n));AYAD.forEach(add);GUNAD.forEach(add);
 NEDEN.forEach(n=>{add(n[1]);add(n[2])});ISIK.forEach(x=>add(x[2]));YAYAI.forEach(x=>add(x[0]));ACILT.forEach(x=>add(x[2]));
 Object.values(ICNM).forEach(add);KAT.forEach(c=>add(c[1]));SIRA.forEach(s=>s.t.forEach(add));CIZ.forEach(c=>add(c[2]));
 
 Object.assign(k,sv);S.tab=st.tab;S.hg=st.hg;S.hf=st.hf;G.p8={};G.ic=null;G.ky=null;G.kn=G.bd=G.sr=G.mm=G.sq=G.gs=G.yk=null;G.stn=0;
 return [...L].map(t=>[hk(t),t])}}
/* ---------- v11: İngilizce mod konuşmaları ("@" İngilizce, "@~" yavaş İngilizce) ---------- */
{const base=window.__phrases;window.__phrases=()=>{const tr=base().map(x=>x[1]);
 const k=K(),sv={en:k.en,lvl:k.lvl,auto:k.auto,rng:k.rng},st={abc:S.abc,awi:S.awi,acase:S.acase,wn:S.wn,wmode:S.wmode,tab:{...S.tab}};
 const X=new Set(),add=x=>{if(typeof x==='string'&&x.trim())X.add(x)},addQ=q=>{if(!q)return;[q.s,q.okS,q.pre,...(q.after||[])].forEach(add)};
 k.en=true;k.auto=false;
 /* ABC: harfler, sözcükler, yazma, oyunlar, yarışma */
 ABCL.forEach((L,i)=>{add(LSAY(L));ABCW[L].forEach(w=>add(LFOR(L,w[1])));add(abcWriteSay(L,false));add(abcWriteSay(L,true))});
 for(let n=0;n<=10;n++)add(wordSay(n));
 ABCL.forEach(L=>{ABCW[L].forEach(w=>{const c=enCap(w[1]);add(`${c}. Which letter does ${w[1]} start with?`);add(`Yes! ${c} starts with ${L}.`)});add(`Which one starts with ${L}?`);add(`Find the letter ${L}!`);add(`Yes! The letter ${L}.`)});
 for(let i=0;i<2500;i++){addQ(PG['abc:bas']());addQ(PG['abc:u']())}
 CLAPW.forEach(w=>{add(clapSlow(w))});for(let i=0;i<300;i++)addQ(PG['abc:h']());
 for(let l=1;l<=4;l++){k.lvl=l;QUIZ.abc.keys().forEach(id=>{for(let r=0;r<3;r++)addQ(qMake('abc',id))})}
 ['Tap a letter. Listen and say it with me!','Find the word that rhymes.','Listen to the word. Clap once for each part. How many claps?','Let’s sing the ABC song! Sing along with me.'].forEach(t=>add(EO(t)));
 /* ABC ekranlarındaki "Listen" düğmeleri */
 const dec=t=>t.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const grab=h=>{for(const m of h.matchAll(/data-t="([^"]*)"/g))add(dec(m[1]))};
 ['ogren','bas','yaz','uyak','hece','cizgi','hikaye','bilmece','yarisma'].forEach(t=>{S.tab.sesler=t;ABCL.forEach((L,i)=>{S.abc=i;S.awi=i;['up','lo'].forEach(c=>{S.acase=c;try{grab(vAbc())}catch(e){}})})});
 S.wmode='w';for(let n=0;n<=10;n++){S.wn=n;S.tab.sayilar='yaz';try{grab(vSay())}catch(e){}}
 G.p8={};Object.assign(k,sv);Object.assign(S,st);
 /* dil geçişi */
 ['@Hello, children! I am your English teacher. Let’s learn English together!','@Goodbye, children! See you soon!'].forEach(t=>X.add(t));
 /* her Türkçe konuşmanın İngilizcesi */
 const out=new Set(tr.filter(t=>t[0]!=='@'&&TRX.get(t.replace(/^~/,''))!==t.replace(/^~/,'')));
 const en=t=>{if(t[0]==='@'){out.add(t);return}if(t[0]==='^'){out.add(t.slice(1));return}const e=enT(t);if(e!=null)out.add('@'+enCap(e))};
 tr.forEach(en);X.forEach(en);['Şimdi İngilizce zamanı! İngilizce öğretmenimiz geldi.','Türkçeye döndük.'].forEach(t=>out.add(t));
 return [...out].map(t=>[hk(t),t])}}
/* İngilizce modda her konuşmanın ses kaydı var mı (test) */
window.__enAudio=()=>{const no=[];window.__phrases().forEach(([h,t])=>{if(t[0]==='@'&&!SES.has(h))no.push(t)});return no};
/* ---------- v11: Türkçe cümlelerin İngilizcesi ---------- */
trAdd([
["Yukarıdan başla, sola doğru yuvarlak çiz ve başladığın yere dön.", "Start at the top, draw a round line to the left and come back to where you started."],
["Önce yukarı doğru kısa eğik bir çizgi, sonra düz aşağı in.", "First draw a short slanted line going up, then go straight down."],
["Yukarıda bir kavis çiz, eğik aşağı in, alttan sağa düz çizgi çek.", "Draw a curve at the top, go down on a slant, then draw a straight line to the right at the bottom."],
["Yukarıda küçük bir göbek, aşağıda büyük bir göbek çiz.", "Draw a small tummy at the top and a big tummy at the bottom."],
["Önce eğik aşağı in ve sağa çiz. Sonra yukarıdan düz aşağı in.", "First go down on a slant and draw to the right. Then go straight down from the top."],
["Önce kısa düz aşağı in, sonra kocaman göbeği çiz. En son şapkasını çiz.", "First go down a little, then draw a big round tummy. Last, draw its hat."],
["Yukarıdan kavisle aşağı in, altta yuvarlağı kapat.", "Curve down from the top and close the circle at the bottom."],
["Önce sağa düz çizgi çek, sonra eğik aşağı in.", "First draw a straight line to the right, then go down on a slant."],
["Yukarıdan başla, S çiz ve yukarı dönüp kapat.", "Start at the top, draw an S and go back up to close it."],
["Önce yuvarlağı çiz, sonra düz aşağı in.", "First draw the circle, then go straight down."],
["etek", "skirt"],
["ışık", "light"],
["ırmak", "river"],
["ızgara", "grill"],
["ıhlamur", "linden tea"],
["ip", "rope"],
["iğne", "needle"],
["incir", "fig"],
["inci", "pearl"],
["ok", "arrow"],
["okul", "school"],
["oklava", "rolling pin"],
["örümcek", "spider"],
["ödül", "prize"],
["önlük", "apron"],
["örgü", "knitting"],
["uçurtma", "kite"],
["un", "flour"],
["uzay", "space"],
["ütü", "iron"],
["üniforma", "uniform"],
["Beş kez zıpla!", "Jump five times!"],
["Tek ayağının üstünde dur. Ona kadar sayalım!", "Stand on one foot. Let’s count to ten!"],
["Kurbağa gibi üç kez sıçra!", "Hop like a frog three times!"],
["Uçak ol! Kollarını iki yana aç ve beşe kadar say.", "Be an aeroplane! Open your arms wide and count to five."],
["Yerinde koş! Ona kadar sayalım.", "Run on the spot! Let’s count to ten."],
["Ağaç ol! Kollarını yukarı kaldır ve ona kadar kıpırdama.", "Be a tree! Raise your arms up high and stay still until ten."],
["Ayı gibi dört ayak üstünde beş adım yürü!", "Walk five steps on your hands and feet, like a bear!"],
["Parmak uçlarında yüksel ve beşe kadar say!", "Stand on your tiptoes and count to five!"],
["Şekerli, çok tuzlu ya da yağlı yiyecekler dişlerimize ve sağlığımıza zarar verebilir. Ara sıra ve az yiyelim.", "Sugary, very salty or fatty foods can hurt our teeth and our health. Let’s eat them only sometimes, and just a little."],
["Balık, mercimek, nohut ve kuru fasulye kaslarımızı büyütür. Haftada birkaç kez yiyelim.", "Fish, lentils, chickpeas and beans help our muscles grow. Let’s eat them a few times a week."],
["Meyve, sebze, süt, yoğurt, peynir, ekmek ve su bizi güçlü yapar. Her gün yiyelim.", "Fruit, vegetables, milk, yoghurt, cheese, bread and water make us strong. Let’s have them every day."],
["Her gün: meyve, sebze, süt, yoğurt, peynir, ekmek ve su. Bunlar bizi güçlü ve sağlıklı yapar.", "Every day: fruit, vegetables, milk, yoghurt, cheese, bread and water. They make us strong and healthy."],
["Haftada birkaç kez: balık, mercimek, nohut ve kuru fasulye. Bunlar kaslarımızı büyütür.", "A few times a week: fish, lentils, chickpeas and beans. They help our muscles grow."],
["Ara sıra ve az: şekerleme, cips, gazlı içecek, pasta ve kızartma. Bunlar çok şekerli, tuzlu ya da yağlıdır.", "Only sometimes, and a little: sweets, crisps, fizzy drinks, cake and fried food. They are very sugary, salty or fatty."],
["Kahvaltı. Güne kahvaltıyla başlarız. Peynir, yumurta, ekmek, domates ve süt bize güç verir.", "Breakfast. We start the day with breakfast. Cheese, eggs, bread, tomatoes and milk give us energy."],
["Ara öğün. Acıkınca bir meyve ya da bir kâse yoğurt yeriz.", "Snack. When we are hungry, we eat a piece of fruit or a bowl of yoghurt."],
["Öğle yemeği. Öğle yemeğinde sebze, çorba, pilav ya da makarna yeriz.", "Lunch. At lunch we eat vegetables, soup, rice or pasta."],
["Ara öğün. İkindi vakti süt, ayran ya da meyve iyi gelir.", "Snack. In the afternoon, milk, a yoghurt drink or fruit is good for us."],
["Akşam yemeği. Akşam yemeğini ailemizle birlikte sofrada yeriz.", "Dinner. We eat dinner at the table with our family."],
["Yatmadan önce. Yatmadan önce şeker yemeyiz ve dişlerimizi fırçalarız.", "Before bed. Before bed we don’t eat sweets, and we brush our teeth."],
["Gün boyunca sık sık su içeriz. Susayınca gazlı içecek yerine su içelim.", "We drink water often during the day. When we are thirsty, let’s drink water, not fizzy drinks."],
["Davul. Kalın bir tokmakla ve ince bir çubukla vurularak çalınır. Sesi kalın ve güçlüdür.", "Drum. You play it by hitting it with a big beater and a thin stick. Its sound is low and strong."],
["Darbuka. Elle vurularak çalınır. Ortasına vurunca düm, kenarına vurunca tek sesi çıkar.", "Darbuka. You play it with your hands. Hit the middle and it says doom; hit the edge and it says tek."],
["Tef. Elle vurulur ya da sallanır. Kenarındaki ziller şıngırdar.", "Tambourine. You hit it or shake it. The little cymbals on its edge jingle."],
["Marakas. İçinde küçük taneler vardır. Sallayınca hışırdar.", "Maracas. There are tiny beads inside. When you shake them, they rattle."],
["Üçgen zil. Küçük bir metal çubukla vurulur. Sesi ince ve uzun sürer.", "Triangle. You hit it with a small metal stick. Its sound is high and rings for a long time."],
["Ksilofon. Renkli çubuklarına tokmakla vurulur. Kısa çubuklar ince, uzun çubuklar kalın ses verir.", "Xylophone. You hit its colourful bars with a mallet. Short bars make high sounds; long bars make low sounds."],
["Piyano. Tuşlarına basınca içindeki teller titrer. Sağdaki tuşlar ince, soldaki tuşlar kalın ses çıkarır.", "Piano. When you press the keys, the strings inside vibrate. Keys on the right make high sounds; keys on the left make low sounds."],
["Bir şeyin batması ya da yüzmesi yalnızca büyüklüğüne bağlı değildir. Taş, metal kaşık ve bozuk para kendi büyüklüklerine göre ağırdır; su onları taşıyamaz, batarlar. Mantarın, tahtanın, elmanın ve plastik topun içinde hava ya da hafif malzeme vardır; su onları yukarı iter, yüzerler. Elma kocaman olduğu hâlde yüzer, minicik bozuk para ise batar!", "Sinking or floating does not depend only on size. A stone, a metal spoon and a coin are heavy for their size, so the water can’t hold them up, and they sink. A cork, wood, an apple and a plastic ball have air or light material inside, so the water pushes them up, and they float. A big apple floats, but a tiny coin sinks!"],
["Mıknatıs yalnızca içinde demir olan nesneleri çeker. Ataşta, saç tokasında, vidada ve metal şişe kapağında demir var; bu yüzden mıknatısa yapışırlar. Alüminyum folyo da bir metaldir ama içinde demir yoktur, o yüzden çekilmez. Yani her metal mıknatısa yapışmaz!", "A magnet only pulls things that have iron in them. Paper clips, hair clips, screws and metal bottle tops have iron, so they stick to the magnet. Foil is a metal too, but it has no iron, so the magnet doesn’t pull it. Not every metal sticks to a magnet!"],
["Şeker, tuz ve boya suyun içinde minicik parçalara ayrılıp suya karışır. Buna çözünme denir. Aslında yok olmazlar: şekerli su tatlı, tuzlu su tuzlu olur, boya da suyu renklendirir. Kum, çakıl taşı ve pirinç ise suya karışmaz, bardağın dibine çöker.", "Sugar, salt and food colouring break into tiny pieces and mix into the water. This is called dissolving. They don’t really disappear: sugary water tastes sweet, salty water tastes salty, and food colouring colours the water. Sand, pebbles and rice don’t mix with water; they sink to the bottom of the glass."],
["Kâğıt havlunun içinde gözle göremediğimiz minicik boşluklar vardır. Su bu boşluklara tutunarak yukarı tırmanır ve havlu boyunca yürür. Sarı ve mavi su ortadaki bardakta buluşunca karışır ve yeşil olur. Bitkiler de suyu köklerinden yapraklarına buna benzer bir yolla taşır.", "Kitchen paper has tiny holes we can’t see. Water holds on to these holes, climbs up and walks along the paper. When the yellow and blue water meet in the middle glass, they mix and turn green. Plants carry water from their roots to their leaves in a similar way."],
["Üç şeffaf bardağı yan yana diz.", "Put three clear glasses in a row."],
["Kenardaki iki bardağa su doldur. Ortadaki boş kalsın.", "Fill the two glasses at the ends with water. Leave the middle one empty."],
["Bir bardağa sarı, diğerine mavi gıda boyası damlat ve karıştır.", "Put yellow food colouring in one glass and blue in the other, and stir."],
["İki kâğıt havluyu uzunlamasına katla. Birer ucunu dolu bardaklara, öbür uçlarını ortadaki boş bardağa koy.", "Fold two pieces of kitchen paper lengthwise. Put one end of each in a full glass, and the other end in the empty middle glass."],
["Bekle ve izle! Renkli su kâğıt havluya tırmanıyor ve yavaş yavaş yürüyor.", "Wait and watch! The coloured water climbs up the paper and walks slowly."],
["Birkaç saat sonra ortadaki bardakta yeşil su birikir!", "After a few hours, green water collects in the middle glass!"],
["Fasulyenin içinde minik bir bitki ve onun besini saklıdır. Su ve sıcaklık bulunca uyanır. Önce kök çıkar ve aşağı uzanır, çünkü bitkinin önce su içmesi gerekir. Sonra gövde ışığa doğru yukarı uzar ve yapraklar açılır. Yapraklar güneş ışığıyla bitkiye besin yapar.", "Inside a bean there is a tiny plant and its food. When it gets water and warmth, it wakes up. First a root comes out and grows down, because the plant needs to drink water first. Then the stem grows up towards the light, and the leaves open. Leaves use sunlight to make food for the plant."],
["Kavanozun içine pamuk ya da peçete yerleştir.", "Put cotton wool or a paper napkin inside a jar."],
["Fasulyeyi cam ile pamuğun arasına koy. Dışarıdan görebilmelisin.", "Put the bean between the glass and the cotton wool. You should be able to see it from outside."],
["Pamuğu ıslat. Çok değil, nemli olsun yeter.", "Wet the cotton wool. Not too much, just damp."],
["Kavanozu ışık alan bir yere koy. Her gün pamuğun nemli olup olmadığına bak.", "Put the jar in a bright place. Check every day that the cotton wool is damp."],
["2–3 gün sonra fasulyeden ilk önce kök çıkar ve aşağı doğru uzar.", "After 2–3 days, a root comes out of the bean first and grows down."],
["5–7 gün sonra gövde yukarı uzar, ilk yapraklar açılır!", "After 5–7 days, the stem grows up and the first leaves open!"],
["Sirke ile karbonat karşılaşınca karbondioksit adında bir gaz oluşur. Köpükler o gazın kabarcıklarıdır. Gaz yer kaplar; şişede yer kalmayınca balona dolar ve onu şişirir. Gazı göremeyiz ama balonun şiştiğini görerek orada olduğunu anlarız.", "When vinegar and baking soda meet, they make a gas called carbon dioxide. The bubbles are bubbles of that gas. Gas takes up space; when there is no more room in the bottle, it fills the balloon and blows it up. We can’t see the gas, but we know it is there because the balloon gets bigger."],
["Şişeye sirke koy. Bunu bir yetişkinle yap.", "Pour vinegar into the bottle. Do this with an adult."],
["Huni yardımıyla balonun içine karbonat koy.", "Use a funnel to put baking soda into the balloon."],
["Balonun ağzını şişenin ağzına geçir. Karbonat balonun içinde kalsın, şişeye dökülmesin.", "Stretch the balloon over the top of the bottle. Keep the baking soda in the balloon; don’t let it fall into the bottle."],
["Hazır mısın? Balonu yukarı kaldır, karbonat sirkeye dökülsün.", "Ready? Lift the balloon up so the baking soda falls into the vinegar."],
["Fokur fokur köpürüyor ve balon kendiliğinden şişiyor!", "It fizzes and bubbles, and the balloon blows up all by itself!"],
["Işık bazı maddelerin içinden geçebilir. Cam ve şeffaf plastik ışığı geçirir; bunlara saydam denir. Tahta, kitap ve folyo ışığı geçirmez. Işık onların arkasına ulaşamaz ve orada gölge oluşur.", "Light can pass through some things. Glass and clear plastic let light through; we call them transparent. Wood, books and foil don’t let light through. Light can’t get behind them, and a shadow forms there."],
["Sünger, havlu, pamuk ve kâğıt havlunun içinde minicik boşluklar vardır. Su bu boşluklara dolar; buna emmek denir. Metal, plastik ve folyonun içinde böyle boşluklar yoktur. Su üstlerinde damla olarak kalır ya da akıp gider. Yağmurluklar bu yüzden su geçirmeyen malzemeden yapılır.", "Sponges, towels, cotton wool and kitchen paper have tiny holes inside. Water fills these holes; this is called absorbing. Metal, plastic and foil don’t have holes like this. Water stays on top as drops or runs off. That is why raincoats are made of waterproof material."],
["Rüzgâr, havanın hareket etmesidir. Hareket eden hava hafif ve geniş şeyleri iter ve uçurur: tüy, peçete, kuru yaprak. Taş, elma ve kaşık ağırdır; hava onları yerinden oynatamaz. Uçurtmalar da havanın itmesiyle gökyüzünde kalır.", "Wind is moving air. Moving air pushes light, wide things and makes them fly: a feather, a napkin, a dry leaf. A stone, an apple and a spoon are heavy; the air can’t move them. Kites stay up in the sky because the air pushes them too."],
["Güneş ışığı nesneleri ısıtır. Buz, çikolata ve tereyağı ısınınca yumuşar ve akmaya başlar; buna erime denir. Taş, metal kaşık ve tahta da ısınır ama erimez; onları eritmek için çok çok yüksek bir sıcaklık gerekir. Eriyen buzu dondurucuya koyarsak yeniden donar!", "Sunlight warms things up. When ice, chocolate and butter get warm, they go soft and start to run; this is called melting. A stone, a metal spoon and wood get warm too, but they don’t melt; they need a very, very high heat to melt. If we put melted ice in the freezer, it freezes again!"],
["Yuvarlak nesnelerin köşesi yoktur; eğik bir yolda dönerek aşağı inerler. Top, portakal ve kalem böyledir. Tahta blok, kitap ve silginin düz yüzleri ve köşeleri vardır; dönemezler, yerlerinde dururlar ya da biraz kayarlar. Arabaların tekerlekleri de bu yüzden yuvarlaktır.", "Round things have no corners; they roll down a slope. A ball, an orange and a pencil are like this. A wooden block, a book and a rubber have flat sides and corners; they can’t roll, so they stay still or slide a little. That is why car wheels are round."],
["Sütün içinde yağ vardır. Deterjan yağa tutunmak için sütün içinde hızla hareket eder. Bu hareket sütün yüzünü iter; renkler de onunla birlikte kaçışır ve döner. Bulaşık deterjanı tabaklardaki yağı da benzer bir yolla temizler.", "Milk has fat in it. The washing-up liquid moves fast through the milk to grab the fat. This pushes the top of the milk, and the colours rush away and swirl. Washing-up liquid cleans the grease off plates in a similar way."],
["Bir tabağa biraz süt dök.", "Pour a little milk onto a plate."],
["Sütün ortasına farklı renklerde birkaç damla gıda boyası damlat.", "Put a few drops of food colouring in different colours in the middle of the milk."],
["Bir kulak çubuğunun ucunu bulaşık deterjanına batır.", "Dip the end of a cotton bud in washing-up liquid."],
["Hazır mısın? Çubuğu sütün ortasına, renklerin yanına değdir.", "Ready? Touch the middle of the milk with the cotton bud, next to the colours."],
["Renkler kaçışıyor ve dans ediyor!", "The colours rush away and dance!"],
["Çubuğu kaldırıp yeniden değdir. Dans sürüyor!", "Lift the cotton bud and touch the milk again. The dance goes on!"],
["Gökyüzündeki bulutlar minicik su damlacıklarından oluşur. Damlacıklar birleşip büyüdükçe ağırlaşır. Bulut onları artık taşıyamayınca damlalar yağmur olup yere düşer. Kavanozdaki köpük de suyla dolup ağırlaşınca mavi suyu aşağı bırakır.", "Clouds in the sky are made of tiny drops of water. When the drops join together and grow, they get heavy. When the cloud can’t hold them any more, they fall to the ground as rain. The foam in the jar fills with water, gets heavy and lets the blue water fall, too."],
["Kavanozu dörtte üçüne kadar suyla doldur.", "Fill the jar three quarters full with water."],
["Suyun üstüne tıraş köpüğünden bir bulut yap.", "Make a cloud of shaving foam on top of the water."],
["Küçük bir bardakta suyu mavi boyayla karıştır.", "Mix water with blue colouring in a small glass."],
["Mavi suyu damlalıkla bulutun üstüne damla damla dök.", "Use a dropper to drip the blue water onto the cloud, drop by drop."],
["Bulut ağırlaşınca mavi damlalar aşağı süzülür. Yağmur yağıyor!", "When the cloud gets heavy, the blue drops slide down. It’s raining!"],
["Tuz suya karışınca su daha ağır olur ve yumurtayı daha güçlü yukarı iter. Düz suda batan yumurta, tuzlu suda yüzer. Denizde yüzmek bu yüzden havuzda yüzmekten biraz daha kolaydır.", "When salt mixes with water, the water gets heavier and pushes the egg up more strongly. An egg sinks in plain water but floats in salty water. That is why swimming in the sea is a little easier than in a pool."],
["İki bardağa su doldur.", "Fill two glasses with water."],
["Birinci bardağa yumurtayı yavaşça bırak. Battı!", "Gently put the egg into the first glass. It sinks!"],
["İkinci bardağa beş altı kaşık tuz koy ve iyice karıştır.", "Put five or six spoons of salt in the second glass and stir well."],
["Yumurtayı tuzlu suya yavaşça bırak.", "Gently put the egg into the salty water."],
["Yumurta yüzüyor!", "The egg is floating!"],
["Işık dümdüz ilerler. Önüne ışık geçirmeyen bir şey gelince arkasında ışığın ulaşamadığı karanlık bir yer kalır: bu gölgedir. Elimiz fenere yaklaşınca ışığın daha çoğunu kapatır ve gölge büyür. Duvara yaklaşınca daha azını kapatır ve gölge küçülür.", "Light travels in straight lines. When something that blocks light is in the way, a dark place forms behind it where the light can’t reach: this is a shadow. When our hand is close to the torch, it blocks more light, and the shadow gets bigger. When our hand is close to the wall, it blocks less light, and the shadow gets smaller."],
["Odayı biraz karart.", "Make the room a little dark."],
["El fenerini duvara doğru tut.", "Point the torch at the wall."],
["Elini fenerle duvarın arasına koy. Duvarda gölge oluştu!", "Put your hand between the torch and the wall. There is a shadow on the wall!"],
["Elini fenere yaklaştır. Gölge kocaman oldu!", "Move your hand closer to the torch. The shadow is huge!"],
["Elini duvara yaklaştır. Gölge küçüldü!", "Move your hand closer to the wall. The shadow got smaller!"],
["Ellerinle kuş, tavşan gölgeleri yap!", "Make bird and rabbit shadows with your hands!"],
["Tuz, buzun erimesini hızlandırır. Kışın yollara bu yüzden tuz dökülür; buzlar erir ve yollar kaymaz. İple kaldırma oyununda tuz buzun yüzünü biraz eritir, sonra bu su ipin çevresinde yeniden donar ve ipi yakalar.", "Salt makes ice melt faster. That is why salt is put on roads in winter: the ice melts and the roads are not slippery. In the string game, the salt melts the top of the ice a little, then the water freezes again around the string and catches it."],
["İki tabağa birer buz küpü koy.", "Put an ice cube on each of two plates."],
["Birinci buzun üstüne bir tutam tuz serp. İkinci buza hiçbir şey koyma.", "Sprinkle a pinch of salt on the first ice cube. Put nothing on the second one."],
["Bekle ve izle. On dakika sonra iki buza da bak.", "Wait and watch. After ten minutes, look at both ice cubes."],
["Tuzlu buz daha çabuk eriyor ve üstünde oyuklar açılıyor!", "The salty ice melts faster, and little holes appear on top!"],
["Tuzlu buzun üstüne bir ip koy, biraz daha tuz serp ve bir dakika bekle. İple buzu kaldırabilirsin!", "Put a string on the salty ice, sprinkle on a little more salt and wait a minute. You can lift the ice with the string!"],
["Suyun yüzü ince bir zar gibi gergindir ve biberleri taşır. Deterjan bu zarı ortadan zayıflatır. Kenardaki gergin su biberleri kendine doğru çeker; biberler de hızla kenarlara kaçar. Sabunla el yıkarken de sabun mikropları ve kiri ellerimizden uzaklaştırır.", "The top of the water is tight, like a thin skin, and it holds up the pepper. Washing-up liquid makes this skin weak in the middle. The tight water at the edges pulls the pepper towards it, and the pepper rushes to the sides. When we wash our hands, soap pushes germs and dirt away from our hands, too."],
["Bir tabağa su doldur.", "Fill a plate with water."],
["Suyun üstüne karabiber serp. Biberler suyun yüzünde durur.", "Sprinkle black pepper on the water. The pepper sits on top of the water."],
["Parmağını suya batır. Bir şey oldu mu? Hayır!", "Dip your finger in the water. Did anything happen? No!"],
["Parmağının ucuna biraz deterjan sür.", "Put a little washing-up liquid on the tip of your finger."],
["Deterjanlı parmağını suyun ortasına değdir.", "Touch the middle of the water with your soapy finger."],
["Biberler hızla kenarlara kaçıyor!", "The pepper rushes to the sides!"],
["Kâğıt çok ince liflerden yapılır. Su bu liflerin arasına girer ve lifler şişer. Katlanan yerler şişerek düzleşir, yapraklar da açılır. Yürüyen su deneyinde olduğu gibi su kâğıdın içinde yol alır.", "Paper is made of very thin fibres. Water gets between the fibres and they swell. The folds swell and flatten, and the petals open. Just like in the walking water experiment, water travels through the paper."],
["Kâğıda bir çiçek çiz ve kes. Makası bir büyüğünle kullan.", "Draw a flower on paper and cut it out. Use scissors with an adult."],
["Çiçeğini boya kalemleriyle boya.", "Colour your flower with crayons."],
["Yapraklarını tek tek ortaya doğru katla.", "Fold the petals towards the middle, one by one."],
["Bir tabağa su koy ve katlanmış çiçeği suyun üstüne bırak.", "Put some water on a plate and place the folded flower on top of the water."],
["Bak! Yapraklar yavaş yavaş açılıyor.", "Look! The petals are opening slowly."],
["Çiçek kocaman açıldı!", "The flower is wide open!"],
["Deprem anında koşarsak düşebiliriz. Çökersek dengemizi koruruz. Başımızı ve ensemizi korursak düşen eşyalar bize zarar vermez. Tutunursak masayla birlikte kalırız.", "If we run during an earthquake, we can fall. If we drop down, we keep our balance. If we cover our head and neck, falling things can’t hurt us. If we hold on, we stay with the table."],
["Yer sallanmaya başladı! Sakin ol. Koşma, merdivene ve asansöre gitme.", "The ground is shaking! Stay calm. Don’t run, and don’t go to the stairs or the lift."],
["Çök: Hemen yere, dizlerinin üstüne çök.", "Drop: Get down on your knees right away."],
["Kapan: Sağlam bir masanın altına gir. Başını ve enseni kollarınla koru.", "Cover: Get under a strong table. Protect your head and neck with your arms."],
["Tutun: Masanın ayağına sıkıca tutun. Sarsıntı bitene kadar bekle.", "Hold on: Hold the table leg tightly. Wait until the shaking stops."],
["Sarsıntı bitti. Bir büyüğünle birlikte binadan çık ve toplanma alanına git.", "The shaking has stopped. Leave the building with an adult and go to the meeting area."],
["Musluğu aç, ellerini suyla ıslat.", "Turn on the tap and wet your hands."],
["Sabunu al, ellerini köpürt.", "Take the soap and make your hands foamy."],
["Avuç içlerini, parmak aralarını, tırnaklarını ve el sırtını ov. Yirmiye kadar say!", "Rub your palms, between your fingers, your nails and the backs of your hands. Count to twenty!"],
["Köpükleri bol suyla durula.", "Rinse off the bubbles with lots of water."],
["Temiz bir havluyla ellerini kurula.", "Dry your hands with a clean towel."],
["Tertemiz oldu! Musluğu kapatmayı unutma.", "All clean! Don’t forget to turn off the tap."],
["Ellerimizde gözle göremediğimiz mikroplar vardır. Sabun mikropları ellerimizden ayırır, su da onları yıkayıp götürür. Bu yüzden yemekten önce, tuvaletten sonra ve dışarıdan gelince ellerimizi yıkarız.", "There are germs on our hands that we can’t see. Soap takes the germs off our hands, and water washes them away. That is why we wash our hands before eating, after using the toilet and when we come inside."],
["Diş fırçanı suyla ıslat. Üstüne bezelye tanesi kadar diş macunu koy.", "Wet your toothbrush with water. Put a pea-sized bit of toothpaste on it."],
["Fırçayı dişlerine eğik tut. Üstteki dişlerin dış yüzünü küçük daireler çizerek fırçala.", "Hold the brush at a slant against your teeth. Brush the outside of your top teeth with small circles."],
["Alttaki dişlerin dış yüzünü de küçük dairelerle fırçala.", "Brush the outside of your bottom teeth with small circles too."],
["Dişlerinin iç yüzlerini fırçala. Ön dişlerin arkasını unutma!", "Brush the inside of your teeth. Don’t forget the back of your front teeth!"],
["Çiğneme yüzlerini ileri geri fırçala.", "Brush the chewing surfaces back and forth."],
["Dilini de nazikçe fırçala. Hepsi iki dakika sürsün!", "Gently brush your tongue too. Brush for two minutes in all!"],
["Macunu tükür ve fırçanı yıka. Sabah kahvaltıdan sonra ve akşam yatmadan önce fırçalamayı unutma!", "Spit out the toothpaste and rinse your brush. Don’t forget to brush after breakfast and before bed!"],
["Ağzımızda gözle göremediğimiz mikroplar vardır. Şekerli yiyeceklerden sonra bu mikroplar dişlerimize zarar verir ve dişler çürüyebilir. Fırçalamak mikropları ve yemek artıklarını temizler. Diş macunundaki florür dişlerimizi güçlendirir.", "There are germs in our mouths that we can’t see. After sugary food, these germs can hurt our teeth and make holes in them. Brushing cleans away germs and bits of food. The fluoride in toothpaste makes our teeth strong."],
["Çişin ya da kakan gelince bekletme. Hemen tuvalete git.", "When you need a wee or a poo, don’t wait. Go to the toilet right away."],
["Klozetin kapağını kaldır ve otur.", "Lift the toilet lid and sit down."],
["İşin bitince tuvalet kâğıdıyla önden arkaya doğru sil.", "When you finish, wipe from front to back with toilet paper."],
["Kullandığın kâğıdı klozetin içine at.", "Throw the paper you used into the toilet."],
["Kapağı kapat ve sifonu çek.", "Close the lid and flush."],
["Ellerini sabunla yıka ve kurula. Aferin, kendi kendine başardın!", "Wash your hands with soap and dry them. Well done, you did it all by yourself!"],
["Çişimizi ya da kakamızı tutmak karnımızı ağrıtabilir. Önden arkaya silmek mikropların bulaşmasını önler. Sifonu kapak kapalıyken çekmek mikropların havaya yayılmasını azaltır. Tuvaletten sonra ellerimizi yıkayınca mikroplar ellerimizden temizlenir.", "Holding in a wee or a poo can give us a tummy ache. Wiping from front to back stops germs from spreading. Flushing with the lid closed keeps germs from spreading into the air. When we wash our hands after the toilet, the germs come off our hands."],
["Matematik", "Maths"],
["Okuma yazma", "ABC"],
["Renkler", "Colours"],
["Şekiller", "Shapes"],
["Fen", "Science"],
["Hareket ve sağlık", "Movement and health"],
["Müzik", "Music"],
["Sanat", "Art"],
["Fen yarışması", "Science quiz"],
["Tekrar zamanı", "Review time"],
["Kavramlar", "Concepts"],
["Ben ve çevrem", "Me and my world"],
["Dünyamız", "Our world"],
["Güvenlik", "Safety"],
["Dikkat oyunları", "Brain games"],
["Batar mı, yüzer mi?", "Does it sink or float?"],
["Suya bırakınca ne olur?", "What happens when we put it in water?"],
["Taş", "Stone"],
["Taş: Battı", "Stone: It sank"],
["Mantar tıpa", "Cork"],
["Mantar tıpa: Yüzdü", "Cork: It floated"],
["Metal kaşık", "Metal spoon"],
["Metal kaşık: Battı", "Metal spoon: It sank"],
["Plastik top", "Plastic ball"],
["Plastik top: Yüzdü", "Plastic ball: It floated"],
["Yaprak: Yüzdü", "Leaf: It floated"],
["Elma: Yüzdü", "Apple: It floated"],
["Bozuk para", "Coin"],
["Bozuk para: Battı", "Coin: It sank"],
["Tahta blok", "Wooden block"],
["Tahta blok: Yüzdü", "Wooden block: It floated"],
["Mıknatıs çeker mi?", "Does the magnet pull it?"],
["Mıknatısı yaklaştırınca ne olur?", "What happens when we bring the magnet close?"],
["Ataş", "Paper clip"],
["Ataş: Çekti", "Paper clip: The magnet pulled it"],
["Tahta blok: Çekmedi", "Wooden block: The magnet didn’t pull it"],
["Saç tokası", "Hair clip"],
["Saç tokası: Çekti", "Hair clip: The magnet pulled it"],
["Plastik top: Çekmedi", "Plastic ball: The magnet didn’t pull it"],
["Demir vida", "Iron screw"],
["Demir vida: Çekti", "Iron screw: The magnet pulled it"],
["Alüminyum folyo", "Foil"],
["Alüminyum folyo: Çekmedi", "Foil: The magnet didn’t pull it"],
["Metal şişe kapağı", "Metal bottle top"],
["Metal şişe kapağı: Çekti", "Metal bottle top: The magnet pulled it"],
["Silgi", "Rubber"],
["Silgi: Çekmedi", "Rubber: The magnet didn’t pull it"],
["Suda kaybolur mu?", "Does it disappear in water?"],
["Suya koyup karıştırınca kaybolur mu?", "Does it disappear when we put it in water and stir?"],
["Küp şeker", "Sugar cube"],
["Küp şeker: Kayboldu", "Sugar cube: It disappeared"],
["Kum", "Sand"],
["Kum: Kaybolmadı", "Sand: It didn’t disappear"],
["Tuz", "Salt"],
["Tuz: Kayboldu", "Salt: It disappeared"],
["Çakıl taşı", "Pebble"],
["Çakıl taşı: Kaybolmadı", "Pebble: It didn’t disappear"],
["Gıda boyası", "Food colouring"],
["Gıda boyası: Kayboldu", "Food colouring: It disappeared"],
["Pirinç", "Rice"],
["Pirinç: Kaybolmadı", "Rice: It didn’t disappear"],
["Yürüyen su", "Walking water"],
["Sence ortadaki boş bardakta ne olacak?", "What do you think will happen in the empty middle glass?"],
["Boş kalacak", "It will stay empty"],
["Yeşil su dolacak", "It will fill with green water"],
["Sarı su dolacak", "It will fill with yellow water"],
["Fasulye çimlendirme", "Growing a bean"],
["Fasulyeden ilk önce ne çıkacak?", "What will come out of the bean first?"],
["Kök (aşağı doğru)", "A root (going down)"],
["Yaprak (yukarı doğru)", "A leaf (going up)"],
["Kendi kendine şişen balon", "The balloon that blows itself up"],
["Sence balona ne olacak?", "What do you think will happen to the balloon?"],
["Kendi kendine şişecek", "It will blow up by itself"],
["Patlayacak", "It will pop"],
["Hiçbir şey olmayacak", "Nothing will happen"],
["Işık geçer mi?", "Does light go through?"],
["El fenerini tutunca ışık içinden geçer mi?", "When we shine a torch, does the light go through it?"],
["Cam bardak", "Glass"],
["Cam bardak: Işık geçti", "Glass: The light went through"],
["Tahta blok: Işık geçmedi", "Wooden block: The light didn’t go through"],
["Şeffaf poşet", "Clear bag"],
["Şeffaf poşet: Işık geçti", "Clear bag: The light went through"],
["Kitap: Işık geçmedi", "Book: The light didn’t go through"],
["Pencere camı", "Window glass"],
["Pencere camı: Işık geçti", "Window glass: The light went through"],
["Alüminyum folyo: Işık geçmedi", "Foil: The light didn’t go through"],
["Su emer mi?", "Does it soak up water?"],
["Üstüne su damlatınca suyu emer mi?", "When we drip water on it, does it soak up the water?"],
["Sünger", "Sponge"],
["Sünger: Emdi", "Sponge: It soaked up the water"],
["Metal kaşık: Emmedi", "Metal spoon: It didn’t soak up the water"],
["Havlu: Emdi", "Towel: It soaked up the water"],
["Plastik top: Emmedi", "Plastic ball: It didn’t soak up the water"],
["Pamuk", "Cotton wool"],
["Pamuk: Emdi", "Cotton wool: It soaked up the water"],
["Alüminyum folyo: Emmedi", "Foil: It didn’t soak up the water"],
["Kâğıt havlu", "Kitchen paper"],
["Kâğıt havlu: Emdi", "Kitchen paper: It soaked up the water"],
["Rüzgârla uçar mı?", "Does the wind blow it away?"],
["Üfleyince ya da yelpazeyle sallayınca uçar mı?", "Does it fly when we blow on it or fan it?"],
["Tüy", "Feather"],
["Tüy: Uçtu", "Feather: It flew"],
["Taş: Uçmadı", "Stone: It didn’t fly"],
["Peçete", "Napkin"],
["Peçete: Uçtu", "Napkin: It flew"],
["Elma: Uçmadı", "Apple: It didn’t fly"],
["Kuru yaprak", "Dry leaf"],
["Kuru yaprak: Uçtu", "Dry leaf: It flew"],
["Metal kaşık: Uçmadı", "Metal spoon: It didn’t fly"],
["Güneşte erir mi?", "Does it melt in the sun?"],
["Güneşli bir yerde bekleyince erir mi?", "Does it melt when we leave it in a sunny place?"],
["Buz küpü", "Ice cube"],
["Buz küpü: Eridi", "Ice cube: It melted"],
["Taş: Erimedi", "Stone: It didn’t melt"],
["Çikolata: Eridi", "Chocolate: It melted"],
["Metal kaşık: Erimedi", "Metal spoon: It didn’t melt"],
["Tereyağı", "Butter"],
["Tereyağı: Eridi", "Butter: It melted"],
["Tahta blok: Erimedi", "Wooden block: It didn’t melt"],
["Yuvarlanır mı?", "Does it roll?"],
["Eğik bir yüzeye koyunca yuvarlanır mı?", "Does it roll when we put it on a slope?"],
["Top: Yuvarlandı", "Ball: It rolled"],
["Tahta blok: Yuvarlanmadı", "Wooden block: It didn’t roll"],
["Portakal: Yuvarlandı", "Orange: It rolled"],
["Kitap: Yuvarlanmadı", "Book: It didn’t roll"],
["Boya kalemi", "Crayon"],
["Boya kalemi: Yuvarlandı", "Crayon: It rolled"],
["Silgi: Yuvarlanmadı", "Rubber: It didn’t roll"],
["Süt renk dansı", "Milk colour dance"],
["Deterjanlı çubuğu değdirince renklere ne olacak?", "What will happen to the colours when we touch them with the soapy cotton bud?"],
["Kaçışıp dans edecek", "They will rush away and dance"],
["Süt kararacak", "The milk will go dark"],
["Bulut kavanozu", "Cloud in a jar"],
["Bulut çok ıslanınca ne olacak?", "What will happen when the cloud gets very wet?"],
["Mavi yağmur yağacak", "Blue rain will fall"],
["Bulut uçup gidecek", "The cloud will fly away"],
["Tuzlu suda yüzen yumurta", "The egg that floats in salty water"],
["Yumurtayı tuzlu suya koyunca ne olacak?", "What will happen when we put the egg in salty water?"],
["Yüzecek", "It will float"],
["Batacak", "It will sink"],
["Gölge oyunu", "Shadow play"],
["Elini fenere yaklaştırınca gölge ne olacak?", "What will happen to the shadow when you move your hand closer to the torch?"],
["Büyüyecek", "It will get bigger"],
["Küçülecek", "It will get smaller"],
["Kaybolacak", "It will disappear"],
["Buz nerede çabuk erir?", "Where does ice melt faster?"],
["Sence hangisi daha çabuk erir?", "Which one do you think will melt faster?"],
["Tuzlu buz", "Salty ice"],
["Tuzsuz buz", "Ice without salt"],
["İkisi aynı", "Both the same"],
["Kaçan karabiber", "Running pepper"],
["Deterjanlı parmağı değdirince biberlere ne olacak?", "What will happen to the pepper when we touch the water with a soapy finger?"],
["Kenarlara kaçacak", "It will rush to the sides"],
["Dibe batacak", "It will sink to the bottom"],
["Parmağa yapışacak", "It will stick to the finger"],
["Suda açan kâğıt çiçek", "The paper flower that opens in water"],
["Katlanmış çiçeği suya bırakınca ne olacak?", "What will happen when we put the folded flower on the water?"],
["Yaprakları açılacak", "Its petals will open"],
["Deprem olunca: Çök, kapan, tutun!", "In an earthquake: Drop, cover, hold on!"],
["Bu top büyük.", "This ball is big."],
["Bu top küçük.", "This ball is small."],
["Bu kalem uzun.", "This pencil is long."],
["Bu kalem kısa.", "This pencil is short."],
["Bardak dolu.", "The glass is full."],
["Bardak boş.", "The glass is empty."],
["Çay sıcak.", "The tea is hot."],
["Dondurma soğuk.", "The ice cream is cold."],
["Kapı açık.", "The door is open."],
["Kapı kapalı.", "The door is closed."],
["Havlu ıslak.", "The towel is wet."],
["Havlu kuru.", "The towel is dry."],
["Tabak temiz.", "The plate is clean."],
["Tabak kirli.", "The plate is dirty."],
["Tavşan hızlı koşar.", "The rabbit runs fast."],
["Kaplumbağa yavaş yürür.", "The tortoise walks slowly."],
["Bu saçım. Saçımı tarakla tararım.", "This is my hair. I comb my hair."],
["Bunlar gözlerim. Gözlerimle görürüm.", "These are my eyes. I see with my eyes."],
["Bunlar kulaklarım. Kulaklarımla duyarım.", "These are my ears. I hear with my ears."],
["Bu burnum. Burnumla koklarım.", "This is my nose. I smell with my nose."],
["Bu ağzım. Ağzımla konuşur, yemek yerim.", "This is my mouth. I talk and eat with my mouth."],
["Bunlar kollarım. Kollarımla sarılırım.", "These are my arms. I hug with my arms."],
["Bunlar ellerim. Ellerimle tutarım, dokunurum.", "These are my hands. I hold and touch with my hands."],
["Bu karnım. Yediklerim karnıma gider.", "This is my tummy. The food I eat goes to my tummy."],
["Bunlar bacaklarım. Bacaklarımla yürür, koşarım.", "These are my legs. I walk and run with my legs."],
["Bunlar dizlerim. Dizlerimi bükerek otururum.", "These are my knees. I bend my knees to sit down."],
["Bunlar ayaklarım. Ayaklarımın üstünde dururum.", "These are my feet. I stand on my feet."],
["Burnumuzla koklarız.", "We smell with our nose."],
["Kulaklarımızla duyarız.", "We hear with our ears."],
["Dilimizle tadarız.", "We taste with our tongue."],
["Gözlerimizle görürüz.", "We see with our eyes."],
["Derimizle, ellerimizle dokunuruz.", "We touch with our skin and our hands."],
["Evet! Bu çocuk mutlu.", "Yes! This child is happy."],
["Evet! Bu çocuk üzgün.", "Yes! This child is sad."],
["Evet! Bu çocuk kızgın.", "Yes! This child is angry."],
["Evet! Bu çocuk korkmuş.", "Yes! This child is scared."],
["Paylaşmak güzeldir. Birlikte oynamak daha eğlencelidir.", "Sharing is good. Playing together is more fun."],
["Çöpü çöp kutusuna atarız. Dünyamızı temiz tutarız.", "We put rubbish in the bin. We keep our world clean."],
["Suyu boşa akıtmayız. Fırçalarken musluğu kapatırız.", "We don’t waste water. We turn off the tap when we brush our teeth."],
["Hayvanlara iyi davranmak ve yardım etmek güzeldir.", "It is good to be kind to animals and help them."],
["Hata yapınca özür dileriz. Herkes hata yapabilir.", "When we make a mistake, we say sorry. Everyone makes mistakes."],
["Oyuncaklarımızı toplamak bizim sorumluluğumuzdur.", "Tidying up our toys is our job."],
["Ağaçlar canlıdır. Dallarını kırmayız, onları koruruz.", "Trees are alive. We don’t break their branches; we look after them."],
["Ortak eşyalara özen gösteririz.", "We take care of things we share."],
["Sırayla konuşmak ve arkadaşlarımızı dinlemek güzeldir.", "It is good to take turns to talk and to listen to our friends."],
["Yardımlaşmak güzeldir.", "Helping each other is good."],
["Arkadaşlarımıza nazik davranırız. Kızınca konuşarak anlaşırız.", "We are kind to our friends. When we are angry, we talk it out."],
["Doğruyu söylemek dürüstlüktür.", "Telling the truth is being honest."],
["Teşekkür ederim! Biri bize yardım edince ya da bir şey verince teşekkür ederim deriz.", "Thank you! We say thank you when someone helps us or gives us something."],
["Lütfen! Bir şey isterken lütfen deriz.", "Please! We say please when we ask for something."],
["Özür dilerim! Bir hata yapınca ya da birini üzünce özür dilerim deriz.", "Sorry! We say sorry when we make a mistake or upset someone."],
["Günaydın! Sabah uyanınca ve okula gelince günaydın deriz.", "Good morning! We say good morning when we wake up and when we come to school."],
["İyi geceler! Yatmadan önce iyi geceler deriz.", "Good night! We say good night before we go to bed."],
["Afiyet olsun! Yemek yiyen birine afiyet olsun deriz.", "Enjoy your meal! We say enjoy your meal to someone who is eating."],
["Geçmiş olsun! Hasta olan ya da canı yanan birine geçmiş olsun deriz.", "Get well soon! We say get well soon to someone who is ill or hurt."],
["Rica ederim! Biri bize teşekkür edince rica ederim deriz.", "You’re welcome! We say you’re welcome when someone thanks us."],
["Doktor hastaları muayene eder, iyileşmelerine yardım eder.", "A doctor checks sick people and helps them get better."],
["Öğretmen çocuklara yeni şeyler öğretir.", "A teacher teaches children new things."],
["İtfaiyeci yangınları söndürür, insanları kurtarır.", "A firefighter puts out fires and saves people."],
["Polis bizi korur, trafiği düzenler.", "A police officer keeps us safe and directs the traffic."],
["Aşçı lezzetli yemekler pişirir.", "A cook makes tasty food."],
["Çiftçi tarlada sebze ve meyve yetiştirir, hayvanlara bakar.", "A farmer grows fruit and vegetables in the fields and looks after the animals."],
["Pilot uçağı uçurur.", "A pilot flies the plane."],
["Fırıncı ekmek ve simit pişirir.", "A baker bakes bread and simit."],
["Diş hekimi dişlerimizi kontrol eder ve tedavi eder.", "A dentist checks our teeth and treats them."],
["Veteriner hasta hayvanları iyileştirir.", "A vet makes sick animals better."],
["İnşaat işçisi evler ve binalar yapar.", "A builder builds houses and buildings."],
["Ressam resim yapar.", "A painter paints pictures."],
["Postacı mektupları ve paketleri getirir.", "A postman brings letters and parcels."],
["İnek çiftlikte yaşar. Bize süt verir.", "The cow lives on the farm. It gives us milk."],
["Koyun çiftlikte yaşar. Yününden kazak yapılır.", "The sheep lives on the farm. Its wool is used to make jumpers."],
["Tavuk çiftlikte yaşar. Bize yumurta verir.", "The hen lives on the farm. It gives us eggs."],
["At çiftlikte yaşar. Çok hızlı koşar.", "The horse lives on the farm. It runs very fast."],
["Keçi çiftlikte yaşar. Kayalara tırmanmayı sever.", "The goat lives on the farm. It likes climbing on rocks."],
["Ördek çiftlikteki gölde yüzer.", "The duck swims in the pond on the farm."],
["Kedi evde ya da sokakta yaşar. Oynamayı ve uyumayı sever.", "The cat lives at home or in the street. It likes playing and sleeping."],
["Köpek evde ya da bahçede yaşar. Evimizi korur, sadık bir dosttur.", "The dog lives at home or in the garden. It guards our home. It is a loyal friend."],
["Ayı ormanda yaşar. Balı çok sever. Kışın kış uykusuna yatar.", "The bear lives in the forest. It loves honey. It sleeps all winter."],
["Tilki ormanda yaşar. Kabarık, uzun bir kuyruğu vardır.", "The fox lives in the forest. It has a long, fluffy tail."],
["Sincap ağaçlarda yaşar. Kış için fındık ve ceviz saklar.", "The squirrel lives in the trees. It hides nuts for the winter."],
["Baykuş ormanda yaşar. Gündüz uyur, gece uyanıktır.", "The owl lives in the forest. It sleeps in the day and is awake at night."],
["Kirpi ormanda ve bahçelerde yaşar. Sırtı dikenlidir. Kışın kış uykusuna yatar.", "The hedgehog lives in forests and gardens. It has spines on its back. It sleeps all winter."],
["Kuşlar ağaçlara yuva yapar.", "Birds build nests in trees."],
["Balık suda yaşar. Yüzgeçleriyle yüzer.", "The fish lives in water. It swims with its fins."],
["Balina denizde yaşar. Mavi balina dünyanın en büyük hayvanıdır.", "The whale lives in the sea. The blue whale is the biggest animal in the world."],
["Yunus denizde yaşar. Çok akıllıdır, sudan zıplamayı sever.", "The dolphin lives in the sea. It is very clever and likes jumping out of the water."],
["Ahtapot denizde yaşar. Sekiz kolu vardır.", "The octopus lives in the sea. It has eight arms."],
["Yengeç kumda ve denizde yaşar. Yan yan yürür.", "The crab lives on the sand and in the sea. It walks sideways."],
["Penguen buzlu Güney Kutbu'nda yaşar. Uçamaz ama çok iyi yüzer.", "The penguin lives at the icy South Pole. It can’t fly, but it swims very well."],
["Kutup ayısı karlı Kuzey Kutbu'nda yaşar. Kalın beyaz kürkü onu sıcak tutar.", "The polar bear lives at the snowy North Pole. Its thick white fur keeps it warm."],
["Fok kutuplarda yaşar. Buzların üstünde dinlenir, suda yüzer.", "The seal lives at the poles. It rests on the ice and swims in the water."],
["Kırmızı ışık yanıyor. Dur!", "The light is red. Stop!"],
["Sarı ışık yanıyor. Hazırlan, bekle.", "The light is amber. Get ready and wait."],
["Yeşil ışık yanıyor. Sağa sola bakarak geç.", "The light is green. Look left and right, then cross."],
["Yaya ışığı kırmızı. Yayalar durur.", "The crossing light is red. People on foot stop."],
["Yaya ışığı yeşil. Yayalar önce sola, sonra sağa, sonra yine sola bakar ve karşıya geçer.", "The crossing light is green. People on foot look left, then right, then left again and cross the road."],
["Evet! Araba karada gider.", "Yes! A car goes on land."],
["Evet! Otobüs karada gider.", "Yes! A bus goes on land."],
["Evet! Tren karada gider.", "Yes! A train goes on land."],
["Evet! Bisiklet karada gider.", "Yes! A bicycle goes on land."],
["Evet! Kamyon karada gider.", "Yes! A truck goes on land."],
["Evet! Gemi denizde gider.", "Yes! A ship goes on the sea."],
["Evet! Yelkenli denizde gider.", "Yes! A sailboat goes on the sea."],
["Evet! Uçak havada gider.", "Yes! A plane goes in the air."],
["Evet! Helikopter havada gider.", "Yes! A helicopter goes in the air."],
["Evet! Sıcak hava balonu havada gider.", "Yes! A hot-air balloon goes in the air."],
["Ambulans hastaları hastaneye götürür.", "An ambulance takes sick people to hospital."],
["İtfaiye yangınları söndürür.", "A fire engine puts out fires."],
["Polis arabası bizi korur.", "A police car keeps us safe."],
["Prize asla dokunmayız. Elektrik çok tehlikelidir.", "We never touch a plug socket. Electricity is very dangerous."],
["Ocak ve fırın çok sıcaktır, elimizi yakar.", "The cooker and the oven are very hot. They can burn our hands."],
["Bıçak keskindir. Bıçağı yalnızca büyükler kullanır.", "Knives are sharp. Only grown-ups use knives."],
["İlacı yalnızca bir büyüğümüz verir.", "Only a grown-up gives us medicine."],
["Kibrit ve çakmak yangın çıkarabilir.", "Matches and lighters can start a fire."],
["Kask başımızı korur.", "A helmet protects our head."],
["Emniyet kemeri bizi korur.", "A seat belt keeps us safe."],
["Yaya geçidinden sağa sola bakarak geçeriz.", "We cross at the zebra crossing, looking left and right."],
["Makası böyle taşırsak kimseyi incitmeyiz.", "If we carry scissors like this, we don’t hurt anyone."],
["Pencereden ve balkondan sarkmak çok tehlikelidir.", "Leaning out of a window or over a balcony is very dangerous."],
["Yolda arabalar geçer. Parkta oynarız.", "Cars go along the road. We play in the park."],
["Suya her zaman bir büyüğümüzle gireriz.", "We always go into the water with a grown-up."],
["Diğerleri meyve.", "The others are fruit."],
["Diğerleri taşıt.", "The others are vehicles."],
["Diğerleri hayvan.", "The others are animals."],
["Diğerleri giysi.", "The others are clothes."],
["Diğerleri sebze.", "The others are vegetables."],
["Taş ağır.", "The stone is heavy."],
["Tüy hafif.", "The feather is light."],
["Sünger yumuşak.", "The sponge is soft."],
["Tahta sert.", "The wood is hard."],
["Kalemin ucu sivri.", "The pencil’s tip is sharp."],
["Kalemin ucu küt.", "The pencil’s tip is blunt."],
["Bu kitap kalın.", "This book is thick."],
["Bu kitap ince.", "This book is thin."],
["Bu elma tam.", "This apple is whole."],
["Bu elma yarım.", "This is half an apple."],
["Bu pasta bütün.", "This cake is whole."],
["Bu bir pasta parçası.", "This is a piece of cake."],
["Evet! Kâğıt kutusuna.", "Yes! In the paper bin."],
["Evet! Plastik kutusuna.", "Yes! In the plastic bin."],
["Evet! Cam kutusuna.", "Yes! In the glass bin."],
["Evet! Metal kutusuna.", "Yes! In the metal bin."],
["Gündüz güneş parlar.", "In the daytime, the sun shines."],
["Gece ay ve yıldızlar çıkar.", "At night, the moon and the stars come out."],
["Lamba yanıyor, oda aydınlık.", "The lamp is on. The room is bright."],
["Lamba sönük, oda karanlık.", "The lamp is off. The room is dark."],
["Bardak sağlam.", "The glass is not broken."],
["Bardak kırık.", "The glass is broken."],
["Civcivin tüyleri var, civciv tüylü.", "The chick has feathers."],
["Balığın tüyü yok, balık tüysüz.", "The fish has no feathers. It has scales."],
["Kuş canlıdır. Nefes alır, beslenir, büyür.", "A bird is a living thing. It breathes, eats and grows."],
["Top cansızdır. Nefes almaz, büyümez.", "A ball is not alive. It doesn’t breathe or grow."],
["Bu yol geniş.", "This road is wide."],
["Bu yol dar.", "This road is narrow."],
["Evet! Bu çocuk şaşkın.", "Yes! This child is surprised."],
["Evet! Bu çocuk utangaç.", "Yes! This child is shy."],
["Elma kırmızı.", "The apple is red."],
["Çilek kırmızı.", "The strawberry is red."],
["Domates kırmızı.", "The tomato is red."],
["Uğur böceği kırmızı.", "The ladybird is red."],
["Açık yeşil", "Light green"],
["Açık mavi", "Light blue"],
["Üç balonu boyayalım. Her balonu başka bir renge boya. Bir, iki, üç!", "Let’s colour three balloons. Colour each balloon a different colour. One, two, three!"],
["Parmak boyasıyla ağaç. Kâğıda kahverengi bir ağaç gövdesi ve dallar çiz. Parmağını boyaya batır. Dalların ucuna parmağınla yapraklar bas. Sonbahar için sarı ve turuncu, ilkbahar için yeşil ve pembe kullan. Kurumaya bırak, sonra ellerini yıka.", "Finger-paint tree. Draw a brown tree trunk and branches on paper. Dip your finger in paint. Press leaves at the ends of the branches with your finger. Use yellow and orange for autumn, and green and pink for spring. Leave it to dry, then wash your hands."],
["Yaprak baskısı. Bahçeden farklı şekillerde yapraklar topla. Yaprağın damarlı arka yüzünü boya. Boyalı yüzü kâğıda koy, üstüne elinle hafifçe bastır. Yaprağı yavaşça kaldır ve izine bak. Yaprakları büyükten küçüğe sırala.", "Leaf prints. Collect leaves of different shapes from the garden. Paint the bumpy back of a leaf. Put the painted side on the paper and press gently with your hand. Lift the leaf slowly and look at its print. Put the leaves in order from big to small."],
["Şekillerden resim. Şekilleri masaya koy ve adlarını söyle. Şekilleri birleştirip bir ev, araba ya da robot yap. Beğenince şekilleri kâğıda yapıştır. Kaç tane üçgen kullandığını say.", "Pictures from shapes. Put the shapes on the table and say their names. Put the shapes together to make a house, a car or a robot. When you like it, glue the shapes onto paper. Count how many triangles you used."],
["Kelebek simetrisi. Kâğıdı ortadan ikiye katla, sonra aç. Kâğıdın yalnızca bir yarısına boya damlat. Kâğıdı yeniden katla ve üstüne elinle bastır. Aç ve bak: iki taraf aynı oldu! Buna simetri denir. Kuruyunca ortasına kelebeğin gövdesini çiz.", "Butterfly symmetry. Fold the paper in half, then open it. Drip paint on only one half of the paper. Fold the paper again and press it with your hand. Open it and look: both sides are the same! This is called symmetry. When it is dry, draw the butterfly’s body in the middle."],
["Oyun hamurundan rakam ve harf. Hamurdan uzun yılanlar yuvarla. Yılanları rakamın ya da harfin üstüne yerleştir. Rakamı söyle ve o kadar küçük top yap: üç için üç top. Harfin sesini söyle: a, arının a sesi.", "Playdough numbers and letters. Roll long snakes of playdough. Lay the snakes on top of a number or a letter. Say the number and make that many little balls: three balls for three. Say the letter’s sound: a, a for apple."],
["Artık malzemeden marakas. Şişeye bir avuç nohut koy. Bir büyük kapağı sıkıca kapatıp bantlasın. Şişeyi renkli kâğıtlarla süsle. Şarkı söylerken ritim tut: önce yavaş, sonra hızlı salla.", "Recycled maracas. Put a handful of chickpeas in a bottle. Ask a grown-up to close the lid tightly and tape it. Decorate the bottle with coloured paper. Keep the beat while you sing: shake it slowly first, then fast."],
["Pamuklu bulut ve yağmur. Kâğıda yapıştırıcıyla bir bulut şekli çiz. Pamukları küçük parçalara ayırıp buluta yapıştır. Bulutun altına mavi kalemle yağmur damlaları çiz. Yağmurun nereden geldiğini konuşun: su buhar olur, buluta çıkar, yağmur olur.", "Cotton wool cloud and rain. Draw a cloud shape on paper with glue. Pull cotton wool into small pieces and stick them on the cloud. Draw raindrops under the cloud with a blue pencil. Talk about where rain comes from: water turns into vapour, rises into the clouds and comes down as rain."],
["Yırt, yapıştır: mozaik. Renkli kâğıtları küçük parçalara yırt. Parçaları renklerine göre grupla. Resmin içini parçalarla doldur. Kırmızı elma için kırmızı, mavi deniz için mavi parçalar seç.", "Tear and stick: mosaic. Tear coloured paper into small pieces. Sort the pieces by colour. Fill in the picture with the pieces. Choose red pieces for a red apple and blue pieces for a blue sea."],
["Limon sarı.", "The lemon is yellow."],
["Muz sarı.", "The banana is yellow."],
["Civciv sarı.", "The chick is yellow."],
["Güneş sarı.", "The sun is yellow."],
["Gökyüzü mavi.", "The sky is blue."],
["Deniz mavi.", "The sea is blue."],
["Bu kuş mavi.", "This bird is blue."],
["Balina mavi.", "The whale is blue."],
["Yaprak yeşil.", "The leaf is green."],
["Kurbağa yeşil.", "The frog is green."],
["Ispanak yeşil.", "Spinach is green."],
["Ağacın yaprakları yeşil.", "The tree’s leaves are green."],
["Havuç turuncu.", "The carrot is orange."],
["Portakal turuncu.", "The orange is orange."],
["Balkabağı turuncu.", "The pumpkin is orange."],
["Tilki turuncu.", "The fox is orange."],
["Üzüm mor.", "The grapes are purple."],
["Patlıcan mor.", "The aubergine is purple."],
["Menekşe mor.", "The violet is purple."],
["Bu çiçek pembe.", "This flower is pink."],
["Pamuk şeker pembe.", "Candyfloss is pink."],
["Bu dondurma pembe.", "This ice cream is pink."],
["Ayıcık kahverengi.", "The teddy bear is brown."],
["Çikolata kahverengi.", "Chocolate is brown."],
["Odun kahverengi.", "Wood is brown."],
["Bu ev şekillerden yapıldı: kare, üçgen, dikdörtgen ve daire. Şekilleri boya!", "This house is made of shapes: a square, a triangle, a rectangle and a circle. Colour the shapes!"],
["Arı, a sesiyle başlar. Arıyı sarı ve siyah boyayabilirsin.", "Bee begins with the letter B. You can colour the bee yellow and black."],
["Elma, e sesiyle başlar. Elmayı kırmızı, sarı ya da yeşil boyayabilirsin.", "Apple begins with the letter A. You can colour the apple red, yellow or green."],
["Bulutlardan yağmur yağıyor. Bulutu, yağmur damlalarını ve şemsiyeyi boya.", "Rain is falling from the clouds. Colour the cloud, the raindrops and the umbrella."],
["Tohum filizlendi ve çiçek açtı. Saksıyı, yaprakları ve çiçeği boya.", "The seed sprouted and the flower opened. Colour the pot, the leaves and the flower."],
["Dişlerimizi günde iki kez fırçalarız. Dişi ve diş fırçasını boya.", "We brush our teeth twice a day. Colour the tooth and the toothbrush."],
["Meyveler bizi sağlıklı tutar. Her gün meyve yeriz. Meyveleri boya.", "Fruit keeps us healthy. We eat fruit every day. Colour the fruit."],
["Davul çalalım: güm, güm, güm! Davulu ve tokmakları boya.", "Let’s play the drum: boom, boom, boom! Colour the drum and the sticks."],
["Gökkuşağında kırmızı, turuncu, sarı, yeşil, mavi ve mor renkler vardır. Dıştan içe sırayla boya.", "A rainbow has red, orange, yellow, green, blue and purple. Colour it in order, from the outside in."],
["Kelebeğin iki kanadı birbirinin aynısıdır. İki tarafı aynı renklerle boya.", "A butterfly’s two wings are the same. Colour both sides with the same colours."],
["Balık suda yaşar. Balığı, yosunları ve kabarcıkları boya.", "A fish lives in water. Colour the fish, the seaweed and the bubbles."],
["Ördek ve yaprak suyun üstünde yüzüyor. Taş ve kaşık dibe battı. Resmi boya.", "The duck and the leaf are floating on the water. The stone and the spoon sank to the bottom. Colour the picture."],
["Mıknatıs ataşı ve vidayı çekiyor. Tahta blok ve top çekilmiyor. Mıknatısı kırmızı ve maviye boyayabilirsin.", "The magnet pulls the paper clip and the screw. It doesn’t pull the wooden block or the ball. You can colour the magnet red and blue."],
["Şeker suda kayboluyor, taşlar ise dipte kalıyor. Bardakları ve şekerleri boya.", "The sugar disappears in the water, but the stones stay at the bottom. Colour the glasses and the sugar."],
["Fenerin ışığı cam bardaktan geçiyor ve duvarı aydınlatıyor. Feneri ve ışığı sarıya boyayabilirsin.", "The torch’s light goes through the glass and lights up the wall. You can colour the torch and the light yellow."],
["Sünger suyu emer, metal kaşık emmez. Süngeri, pamuğu ve damlalığı boya.", "A sponge soaks up water; a metal spoon doesn’t. Colour the sponge, the cotton wool and the dropper."],
["Yelpazeyle rüzgâr yaptık. Tüy, peçete ve yaprak uçuyor; taş ve elma yerinde duruyor. Resmi boya.", "We made wind with a fan. The feather, the napkin and the leaf are flying; the stone and the apple stay where they are. Colour the picture."],
["Güneşte buz ve çikolata eriyor, taş erimiyor. Güneşi sarı, çikolatayı kahverengi boyayabilirsin.", "In the sun, ice and chocolate melt, but a stone doesn’t. You can colour the sun yellow and the chocolate brown."],
["Top rampadan yuvarlanıyor, küp yuvarlanmıyor. Rampayı, topu ve küpü boya.", "The ball rolls down the ramp; the cube doesn’t roll. Colour the ramp, the ball and the cube."],
["Kırmızı ve mavi su, kâğıt havlu üzerinden yürüyüp ortadaki bardakta buluştu. Ortadaki suyu mora boya!", "Red and blue water walked along the kitchen paper and met in the middle glass. Colour the middle water purple!"],
["Fasulye pamukta filizlendi: kökleri, gövdesi ve yaprakları çıktı. Yaprakları yeşil boya.", "The bean sprouted in the cotton wool: its roots, stem and leaves came out. Colour the leaves green."],
["Sirke ile karbonat buluşunca balon kendi kendine şişti. Balonu en sevdiğin renge boya.", "When vinegar and baking soda met, the balloon blew up by itself. Colour the balloon your favourite colour."],
["Sütteki renkler deterjanla dans ediyor. Renk damlalarını kırmızı, sarı, mavi ve yeşil boya.", "The colours in the milk dance with the washing-up liquid. Colour the drops red, yellow, blue and green."],
["Kavanozdaki köpük bulut, renkli damlalarla ağırlaştı ve yağmur yağdı. Damlaları maviye boya.", "The foam cloud in the jar got heavy with coloured drops, and it rained. Colour the drops blue."],
["Düz suda yumurta battı, tuzlu suda yumurta yüzüyor. Bardakları ve yumurtaları boya.", "The egg sank in plain water and floats in salty water. Colour the glasses and the eggs."],
["Fenerin ışığı duvara düşüyor. Elimizle tavşan gölgesi yaptık. Gölgeyi gri ya da siyah boya.", "The torch’s light falls on the wall. We made a rabbit shadow with our hand. Colour the shadow grey or black."],
["Tuz serptiğimiz buz daha çabuk eriyor. Buzları açık maviye boyayabilirsin.", "The ice with salt on it melts faster. You can colour the ice light blue."],
["Deterjanlı parmağı suya değdirince karabiberler kenarlara kaçtı. Resmi boya.", "When we touched the water with a soapy finger, the pepper ran to the sides. Colour the picture."],
["Kâğıt çiçek suyun üstünde yavaş yavaş açılıyor. Çiçeği rengârenk boya.", "The paper flower opens slowly on the water. Colour the flower in lots of colours."],
["Ailemizin resmini çizelim.", "Let’s draw a picture of our family."],
["En sevdiğin hayvanı çiz.", "Draw your favourite animal."],
["Bir ev ve bir ağaç çiz.", "Draw a house and a tree."],
["Güneşli bir gün çiz.", "Draw a sunny day."],
["Yağmurlu bir gün çiz.", "Draw a rainy day."],
["En sevdiğin meyveyi çiz.", "Draw your favourite fruit."],
["Denizde yüzen bir balık çiz.", "Draw a fish swimming in the sea."],
["Kendi yüzünü çiz: gözler, burun, ağız.", "Draw your own face: eyes, nose and mouth."],
["Bir gökkuşağı çiz.", "Draw a rainbow."],
["Gece gökyüzünü çiz: ay ve yıldızlar.", "Draw the night sky: the moon and the stars."],
["Büyüklerin iki yüz altı kemiği vardır. Bebeklerin kemikleri daha çoktur; büyüdükçe bazıları birleşir.", "Grown-ups have two hundred and six bones. Babies have more bones; as they grow, some of them join together."],
["Süt, yoğurt ve peynir kemiklerimizi güçlendirir.", "Milk, yoghurt and cheese make our bones strong."],
["Koşmak, zıplamak ve oynamak kemiklerimizi sağlamlaştırır.", "Running, jumping and playing make our bones strong."],
["Bisiklete binerken kask takarız. Kask kafatasımızı korur.", "We wear a helmet when we ride a bike. A helmet protects our skull."],
["Gözlerimizle görürüz. Renkleri, şekilleri, resimleri görürüz.", "We see with our eyes. We see colours, shapes and pictures."],
["Kulaklarımızla duyarız. Müziği, kuş cıvıltısını duyarız.", "We hear with our ears. We hear music and birds singing."],
["Burnumuzla koklarız. Çiçeğin kokusunu alırız.", "We smell with our nose. We smell the flowers."],
["Dilimizle tadarız. Tatlı, tuzlu, ekşi tatları anlarız.", "We taste with our tongue. We can tell sweet, salty and sour tastes."],
["Derimizle, ellerimizle dokunuruz. Yumuşak mı, sert mi, sıcak mı, soğuk mu anlarız.", "We touch with our skin and our hands. We can tell if something is soft or hard, hot or cold."],
["Mutluyken gülümseriz. Arkadaşımla oynarken mutlu olurum.", "When we are happy, we smile. I am happy when I play with my friend."],
["Üzülünce ağzımız aşağı bakar, bazen ağlarız. Oyuncağım kırılınca üzülürüm.", "When we are sad, our mouth turns down, and sometimes we cry. I am sad when my toy breaks."],
["Kızınca kaşlarımız çatılır. Kızınca derin bir nefes alırım, sonra konuşurum.", "When we are angry, we frown. When I am angry, I take a deep breath, then I talk."],
["Korkunca gözlerimiz büyür. Korkunca bir büyüğüme sarılırım.", "When we are scared, our eyes get big. When I am scared, I hug a grown-up."],
["Şaşırınca ağzımız açılır, kaşlarımız kalkar. Sürpriz olunca şaşırırım.", "When we are surprised, our mouth opens and our eyebrows go up. I am surprised when there is a surprise."],
["Utanınca yanaklarımız kızarır. Yeni biriyle tanışırken utanabilirim.", "When we are shy, our cheeks go red. I can feel shy when I meet someone new."],
["Lütfen. Bir şey isterken lütfen deriz.", "Please. We say please when we ask for something."],
["Teşekkür ederim. Biri bize yardım edince ya da bir şey verince teşekkür ederim deriz.", "Thank you. We say thank you when someone helps us or gives us something."],
["Rica ederim. Biri bize teşekkür edince rica ederim deriz.", "You’re welcome. We say you’re welcome when someone thanks us."],
["Özür dilerim. Bir hata yapınca ya da birini üzünce özür dilerim deriz.", "Sorry. We say sorry when we make a mistake or upset someone."],
["Günaydın. Sabah uyanınca ve okula gelince günaydın deriz.", "Good morning. We say good morning when we wake up and when we come to school."],
["İyi geceler. Yatmadan önce iyi geceler deriz.", "Good night. We say good night before we go to bed."],
["Afiyet olsun. Yemek yiyen birine afiyet olsun deriz.", "Enjoy your meal. We say enjoy your meal to someone who is eating."],
["Geçmiş olsun. Hasta olan ya da canı yanan birine geçmiş olsun deriz.", "Get well soon. We say get well soon to someone who is ill or hurt."],
["Oyuncaklarımı toplarım.", "I tidy up my toys."],
["Sofrayı kurmaya yardım ederim.", "I help to set the table."],
["Çiçekleri sularım.", "I water the flowers."],
["Yatağımı toplarım.", "I make my bed."],
["Evcil hayvanımızın suyunu veririm.", "I give our pet its water."],
["Çöpleri ayırırım.", "I sort the rubbish."],
["Sonbahar. Sonbaharda yapraklar sararır ve dökülür. Hava serinler, sık sık yağmur yağar. Okullar açılır. Bazı kuşlar sıcak ülkelere göç eder.", "Autumn. In autumn, the leaves turn yellow and fall. The weather gets cool, and it often rains. School starts. Some birds fly to warm countries."],
["Kış. Kışın hava çok soğuktur. Kar yağar. Mont, bere, atkı ve eldiven giyeriz. Ayı ve kirpi gibi bazı hayvanlar kış uykusuna yatar.", "Winter. In winter, it is very cold. It snows. We wear a coat, a hat, a scarf and gloves. Some animals, like bears and hedgehogs, sleep all winter."],
["İlkbahar. İlkbaharda hava ısınır. Ağaçlar yeşerir, çiçekler açar. Göç eden kuşlar geri döner. Kelebekler ve arılar uçuşur.", "Spring. In spring, the weather gets warm. The trees turn green and the flowers open. The birds come back. Butterflies and bees fly about."],
["Yaz. Yazın hava sıcaktır, güneş çok parlar. İnce giysiler ve şapka giyeriz. Denize gideriz, karpuz yeriz. Okullar tatil olur.", "Summer. In summer, it is hot and the sun shines brightly. We wear light clothes and a hat. We go to the beach and eat watermelon. School is on holiday."],
["Hava güneşli. Gökyüzü açık, güneş parlıyor. Şapka takarız.", "It is sunny. The sky is clear and the sun is shining. We wear a hat."],
["Hava bulutlu. Güneş bulutların arkasına saklanmış.", "It is cloudy. The sun is hiding behind the clouds."],
["Hava yağmurlu. Şemsiye ve yağmurluk alırız, çizme giyeriz.", "It is rainy. We take an umbrella and a raincoat, and we wear boots."],
["Hava karlı. Mont, bere ve eldiven giyeriz. Kardan adam yapabiliriz.", "It is snowy. We wear a coat, a hat and gloves. We can make a snowman."],
["Hava rüzgârlı. Yapraklar uçuşur. Uçurtma uçurabiliriz.", "It is windy. The leaves are flying about. We can fly a kite."],
["Hava fırtınalı. Şimşek çakar, gök gürler. Evde güvende kalırız.", "It is stormy. There is lightning and thunder. We stay safe at home."],
["İnek çiftlikte yaşar. Bize süt verir. Möö!", "The cow lives on the farm. It gives us milk. Moo!"],
["Koyun çiftlikte yaşar. Yününden kazak yapılır. Mee!", "The sheep lives on the farm. Its wool is used to make jumpers. Baa!"],
["Tavuk çiftlikte yaşar. Bize yumurta verir. Gıt gıt gıdak!", "The hen lives on the farm. It gives us eggs. Cluck, cluck!"],
["Ördek çiftlikteki gölde yüzer. Vak vak!", "The duck swims in the pond on the farm. Quack, quack!"],
["Kedi evde ya da sokakta yaşar. Oynamayı ve uyumayı sever. Miyav!", "The cat lives at home or in the street. It likes playing and sleeping. Meow!"],
["Köpek evde ya da bahçede yaşar. Evimizi korur, sadık bir dosttur. Hav hav!", "The dog lives at home or in the garden. It guards our home. It is a loyal friend. Woof, woof!"],
["Baykuş ormanda yaşar. Gündüz uyur, gece uyanıktır. Uhu uhu!", "The owl lives in the forest. It sleeps in the day and is awake at night. Twit-twoo!"],
["Kuşlar ağaçlara yuva yapar. Cik cik!", "Birds build nests in trees. Tweet, tweet!"],
["Dinozorlar çok uzun zaman önce yaşadı. Nesilleri tükendi. Kemiklerini müzelerde görebiliriz.", "Dinosaurs lived a very long time ago. There are none left now. We can see their bones in museums."],
["Sabah. Sabah güneş doğar. Uyanırız, yüzümüzü yıkar, kahvaltı yaparız.", "Morning. In the morning, the sun rises. We wake up, wash our face and have breakfast."],
["Öğle. Öğle vakti güneş tepededir. Öğle yemeği yeriz.", "Midday. At midday, the sun is high in the sky. We have lunch."],
["Akşam. Akşam güneş batar. Ailemizle akşam yemeği yeriz.", "Evening. In the evening, the sun sets. We have dinner with our family."],
["Gece. Gece ay ve yıldızlar çıkar. Dişlerimizi fırçalar, uyuruz.", "Night. At night, the moon and the stars come out. We brush our teeth and go to sleep."],
["Pazartesi", "Monday"],
["Salı", "Tuesday"],
["Çarşamba", "Wednesday"],
["Perşembe", "Thursday"],
["Cuma", "Friday"],
["Cumartesi", "Saturday"],
["Pazar", "Sunday"],
["Güneş. Güneş bir yıldızdır. Bize ışık ve ısı verir.", "The Sun. The Sun is a star. It gives us light and heat."],
["Merkür. Merkür, Güneş'e en yakın gezegendir.", "Mercury. Mercury is the planet closest to the Sun."],
["Venüs. Venüs çok sıcak bir gezegendir.", "Venus. Venus is a very hot planet."],
["Dünya. Dünya bizim evimizdir. Üzerinde su, hava ve canlılar vardır.", "Earth. Earth is our home. It has water, air and living things."],
["Mars. Mars kırmızı gezegendir.", "Mars. Mars is the red planet."],
["Jüpiter. Jüpiter en büyük gezegendir.", "Jupiter. Jupiter is the biggest planet."],
["Satürn. Satürn'ün çok güzel halkaları vardır.", "Saturn. Saturn has beautiful rings."],
["Uranüs. Uranüs çok soğuk, mavi yeşil bir gezegendir.", "Uranus. Uranus is a very cold, blue-green planet."],
["Neptün. Neptün, Güneş'e en uzak gezegendir.", "Neptune. Neptune is the planet farthest from the Sun."],
["Ay, Dünya'nın etrafında döner. Geceleri gökyüzünde görürüz. Ay'ın ışığı aslında Güneş'ten gelir.", "The Moon goes around the Earth. We see it in the sky at night. The Moon’s light really comes from the Sun."],
["Dünya kendi etrafında döner. Dünya'nın Güneş'e bakan tarafında gündüz, öbür tarafında gece olur.", "The Earth spins around. It is day on the side facing the Sun, and night on the other side."],
["Kâğıt atıklar mavi kutuya.", "Paper rubbish goes in the blue bin."],
["Plastik atıklar sarı kutuya.", "Plastic rubbish goes in the yellow bin."],
["Cam atıklar yeşil kutuya.", "Glass rubbish goes in the green bin."],
["Metal atıklar gri kutuya.", "Metal rubbish goes in the grey bin."],
["Karşıdan karşıya yaya geçidinden geçeriz.", "We cross the road at the zebra crossing."],
["Geçmeden önce sola, sağa, sonra yine sola bakarız.", "Before we cross, we look left, right, then left again."],
["Yolda bir büyüğümüzün elini tutarız.", "On the road, we hold a grown-up’s hand."],
["Kaldırımda yürürüz, yolda oynamayız.", "We walk on the pavement. We don’t play in the road."],
["Arabada emniyet kemeri takarız, arka koltukta otururuz.", "In the car, we wear a seat belt and sit in the back seat."],
["Bisiklete binerken kask takarız.", "We wear a helmet when we ride a bike."],
["Siren çalan ambulansa, itfaiyeye ve polis arabasına yol veririz.", "We make way for an ambulance, a fire engine or a police car when its siren is on."],
["Araba karada gider.", "A car goes on land."],
["Otobüs karada gider.", "A bus goes on land."],
["Tren karada gider.", "A train goes on land."],
["Bisiklet karada gider.", "A bicycle goes on land."],
["Kamyon karada gider.", "A truck goes on land."],
["Gemi denizde gider.", "A ship goes on the sea."],
["Yelkenli denizde gider.", "A sailboat goes on the sea."],
["Uçak havada gider.", "A plane goes in the air."],
["Helikopter havada gider.", "A helicopter goes in the air."],
["Sıcak hava balonu havada gider.", "A hot-air balloon goes in the air."],
["Yangın çıkarsa 112’yi ararız.", "If there is a fire, we call one one two."],
["Biri çok hasta olursa ya da yaralanırsa 112’yi ararız.", "If someone is very ill or hurt, we call one one two."],
["Bir tehlike olursa 112’yi ararız.", "If there is danger, we call one one two."],
["kum", "sand"],
["Her sabah ve akşam onunla dişlerimizi temizleriz. Bu ne?", "We clean our teeth with it every morning and evening. What is it?"],
["bal", "honey"],
["Vız vız uçar, çiçeklerden bal yapar. Bu ne?", "It goes buzz, buzz and makes honey from flowers. What is it?"],
["buz", "ice"],
["Yağmur yağınca açarız, bizi ıslanmaktan korur. Bu ne?", "We open it when it rains. It keeps us dry. What is it?"],
["Sırtında evini taşır, yavaş yavaş yürür. Bu ne?", "It carries its house on its back and walks very slowly. What is it?"],
["Suda yaşar, yüzgeçleri var ama yürüyemez. Bu ne?", "It lives in water. It has fins, but it can’t walk. What is it?"],
["fare", "mouse"],
["dal", "branch"],
["Sabah doğar, akşam batar. Bize ışık ve ısı verir. Bu ne?", "It rises in the morning and sets in the evening. It gives us light and heat. What is it?"],
["Sarıdır, kıvrıktır. Kabuğunu soyarız, maymunlar çok sever. Bu ne?", "It is yellow and curved. We peel its skin, and monkeys love it. What is it?"],
["Geceleri gökyüzünde parlar. Bazen yuvarlak, bazen ince bir dilimdir. Bu ne?", "It shines in the sky at night. Sometimes it is round, sometimes a thin slice. What is it?"],
["Dört tekerleği var, korna çalar, yolda gider. Bu ne?", "It has four wheels, it beeps its horn and it goes along the road. What is it?"],
["duş", "shower"],
["Tik tak der, zamanı gösterir. Bu ne?", "It says tick-tock and tells the time. What is it?"],
["mum", "candle"],
["Kanatları rengârenktir, çiçekten çiçeğe uçar. Önce tırtıldı. Bu ne?", "Its wings are very colourful, and it flies from flower to flower. It used to be a caterpillar. What is it?"],
["Möö der, bize süt verir. Bu ne?", "It says moo and gives us milk. What is it?"],
["Beyazdır, soğuktur. Kışın gökten lapa lapa yağar. Bu ne?", "It is white and cold. In winter it falls from the sky in big flakes. What is it?"],
["tabak", "plate"],
["tuz", "salt"],
["Uzun kulakları var, havuç sever, zıp zıp zıplar. Bu ne?", "It has long ears, it loves carrots and it goes hop, hop, hop. What is it?"],
["simit", "simit"],
["dondurma", "ice cream"],
["yumurta", "egg"],
["Ece'nin kırmızı bir balonu vardı.", "Ece had a red balloon."],
["Bir gün parkta rüzgâr esti ve balon uçtu.", "One day in the park, the wind blew and the balloon flew away."],
["Balon yüksek bir ağaca takıldı.", "The balloon got stuck in a tall tree."],
["Dedesi uzun bir sopayla balonu kurtardı.", "Her grandpa rescued the balloon with a long stick."],
["Ece çok sevindi ve dedesine teşekkür etti.", "Ece was very happy and said thank you to her grandpa."],
["Balonun rengi neydi?", "What colour was the balloon?"],
["Balon nereye takıldı?", "Where did the balloon get stuck?"],
["Ece sonunda nasıl hissetti?", "How did Ece feel at the end?"],
["Minik Kirpi", "Little Hedgehog"],
["Sonbaharda minik kirpi kuru yapraklar topladı.", "In autumn, the little hedgehog collected dry leaves."],
["Yapraklardan sıcacık bir yuva yaptı.", "It made a warm, cosy nest from the leaves."],
["Kış gelince yuvasına girdi ve uzun bir uykuya daldı.", "When winter came, it went into its nest and fell into a long sleep."],
["Buna kış uykusu denir.", "This is called hibernation."],
["İlkbaharda çiçekler açınca kirpi uyandı ve karnını doyurmak için elma aradı.", "In spring, when the flowers opened, the hedgehog woke up and looked for apples to fill its tummy."],
["Kirpi ne topladı?", "What did the hedgehog collect?"],
["Yapraklar", "Leaves"],
["Kirpi kışın ne yaptı?", "What did the hedgehog do in winter?"],
["Uyudu", "It slept"],
["Yüzdü", "It floated"],
["Bisiklete bindi", "It rode a bike"],
["Kirpi uyanınca ne aradı?", "What did the hedgehog look for when it woke up?"],
["Can'ın Dişleri", "Can’s Teeth"],
["Can akşam yemeğinden sonra çok yorgundu.", "Can was very tired after dinner."],
["Annesi, dişlerini fırçaladın mı, diye sordu.", "His mum asked, have you brushed your teeth?"],
["Can hemen banyoya gitti.", "Can went to the bathroom right away."],
["Fırçasına bezelye kadar diş macunu koydu ve dişlerini güzelce fırçaladı.", "He put a pea-sized bit of toothpaste on his brush and brushed his teeth well."],
["Sonra yatağına girdi ve mışıl mışıl uyudu.", "Then he got into bed and slept soundly."],
["Can dişlerini ne zaman fırçaladı?", "When did Can brush his teeth?"],
["Can dişlerini neyle fırçaladı?", "What did Can brush his teeth with?"],
["Can en sonunda ne yaptı?", "What did Can do at the very end?"],
["Yağmurlu Gün", "A Rainy Day"],
["Bir sabah gökyüzünü kara bulutlar kapladı.", "One morning, dark clouds covered the sky."],
["Yağmur yağmaya başladı.", "It started to rain."],
["Ayşe yağmurluğunu ve çizmelerini giydi, şemsiyesini aldı.", "Ayşe put on her raincoat and boots and took her umbrella."],
["Yolda bir su birikintisine zıpladı. Şap!", "On the way, she jumped into a puddle. Splash!"],
["Eve dönünce annesiyle sıcak bir çorba içti.", "When she got home, she had hot soup with her mum."],
["Hava nasıldı?", "What was the weather like?"],
["Ayşe yanına ne aldı?", "What did Ayşe take with her?"],
["Dondurma", "Ice cream"],
["Eve dönünce ne içti?", "What did she have when she got home?"],
["Çorba", "Soup"],
["Gazoz", "Fizzy drink"],
["Sincap ile Kuş", "The Squirrel and the Bird"],
["Sincap kış için bir sürü fındık toplamıştı.", "The squirrel had collected lots of nuts for the winter."],
["Bir gün kar yağdı. Minik kuş çok acıkmıştı.", "One day it snowed. The little bird was very hungry."],
["Sincap fındıklarını kuşla paylaştı.", "The squirrel shared its nuts with the bird."],
["Kuş da sincaba güzel bir şarkı söyledi.", "And the bird sang a lovely song for the squirrel."],
["İki arkadaş birlikte çok mutlu oldu.", "The two friends were very happy together."],
["Sincap ne toplamıştı?", "What had the squirrel collected?"],
["Fındık", "Nuts"],
["Kim acıkmıştı?", "Who was hungry?"],
["Sonunda nasıl oldular?", "How did they feel at the end?"],
["Doğru! Hikâye bitti. Aferin!", "That’s right! The story is over. Well done!"],
["Topu masanın üstüne koy!", "Put the ball on the table!"],
["Topu masanın altına koy!", "Put the ball under the table!"],
["Topu kutunun içine koy!", "Put the ball in the box!"],
["Topu kutunun önüne koy!", "Put the ball in front of the box!"],
["Topu kutunun arkasına koy!", "Put the ball behind the box!"],
["Topu masanın yanına koy!", "Put the ball next to the table!"],
["Topu kutunun sağına koy!", "Put the ball to the right of the box!"],
["Topu masanın soluna koy!", "Put the ball to the left of the table!"],
["Bu beynim. Başımın içindedir. Düşünürüm, öğrenirim, hatırlarım. Bütün vücudumu beynim yönetir.", "This is my brain. It is inside my head. I think, learn and remember with it. My brain controls my whole body."],
["Bunlar akciğerlerim. Burnumdan aldığım hava akciğerlerime gider. Nefes alınca şişer, nefes verince söner.", "These are my lungs. The air I breathe in through my nose goes to my lungs. They fill up when I breathe in and empty when I breathe out."],
["Bu kalbim. Göğsümün içindedir. Kanı bütün vücuduma pompalar. Küt küt atar!", "This is my heart. It is inside my chest. It pumps blood all around my body. Thump, thump!"],
["Bu karaciğerim. Midemin yanındadır. Kanımı temizler, bana güç verir.", "This is my liver. It is next to my stomach. It cleans my blood and gives me energy."],
["Bu midem. Yediklerim yemek borusundan mideme iner. Midem yemekleri ezer ve karıştırır.", "This is my stomach. The food I eat goes down a tube into my stomach. My stomach mashes and mixes the food."],
["Bunlar bağırsaklarım. Çok uzun ve kıvrım kıvrımdır. Yemeklerdeki faydalı şeyleri vücuduma alır.", "These are my intestines. They are very long and twisty. They take the good things from food into my body."],
["Bu kafatasım. Sert bir kask gibi beynimi korur.", "This is my skull. It protects my brain like a hard helmet."],
["Bu omurgam. Sırtımdaki küçük kemikler üst üste dizilmiştir. Dik durmamı ve eğilmemi sağlar.", "This is my spine. The small bones in my back sit on top of each other. They help me stand up straight and bend."],
["Bunlar kaburgalarım. Bir kafes gibi kalbimi ve akciğerlerimi korur.", "These are my ribs. They protect my heart and lungs like a cage."],
["Bunlar kol kemiklerim. Kollarımı kaldırmamı ve bir şey taşımamı sağlar.", "These are my arm bones. They help me lift my arms and carry things."],
["Ellerimde çok sayıda küçük kemik vardır. Bu yüzden parmaklarımı oynatabilirim.", "There are lots of small bones in my hands. That is why I can move my fingers."],
["Bu kalça kemiğim. Bacaklarımı gövdeme bağlar. Oturmamı sağlar.", "This is my hip bone. It joins my legs to my body. It helps me sit."],
["Bunlar bacak kemiklerim. En uzun kemiğim bacağımdadır. Beni taşır, koşmamı sağlar.", "These are my leg bones. My longest bone is in my leg. They hold me up and help me run."],
["Kemiklerin birleştiği yerlere eklem denir. Dirseğim ve dizim eklemdir. Eklemler sayesinde kollarımı ve bacaklarımı bükerim.", "The places where bones meet are called joints. My elbow and my knee are joints. Joints help me bend my arms and legs."],
["Kemiğin dışı sert ve güçlüdür. Vücudumu taşır ve korur.", "The outside of a bone is hard and strong. It holds up and protects my body."],
["Kemiğin içi bal peteği gibi deliklidir. Bu yüzden kemikler hem sağlam hem hafiftir.", "The inside of a bone is full of holes, like a honeycomb. That is why bones are both strong and light."],
["Kemiğin ortasında ilik vardır. İlik kanımızı yapar.", "In the middle of a bone there is marrow. Marrow makes our blood."],
["Hepsi", "All"],
["Dinozorlar", "Dinosaurs"],
["yirmi bir", "twenty-one"],
["yirmi iki", "twenty-two"],
["yirmi üç", "twenty-three"],
["yirmi dört", "twenty-four"],
["yirmi beş", "twenty-five"],
["yirmi altı", "twenty-six"],
["yirmi yedi", "twenty-seven"],
["yirmi sekiz", "twenty-eight"],
["yirmi dokuz", "twenty-nine"],
["otuz", "thirty"],
["otuz bir", "thirty-one"],
["Ocak", "January"],
["Şubat", "February"],
["Mart", "March"],
["Nisan", "April"],
["Mayıs", "May"],
["Haziran", "June"],
["Temmuz", "July"],
["Ağustos", "August"],
["Eylül", "September"],
["Ekim", "October"],
["Kasım", "November"],
["Aralık", "December"],
["Neden su içmeliyiz?", "Why should we drink water?"],
["Vücudumuzun büyük bölümü sudur. Su içmezsek yorulur, hasta oluruz. Su büyümemize yardım eder.", "Most of our body is water. If we don’t drink water, we get tired and ill. Water helps us grow."],
["Kutup ayısı neden üşümez?", "Why don’t polar bears get cold?"],
["Kutup ayısının kalın bir kürkü ve derisinin altında yağ tabakası vardır. Bunlar onu bir mont gibi sıcak tutar.", "Polar bears have thick fur and a layer of fat under their skin. These keep them warm, like a coat."],
["Neden çiçekler solar?", "Why do flowers wilt?"],
["Çiçekler susuz ve ışıksız kalınca solar. Koparılan çiçekler de kökleri olmadığı için bir süre sonra solar.", "Flowers wilt when they have no water or light. Picked flowers wilt after a while because they have no roots."],
["Neden gökyüzü mavidir?", "Why is the sky blue?"],
["Güneş ışığı havaya çarpınca en çok mavi renk her yöne saçılır. Bu yüzden gökyüzünü mavi görürüz.", "When sunlight hits the air, blue light spreads out the most in every direction. That is why the sky looks blue."],
["Neden yağmur yağar?", "Why does it rain?"],
["Güneş suyu ısıtır, su buhar olup göğe yükselir. Buhar soğuyunca bulut olur. Bulut ağırlaşınca yağmur yağar.", "The sun warms the water, and the water turns into vapour and rises into the sky. When the vapour cools, it becomes a cloud. When the cloud gets heavy, it rains."],
["Neden gece karanlık olur?", "Why is it dark at night?"],
["Neden geri dönüşüm yapmalıyız?", "Why should we recycle?"],
["Atıkları ayırırsak yeniden kullanılır. Böylece daha az ağaç kesilir, dünyamız temiz kalır.", "If we sort our rubbish, it can be used again. Then fewer trees are cut down and our world stays clean."],
["Neden emniyet kemeri takmalıyız?", "Why should we wear a seat belt?"],
["Araba birden durursa emniyet kemeri bizi koltukta tutar ve korur.", "If the car stops suddenly, the seat belt holds us in our seat and keeps us safe."],
["Neden dişlerimizi fırçalarız?", "Why do we brush our teeth?"],
["Yemek artıkları dişlerimizde mikropları çoğaltır. Fırçalayınca dişlerimiz çürümez.", "Bits of food help germs grow on our teeth. When we brush, our teeth don’t get holes."],
["Neden ellerimizi yıkarız?", "Why do we wash our hands?"],
["Ellerimizde göremediğimiz mikroplar olur. Sabunla yıkayınca mikroplar gider.", "There are germs on our hands that we can’t see. When we wash with soap, the germs go away."],
["Neden okula gideriz?", "Why do we go to school?"],
["Okulda yeni şeyler öğreniriz, arkadaş ediniriz, birlikte oyun oynarız.", "At school we learn new things, make friends and play together."],
["Neden telefondan ses gelir?", "Why does sound come out of a phone?"],
["Telefon sesimizi elektriğe çevirip çok hızlı gönderir. Öbür telefon onu yeniden sese çevirir.", "A phone turns our voice into electricity and sends it very fast. The other phone turns it back into sound."],
["Önce tohumu toprağa ekeriz.", "First we plant the seed in the soil."],
["Sonra filiz çıkar.", "Then a shoot comes up."],
["En sonunda çiçek açar.", "At last, a flower opens."],
["Önce tırtıl yaprak yer.", "First the caterpillar eats leaves."],
["Sonra kendine bir koza örer.", "Then it makes a cocoon around itself."],
["Kozadan kelebek çıkar.", "A butterfly comes out of the cocoon."],
["Önce küçük bir kar topu yaparız.", "First we make a small snowball."],
["Sonra kar topunu yuvarlayıp büyütürüz.", "Then we roll the snowball to make it bigger."],
["En sonunda kardan adam yaparız.", "At last, we make a snowman."],
["Elma bütündür.", "The apple is whole."],
["Elmayı ısırırız.", "We bite the apple."],
["Geriye koçanı kalır.", "The core is left."],
["Önce yumurta vardır.", "First there is an egg."],
["Sonra yumurta çatlar.", "Then the egg cracks."],
["Yumurtadan civciv çıkar.", "A chick comes out of the egg."],
["Civciv büyür, tavuk olur.", "The chick grows and becomes a hen."],
["Sabah uyanırız.", "In the morning, we wake up."],
["Okula gideriz.", "We go to school."],
["Akşam ailemizle yemek yeriz.", "In the evening, we eat with our family."],
["Gece uyuruz.", "At night, we sleep."],
["Dik çizgiler çizelim. Yeşil noktadan başla, yukarıdan aşağıya çiz.", "Let’s draw straight lines down. Start at the green dot and draw from top to bottom."],
["Yatay çizgiler çizelim. Soldan sağa doğru çiz.", "Let’s draw lines across. Draw from left to right."],
["Eğik çizgiler çizelim. Yukarıdan aşağıya, kaydırak gibi çiz.", "Let’s draw slanted lines. Draw from top to bottom, like a slide."],
["Zikzak çizelim. Dağların tepesine çık, aşağı in.", "Let’s draw a zigzag. Go up to the top of the mountains, then down."],
["Dalgalı çizgi çizelim. Deniz dalgası gibi yumuşak çiz.", "Let’s draw a wavy line. Draw it softly, like a sea wave."],
["Tepeler çizelim. Yukarı çık, aşağı in.", "Let’s draw hills. Go up, then down."],
["Çanaklar çizelim. Aşağı in, yukarı çık.", "Let’s draw bowls. Go down, then up."],
["Merdiven çizelim. Bir yukarı, bir yana.", "Let’s draw stairs. One up, one across."],
["Helezon çizelim. Ortadan başla, dışarı doğru dön.", "Let’s draw a spiral. Start in the middle and go round and out."],
["TR", "TR"],
["Türkçe", "ABC"],
["Starino", "Starino"],
["Durdur", "Stop"],
["Minik yıldızların oyun dünyası", "A world of play for little stars"],
["3–6 yaş çocuklar için oyunlar, deneyler, boyamalar ve yarışmalar. Okul öncesi programındaki alanlara göre hazırlandı.", "Games, experiments, colouring and quizzes for children aged 3 to 6. Made for the areas of the preschool programme."],
["Oyuncuyu değiştir", "Change player"],
["Değiştir", "Change"],
["İlerleme", "Progress"],
["Say, rakam yaz, topla, çıkar, örüntü, geri say.", "Count, write numbers, add, take away, patterns, count down."],
["Sesli harfler, hece, uyak, çizgi çalışması, hikâye, bilmece.", "Letters A to Z, first sounds, tracing, rhymes, clapping, stories and riddles."],
["Zıt kavramlar, üstünde–altında, sıralama.", "Opposites, on and under, putting things in order."],
["Renkleri tanı, boyaları karıştır, yarış.", "Learn colours, mix paints and play a quiz."],
["Daire, çember, kare… tanı ve çiz.", "Circle, ring, square… learn and draw them."],
["Fen eğitimi: 18 resimli deney ve fen yarışması.", "Science: 18 picture experiments and a science quiz."],
["Mevsimler, hava durumu, hayvanlar, zaman, uzay, geri dönüşüm.", "Seasons, weather, animals, time, space and recycling."],
["Vücudum, iç organlar, kemikler, beş duyu, duygular, ailem, meslekler.", "My body, organs, bones, the five senses, feelings, my family, jobs."],
["Trafik, taşıtlar, güvenli–tehlikeli, deprem, 112.", "Traffic, vehicles, safe or dangerous, earthquakes, 112."],
["Beslenme, el yıkama, diş fırçalama, tuvalet, hareket.", "Healthy eating, washing hands, brushing teeth, the toilet, moving."],
["Çalgılar, ince–kalın, hızlı–yavaş, yüksek–kısık, ritim, şarkılar.", "Instruments, high and low, fast and slow, loud and quiet, rhythm, songs."],
["Boyama sayfaları, resim yap, ayna resmi, sanat etkinlikleri.", "Colouring pages, drawing, mirror pictures, art activities."],
["Hafıza kartları, gölge, farklı olanı bul, ne önce?", "Memory cards, shadows, find the odd one out, what comes first?"],
["Veliler için", "For parents"],
["Nasıl kullanılır, evde neler yapılır.", "How to use it and what to do at home."],
["Bu uygulama Millî Eğitim Bakanlığının resmî uygulaması değildir. Okul öncesi eğitim programındaki alanlar örnek alınarak öğretmenler ve veliler için hazırlanmıştır. Seslendirme, bilgisayarla üretilmiş doğal Türkçe sestir. Çocuk adları, fotoğraflar, yıldızlar ve cevaplar yalnızca bu cihazda tutulur; hiçbir yere gönderilmez.", "This app is not an official app of the Ministry of National Education. It was made for teachers and parents, based on the areas of the preschool programme. The voices are natural computer voices. Children’s names, photos, stars and answers are kept only on this device and are never sent anywhere."],
["Say, rakam yaz, topla, çıkar. Örüntüyü bul, sıra sayılarını öğren, geriye doğru say ve yarış.", "Count, write numbers, add and take away. Find the pattern, learn first, second, third, count down and play a quiz."],
["Bölüm", "Section"],
["Sayılar", "Numbers"],
["Rakam yaz", "Write numbers"],
["Kaç tane?", "How many?"],
["Bir bakışta", "At a glance"],
["Toplama", "Adding"],
["Çıkarma", "Taking away"],
["Örüntü", "Patterns"],
["Kaçıncı?", "Which one?"],
["Geri say", "Count down"],
["Yarışma", "Quiz"],
["Dinle", "Listen"],
["Elmalara dokunarak say!", "Touch the apples and count!"],
["Onluk çerçeve", "Ten frame"],
["Sayı seç", "Choose a number"],
["Önceki sayı", "Previous number"],
["Sonraki sayı", "Next number"],
["Bununla ilgili boyama sayfası", "A colouring page about this"],
["Boya: Üç balon", "Colour: Three balloons"],
["Boya, çiz, ayna resmi yap ve evde sanat etkinlikleri hazırla.", "Colour, draw, make mirror pictures and get ready for art activities at home."],
["Boyama", "Colouring"],
["Resim yap", "Drawing"],
["Ayna resmi", "Mirror picture"],
["Sanat etkinlikleri", "Art activities"],
["Boyama sayfası grubu", "Colouring page group"],
["Alanlar (12)", "Areas (12)"],
["Fen deneyleri (18)", "Science experiments (18)"],
["Boyama sayfaları", "Colouring pages"],
["Şekillerden ev", "House of shapes"],
["A: arı", "A: apple"],
["E: elma", "B: bee"],
["Bulut ve yağmur", "Cloud and rain"],
["Saksıda çiçek", "Flower in a pot"],
["Pırıl pırıl diş", "Sparkling tooth"],
["Meyve tabağı", "Fruit plate"],
["Gökkuşağı", "Rainbow"],
["Boya rengi", "Paint colour"],
["Fırça kalınlığı", "Brush size"],
["Orta", "Medium"],
["Geri al", "Undo"],
["Temizle", "Clear"],
["Bitti", "Done"],
["Sonraki sayfa", "Next page"],
["Rakam seç", "Choose a number"],
["Çizim alanı", "Drawing area"],
["Nasıl yazılır?", "How do we write it?"],
["Sil", "Clear"],
["Kalem rengi", "Pencil colour"],
["Mavi kalem", "Blue pencil"],
["Kırmızı kalem", "Red pencil"],
["Yeşil kalem", "Green pencil"],
["Mor kalem", "Purple pencil"],
["Sayı aralığı", "Number range"],
["Sayı aralığı:", "Number range:"],
["Soruyu dinle", "Listen to the question"],
["Yeni soru", "New question"],
["Göster", "Show"],
["1. Öğren", "1. Learn"],
["2. Uygula", "2. Practise"],
["Sayılar:", "Numbers:"],
["5’e kadar", "Up to 5"],
["10’a kadar", "Up to 10"],
["Önceki adım", "Previous step"],
["İleri", "Next"],
["Başka örnek", "Another example"],
["Hazırım, uygulayalım", "I’m ready, let’s practise"],
["artı", "plus"],
["Ekle, bir araya getir.", "Add, put together."],
["eksi", "minus"],
["Çıkar, ayır.", "Take away, separate."],
["eşittir", "equals"],
["Sonucu gösterir.", "It shows the answer."],
["Sepetten çıkanlar", "Taken out of the basket"],
["Sonraki", "Next"],
["Birlikte sayalım", "Let’s count together"],
["Baştan başla", "Start again"],
["Toplama ve çıkarma soruları", "Adding and taking away questions"],
["Toplama–çıkarma soruları:", "Adding and taking away questions:"],
["Yok", "None"],
["Tek başıma", "On my own"],
["Her doğru cevap 1 puan ve 1 yıldız. Yanlışların not edilir ve sonra yeniden sorulur.", "Each right answer is 1 point and 1 star. Mistakes are noted and asked again later."],
["İki takım", "Two teams"],
["Kırmızı ve Mavi takım sırayla cevaplar. Sınıfta oynamak için.", "The Red and Blue teams take turns to answer. For playing in class."],
["Doğru cevap yeşil olan.", "The right answer is the green one."],
["Sonraki soru", "Next question"],
["Dik çizgiler", "Lines down"],
["Yatay çizgiler", "Lines across"],
["Eğik çizgiler", "Slanted lines"],
["Zikzak", "Zigzag"],
["Dalgalı çizgi", "Wavy line"],
["Tepeler", "Hills"],
["Çanaklar", "Bowls"],
["Merdiven", "Stairs"],
["Helezon", "Spiral"],
["Nasıl çizilir?", "How do we draw it?"],
["Zıt kavramları öğren: büyük–küçük, dolu–boş, sıcak–soğuk… Nesnelerin yerini söyle: üstünde, altında, içinde. Sırala ve yarış.", "Learn opposites: big and small, full and empty, hot and cold… Say where things are: on, under, in. Put things in order and play a quiz."],
["Zıt kavramlar", "Opposites"],
["Nerede?", "Where?"],
["Hangisi?", "Which one?"],
["Sırala", "Put in order"],
["Önceki", "Previous"],
["büyük – küçük", "big – small"],
["uzun – kısa", "long – short"],
["dolu – boş", "full – empty"],
["sıcak – soğuk", "hot – cold"],
["açık – kapalı", "open – closed"],
["ıslak – kuru", "wet – dry"],
["temiz – kirli", "clean – dirty"],
["hızlı – yavaş", "fast – slow"],
["ağır – hafif", "heavy – light"],
["yumuşak – sert", "soft – hard"],
["sivri – küt", "sharp – blunt"],
["kalın – ince", "thick – thin"],
["tam – yarım", "whole – half"],
["bütün – parça", "whole – piece"],
["gündüz – gece", "day – night"],
["aydınlık – karanlık", "bright – dark"],
["sağlam – kırık", "not broken – broken"],
["tüylü – tüysüz", "with feathers – without feathers"],
["canlı – cansız", "alive – not alive"],
["geniş – dar", "wide – narrow"],
["Öğren", "Learn"],
["Oyna", "Play"],
["Cümleyi dinle", "Listen to the sentence"],
["Yönergeyi dinle", "Listen to the instruction"],
["Tekrar sorusu", "Review question"],
["Renkleri tanı, hangi renklerin karışımı olduğunu öğren, yarış.", "Learn the colours, find out which colours mix to make them, and play a quiz."],
["Balonu bul", "Find the balloon"],
["Karıştır", "Mix"],
["Hangi renk olur?", "What colour will it make?"],
["Renk seç", "Choose a colour"],
["Kırmızı olan şeyler. Resme dokun, dinle!", "Things that are red. Touch a picture and listen!"],
["ana renktir", "primary colour"],
["Ana renk, başka renkleri karıştırarak elde edilmez.", "A primary colour can’t be made by mixing other colours."],
["Sonraki renk", "Next colour"],
["Boya: Gökkuşağı", "Colour: Rainbow"],
["Tekrar dinle", "Listen again"],
["Boyalar", "Paints"],
["Boyalardan ikisine dokun.", "Touch two of the paints."],
["Bir boya daha seç.", "Choose one more paint."],
["Şekilleri tanı, köşelerini say, parmağınla çiz, yarış.", "Learn the shapes, count their corners, draw them with your finger and play a quiz."],
["Şekil çiz", "Draw a shape"],
["Şekli bul", "Find the shape"],
["Şekil seç", "Choose a shape"],
["Daire, içi dolu bir yuvarlaktır. Köşesi ve kenarı yoktur.", "A circle is a round shape that is filled in. It has no corners and no sides."],
["Madeni para, düğme, tabak", "A coin, a button, a plate"],
["Daire: içi dolu", "Circle: filled in"],
["Çember: içi boş", "Ring: empty inside"],
["Sonraki şekil", "Next shape"],
["Boya: Şekillerden ev", "Colour: House of shapes"],
["Noktalı çizgiyle", "With a dotted line"],
["Serbest çizim", "Free drawing"],
["Yeşil noktadan başla, çizginin üstünden git. Daire içi dolu olduğu için sonra içini de boyayabilirsin!", "Start at the green dot and follow the line. A circle is filled in, so you can colour the inside afterwards!"],
["Çember hangisi? Dokun!", "Which one is the ring? Touch it!"],
["Daire hangisi? Dokun!", "Which one is the circle? Touch it!"],
["Fen eğitimi", "Science"],
["Bir deney seç. Önce tahmin et, sonra adım adım ne olduğunu gör. Sonra evde gerçeğini yap!", "Choose an experiment. Guess first, then see what happens step by step. Then try it for real at home!"],
["Tahmin et ve dene", "Guess and try"],
["Nesneleri iki gruba ayırma deneyleri", "Experiments sorting things into two groups"],
["15 dakika", "15 minutes"],
["10 dakika", "10 minutes"],
["Hazırlık 5 dakika, bekleme 30 dakika", "5 minutes to get ready, 30 minutes to wait"],
["10 soru, tek kişi ya da iki takım", "10 questions, on your own or in two teams"],
["Deneylerden sorular", "Questions about the experiments"],
["Adım adım resimli deneyler", "Step-by-step picture experiments"],
["Önce tahmin et, sonra adım adım ne olduğunu gör", "Guess first, then see what happens step by step"],
["Adım adım resimli", "Step by step with pictures"],
["Hazırlık 10 dakika, izleme birkaç saat", "10 minutes to get ready, a few hours to watch"],
["Hazırlık 10 dakika, gözlem 1 hafta", "10 minutes to get ready, 1 week to watch"],
["Hazırlık 5 dakika, bekleme 10 dakika", "5 minutes to get ready, 10 minutes to wait"],
["5 dakika", "5 minutes"],
["20 dakika", "20 minutes"],
["Deneylerle ilgili 18 boyama sayfası", "18 colouring pages about the experiments"],
["Fen boyamalarına git", "Go to science colouring"],
["Deneye git: Batar mı, yüzer mi?", "Go to the experiment: Does it sink or float?"],
["Fen eğitimi: tüm deneyler", "Science: all the experiments"],
["Fen: gözlem, tahmin, sınıflandırma", "Science: observing, guessing, sorting"],
["Matematik: sayma", "Maths: counting"],
["Türkçe: konuşma", "Language: speaking"],
["Malzemeler", "You will need"],
["Büyük şeffaf bir kap ya da leğen", "A big clear bowl or tub"],
["Taş, mantar tıpa, metal kaşık, plastik top, yaprak, elma, bozuk para, tahta blok", "A stone, a cork, a metal spoon, a plastic ball, a leaf, an apple, a coin and a wooden block"],
["Gerçek hayatta nasıl yapılır?", "How do we do it in real life?"],
["Kabı yarısına kadar suyla doldur.", "Fill the bowl halfway with water."],
["Her nesneyi eline al: ağır mı, hafif mi?", "Pick up each thing: is it heavy or light?"],
["Önce tahminini söyle, sonra nesneyi suya yavaşça bırak.", "First say your guess, then gently put the thing in the water."],
["Batanları bir yana, yüzenleri öbür yana ayır.", "Put the things that sink on one side and the things that float on the other."],
["1. Önce tahmin et", "1. Guess first"],
["Suya bırakınca ne olur? Her resme dokun, dinle. Sonra bir düğmeye dokun.", "What happens when we put it in water? Touch each picture and listen. Then touch a button."],
["Bu deneyin boyama sayfası", "The colouring page for this experiment"],
["Boya: Batar mı, yüzer mi?", "Colour: Does it sink or float?"],
["Mevsimleri, hava durumunu, hayvanların nerede yaşadığını, günün bölümlerini, uzayı, geri dönüşümü ve bayramlarımızı öğren. Merak ettiğin “Neden?” sorularının cevabını dinle.", "Learn about the seasons, the weather, where animals live, the parts of the day, space, recycling and our holidays. Listen to the answers to the “Why?” questions you wonder about."],
["Mevsimler", "Seasons"],
["Hava durumu", "Weather"],
["Hayvanlar", "Animals"],
["Zaman", "Time"],
["Uzay", "Space"],
["Geri dönüşüm", "Recycling"],
["Neden?", "Why?"],
["Eylül, Ekim, Kasım", "September, October, November"],
["Aralık, Ocak, Şubat", "December, January, February"],
["Mart, Nisan, Mayıs", "March, April, May"],
["Haziran, Temmuz, Ağustos", "June, July, August"],
["Hangi mevsim?", "Which season?"],
["Bugün hava nasıl?", "What is the weather like today?"],
["Per", "Thu"],
["Cum", "Fri"],
["Cmt", "Sat"],
["Paz", "Sun"],
["Pzt", "Mon"],
["Sal", "Tue"],
["Çar", "Wed"],
["Ne giyeriz?", "What do we wear?"],
["Nerede yaşar?", "Where does it live?"],
["Kim böyle der?", "Who says this?"],
["Haftanın günleri", "Days of the week"],
["Ne zaman?", "When?"],
["Gece ve gündüz", "Day and night"],
["Vücudunu, iç organlarını, kemiklerini ve beş duyunu tanı. Duygularını adlandır. Güzel sözleri, doğru davranışları, aileni ve meslekleri öğren.", "Get to know your body, your organs, your bones and your five senses. Name your feelings. Learn kind words, good behaviour, your family and jobs."],
["Vücudum", "My body"],
["İç organlar", "Organs"],
["Kemikler", "Bones"],
["Beş duyu", "Five senses"],
["Duygular", "Feelings"],
["Doğru mu?", "Is it right?"],
["Güzel sözler", "Kind words"],
["Ailem", "My family"],
["Meslekler", "Jobs"],
["Çocuk resmi", "Picture of a child"],
["Resimde bir organa ya da aşağıdaki düğmelere dokun.", "Touch an organ in the picture or one of the buttons below."],
["Kalbini dinle", "Listen to your heart"],
["Dinlenirken", "Resting"],
["Koşunca", "Running"],
["İskelet", "Skeleton"],
["Resimde bir kemiğe ya da aşağıdaki düğmelere dokun.", "Touch a bone in the picture or one of the buttons below."],
["Kemik nasıl yapılmış?", "What is a bone made of?"],
["Kemiğin içi", "Inside a bone"],
["Sert kabuk", "Hard outside"],
["Bal peteği gibi iç", "Inside like a honeycomb"],
["İlik", "Marrow"],
["Biliyor musun?", "Did you know?"],
["Büyüklerin 206 kemiği vardır.", "Grown-ups have 206 bones."],
["Süt, yoğurt, peynir", "Milk, yoghurt, cheese"],
["Hareket et", "Move about"],
["Kask tak", "Wear a helmet"],
["Hangisiyle?", "With which one?"],
["Balon nefesi", "Balloon breathing"],
["Kızgın, korkmuş ya da üzgün olduğunda balon gibi nefes al: Burnundan nefes al, balon büyüsün. Ağzından yavaşça ver, balon küçülsün.", "When you are angry, scared or sad, breathe like a balloon: Breathe in through your nose and the balloon gets bigger. Breathe out slowly through your mouth and the balloon gets smaller."],
["Başla", "Start"],
["Birden çok cevap doğru olabilir.", "More than one answer can be right."],
["Evde neler yaparım?", "What do I do at home?"],
["Evde herkesin bir görevi vardır.", "Everyone at home has a job."],
["Kim yapar?", "Who does it?"],
["Trafik ışıklarını ve kurallarını öğren. Taşıtları tanı. Güvenli ve tehlikeli durumları ayır. Depremde ne yapacağını ve 112’yi öğren.", "Learn the traffic lights and the road rules. Get to know vehicles. Tell safe from dangerous. Learn what to do in an earthquake, and learn about 112."],
["Trafik", "Traffic"],
["Taşıtlar", "Vehicles"],
["Güvenli mi?", "Is it safe?"],
["Deprem", "Earthquake"],
["Acil 112", "Emergency 112"],
["Taşıt ışığı: Kırmızı", "Traffic light: Red"],
["Taşıt ışığı", "Traffic light"],
["Yaya ışığı", "Pedestrian light"],
["Trafik kuralları", "Road rules"],
["Ne yaparsın?", "What do you do?"],
["Taşıt ışığı: Yeşil", "Traffic light: Green"],
["Acil durum taşıtları", "Emergency vehicles"],
["Nerede gider?", "Where does it go?"],
["Deprem çantasında neler olur?", "What goes in an earthquake bag?"],
["Su ve paketli yiyecek", "Water and packed food"],
["El feneri ve pil", "A torch and batteries"],
["Düdük", "A whistle"],
["İlk yardım malzemeleri", "First aid things"],
["Battaniye ve yedek giysi", "A blanket and spare clothes"],
["Unutma!", "Remember!"],
["Pencere, ayna ve dolap yanından uzak dur.", "Stay away from windows, mirrors and cupboards."],
["Asansöre binme, merdivenden koşma.", "Don’t use the lift. Don’t run on the stairs."],
["Sarsıntı bitince bir büyüğünle toplanma alanına git.", "When the shaking stops, go to the meeting area with a grown-up."],
["Ara", "Call"],
["Ne zaman 112’yi ararız?", "When do we call 112?"],
["Yangın", "Fire"],
["Biri çok hasta", "Someone is very ill"],
["Tehlike", "Danger"],
["Önce ne zaman, ne sıklıkla yiyeceğimizi öğren. Sonra oyna, ellerini yıka, dişlerini fırçala, hareket et!", "First learn when and how often to eat each food. Then play, wash your hands, brush your teeth and move!"],
["Beslenme oyunu", "Food game"],
["El yıkama", "Washing hands"],
["Diş fırçalama", "Brushing teeth"],
["Tuvalet", "Toilet"],
["Hareket zarı", "Movement dice"],
["Ne sıklıkla yemeliyiz?", "How often should we eat it?"],
["Meyve", "Fruit"],
["Sebze", "Vegetables"],
["Ekmek ve tahıllar", "Bread and grains"],
["Mercimek, nohut", "Lentils, chickpeas"],
["Kızartma", "Fried food"],
["Ne zaman yemeliyiz?", "When should we eat?"],
["Kahvaltı", "Breakfast"],
["Güne kahvaltıyla başlarız. Peynir, yumurta, ekmek, domates ve süt bize güç verir.", "We start the day with breakfast. Cheese, eggs, bread, tomatoes and milk give us energy."],
["Kuşluk", "Mid-morning"],
["Ara öğün", "Snack"],
["Acıkınca bir meyve ya da bir kâse yoğurt yeriz.", "When we are hungry, we eat a piece of fruit or a bowl of yoghurt."],
["Öğle yemeği", "Lunch"],
["Öğle yemeğinde sebze, çorba, pilav ya da makarna yeriz.", "At lunch we eat vegetables, soup, rice or pasta."],
["İkindi", "Afternoon"],
["İkindi vakti süt, ayran ya da meyve iyi gelir.", "In the afternoon, milk, a yoghurt drink or fruit is good for us."],
["Akşam yemeği", "Dinner"],
["Akşam yemeğini ailemizle birlikte sofrada yeriz.", "We eat dinner at the table with our family."],
["Yatmadan önce", "Before bed"],
["Yatmadan önce şeker yemeyiz ve dişlerimizi fırçalarız.", "Before bed we don’t eat sweets, and we brush our teeth."],
["Şimdi oyuna geç", "Now let’s play"],
["Bu yiyeceği ne sıklıkla yemeliyiz?", "How often should we eat this food?"],
["Bir daha düşünelim. Şekerli, çok tuzlu ya da yağlı yiyecekler dişlerimize ve sağlığımıza zarar verebilir. Ara sıra ve az yiyelim.", "Let’s think again. Sugary, very salty or fatty foods can hurt our teeth and our health. Let’s eat them only sometimes, and just a little."],
["Ne zaman yıkarız?", "When do we wash?"],
["Yemekten önce ve sonra", "Before and after eating"],
["Tuvaletten sonra", "After using the toilet"],
["Dışarıdan eve gelince", "When we come home from outside"],
["Hapşırınca, öksürünce, burnunu silince", "After sneezing, coughing or wiping our nose"],
["Hayvanları sevdikten sonra", "After stroking animals"],
["Gerekenler", "You will need"],
["Temiz bir havlu", "A clean towel"],
["İki dakika fırçalama saati", "Two-minute brushing timer"],
["Hazır olunca başlat. Her 30 saniyede başka bir yeri fırçalarız.", "Press start when you are ready. Every 30 seconds we brush a different part."],
["Başlat", "Start"],
["Ne zaman fırçalarız?", "When do we brush?"],
["Her sabah kahvaltıdan sonra", "Every morning after breakfast"],
["Her akşam yatmadan önce", "Every evening before bed"],
["Yatmadan önce fırçaladıktan sonra artık bir şey yemeyiz, yalnızca su içeriz", "After brushing before bed, we don’t eat anything else; we only drink water"],
["Yumuşak, küçük başlı bir çocuk diş fırçası", "A soft children’s toothbrush with a small head"],
["Florürlü diş macunu (bezelye tanesi kadar)", "Fluoride toothpaste (a pea-sized bit)"],
["Bir bardak su", "A glass of water"],
["Bir büyüğün yardımı", "Help from a grown-up"],
["Üstteki dişler", "Top teeth"],
["Tuvalete gitmek istediğinde bir büyüğüne söyleyebilirsin.", "When you need the toilet, you can tell a grown-up."],
["Kapıyı kapatmak senin hakkındır.", "You have the right to close the door."],
["Okulda da evdeki gibi yaparız.", "At school we do the same as at home."],
["Kaza olursa üzülme; herkesin başına gelebilir.", "If there is an accident, don’t be sad; it can happen to anyone."],
["Tuvalet kâğıdı", "Toilet paper"],
["Sabun ve su", "Soap and water"],
["Gerekirse küçük bir basamak", "A small step if needed"],
["Zarı at", "Roll the dice"],
["Hazır mısın? Zara dokun!", "Ready? Touch the dice!"],
["Çalgıları dinle. Önce ince–kalın sesi ve hızlı–yavaş müziği öğren, sonra soruları cevapla. Ritim tut, şarkı çal!", "Listen to the instruments. First learn high and low sounds and fast and slow music, then answer the questions. Keep the beat and play songs!"],
["Çalgılar", "Instruments"],
["İnce–kalın", "High and low"],
["Hızlı–yavaş", "Fast and slow"],
["Yüksek–kısık", "Loud and quiet"],
["Ritim", "Rhythm"],
["Şarkılar", "Songs"],
["Davul çal", "Play the drum"],
["Adını dinle", "Listen to its name"],
["Darbuka çal", "Play the darbuka"],
["Tef çal", "Play the tambourine"],
["Marakas çal", "Play the maracas"],
["Üçgen zil çal", "Play the triangle"],
["Ksilofon çal", "Play the xylophone"],
["Piyano çal", "Play the piano"],
["Boya: Davul", "Colour: Drum"],
["2. Sorular", "2. Questions"],
["İnce ses", "High sound"],
["Kuş sesi gibi yüksek, cıvıl cıvıl", "High and chirpy, like a bird"],
["Kalın ses", "Low sound"],
["Ayı sesi gibi tok ve derin", "Deep and strong, like a bear"],
["Kalından inceye merdiven", "A ladder from low to high"],
["Uzun çubuklar kalın, kısa çubuklar ince ses verir. Dinle ve çubukların yanışını izle.", "Long bars make low sounds; short bars make high sounds. Listen and watch the bars light up."],
["Sol", "Sol"],
["La", "La"],
["Si", "Si"],
["Do", "Do"],
["Re", "Re"],
["Mi", "Mi"],
["Fa", "Fa"],
["Kalından inceye", "From low to high"],
["İnceden kalına", "From high to low"],
["Çalgılarda ince ve kalın", "High and low in instruments"],
["Hazırım, sorulara geç", "I’m ready, on to the questions"],
["Tavşan gibi koşar", "It runs like a rabbit"],
["Kaplumbağa gibi ağır ağır yürür", "It walks slowly, like a tortoise"],
["Aynı şarkı: hızlı ve yavaş", "The same song: fast and slow"],
["\"Daha dün annemizin\" ezgisini önce hızlı, sonra yavaş dinle. Ezgi aynı, yalnızca hızı değişiyor.", "Listen to “Twinkle, Twinkle, Little Star” fast first, then slow. The tune is the same; only the speed changes."],
["Önce hızlı, sonra yavaş", "Fast first, then slow"],
["Hızlı çal", "Play fast"],
["Yavaş çal", "Play slow"],
["Davulla hızlı ve yavaş", "Fast and slow on the drum"],
["Hızlı davul", "Fast drum"],
["Yavaş davul", "Slow drum"],
["Soru", "Question"],
["Güçlü, gür ses. Aslan kükremesi gibi.", "A strong, loud sound. Like a lion’s roar."],
["Hafif, alçak ses. Fare tıkırtısı gibi.", "A soft, quiet sound. Like a mouse tapping."],
["Şarkı seç", "Choose a song"],
["Serbest çal", "Free play"],
["Daha dün annemizin", "Twinkle, Twinkle, Little Star"],
["İyi ki doğdun", "Happy Birthday"],
["Neşeye övgü", "Ode to Joy"],
["Küçük kuzu", "Mary Had a Little Lamb"],
["Tembel çocuk", "Are You Sleeping?"],
["Londra köprüsü", "London Bridge"],
["Ay ışığında", "In the Moonlight"],
["Küçük Hans", "Little Hans"],
["Kayıkçı", "Row, Row, Row Your Boat"],
["+ Benim şarkım", "+ My song"],
["Sol (kalın)", "Sol (low)"],
["La (kalın)", "La (low)"],
["Si (kalın)", "Si (low)"],
["Do (ince)", "Do (high)"],
["Kendi şarkını kaydet", "Record your own song"],
["Kaydı başlat", "Start recording"],
["Vazgeç", "Cancel"],
["Kaydı başlat, çubuklara sırayla dokun, sonra \"Kaydı bitir\". Notalar ve aralarındaki süreler kaydedilir.", "Start recording, tap the bars one by one, then press “Stop recording”. The notes and the gaps between them are saved."],
["Sesi dinle", "Listen to the sound"],
["Resim alanı", "Drawing area"],
["Kalem kalınlığı", "Pencil size"],
["Bana fikir ver", "Give me an idea"],
["Nasıl?", "How?"],
["Parmak boyasıyla ağaç", "Finger-paint tree"],
["Sanat · Fen", "Art · Science"],
["Beyaz kâğıt", "White paper"],
["Kahverengi boya kalemi", "A brown crayon"],
["Parmak boyası: kırmızı, sarı, turuncu, yeşil", "Finger paint: red, yellow, orange, green"],
["Islak mendil", "Wet wipes"],
["Nasıl yapılır?", "How do we make it?"],
["Kâğıda kahverengi bir ağaç gövdesi ve dallar çiz.", "Draw a brown tree trunk and branches on paper."],
["Parmağını boyaya batır.", "Dip your finger in the paint."],
["Dalların ucuna parmağınla yapraklar bas.", "Press leaves at the ends of the branches with your finger."],
["Sonbahar için sarı ve turuncu, ilkbahar için yeşil ve pembe kullan.", "Use yellow and orange for autumn, and green and pink for spring."],
["Kurumaya bırak, sonra ellerini yıka.", "Leave it to dry, then wash your hands."],
["Ne öğrenir?", "What does it teach?"],
["Renkler, mevsimler, parmak kasları.", "Colours, seasons, finger muscles."],
["Yaprak baskısı", "Leaf prints"],
["Fen · Sanat", "Science · Art"],
["Farklı şekillerde yapraklar", "Leaves of different shapes"],
["Guaj ya da sulu boya", "Poster paint or watercolours"],
["Fırça", "A brush"],
["Bahçeden farklı şekillerde yapraklar topla.", "Collect leaves of different shapes from the garden."],
["Yaprağın damarlı arka yüzünü boya.", "Paint the bumpy back of a leaf."],
["Boyalı yüzü kâğıda koy, üstüne elinle hafifçe bastır.", "Put the painted side on the paper and press gently with your hand."],
["Yaprağı yavaşça kaldır ve izine bak.", "Lift the leaf slowly and look at its print."],
["Yaprakları büyükten küçüğe sırala.", "Put the leaves in order from big to small."],
["Doğayı gözlemleme, büyük ve küçük, desen.", "Looking at nature, big and small, patterns."],
["Şekillerden resim", "Pictures from shapes"],
["Matematik · Sanat", "Maths · Art"],
["Bir büyüğün kestiği renkli kâğıt şekiller: daire, kare, üçgen, dikdörtgen", "Coloured paper shapes cut out by a grown-up: circles, squares, triangles, rectangles"],
["Yapıştırıcı", "Glue"],
["Büyük bir kâğıt", "A big sheet of paper"],
["Şekilleri masaya koy ve adlarını söyle.", "Put the shapes on the table and say their names."],
["Şekilleri birleştirip bir ev, araba ya da robot yap.", "Put the shapes together to make a house, a car or a robot."],
["Beğenince şekilleri kâğıda yapıştır.", "When you like it, glue the shapes onto paper."],
["Kaç tane üçgen kullandığını say.", "Count how many triangles you used."],
["Geometrik şekiller, sayma, hayal gücü.", "Shapes, counting, imagination."],
["Kelebek simetrisi", "Butterfly symmetry"],
["İki ya da üç renk guaj boya", "Two or three colours of poster paint"],
["Kâğıdı ortadan ikiye katla, sonra aç.", "Fold the paper in half, then open it."],
["Kâğıdın yalnızca bir yarısına boya damlat.", "Drip paint on only one half of the paper."],
["Kâğıdı yeniden katla ve üstüne elinle bastır.", "Fold the paper again and press it with your hand."],
["Aç ve bak: iki taraf aynı oldu! Buna simetri denir.", "Open it and look: both sides are the same! This is called symmetry."],
["Kuruyunca ortasına kelebeğin gövdesini çiz.", "When it is dry, draw the butterfly’s body in the middle."],
["Simetri, renk karışımı, sebep ve sonuç.", "Symmetry, mixing colours, cause and effect."],
["Oyun hamurundan rakam ve harf", "Playdough numbers and letters"],
["Matematik · Türkçe", "Maths · Language"],
["Oyun hamuru: 2 su bardağı un, 1 su bardağı tuz, yeteri kadar su, birkaç damla gıda boyası", "Playdough: 2 cups of flour, 1 cup of salt, enough water and a few drops of food colouring"],
["Büyük yazılmış bir rakam ya da harf", "A big written number or letter"],
["Hamurdan uzun yılanlar yuvarla.", "Roll long snakes of playdough."],
["Yılanları rakamın ya da harfin üstüne yerleştir.", "Lay the snakes on top of the number or the letter."],
["Rakamı söyle ve o kadar küçük top yap: üç için üç top.", "Say the number and make that many little balls: three balls for three."],
["Harfin sesini söyle: a, arının a sesi.", "Say the letter’s sound: a, a for apple."],
["Rakam ve harf şekli, el kasları, sayma.", "Number and letter shapes, hand muscles, counting."],
["Dikkat:", "Careful:"],
["Tuzlu hamur yenmez; oynarken bir büyük yanında olsun.", "Salt dough is not for eating; a grown-up should be nearby while you play."],
["Artık malzemeden marakas", "Recycled maracas"],
["Müzik · Sanat", "Music · Art"],
["Temiz, boş, küçük bir plastik şişe", "A clean, empty, small plastic bottle"],
["Bir avuç nohut ya da pirinç", "A handful of chickpeas or rice"],
["Bant", "Tape"],
["Renkli kâğıt ya da çıkartma", "Coloured paper or stickers"],
["Şişeye bir avuç nohut koy.", "Put a handful of chickpeas in the bottle."],
["Bir büyük kapağı sıkıca kapatıp bantlasın.", "A grown-up closes the lid tightly and tapes it."],
["Şişeyi renkli kâğıtlarla süsle.", "Decorate the bottle with coloured paper."],
["Şarkı söylerken ritim tut: önce yavaş, sonra hızlı salla.", "Keep the beat while you sing: shake it slowly first, then fast."],
["Ritim, hızlı ve yavaş, geri dönüşüm.", "Rhythm, fast and slow, recycling."],
["Nohut ve pirinç küçük çocukların ağzına gidebilir; bir büyük gözetiminde yapın.", "Small children may put chickpeas and rice in their mouths; do this with a grown-up watching."],
["Pamuklu bulut ve yağmur", "Cotton wool cloud and rain"],
["Mavi ya da beyaz kâğıt", "Blue or white paper"],
["Mavi boya kalemi", "A blue crayon"],
["Kâğıda yapıştırıcıyla bir bulut şekli çiz.", "Draw a cloud shape on paper with glue."],
["Pamukları küçük parçalara ayırıp buluta yapıştır.", "Pull the cotton wool into small pieces and stick them on the cloud."],
["Bulutun altına mavi kalemle yağmur damlaları çiz.", "Draw raindrops under the cloud with a blue pencil."],
["Yağmurun nereden geldiğini konuşun: su buhar olur, buluta çıkar, yağmur olur.", "Talk about where rain comes from: water turns into vapour, rises into the clouds and comes down as rain."],
["Hava durumu, dokunma duyusu, su döngüsü.", "Weather, the sense of touch, the water cycle."],
["Yırt, yapıştır: mozaik", "Tear and stick: mosaic"],
["Sanat · Renkler", "Art · Colours"],
["Eski dergi ya da renkli kâğıtlar", "Old magazines or coloured paper"],
["Üstüne büyük bir elma ya da balık çizilmiş kâğıt", "A sheet of paper with a big apple or fish drawn on it"],
["Renkli kâğıtları küçük parçalara yırt.", "Tear coloured paper into small pieces."],
["Parçaları renklerine göre grupla.", "Sort the pieces by colour."],
["Resmin içini parçalarla doldur.", "Fill in the picture with the pieces."],
["Kırmızı elma için kırmızı, mavi deniz için mavi parçalar seç.", "Choose red pieces for a red apple and blue pieces for a blue sea."],
["Parmak kasları, renklere göre gruplama, sabır.", "Finger muscles, sorting by colour, patience."],
["Hafıza kartlarını eşleştir, gölgeleri bul, farklı olanı seç, olayları sıraya koy.", "Match the memory cards, find the shadows, pick the odd one out and put events in order."],
["Hafıza", "Memory"],
["Gölge", "Shadows"],
["Farklı olan", "Odd one out"],
["Ne önce?", "What comes first?"],
["Kapalı kart", "Card facing down"],
["Yeni oyun", "New game"],
["Resim", "Picture"],
["Sağlık", "Health"],
["Dikkat", "Attention"]]);
/* ---------- v11: kalıp ekran yazıları (sayılı, adlı) ---------- */

{const R=(re,f)=>ENT.push([re,f]),G1={Paz:'Sun',Pzt:'Mon',Sal:'Tue','Çar':'Wed',Per:'Thu',Cum:'Fri',Cmt:'Sat','Bugün':'Today'},M1={Oca:'Jan','Şub':'Feb',Mar:'Mar',Nis:'Apr',May:'May',Haz:'Jun',Tem:'Jul','Ağu':'Aug',Eyl:'Sep',Eki:'Oct',Kas:'Nov',Ara:'Dec'};
 const g='(Paz|Pzt|Sal|Çar|Per|Cum|Cmt|Bugün)',ay='(\\d+) ('+Object.keys(M1).join('|')+')',X=s=>new RegExp('^'+s+'$');
 R(X(g),m=>G1[m[1]]);R(X(g+' \\('+ay+'\\)'),m=>`${G1[m[1]]} (${m[2]} ${M1[m[3]]})`);
 R(X(g+', '+ay+': (\\d+) doğru, (\\d+) yanlış'),m=>`${G1[m[1]]}, ${m[2]} ${M1[m[3]]}: ${m[4]} right, ${m[5]} wrong`);
 R(/^(.+): (\d+) doğru, (\d+) yanlış \((\d+) cevap\)$/,m=>`${EE(m[1])}: ${m[2]} right, ${m[3]} wrong (${m[4]} ${m[4]==='1'?'answer':'answers'})`);
 R(/^(.+): alanlara göre düzey$/,m=>`${m[1]}: level by area`);R(/^(.+): ilerleme$/,m=>`${m[1]}: progress`);
 R(/^(\d) yaş:$/,m=>`Age ${m[1]}:`);R(/^(\d) yaş \((yükseldi|kolaylaştı)\)$/,m=>`Age ${m[1]} (${m[2]==='yükseldi'?'moved up':'made easier'})`);
 R(/^Tüm alanlarda (\d) yaş düzeyi kullanılıyor\. Kendiliğinden ayarlama kapalı\.$/,m=>`The age ${m[1]} level is used in all areas. Automatic change is off.`);
 R(/^(\d) yaş düzeyi\. Cevaplar, doğru oranı ve tekrar edilmesi gereken konular\.$/,m=>`Age ${m[1]} level. Answers, right answers and topics to review.`);
 R(/^Tekrar et \((\d+) konu\)$/,m=>`Review (${m[1]} ${m[1]==='1'?'topic':'topics'})`);R(/^(\d+) gün sonra$/,m=>`In ${m[1]} ${m[1]==='1'?'day':'days'}`);
 R(/^Evet, (.+) için tüm kayıtları sil$/,m=>`Yes, delete all records for ${m[1]}`);R(/^Evet, (.+) silinsin$/,m=>`Yes, delete ${m[1]}`);
 R(/^(\d+) konu tekrar bekliyor\. (.+)$/,m=>`${m[1]} ${m[1]==='1'?'topic is':'topics are'} waiting for review. ${EE(m[2])}`);
 R(/^Boyama alanı: (.+)$/,m=>`Colouring area: ${EE(m[1])}`);R(/^köşe (\d+)$/,m=>`corner ${m[1]}`);
 R(/^(.+) olan şeyler\. Resme dokun, dinle!$/,m=>`Things that are ${EE(m[1]).toLowerCase()}. Touch a picture and listen!`);
 R(/^(.+): bir onluk \(10\) ve (\d) birlik\.$/,m=>`${enCap(EE(m[1]))}: one ten (10) and ${m[2]} ${m[2]==='1'?'one':'ones'}.`);R(/^Yirmi: bir onluk \(10\) ve bir onluk daha\.$/,()=>'Twenty: one ten (10) and one more ten.')}

{const nm=s=>{const e=enT(s);return e==null?null:e};
 const R=(re,f)=>ENT.push([re,f]);
 R(/^(\D+?) (\d+)$/,(m)=>{const e=nm(m[1]);return e&&!/\d/.test(m[1])?e+' '+m[2]:null});
 R(/^Adım (\d+) \/ (\d+)$/,m=>`Step ${m[1]} of ${m[2]}`);
 R(/^Adım (\d+) \/ (\d+) · Örnek (\d+) \/ (\d+)$/,m=>`Step ${m[1]} of ${m[2]} · Example ${m[3]} of ${m[4]}`);
 R(/^Soru (\d+) \/ (\d+)$/,m=>`Question ${m[1]} of ${m[2]}`);
 R(/^Seviye (\d+) \/ (\d+) · (.+)$/,m=>{const e=nm(m[3]);return e?`Level ${m[1]} of ${m[2]} · ${e}`:null});
 R(/^(\d+) \/ (\d+) · (.+)$/,m=>{const e=nm(m[3]);return e?`${m[1]} of ${m[2]} · ${e}`:null});
 R(/^Puan: (\d+)$/,m=>`Score: ${m[1]}`);R(/^Hamle: (\d+)$/,m=>`Moves: ${m[1]}`);
 R(/^(\d+) tahmin kaldı\.$/,m=>`${m[1]} ${m[1]==='1'?'guess':'guesses'} left.`);
 R(/^(\d+) nokta$/,m=>`${m[1]} ${m[1]==='1'?'dot':'dots'}`);
 R(/^(\d+) yaş$/,m=>`Age ${m[1]}`);R(/^(\d+) yaş düzeyi$/,m=>`Age ${m[1]} level`);
 R(/^(\d+) yaş düzeyi · (\d+) yıldız$/,m=>`Age ${m[1]} level · ${m[2]} ${m[2]==='1'?'star':'stars'}`);
 R(/^\((\d+) yaş düzeyi\)$/,m=>`(age ${m[1]} level)`);
 R(/^Üç sepet \((\d+) yaş düzeyi\)$/,m=>`Three baskets (age ${m[1]} level)`);R(/^İki sepet \((\d+) yaş düzeyi\)$/,m=>`Two baskets (age ${m[1]} level)`);
 R(/^(.+) oynuyor$/,m=>`${m[1]} is playing`);R(/^(.+) için düzey:$/,m=>`Level for ${m[1]}:`);
 R(/^Sepet: (\d+) elma$/,m=>`Basket: ${m[1]} ${m[1]==='1'?'apple':'apples'}`);R(/^Kutu: (\d+) top$/,m=>`Box: ${m[1]} ${m[1]==='1'?'ball':'balls'}`);
 R(/^Aferin! (\d+) tane (.+)\.$/,m=>{const e=nm(m[2]);return e?`Well done! ${NEc(+m[1])} ${plE(e,+m[1])}.`:null});
 R(/^· (.+)$/,m=>{const n=NW.indexOf(m[1]);return n>=0?'· '+ENUM[n]:(nm(m[1])?'· '+nm(m[1]):null)});
 R(/^(.+), adım (\d+)$/,m=>{const e=nm(m[1]);return e?`${e}, step ${m[2]}`:null});
 R(/^Deprem adımı (\d+)$/,m=>`Earthquake step ${m[1]}`);
 R(/^Tuvalet adımları, adım (\d+)$/,m=>`Toilet steps, step ${m[1]}`);
 R(/^Boy (\d+)$/,m=>`Size ${m[1]}`);
 R(/^(Kırmızı|Sarı|Mavi) bir$/,m=>`${enCap(EE(m[1].toLowerCase()))} is a`);
 R(/^Bugün (\d+) (\S+) (\d+), (\S+)\.$/,m=>{const a=nm(m[2]),d=nm(m[4]);return a&&d?`Today is ${d}, ${m[1]} ${a} ${m[3]}.`:null});
 R(/^Bugün \((.+)\)$/,m=>`Today (${m[1]})`);
 R(/^[a-z]+(?: · [a-z]+)+$/,m=>m[0]);
 R(/^(?:Do|Re|Mi|Fa|Sol|La|Si)$/,m=>m[0]);
 R(/^Boya: (.+)$/,m=>{const e=nm(m[1]);return e?'Colour: '+e:null});
 R(/^Deneye git: (.+)$/,m=>{const e=nm(m[1]);return e?'Go to the experiment: '+e:null});
}
{const R=(re,f)=>ENT.push([re,f]),nm=s=>enT(s);
 R(/^Her nokta bir nesne\. (\d+) göz boş\.$/,m=>`Each dot is one thing. ${m[1]} ${m[1]==='1'?'box is':'boxes are'} empty.`);
 R(/^Aferin! (\S+) balonu buldun\.$/,m=>{const e=nm(m[1].toLowerCase());return e?`Well done! You found the ${e.toLowerCase()} balloon.`:null});
 R(/^Bu (\S+)\. Bir daha dene!$/,m=>{const e=nm(m[1]);return e?`This is ${e.toLowerCase()}. Try again!`:null});
 R(/^Bu bir (.+)\. Tekrar bak!$/,m=>{const e=nm(m[1]);return e?`This is ${aan(e.toLowerCase())}. Look again!`:null});
 R(/^(.+) hangisi\? Dokun!$/,m=>{const e=nm(m[1].toLocaleLowerCase('tr'));return e?`Which one is the ${e.toLowerCase()}? Touch it!`:null});
 R(/^(.+) için zorlandığı sorular$/,m=>`Questions ${m[1]} found hard`);
 trSet('Büyük daire uzun (ta), küçük daire kısa (ti) vuruş.','A big circle is a long beat (ta); a small circle is a short beat (ti).');
 ABCL.forEach(L=>ABCW[L].forEach(([i,w])=>trSet(w,w)));}
trSet('ana renktir.','primary colour.');
{const R=(re,f)=>ENT.push([re,f]),nm=s=>enT(s);
 trSet('Yeni noktalar','New dots');trSet('Doğru!','That’s right!');
 R(/^Evet, (\d+) nokta! Bir bakışta buldun\.$/,m=>`Yes, ${NE(+m[1])} ${m[1]==='1'?'dot':'dots'}! You saw it at a glance.`);
 R(/^Bu (\S+)\. (\S+) olanı bul!$/,m=>{const a=nm(m[1]),b=nm(m[2].toLocaleLowerCase('tr'));return a&&b?`This is ${a.toLowerCase()}. Find the ${b.toLowerCase()} one!`:null});}
trSet('Bir daha düşünelim.','Let’s think again.');
/* ---------- v11: konuşma kalıplarının İngilizcesi (P anahtarına göre) ---------- */
/* her kalıp çağrıldığında Türkçe sonucu ile İngilizcesi sözlüğe kaydedilir */
const PEN={
 ok:'Well done!',dogru:'That’s right!',again:'Let’s try again.',sayAgain:'Shall we count again?',lookAgain:'Let’s look again.',listenAgain:'Let’s listen again.',
 drawOk:'Great writing!',drawNo:'Try a little more. Follow the dotted line.',drawEmpty:'Draw with your finger first.',freeOk:'Lovely drawing!',free:'Free drawing. Draw anything you like!',sndOn:'Sound on',
 dogruN:n=>`That’s right! ${NEc(n)}.`,
 hepsi:(n,o)=>`${n===1?'There is one':'There are '+NE(n)}! ${NEc(n)} ${plE(EE(o.n),n)}.`,
 kac:o=>`How many ${plE(EE(o.n),2)} are there?`,
 digT:n=>n<10?null:`${NEc(n)}: first we write ${NE(Math.floor(n/10))}, then ${NE(n%10)}.`,
 col:c=>{const n=enCap(EE(c.n));return c.mix?`${n}. ${EE(c.t)} ${n} is made by mixing ${listE(c.mix.map(k=>EE(low(PN(k).n))))}.`:`${n}. ${EE(c.t)} ${n} is a primary colour.`},
 balOk:c=>`Well done! The ${EE(c.n)} balloon.`,buRenk:c=>`This is ${EE(c.n)}.`,
 mixed:(a,b)=>{const r=MIX[[a,b].sort().join('+')];return `${enCap(listE([a,b].map(k=>EE(low(PN(k).n)))))} make ${EE(r[0])}!`},
 mixOk:q=>`Yes! It makes ${EE(COLS[q[q.length-1]].n)}.`,
 shp:s=>`${enCap(EE(s.n))}. ${EE(s.t)}`,shpOk:s=>`Well done! This is ${aan(EE(s.n))}.`,shpBu:s=>`This is ${aan(EE(s.n))}.`,
 kose:n=>`${NEc(n)} corners!`,ciz:s=>`How do we draw ${aan(EE(s.n))}? Start at the green dot.`,
 moveEnd:'Super! You did it.',food:f=>`${enCap(EE(f[1]))}: every day, or only sometimes?`,foodWrong:'Let’s think again.',
 herGun:'Which one should we eat every day?',araSira:'Which one should we eat only sometimes?',
 ince:'Yes, a high sound! Like a bird.',kalin:'Yes, a low sound! Like a bear.',hizli:'Yes, fast! Like a rabbit.',yavas:'Yes, slow! Like a tortoise.',
 rtListen:'Listen and repeat!',rtYou:'Now you play!',rtOk:'Great! You kept the beat.',xyNext:'Tap the shining bar.',xyDone:'The song is over! Bravo!',
 qStart:'The quiz is starting!',qRed:'Red team’s turn.',qBlue:'Blue team’s turn.',qWrong:'This is the right answer.',
 qGold:'The quiz is over! Gold medal!',qSilver:'The quiz is over! Silver medal!',qBronze:'The quiz is over! Bronze medal!',
 qRedWin:'The quiz is over! The red team wins!',qBlueWin:'The quiz is over! The blue team wins!',qTie:'The quiz is over! It’s a draw! Both teams were great.',
 foodOk:f=>`Yes! ${enCap(EE(f[1]))}: ${EE(FQN[f[2]]).toLowerCase()}.`,
 besIntro:'Let’s learn which foods we eat, when, and how often.',besGo:'Now let’s play!',neZaman:'We eat three main meals and two snacks a day.',
 lvUp:'Great! You moved up a level!',tekrarIntro:'Review time! Let’s practise the questions you found hard.',tekrarEnd:'Review finished! You worked very hard.',tekrarNone:'There is nothing to review right now. Well done!',
 inceT:'A high sound is light and chirpy, like a bird.',kalinT:'A low sound is deep and strong, like a bear.',ladderUp:'Let’s go up from low to high.',ladderDown:'Let’s go down from high to low.',
 insPitch:'The drum makes a low sound. The triangle makes a high sound.',pitchReady:'Now it’s your turn! Listen and answer.',
 birinci:'First',ikinci:'Second',evetBirinci:'Yes, the first one!',evetIkinci:'Yes, the second one!',
 hizliT:'Fast music runs, like a rabbit.',yavasT:'Slow music walks slowly, like a tortoise.',ayniSarki:'Let’s listen to the same song fast, then slow.',
 xyListen:'First, let’s listen to the song.',xyYou:'Now you play! Tap the shining bar.',recStart:'Recording! Tap the bars.',recSaved:'Your song is saved!',
 timerStart:'Two minutes of brushing! Start with your top teeth.',timer2:'Now brush your bottom teeth.',timer3:'Now brush the inside of your teeth.',timer4:'Now brush the tops of your teeth and your tongue.',timerEnd:'All done! Your teeth are sparkling clean.',
 addQ:(a,b)=>`What is ${NE(a)} plus ${NE(b)}?`,addOk:(a,b)=>`Yes! ${NEc(a)} plus ${NE(b)} equals ${NE(a+b)}.`,
 subQ:(a,b)=>`What is ${NE(a)} take away ${NE(b)}?`,subOk:(a,b)=>`Yes! ${NEc(a)} take away ${NE(b)} equals ${NE(a-b)}.`,
 addL1:a=>`There ${a===1?'is one apple':'are '+NE(a)+' apples'} on the plate.`,addL2:b=>`We add ${NE(b)} more ${b===1?'apple':'apples'}.`,
 addL3:'Let’s put them all together.',addL4:'Now let’s count them all.',
 addL5:(a,b)=>`${NEc(a)} plus ${NE(b)} equals ${NE(a+b)}. Now there are ${NE(a+b)} apples.`,
 subL1:a=>`We have ${NE(a)} ${a===1?'balloon':'balloons'}.`,subL2:b=>`${NEc(b)} ${b===1?'balloon flies':'balloons fly'} away.`,subL3:'How many balloons are left? Let’s count.',
 subL4:(a,b)=>`${NEc(a)} take away ${NE(b)} equals ${NE(a-b)}. ${a-b===1?'One balloon is':NEc(a-b)+' balloons are'} left.`,
 plusT:'The plus sign means add. We put two groups together.',minusT:'The minus sign means take away. We take some away from a group.',equalT:'The equals sign shows the answer.',
 rngSet:n=>`Now we count from one to ${NE(n)}.`,
 paintOk:'Beautiful colouring! You are a real artist.',paintEmpty:'First choose a colour, then paint with your finger.',artOk:'What a great picture! Can you tell us what you drew?',
 mirrorT:'In a mirror picture, what you draw on one side appears on the other side too. Both sides are the same. This is called symmetry.',
 sanIntro:'Welcome to Art! You can colour pages and draw pictures.',
 bIn:(c,n)=>c==='k'?`There ${n===1?'is one ball':'are '+NE(n)+' balls'} in the box.`:`There ${n===1?'is one apple':'are '+NE(n)+' apples'} in the basket.`,
 bAdd:(c,n)=>c==='k'?`We put ${NE(n)} more ${n===1?'ball':'balls'} in the box.`:`We put ${NE(n)} more ${n===1?'apple':'apples'} in the basket.`,
 bOut:(c,n)=>c==='k'?`We take ${NE(n)} ${n===1?'ball':'balls'} out of the box.`:`We take ${NE(n)} ${n===1?'apple':'apples'} out of the basket.`,
 bHow:c=>c==='k'?'How many balls are in the box now?':'How many apples are in the basket now?',bLeft:c=>c==='k'?'How many balls are left in the box?':'How many apples are left in the basket?',
 bCnt:'Let’s count them all together.',bCntL:'Let’s count what is left in the basket.',
 bAddEnd:(a,b)=>`${NEc(a)} plus ${NE(b)} equals ${NE(a+b)}. Now there are ${NE(a+b)} apples in the basket.`,
 bSubEnd:(a,b)=>`${NEc(a)} take away ${NE(b)} equals ${NE(a-b)}. ${a-b===1?'One apple is':NEc(a-b)+' apples are'} left in the basket.`,
 bYesA:n=>`Yes! There ${n===1?'is one apple':'are '+NE(n)+' apples'} in the basket.`,bYesS:n=>`Yes! ${n===1?'One apple is':NEc(n)+' apples are'} left in the basket.`,
 dokSay:o=>`Touch the ${plE(EE(o.n),2)} and count!`,kacHint:'Touch and count, then choose the right number.',
 dieIns:'The dots will show for a moment. Don’t count them. Find how many at a glance!',dieGo:'Tap the eye button to start.',dieWait:'Tap the eye button first.',
 yazR:'Let’s write numbers! Start at the green dot and follow the line with your finger.',quizIns:'A quiz with ten questions! How do you want to play?',
 vowTap:'Tap the pictures and listen to the words!',mixIns:'Choose two paints. See what colour they make!',rtIns:'Listen first, then tap the drum to play the same rhythm!',
 rtAgain:'Let’s listen again. Tap the speaker button.',rtLevel:'New level! Listen first.',calgiIns:'Tap an instrument and listen to its sound!',teachTap:'Tap the pictures and listen.',
 xyFree:'Tap the coloured bars and play your own tune! The long bars on the left make low sounds. The short bars on the right make high sounds.',xyWatch:'Listen and watch the bars.',
 boyaIns:'Choose a page. Choose a colour and a brush size, then paint with your finger. Try to stay inside the lines!',resimIns:'Draw anything you like! Choose a colour and a pencil size.',
 aynaIns:'Mirror picture: draw on one side and the same picture appears on the other side!',etkIns:'Put the screen away and get your things ready! Art activities for home or school.',
 moveIns:'Tap the dice and do the move! I will count with you.',denList:'Choose an experiment. Guess first, then see what happens!',sortTap:'Tap each picture and listen. Then tap a button.',
 lookRes:'Look, what happened?',predAsk:'Tap the choices and listen. Then pick one.',predOk:'Your guess was right!',predNo:'Surprise! It was different from your guess.',
 home:'What would you like to do? Tap a picture.',fq3:'Green: every day. Blue: a few times a week. Orange: only sometimes, and a little.',fq2:'Green: every day. Orange: only sometimes, and a little.',
 zitIns:'Tap the pictures and listen.',zitOk:w=>`Yes! This is ${EE(w)}.`,konIns:'Tap a place in the picture. The ball will go there.',konPlay:'Listen and put the ball in the right place!',konNo:'Listen again.',
 srlK:'Start with the smallest and tap!',srlU:'Start with the shortest and tap!',srlB:'Start with the biggest and tap!',srlOk:'Great! You put them in order.',
 srlNo:'Not this one. Find a smaller one.',srlNoU:'Not this one. Find a shorter one.',srlNoB:'Not this one. Find a bigger one.',
 bodyIns:'Tap a part of the body and listen.',bodyQ:n=>{const e=EE(n);return `Where ${isPlE(e)?'are':'is'} your ${e}? Tap!`},bodyOk:n=>{const e=EE(n);return `Yes! ${isPlE(e)?'These are':'This is'} your ${e}.`},bodyPlay:'Tap the part I say!',
 duyuIns:'Tap the sense organs and listen.',emoIns:'Tap the faces and listen. How do you feel today?',feelQ:'How would you feel?',feelOk:'Yes, we can feel like this.',feelOther:'We can feel like this too. All feelings are okay.',
 nefes:'Let’s do balloon breathing.',nefesAl:'Breathe in deeply through your nose.',nefesVer:'Breathe out slowly through your mouth.',nefesSon:'Well done! Now you feel calmer.',
 degIns:'Listen to the picture. Is it right or wrong?',degDogru:'The right thing to do',degYanlis:'The wrong thing to do',degOk:'Yes!',degNo:'Let’s think again.',
 sozIns:'Tap the kind words and listen.',sozQ:'What do you say?',ya:'or',aileIns:'Tap the family and listen.',meslekIns:'Tap the jobs and listen.',
 mevsimIns:'Tap the seasons and listen.',mevsimNow:n=>`It is ${EE(n)} now.`,havaIns:'Tap the weather pictures and listen. What is the weather like today? Choose below.',havaSec:'What is the weather like today? Choose!',
 havaKay:n=>`Today it is ${EE(n)}. I wrote it down.`,hayvIns:'Tap the animals and listen.',zamanIns:'Tap the times of day and listen.',bugun:'Today',haftaT:'There are seven days in a week.',
 uzayIns:'Tap the Sun and the planets and listen.',atikIns:'Put the rubbish in the right bin!',nedenIns:'Tap a question you wonder about.',trafikIns:'Tap the traffic light and listen.',
 tasitIns:'Tap the vehicles and listen.',acilT:'When an ambulance, a fire engine or a police car has its siren on, we make way for it.',guvIns:'Is this safe or dangerous?',
 acilIns:'Which number do we call in an emergency? One, one, two! Tap the keys.',acil112:'Hello, this is one one two, the emergency line. Stay calm and tell us what happened. Say your address.',
 acilNo:'In an emergency, we call one one two. One, one, two.',acilT2:'We only call one one two in a real emergency: a fire, an accident, or if someone is very ill. We never call it for a joke.',
 hafizaIns:'Turn the cards over, two at a time. Find the matching pictures!',hafizaOk:'You found them all! Great memory!',ters:'The others are facing the other way.',
 siraIns:'What happened first? Tap the pictures in order!',siraOk:'Great! You found the order.',siraNo:'Not this one. What happened first?',orOk:'Yes! You found the pattern.',
 kacinciOk:(n,s)=>`Yes! The ${EE(n)} is ${EE(s)}.`,
 geriIns:'Let’s launch the rocket! Start from the biggest number, count down and tap.',geriKalk:'Zero! Blast off!',sifirT:'Zero means none. If there are no apples in the basket, there are zero apples.',geriNo:'Find the next number.',
 heceIns:'Listen to the word. Clap once for each part. How many claps?',heceQ:'How many claps?',heceOk:n=>`Yes! ${NEc(n)} ${n===1?'clap':'claps'}.`,uyakIns:'Find the word that rhymes.',cizgiIns:'Follow the lines with your finger.',
 hikIns:'Listen to the story, then answer the questions.',hikDinle:'Listen to the story',hikSoru:'Now, the questions!',hikBitti:'The story is over. Well done!',bilIns:'Listen to the riddle and find the picture.',
 ykIns:'Listen to the loud sound and the quiet sound.',yuksekT:'This is a loud sound. Big and strong.',kisikT:'This is a quiet sound. Soft and gentle.',ykQ:'Is the sound loud or quiet?',yuksek:'Loud sound',kisik:'Quiet sound',
 yeniBolum:'New sections',orgIns:'Tap the organs and listen.',kemIns:'Tap the bones and listen.',hbIns:'Listen to your heart! Tap a button.',
 hbSlow:'When I rest, my heart beats slowly. Listen!',hbFast:'When I run and jump, my heart beats fast. Listen!',hbHand:'Put your hand on your chest. You can feel your heartbeat.',
 kyapIns:'Look inside the bone. Tap a part and listen.',hangiResim:'Which picture?',topNerede:'Where is the ball?',bodyBul:'Tap the part I say!',ne:'What is this?'};
Object.entries(PEN).forEach(([k,f])=>{const o=P[k];if(o==null)return;
 if(typeof o==='function'){P[k]=(...a)=>{const t=o(...a);try{const e=typeof f==='function'?f(...a):f;if(e)trSet(t,e)}catch(err){}return t}}
 else trSet(o,typeof f==='function'?f():f)});
window.__toEn=s=>toEn(s);window.__P=()=>P;window.__enT=s=>enT(s);

/* ---------- başlat ---------- */
function start(d){d=d||{};if(d.S){const x=d.S;['n','col','shp','vow','wn','wv','wsh'].forEach(k=>{if(typeof x[k]==='number')S[k]=x[k]});if(x.wcase)S.wcase=x.wcase;if(x.tab)Object.assign(S.tab,x.tab);if(x.exp)S.exp=x.exp}
 if(!location.hash&&d.r)try{history.replaceState(null,'',d.r)}catch(e){}topbar();render(false)}

{const low=x=>String(x).toLowerCase(),R=(re,f)=>ENT.push([re,f]),T=(re,f)=>R(re,m=>{const a=m.slice(1).map(x=>/^\d+$/.test(x)?x:enT(x));return a.some(x=>x==null)?null:f(...a)});
 R(/^(\d+) tahminin doğru çıktı, (\d+) tanesi seni şaşırttı\.$/,m=>`${m[1]} of your guesses ${m[1]==='1'?'was':'were'} right, ${m[2]} ${m[2]==='1'?'was a surprise':'were a surprise'}.`);
 R(/^(\d+) tahmin kaldı\.$/,m=>`${m[1]} ${m[1]==='1'?'guess':'guesses'} left.`);
 R(/^(\d+) sorudan (\d+) tanesini doğru bildin\.$/,m=>`You got ${m[2]} out of ${m[1]} right.`);
 R(/^Kırmızı takım: (\d+) puan · Mavi takım: (\d+) puan$/,m=>`Red team: ${m[1]} ${m[1]==='1'?'point':'points'} · Blue team: ${m[2]} ${m[2]==='1'?'point':'points'}`);
 T(/^Harika! (.+) düzeyi yükseldi: (\d yaş)$/,(a,l)=>`Great! ${a} level went up: ${low(l)}`);T(/^(.+) bölümünde biraz daha kolay sorularla devam ediyoruz\.$/,a=>`Let’s go on with some easier questions in ${a}.`);
 T(/^Bir daha düşünelim\. (.+)$/,a=>`Let’s think again. ${a}`);T(/^Senin tahminin: (.+)\.$/,a=>`Your guess: ${low(a)}.`);T(/^(.+) \((\d+)\)$/,(a,n)=>`${enCap(a)} (${n})`);T(/^(.+), adım (\d+)$/,(a,n)=>`${enCap(a)}, step ${n}`);
 R(/^(\d+) nesneyi sayma$/,m=>`Counting ${m[1]} ${m[1]==='1'?'thing':'things'}`);R(/^(\d+) rakamını tanıma$/,m=>`Knowing the number ${m[1]}`);
 R(/^(.+) sonra gelen sayı$/,m=>{const h={bir:1,iki:2,'üç':3,'dört':4,'beş':5,'altı':6,yedi:7,sekiz:8,dokuz:9,on:10,yirmi:20,'sıfır':0},w=m[1].toLocaleLowerCase('tr').replace(/(d[ae]n|t[ae]n)$/,'').split(' ').map(x=>h[x.replace(/rd$/,'rt')]);return w.some(x=>x==null)?'The next number':`The number after ${w.reduce((a,b)=>a+b,0)}`});
 T(/^(.+) rengini tanıma$/,a=>`Knowing ${low(a)}`);T(/^(.+) nesneler: ne renk\?$/,a=>`${enCap(a)} things: what colour?`);T(/^(.+), (.+) ve (.+) karışımı$/,(a,b,c)=>low(`Mixing ${a}, ${b} and ${c}`).replace('m','M'));T(/^(.+) ile (.+) karışımı$/,(a,b)=>`Mixing ${low(a)} and ${low(b)}`);
 T(/^(.+) şeklini tanıma$/,a=>`Knowing the ${low(a)}`);T(/^(.+): köşe sayısı$/,a=>`${enCap(a)}: how many corners`);T(/^(.+): ne sıklıkla\?$/,a=>`${enCap(a)}: how often?`);T(/^(.+) sesi$/,a=>`The sound of the ${low(a)}`);T(/^(.+): araç$/,a=>`${enCap(a)}: tools`);T(/^(.+): hangi mevsim\?$/,a=>`${enCap(a)}: which season?`);T(/^(.+): geri dönüşüm$/,a=>`${enCap(a)}: recycling`);T(/^(.+): ilk ses$/,a=>`${enCap(a)}: first sound`);T(/^(.+) ışık$/,a=>`${enCap(a)} light`);
 R(/^[^.!?:()]{2,}(, [^.!?:()]{2,})+$/,m=>{const a=m[0].split(', ').map(enT);return a.some(x=>x==null)?null:enCap(a.map(low).join(', '))})}

trAdd([
["Oynayan çocuğu seç ya da yeni çocuk ekle. Adlar, fotoğraflar ve cevaplar yalnızca bu cihazda saklanır, hiçbir yere gönderilmez.","Choose who is playing or add a new child. Names, photos and answers stay only on this device and are never sent anywhere."],
["Kim oynuyor?","Who is playing?"],["Düzenle","Edit"],["Yeni çocuk ekle","Add a new child"],["Bilgileri düzenle","Edit details"],["Adı","Name"],["Adın","Your name"],["Örneğin Elif","For example, Elif"],["Ya da bir resim seç","Or choose a picture"],["Resmi","Picture"],["Resim seç","Choose a picture"],["Gelişim düzeyi","Level"],["Yaşın","Your age"],
["Düzeyi başarıya göre kendiliğinden ayarla","Change the level by itself with success"],["Bir alanda son 8 cevabın 7’si doğruysa o alanın düzeyi bir basamak yükselir; 3 ya da daha azı doğruysa bir basamak düşer.","If 7 of the last 8 answers in an area are right, that area goes up one level. If 3 or fewer are right, it goes down one level."],
["Kaydet","Save"],["Vazgeç","Cancel"],["Sil","Delete"],["Alan","Area"],["Şu anki düzey","Level now"],["Düzeyler ne değiştirir?","What do the levels change?"],
["1–5 arası sayılar, iki seçenekli sorular, temel renk ve şekiller, iki sepetli beslenme oyunu, çizimde geniş tolerans.","Numbers 1–5, questions with two choices, basic colours and shapes, a food game with two baskets, easier drawing."],
["1–10 arası sayılar, üç seçenek, renk karışımı ve köşe soruları eklenir.","Numbers 1–10, three choices, plus questions about mixing colours and corners."],
["1–20 arası sayılar, üç seçenek, tüm renk ve şekiller, üç sepetli beslenme oyunu.","Numbers 1–20, three choices, all the colours and shapes, a food game with three baskets."],
["1–20 arası sayılar, dört seçenek, büyük harf, \"hangisi daha ince, hangisi daha hızlı\" soruları.","Numbers 1–20, four choices, big letters, “which is higher, which is faster” questions."],
["Fotoğrafı","Photo"],["Seçilen fotoğraf","Chosen photo"],["Bu dosya bir resim değil.","This file is not a picture."],["Fotoğraf okunamadı. Başka bir fotoğraf deneyin.","The photo could not be read. Try another photo."],["Fotoğraf açılamadı. Başka bir fotoğraf deneyin.","The photo could not be opened. Try another photo."],
["Kavramlar","Concepts"],["Ben ve çevrem","Me and my world"],["Dünyamız","Our world"],["Güvenlik","Safety"],["Dikkat","Attention"],["Renkler","Colours"],["Şekiller","Shapes"],["Sağlık","Health"],["Matematik","Maths"],["Fen","Science"],["Müzik","Music"],["Sanat","Art"],
["cevap","answers"],["doğru oranı","right answers"],["konu tekrar bekliyor","topics to review"],["Profil ve düzey","Player and level"],["Alanlara göre doğru oranı","Right answers by area"],["henüz yok","none yet"],["Son 7 gün","Last 7 days"],["Doğru","Right"],["Yanlış","Wrong"],["Bugün","Today"],["Gün","Day"],["Tablo olarak göster","Show as a table"],["Tabloyu gizle","Hide the table"],
["Zorlandığı konular","Hard topics"],["Yanlış cevaplanan sorular burada toplanır. \"Tekrar et\" o soruyu hemen yeniden sorar.","Questions with wrong answers are kept here. “Review” asks the question again right away."],["Henüz yanlış cevap yok. Oynadıkça burada zorlandığı konular listelenir.","No wrong answers yet. Hard topics will be listed here as you play."],["Yanlış cevaplanan sorular burada toplanır ve zamanı gelince yeniden sorulur.","Questions with wrong answers are kept here and asked again when it is time."],
["Kayıtları sıfırla","Clear the records"],["Öğrendi","Learned"],["Tekrar zamanı","Review time"],["Konu","Topic"],["Deneme","Tries"],["Durum","Status"],["Tekrar et","Review"],["Çocuk seç","Choose a child"],
["Batar mı, yüzer mi? Işık geçer mi? Güneşte erir mi? 10 soruda bil bakalım!","Does it sink or float? Does light go through? Does it melt in the sun? Find out in 10 questions!"],["Kutudan çıkanlar","Taken out of the box"],
["Fotoğraf çek","Take a photo"],["Galeriden seç","Choose from gallery"],["Fotoğrafı kaldır","Remove the photo"],["Fotoğraf yalnızca bu cihazda saklanır.","The photo stays only on this device."],["Geri","Back"],["İleri","Next"],["Ana sayfa","Home"],["Akciğerler","Lungs"],
["Çerçeve doldu: 10, yani bir onluk!","The frame is full: 10, one ten!"],["Beyaz noktalara dokunarak köşeleri say.","Touch the white dots to count the corners."],
["Çember, içi boş bir yuvarlaktır. Dairenin kenar çizgisi gibidir.","A ring is a round shape that is empty inside. It is like the line around a circle."],
["Karenin dört köşesi ve dört kenarı var. Kenarlarının hepsi aynı uzunlukta.","A square has four corners and four sides. All its sides are the same length."],["Dikdörtgenin dört köşesi ve dört kenarı var. İki kenarı uzun, iki kenarı kısa.","A rectangle has four corners and four sides. Two sides are long, two sides are short."],
["Üçgenin üç köşesi ve üç kenarı var.","A triangle has three corners and three sides."],["Elipsin köşesi yok. Yuvarlak ama biraz uzun, yumurta gibi.","An oval has no corners. It is round but a little long, like an egg."],
["Simit, bilezik, yüzük, hulahop","A bagel, a bracelet, a ring, a hula hoop"],["Pencere, peçete, yapboz parçası","A window, a napkin, a puzzle piece"],["Kapı, kitap, tablet","A door, a book, a tablet"],["Çatı, pizza dilimi, trafik işareti","A roof, a slice of pizza, a traffic sign"],["Yumurta, karpuz, ayna","An egg, a watermelon, a mirror"],
["Doğru! Meyve, sebze, süt, yoğurt, peynir, ekmek ve su bizi güçlü yapar. Her gün yiyelim.","Right! Fruit, vegetables, milk, yoghurt, cheese, bread and water make us strong. Let’s have them every day."],
["Battı", "It sank"],["Bunu ne sıklıkla içmeliyiz?", "How often should we drink this?"],["Üç balon", "Three balloons"],
["Çekti", "Pulled"],
["Çekmedi", "Not pulled"],
["Kayboldu", "Disappeared"],
["Kaybolmadı", "Did not disappear"],
["Işık geçti", "Light went through"],
["Işık geçmedi", "Light did not go through"],
["Emdi", "Soaked up water"],
["Emmedi", "Did not soak up water"],
["Uçtu", "Flew away"],
["Uçmadı", "Did not fly away"],
["Eridi", "Melted"],
["Erimedi", "Did not melt"],
["Yuvarlandı", "Rolled"],
["Yuvarlanmadı", "Did not roll"],
["Neden çök, kapan, tutun?", "Why drop, cover and hold on?"],
["Bir mıknatıs (buzdolabı mıknatısı da olur)", "A magnet (a fridge magnet is fine)"],
["Ataş, saç tokası, vida, metal şişe kapağı", "A paper clip, a hair clip, a screw, a metal bottle top"],
["Tahta blok, plastik top, alüminyum folyo, silgi", "A wooden block, a plastic ball, aluminium foil, a rubber"],
["6 şeffaf bardak ve ılık su", "6 clear glasses and warm water"],
["Bir kaşık", "A spoon"],
["Küp şeker, tuz, gıda boyası, kum, çakıl taşı, pirinç", "Sugar cubes, salt, food colouring, sand, pebbles, rice"],
["3 şeffaf bardak", "3 clear glasses"],
["Sarı ve mavi gıda boyası", "Yellow and blue food colouring"],
["2 kâğıt havlu", "2 paper towels"],
["Şeffaf bir kavanoz ya da bardak", "A clear jar or glass"],
["Pamuk ya da peçete", "Cotton wool or a napkin"],
["2–3 kuru fasulye tanesi", "2–3 dry beans"],
["Boş, küçük bir plastik şişe", "A small, empty plastic bottle"],
["Yarım çay bardağı sirke", "Half a tea glass of vinegar"],
["2 tatlı kaşığı karbonat", "2 teaspoons of baking soda"],
["Bir balon ve küçük bir huni", "A balloon and a small funnel"],
["Bir el feneri (telefonun ışığı da olur)", "A torch (a phone light is fine)"],
["Beyaz bir duvar", "A white wall"],
["Cam bardak, şeffaf poşet, pencere camı", "A glass, a clear bag, a window pane"],
["Tahta blok, kitap, alüminyum folyo", "A wooden block, a book, aluminium foil"],
["Bir tepsi ve bir damlalık ya da kaşık", "A tray and a dropper or a spoon"],
["Sünger, havlu, pamuk, kâğıt havlu", "A sponge, a towel, cotton wool, a paper towel"],
["Metal kaşık, plastik top, alüminyum folyo", "A metal spoon, a plastic ball, aluminium foil"],
["Bir yelpaze, karton ya da pipet", "A fan, some card or a straw"],
["Tüy, peçete, kuru yaprak", "A feather, a napkin, a dry leaf"],
["Taş, elma, metal kaşık", "A stone, an apple, a metal spoon"],
["Güneş alan bir pencere önü ya da balkon", "A sunny window or balcony"],
["Küçük tabaklar", "Small plates"],
["Buz küpü, bir parça çikolata, bir parça tereyağı", "An ice cube, a piece of chocolate, a piece of butter"],
["Taş, metal kaşık, tahta blok", "A stone, a metal spoon, a wooden block"],
["Bir tahta ya da kalın karton, birkaç kitap", "A board or thick card, a few books"],
["Top, portakal, kalem", "A ball, an orange, a pencil"],
["Tahta blok, kitap, silgi", "A wooden block, a book, a rubber"],
["Bir derin tabak", "A deep plate"],
["Biraz süt (tam yağlı daha iyi olur)", "Some milk (full-fat works better)"],
["Birkaç renk gıda boyası", "Food colouring in a few colours"],
["Bulaşık deterjanı ve bir kulak çubuğu", "Washing-up liquid and a cotton bud"],
["Şeffaf bir kavanoz ya da büyük bardak", "A clear jar or a big glass"],
["Tıraş köpüğü", "Shaving foam"],
["Mavi gıda boyası, küçük bir bardak ve bir damlalık", "Blue food colouring, a small glass and a dropper"],
["İki büyük şeffaf bardak", "Two big clear glasses"],
["Çiğ bir yumurta", "A raw egg"],
["Tuz ve bir kaşık", "Salt and a spoon"],
["Bir el feneri", "A torch"],
["Açık renkli bir duvar", "A light-coloured wall"],
["Eller ya da küçük oyuncaklar", "Your hands or small toys"],
["İki küçük tabak", "Two small plates"],
["İki buz küpü", "Two ice cubes"],
["Bir parça ip", "A piece of string"],
["Bir tabak su", "A plate of water"],
["Karabiber", "Black pepper"],
["Bulaşık deterjanı ya da sıvı sabun", "Washing-up liquid or liquid soap"],
["İnce bir kâğıt (fotokopi kâğıdı)", "A thin sheet of paper (copy paper)"],
["Boya kalemleri", "Colouring pencils"],
["Çocuk makası", "Children’s scissors"],
["Nesneleri masaya yan yana diz.", "Put the things side by side on the table."],
["Her biri için tahminini söyle.", "Say your guess for each one."],
["Mıknatısı nesneye yavaşça yaklaştır.", "Slowly bring the magnet close to each thing."],
["Çekilenler ve çekilmeyenler diye iki grup yap.", "Make two groups: pulled and not pulled."],
["Bardakları suyla doldur.", "Fill the glasses with water."],
["Her bardağa bir malzeme koy.", "Put one thing in each glass."],
["Kaşıkla karıştır ve bir dakika bekle.", "Stir with a spoon and wait one minute."],
["Bardaklara yandan bak: ne gördün?", "Look at the glasses from the side: what do you see?"],
["Feneri duvara doğru tut.", "Point the torch at the wall."],
["Nesneleri tek tek fenerle duvarın arasına koy.", "Put the things between the torch and the wall, one by one."],
["Duvara bak: ışık geçiyor mu, yoksa gölge mi oluşuyor?", "Look at the wall: does light go through, or is there a shadow?"],
["Nesneleri tepsiye diz.", "Put the things on the tray."],
["Her birinin üstüne birkaç damla su damlat.", "Put a few drops of water on each one."],
["Su kayboldu mu, yoksa damla olarak üstünde mi duruyor?", "Did the water disappear, or is it still there as a drop?"],
["Emenleri ve emmeyenleri iki gruba ayır.", "Make two groups: soaks up water and doesn’t."],
["Nesneleri masanın bir kenarına diz.", "Put the things along one side of the table."],
["Yelpazeyle ya da üfleyerek rüzgâr yap.", "Make wind with a fan or by blowing."],
["Uçanları ve uçmayanları iki gruba ayır.", "Make two groups: flew away and didn’t."],
["Her nesneyi ayrı bir tabağa koy.", "Put each thing on its own plate."],
["Tabakları güneşli bir yere diz.", "Put the plates in a sunny place."],
["Yarım saat bekle; arada bir bak.", "Wait half an hour. Look now and then."],
["Erimiş olanları ve aynı kalanları say.", "Count what melted and what stayed the same."],
["Tahtanın bir ucunu kitapların üstüne koyarak eğik bir yol yap.", "Put one end of the board on the books to make a slope."],
["Nesneleri tek tek yolun en üstüne koy.", "Put the things at the top of the slope, one by one."],
["Bırak ve izle: yuvarlanıyor mu?", "Let go and watch: does it roll?"],
["Yuvarlananları ve yuvarlanmayanları iki gruba ayır.", "Make two groups: rolled and didn’t roll."],
["Fen: gözlem, tahmin, deney yapma", "Science: observing, guessing, experimenting"],
["Sanat: renk karışımı", "Art: mixing colours"],
["Sosyal: zamanı algılama", "Social studies: understanding time"],
["Fen: gözlem, tahmin", "Science: observing, guessing"],
["Sosyal: zamanı algılama ve sıralama", "Social studies: understanding time, putting in order"],
["Matematik: gün sayma", "Maths: counting days"],
["Fen: tahmin, deney yapma, çıkarım", "Science: guessing, experimenting, working things out"],
["Türkçe: kelime dağarcığı", "Language: new words"],
["Matematik: karşılaştırma", "Maths: comparing"],
["Hareket ve Sağlık: nefes kontrolü", "Movement and Health: breath control"],
["Sosyal: hava durumu", "Social studies: the weather"],
["Fen: tahmin, deney yapma, karşılaştırma", "Science: guessing, experimenting, comparing"],
["Sanat: drama", "Art: drama"],
["Hareket ve Sağlık: ince motor", "Movement and Health: finger skills"],
["Sosyal: mevsimler", "Social studies: the seasons"],
["Sağlık: el yıkamanın önemi", "Health: why we wash our hands"],
["Sanat: kesme, boyama, katlama", "Art: cutting, colouring, folding"],
["Mıknatısı yaklaştırınca ne olur?", "What happens when you bring a magnet close?"],
["Üstüne su damlatınca suyu emer mi?", "Does it soak up water when you put drops on it?"],
["El fenerini tutunca ışık içinden geçer mi?", "Does light go through when you shine a torch at it?"],
["Suya koyup karıştırınca kaybolur mu?", "Does it disappear when you stir it in water?"],
["Eğik bir yüzeye koyunca yuvarlanır mı?", "Does it roll when you put it on a slope?"],
["Üfleyince ya da yelpazeyle sallayınca uçar mı?", "Does it fly away when you blow or use a fan?"],
["Güneşli bir yerde bekleyince erir mi?", "Does it melt when it waits in a sunny place?"],
["Suya bırakınca batar mı, yüzer mi?", "Does it sink or float when you put it in water?"],
["Her resme dokun, dinle.", "Touch each picture and listen."],
["Sonra bir düğmeye dokun.", "Then touch a button."],
["Hazırsın!", "You are ready!"],
["Tahminin doğru!", "Your guess was right!"],
["Şaşırtıcı!", "Surprise!"],
["Tahminin farklıydı.", "Your guess was different."],
["Tahminin doğru çıktı!", "Your guess was right!"],
["Neden böyle oldu?", "Why did this happen?"],
["Açıklamayı dinle", "Listen to the reason"],
["2. Deneyelim!", "2. Let’s try it!"],
["1. Önce tahmin et", "1. Guess first"],
["Bak, ne oldu?", "Look, what happened?"],
["Yeniden dene", "Try again"],
["Tüm adımlar", "All the steps"],
["Bir tahmin seç, sonra devam et.", "Choose a guess, then go on."],
["Baştan başla", "Start again"],
["Gerekenler", "What you need"],
["Malzemeler", "What you need"],
["Gerçek hayatta nasıl yapılır?", "How do we do it in real life?"],
["Renkler bölümünde boyaları sen karıştır", "Mix the paints yourself in Colours"],
["Tekrar bitti!", "The review is over!"],
["İlerlemeye bak", "See the progress"],
["Altın madalya!", "Gold medal!"],
["Gümüş madalya!", "Silver medal!"],
["Bronz madalya!", "Bronze medal!"],
["Yeniden oyna", "Play again"],
["Oyun seç", "Choose a game"],
["Kırmızı takım kazandı!", "The Red team wins!"],
["Mavi takım kazandı!", "The Blue team wins!"],
["Berabere!", "It’s a draw!"],
["Şimdilik geç", "Skip for now"],
["Hoş geldin, küçük yıldız!", "Welcome, little star!"],
["Önce seni tanıyalım. Adını yaz, istersen kendi fotoğrafını çek. Bilgiler yalnızca bu cihazda kalır.", "Let’s get to know you first. Write your name and take your own photo if you like. Everything stays only on this device."],
["Sınıfta birden çok çocuk kullanacaksa diğer çocukları sonra “Kim oynuyor?” sayfasından ekleyebilirsiniz.", "If more than one child will use it in class, you can add the others later on the “Who is playing?” page."],
["Tuvaletten sonra el yıkama", "Washing hands after the toilet"],
["Yatmadan önce diş fırçalama", "Brushing teeth before bed"],
["Susayınca su içmek", "Drinking water when thirsty"],
["Kahvaltının önemi", "Why breakfast matters"],
["Diş macunu miktarı", "How much toothpaste"],
["Önden arkaya silme", "Wiping from front to back"],
["Günde iki kez diş fırçalama", "Brushing teeth twice a day"],
["İnce mi, kalın mı?", "High or low?"],
["Hızlı mı, yavaş mı?", "Fast or slow?"],
["Hangisi daha ince?", "Which one is higher?"],
["Hangisi daha hızlı?", "Which one is faster?"],
["Yüksek mi, kısık mı?", "Loud or quiet?"],
["Doğum gününde sana pasta getirdiler.", "It is your birthday. Here is a cake!"],
["Balonun patladı.", "Your balloon popped."],
["Arkadaşın oyuncağını izinsiz aldı.", "Your friend took your toy without asking."],
["Gece büyük bir gök gürültüsü oldu.", "There is loud thunder at night."],
["Kapıyı açtın, deden sana sürpriz yapmış!", "You open the door. Surprise! It is grandpa!"],
["Yeni bir sınıfa geldin, kimseyi tanımıyorsun.", "You are in a new class. You don’t know anyone."],
["Dondurman yere düştü.", "Your ice cream fell on the floor."],
["Arkadaşlarınla parkta top oynuyorsun.", "You play ball with your friends in the park."],
["Kardeşin resmini karaladı.", "Your little brother scribbled on your picture."],
["Karanlık bir odada yalnız kaldın.", "You are alone in a dark room."],
["Oyuncaklarını arkadaşıyla paylaşıyor.", "Sharing toys with a friend."],
["Çöpünü yere atıyor.", "Throwing rubbish on the ground."],
["Dişlerini fırçalarken musluğu açık bırakıyor.", "Leaving the tap on while brushing teeth."],
["Kuşlara su ve yem veriyor.", "Giving the birds water and food."],
["Bardağı kırınca özür diliyor.", "Saying sorry after breaking a glass."],
["Oynadıktan sonra oyuncaklarını topluyor.", "Tidying up toys after playing."],
["Ağacın dallarını kırıyor.", "Breaking the branches of a tree."],
["Kütüphaneden aldığı kitabı yırtıyor.", "Tearing a library book."],
["Konuşmak için parmak kaldırıp sırasını bekliyor.", "Putting up a hand and waiting for a turn."],
["Düşen arkadaşına yardım ediyor.", "Helping a friend who fell down."],
["Arkadaşına bağırıp onu itiyor.", "Shouting at a friend and pushing."],
["Topla camı kırınca doğruyu söylüyor.", "Telling the truth after breaking a window."],
["Dökülen yapraklar", "Falling leaves"],
["Farklı olan: tasit", "Odd one out: vehicles"],
["Farklı olan: hayvan", "Odd one out: animals"],
["Farklı olan: giysi", "Odd one out: clothes"],
["Kardan adam", "Snowman"],
["Karpuz", "Watermelon"],
["Nar", "Pomegranate"],
["Lale", "Tulip"],
["Gazete", "Newspaper"],
["Karton kutu", "Cardboard box"],
["Plastik şişe", "Plastic bottle"],
["Poşet", "Plastic bag"],
["Yoğurt kabı", "Yoghurt pot"],
["Cam şişe", "Glass bottle"],
["Cam kavanoz", "Glass jar"],
["Konserve kutusu", "Food can"],
["İçecek kutusu", "Drink can"],
["Yürüyen su deneyi", "Walking water experiment"],
["Tuzlu suda yumurta", "Egg in salty water"],
["Balon deneyi", "Balloon experiment"],
["Buz eritme", "Melting ice"],
["Misafir","Guest"],
["Yıldızın beş sivri ucu var. Gökyüzündeki yıldızları böyle çizeriz.", "A star has five points. This is how we draw the stars in the sky."],
["Bayrağımızdaki yıldız, denizyıldızı", "The star on our flag, a starfish"],
["Kalbin üstü iki yuvarlak, altı sivridir. Sevgiyi anlatmak için kalp çizeriz.", "A heart has two round bumps at the top and a point at the bottom. We draw a heart to show love."],
["Sevgi kartı, kurabiye kalıbı", "A love card, a biscuit cutter"],
["Cisimler", "Solid shapes"],
["Küp", "Cube"],
["Küre", "Sphere"],
["Silindir", "Cylinder"],
["Koni", "Cone"],
["Küp. Küpün altı yüzü var. Her yüzü bir karedir. Zar bir küptür.", "Cube. A cube has six faces. Each face is a square. A dice is a cube."],
["Küre. Küre her yandan yuvarlaktır ve yuvarlanır. Top bir küredir.", "Sphere. A sphere is round all over and it rolls. A ball is a sphere."],
["Silindir. Silindirin altı ve üstü dairedir. Konserve kutusu bir silindirdir.", "Cylinder. The top and bottom of a cylinder are circles. A tin can is a cylinder."],
["Koni. Koninin tabanı daire, tepesi sivridir. Dondurma külahı bir konidir.", "Cone. A cone has a circle at the bottom and a point at the top. An ice cream cone is a cone."],
["Kayıp Kedi", "The Lost Cat"],
["Elif’in Pamuk adında bir kedisi vardı.", "Elif had a cat called Pamuk."],
["Bir sabah Pamuk ortadan kayboldu.", "One morning Pamuk was gone."],
["Elif yatağın altına baktı, dolabın içine baktı. Pamuk yoktu.", "Elif looked under the bed and inside the wardrobe. No Pamuk."],
["Birden çamaşır sepetinden bir ses geldi. Miyav!", "Suddenly there was a sound from the washing basket. Meow!"],
["Pamuk sıcacık çamaşırların içinde uyuyakalmıştı. Elif çok sevindi.", "Pamuk had fallen asleep in the warm clothes. Elif was very happy."],
["Kim kaybolmuştu?", "Who was lost?"],
["Pamuk sepette ne yapmıştı?", "What did Pamuk do in the basket?"],
["Elif Pamuk’u bulunca nasıl hissetti?", "How did Elif feel when she found Pamuk?"],
["Küçük Tohum", "The Little Seed"],
["Ali toprağa küçük bir tohum ekti.", "Ali planted a little seed in the soil."],
["Her gün tohumuna su verdi.", "He gave his seed water every day."],
["Güneş toprağı ısıttı.", "The sun warmed the soil."],
["Günler sonra topraktan yeşil bir filiz çıktı.", "Days later a green shoot came out of the soil."],
["Filiz büyüdü ve kocaman, güzel bir çiçek oldu.", "The shoot grew and became a big, beautiful flower."],
["Ali tohuma her gün ne verdi?", "What did Ali give the seed every day?"],
["Toprağı ne ısıttı?", "What warmed the soil?"],
["Tohum sonunda ne oldu?", "What did the seed become in the end?"],
["Kocaman Elma", "The Big Apple"],
["Zeynep’in çantasında kocaman bir elma vardı.", "Zeynep had a very big apple in her bag."],
["Arkadaşı Mert yiyeceğini evde unutmuştu.", "Her friend Mert had left his snack at home."],
["Zeynep, öğretmeninden elmayı ikiye bölmesini istedi.", "Zeynep asked her teacher to cut the apple in two."],
["Yarısını Mert’e verdi, yarısını kendisi yedi.", "She gave one half to Mert and ate the other half."],
["Mert teşekkür etti. İki arkadaş çok mutlu oldu.", "Mert said thank you. The two friends were very happy."],
["Zeynep’in çantasında ne vardı?", "What was in Zeynep’s bag?"],
["Mert ne dedi?", "What did Mert say?"],
["Tertemiz Deniz", "The Clean Sea"],
["Küçük balık denizde yüzüyordu.", "A little fish was swimming in the sea."],
["Suda plastik bir şişe gördü.", "It saw a plastic bottle in the water."],
["Kaplumbağa, dikkat et, bu yenmez, dedi.", "Be careful, you can’t eat that, said the turtle."],
["Sahildeki çocuklar şişeyi sudan çıkarıp geri dönüşüm kutusuna attı.", "The children on the beach took the bottle out and put it in the recycling bin."],
["Deniz tertemiz oldu. Küçük balık çok sevindi.", "The sea was clean again. The little fish was very happy."],
["Balık suda ne gördü?", "What did the fish see in the water?"],
["Balığı kim uyardı?", "Who warned the fish?"],
["Deniz temizlenince balık nasıl hissetti?", "How did the fish feel when the sea was clean?"],
["Cumhuriyet Bayramı", "Republic Day"],
["29 Ekim", "29 October"],
["Yirmi dokuz Ekim Cumhuriyet Bayramı. Cumhuriyetimizi Atatürk ve arkadaşları kurdu. Bu gün Cumhuriyetimizin doğum günüdür.", "The twenty-ninth of October is Republic Day. Atatürk and his friends founded our Republic. It is the birthday of our Republic."],
["Çocuk Bayramı", "Children’s Day"],
["23 Nisan", "23 April"],
["Yirmi üç Nisan Ulusal Egemenlik ve Çocuk Bayramı. Atatürk bu bayramı çocuklara armağan etti.", "The twenty-third of April is National Sovereignty and Children’s Day. Atatürk gave this day to children as a gift."],
["Gençlik ve Spor Bayramı", "Youth and Sports Day"],
["19 Mayıs", "19 May"],
["On dokuz Mayıs Atatürk’ü Anma, Gençlik ve Spor Bayramı. Gençler koşar, oynar, gösteriler yapar.", "The nineteenth of May is the Commemoration of Atatürk, Youth and Sports Day. Young people run, play and put on shows."],
["Zafer Bayramı", "Victory Day"],
["30 Ağustos", "30 August"],
["Otuz Ağustos Zafer Bayramı. Atatürk ve askerlerimizin kazandığı büyük zaferi kutlarız.", "The thirtieth of August is Victory Day. We celebrate the great victory won by Atatürk and our soldiers."],
["Atatürk’ü Anma", "Remembering Atatürk"],
["10 Kasım", "10 November"],
["On Kasım’da Atatürk’ü sevgi ve saygıyla anarız. Saat dokuzu beş geçe sessizce ayakta dururuz.", "On the tenth of November we remember Atatürk with love and respect. At five past nine we stand still and quiet."],
["Öğretmenler Günü", "Teachers’ Day"],
["24 Kasım", "24 November"],
["Yirmi dört Kasım Öğretmenler Günü. Öğretmenimize teşekkür ederiz.", "The twenty-fourth of November is Teachers’ Day. We thank our teacher."],
["Ramazan Bayramı", "Ramadan Feast"],
["Her yıl değişir", "A different date each year"],
["Ramazan Bayramı’nda büyüklerimizi ziyaret ederiz. Şeker ve tatlı ikram ederiz. İyi bayramlar deriz.", "At the Ramadan Feast we visit our grandparents and family. We share sweets. We wish everyone a happy holiday."],
["Kurban Bayramı", "Feast of Sacrifice"],
["Kurban Bayramı’nda ailemizle bir araya geliriz. Yemeğimizi komşularımızla ve ihtiyacı olanlarla paylaşırız.", "At the Feast of Sacrifice our family gets together. We share our food with neighbours and with people in need."],
["Anneler Günü", "Mother’s Day"],
["Mayıs’ın ikinci pazarı", "Second Sunday in May"],
["Anneler Günü’nde annemize sarılır, onu sevdiğimizi söyleriz.", "On Mother’s Day we hug our mum and tell her we love her."],
["Babalar Günü", "Father’s Day"],
["Haziran’ın üçüncü pazarı", "Third Sunday in June"],
["Babalar Günü’nde babamıza sarılır, onu sevdiğimizi söyleriz.", "On Father’s Day we hug our dad and tell him we love him."],
["Yerli Malı Haftası", "Local Products Week"],
["12–18 Aralık", "12–18 December"],
["Yerli Malı Haftası’nda ülkemizde yetişen elmayı, inciri, fındığı ve üzümü tanırız.", "In Local Products Week we learn about the apples, figs, hazelnuts and grapes that grow in our country."],
["Orman Haftası", "Forest Week"],
["21–26 Mart", "21–26 March"],
["Orman Haftası’nda fidan dikeriz. Ağaçlar havamızı temizler, hayvanlara yuva olur.", "In Forest Week we plant young trees. Trees clean our air and give animals a home."],
["Bayrağımız", "Our flag"],
["Bu bizim bayrağımız. Kırmızı zeminde beyaz bir ay ve bir yıldız vardır. Bayrağımızı severiz, onu yere düşürmeyiz.", "This is our flag. It is red, with a white crescent moon and a white star. We love our flag and never let it fall on the ground."],
["İstiklal Marşı", "Our national anthem"],
["İstiklal Marşı bizim ulusal marşımızdır. Okunurken ayağa kalkar, dik dururuz.", "The Independence March is our national anthem. When it is played, we stand up straight."],
["Atatürk", "Atatürk"],
["Atatürk Cumhuriyetimizi kurdu ve ilk cumhurbaşkanımız oldu. Çocukları çok severdi. Anıtkabir Ankara’dadır.", "Atatürk founded our Republic and became our first president. He loved children very much. His resting place, Anıtkabir, is in Ankara."],
["Cumhuriyetimizin doğum günü hangisi?", "Which day is the birthday of our Republic?"],
["Atatürk çocuklara hangi bayramı armağan etti?", "Which holiday did Atatürk give to children?"],
["Gençlerin ve sporun bayramı hangisi?", "Which holiday is for young people and sports?"],
["Büyük zaferi hangi bayramda kutlarız?", "On which holiday do we celebrate the great victory?"],
["Atatürk’ü sessizce ayakta durarak andığımız gün hangisi?", "On which day do we stand still and remember Atatürk?"],
["Öğretmenimize teşekkür ettiğimiz gün hangisi?", "On which day do we thank our teacher?"],
["Şeker ve tatlı ikram ettiğimiz bayram hangisi?", "At which feast do we share sweets?"],
["Annemizin günü hangisi?", "Which day is for our mum?"],
["Babamızın günü hangisi?", "Which day is for our dad?"],
["Hangi haftada fidan dikeriz?", "In which week do we plant young trees?"],
["Ülkemizde yetişen yiyecekleri hangi haftada tanırız?", "In which week do we learn about food that grows in our country?"],
["Evet! Cumhuriyet Bayramı.", "Yes! Republic Day."],
["Evet! Çocuk Bayramı.", "Yes! Children’s Day."],
["Evet! Gençlik ve Spor Bayramı.", "Yes! Youth and Sports Day."],
["Evet! Zafer Bayramı.", "Yes! Victory Day."],
["Evet! Atatürk’ü Anma.", "Yes! Remembering Atatürk."],
["Evet! Öğretmenler Günü.", "Yes! Teachers’ Day."],
["Evet! Ramazan Bayramı.", "Yes! Ramadan Feast."],
["Evet! Kurban Bayramı.", "Yes! Feast of Sacrifice."],
["Evet! Anneler Günü.", "Yes! Mother’s Day."],
["Evet! Babalar Günü.", "Yes! Father’s Day."],
["Evet! Yerli Malı Haftası.", "Yes! Local Products Week."],
["Evet! Orman Haftası.", "Yes! Forest Week."],
["Bayrağımızda hangileri var?", "What is on our flag?"],
["Ay ve yıldız", "A moon and a star"],
["Güneş ve ağaç", "A sun and a tree"],
["Evet! Bayrağımızda ay ve yıldız var.", "Yes! There is a moon and a star on our flag."],
["Bayrağımıza ve özel günlere dokun, dinle.", "Tap our flag and the special days, and listen."],
["Vücudun senin. Resimlere dokun ve dinle.", "Your body is yours. Tap the pictures and listen."],
["Hayır de", "Say no"],
["Biri sana istemediğin gibi dokunursa yüksek sesle Hayır! de.", "If someone touches you in a way you don’t like, say No! in a loud voice."],
["Uzaklaş", "Get away"],
["Hemen oradan uzaklaş ve güvendiğin birinin yanına git.", "Get away from there at once and go to someone you trust."],
["Anlat", "Tell"],
["Olanı güvendiğin bir büyüğe anlat. Seni dinlemezse başka bir büyüğe anlat.", "Tell a grown-up you trust what happened. If they don’t listen, tell another grown-up."],
["Vücudum benim", "My body is mine"],
["Vücudum bana ait. Mayomun kapattığı yerler özeldir. Oralara başkası bakamaz ve dokunamaz.", "My body belongs to me. The parts my swimsuit covers are private. Other people may not look at them or touch them."],
["Doktorda", "At the doctor’s"],
["Doktor beni muayene ederken güvendiğim bir büyüğüm yanımda olur. Doktor bana ne yapacağını anlatır.", "When the doctor checks me, a grown-up I trust stays with me. The doctor tells me what will happen."],
["Sarılmak", "Hugs"],
["Sarılmak istersem sarılırım. İstemezsem hayır diyebilirim, el sallayabilirim.", "I can hug if I want to. If I don’t want to, I can say no and wave instead."],
["Kötü sır", "Bad secrets"],
["Beni üzen ya da korkutan bir sırrı saklamam. Hemen anlatırım.", "I don’t keep a secret that makes me sad or scared. I tell someone straight away."],
["Senin suçun değil", "It’s not your fault"],
["Biri sana kötü davranırsa bu senin suçun değildir. Anlatırsan sana yardım ederiz.", "If someone treats you badly, it is not your fault. If you tell us, we will help you."],
["Annem", "My mum"],
["Babam", "My dad"],
["Ninem", "My grandma"],
["Dedem", "My grandpa"],
["Öğretmenim", "My teacher"],
["Hayır derim, anlatırım.", "I say no and I tell."],
["Susarım.", "I keep quiet."],
["Büyüğüme anlatırım.", "I tell my grown-up."],
["Kimseye söylemem.", "I don’t tell anyone."],
["Gitmem, uzaklaşırım.", "I don’t go. I get away."],
["Onunla giderim.", "I go with them."],
["Dururum.", "I stop."],
["Devam ederim.", "I keep going."],
["Hayır derim, el sallarım.", "I say no and wave."],
["Mecbur sarılırım.", "I have to hug."],
["Başka bir büyüğe anlatırım.", "I tell another grown-up."],
["Biri sana istemediğin gibi dokundu. Ne yaparsın?", "Someone touched you in a way you don’t like. What do you do?"],
["Evet! Hayır derim ve güvendiğim bir büyüğe anlatırım.", "Yes! I say no and I tell a grown-up I trust."],
["Tanımadığın biri gel, sana şeker vereyim dedi. Ne yaparsın?", "A stranger says come with me, I will give you a sweet. What do you do?"],
["Evet! Tanımadığım kişiyle gitmem. Hemen büyüğümün yanına giderim.", "Yes! I don’t go with a stranger. I go straight to my grown-up."],
["Biri bu bizim sırrımız, kimseye söyleme dedi. Sen korktun. Ne yaparsın?", "Someone says this is our secret, don’t tell anyone. You feel scared. What do you do?"],
["Evet! Beni korkutan bir sırrı saklamam, anlatırım.", "Yes! I don’t keep a secret that scares me. I tell."],
["Misafir sana sarılmak istiyor ama sen istemiyorsun. Ne yaparsın?", "A visitor wants to hug you, but you don’t want to. What do you do?"],
["Evet! Sarılmak istemezsem hayır diyebilirim.", "Yes! If I don’t want a hug, I can say no."],
["Arkadaşın oyunda dur, istemiyorum dedi. Ne yaparsın?", "Your friend says stop, I don’t like it. What do you do?"],
["Evet! Arkadaşımın vücudu da ona ait. Dur derse dururum.", "Yes! My friend’s body belongs to my friend. If my friend says stop, I stop."],
["Bir büyüğe anlattın ama seni dinlemedi. Ne yaparsın?", "You told a grown-up, but they didn’t listen. What do you do?"],
["Evet! Beni dinleyen birini bulana kadar anlatırım.", "Yes! I keep telling until someone listens to me."],
["Bayrağımız ve Atatürk", "Our flag and Atatürk"],
["Bayramlar ve özel günler", "Holidays and special days"],
["Hangi gün?", "Which day?"],
["Üç kural", "Three rules"],
["Bunları da bil", "Good to know"],
["Kime anlatabilirim?", "Who can I tell?"],
["Yanında kendini güvende hissettiğin ve seni dinleyen büyüklere anlat.", "Tell grown-ups who listen to you and make you feel safe."],
["Özel günler", "Special days"],
["Vücudum bana ait", "My body is mine"],
["Bugün!", "Today!"],
["Hayır de. Biri sana istemediğin gibi dokunursa yüksek sesle Hayır! de.", "Say no. If someone touches you in a way you don’t like, say No! in a loud voice."],
["Uzaklaş. Hemen oradan uzaklaş ve güvendiğin birinin yanına git.", "Get away. Get away from there at once and go to someone you trust."],
["Anlat. Olanı güvendiğin bir büyüğe anlat. Seni dinlemezse başka bir büyüğe anlat.", "Tell. Tell a grown-up you trust what happened. If they don’t listen, tell another grown-up."],
["Vücudum benim. Vücudum bana ait. Mayomun kapattığı yerler özeldir. Oralara başkası bakamaz ve dokunamaz.", "My body is mine. My body belongs to me. The parts my swimsuit covers are private. Other people may not look at them or touch them."],
["Doktorda. Doktor beni muayene ederken güvendiğim bir büyüğüm yanımda olur. Doktor bana ne yapacağını anlatır.", "At the doctor’s. When the doctor checks me, a grown-up I trust stays with me. The doctor tells me what will happen."],
["Sarılmak. Sarılmak istersem sarılırım. İstemezsem hayır diyebilirim, el sallayabilirim.", "Hugs. I can hug if I want to. If I don’t want to, I can say no and wave instead."],
["Kötü sır. Beni üzen ya da korkutan bir sırrı saklamam. Hemen anlatırım.", "Bad secrets. I don’t keep a secret that makes me sad or scared. I tell someone straight away."],
["Senin suçun değil. Biri sana kötü davranırsa bu senin suçun değildir. Anlatırsan sana yardım ederiz.", "It’s not your fault. If someone treats you badly, it is not your fault. If you tell us, we will help you."],
["Bayramların anlamı yaşa uygun, kısa cümlelerle anlatılır. O gün geldiğinde kart çerçeveyle belirir. Dini bayramların tarihi her yıl değişir. Atatürk’ün fotoğrafını ve bayrağımızı sınıfta ya da evde gerçekten gösterin; bayramda birlikte bayrak asın, şiir okuyun.", "The holidays are explained in short sentences for this age. On the day itself the card has a frame around it. The dates of the religious holidays change every year. Show a real photo of Atatürk and a real flag at home or in class; put up flags and read a poem together on the day."],
["“Hayır de, uzaklaş, anlat” kuralını sakin bir sesle, korkutmadan, oyun gibi tekrar edin. Çocuğu kimseye sarılmaya ya da öpmeye zorlamayın. Bir şey anlatırsa sözünü kesmeden dinleyin, “İyi ki anlattın, senin suçun değil” deyin; ayrıntı için sıkıştırmayın. Şüpheniz varsa okul rehberlik servisine, Alo 183 Sosyal Destek Hattı’na, acil durumda 112’ye başvurun.", "Practise “say no, get away, tell” calmly, like a game, without scaring your child. Don’t make your child hug or kiss anyone. If your child tells you something, listen without interrupting and say “I’m glad you told me. It’s not your fault.” Don’t press for details. If you are worried, contact the school counsellor, the Alo 183 Social Support Line in Türkiye, or 112 in an emergency."]]);
ENT.forEach(p=>{const f=p[1];if(typeof f==='function')p[1]=(...a)=>{const r=f(...a);return typeof r==='string'?r.replace(/Misafir/g,'Guest'):r}});
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({S:{n:S.n,col:S.col,shp:S.shp,vow:S.vow,wn:S.wn,wv:S.wv,wsh:S.wsh,wcase:S.wcase,tab:S.tab,exp:S.exp},r:location.hash}));
hot?.ready?hot.ready(start):start(hot?.data??{});
}
