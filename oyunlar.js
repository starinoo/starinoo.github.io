/* Starino — Oyunlar bölümü: müfredat içinde kalan karma oyunlar.
   app.js bu dosyayı window.OYUN(api) ile başlatır. Her oyun OYNA listesinde tek kayıttır. */
window.OYUN=api=>{
const {say,ac,osc,nz,chime,star,K,S,EM,LV,I,D3,VOW,ABCW,ATIK,KUTU,POTS,MIX,esc,head,later}=api;
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const PI2=Math.PI*2,FONT='"Baloo 2",Nunito,sans-serif';
const $=s=>document.querySelector(s);
const cap=s=>s.charAt(0).toLocaleUpperCase('tr-TR')+s.slice(1),capE=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* metin çifti: [Türkçe, İngilizce] */
const yaz=p=>EM()?p[1]:p[0];
const ses=(...a)=>say(...a.map(x=>Array.isArray(x)?(EM()?'@'+x[1]:x[0]):x));

/* ---------- sözler ---------- */
const TN=['sıfır','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz','on','on bir','on iki','on üç','on dört','on beş','on altı','on yedi','on sekiz','on dokuz','yirmi'];
const EN=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const SAYI=n=>[TN[n],EN[n]];
const MEY=[['elma','elma','apple','apples'],['armut','armut','pear','pears'],['limon','limon','lemon','lemons'],['portakal','portakal','orange','oranges'],['cilek','çilek','strawberry','strawberries'],['muz','muz','banana','bananas']];
const SEK={daire:['Daireleri','daire','circles','a circle','#e23744'],kare:['Kareleri','kare','squares','a square','#2166c4'],ucgen:['Üçgenleri','üçgen','triangles','a triangle','#f07a12'],yildiz:['Yıldızları','yıldız','stars','a star','#f2b100'],kalp:['Kalpleri','kalp','hearts','a heart','#d1306f']};
const YOL=[['ari','cicek','Arıyı çiçeğe götür!','Take the bee to the flower!'],['kopek','ev','Köpeği evine götür!','Take the dog home!'],['tavsan','havuc','Tavşanı havuca götür!','Take the rabbit to the carrot!'],['sincap','findik','Sincabı fındığa götür!','Take the squirrel to the nut!'],['kedi','sut','Kediyi süte götür!','Take the cat to the milk!'],['kus','agac','Kuşu ağaca götür!','Take the bird to the tree!']];
const YAV=[['inek','İneğin yavrusu buzağı.','The cow’s baby is a calf.'],['koyun','Koyunun yavrusu kuzu.','The sheep’s baby is a lamb.'],['at','Atın yavrusu tay.','The horse’s baby is a foal.'],['tavuk','Tavuğun yavrusu civciv.','The hen’s baby is a chick.'],['kedi','Kedinin yavrusu yavru kedi.','The cat’s baby is a kitten.'],['kopek','Köpeğin yavrusu yavru köpek.','The dog’s baby is a puppy.']];
const COPE=['Newspaper','Cardboard box','Plastic bottle','Plastic bag','Yoghurt pot','Glass bottle','Glass jar','Food can','Drink can','Aluminium foil'],KUTE=['paper','plastic','glass','metal'];
const RENK=[['k+s','Turuncu','orange'],['m+s','Yeşil','green'],['k+m','Mor','purple'],['b+k','Pembe','pink'],['b+m','Açık mavi','light blue'],['b+s','Açık sarı','light yellow']];
const Z={
 patlat:n=>[`${cap(TN[n])} yazan balonu patlat!`,`Pop the balloon with number ${EN[n]}!`],
 topla:(n,m)=>[`${cap(TN[n])} ${m[1]} topla!`,`Catch ${EN[n]} ${n===1?m[2]:m[3]}!`],
 buDegil:['Bunu toplamıyoruz.','Not this one.'],
 sira:['Sayıları sırayla ye. Birden başla!','Eat the numbers in order. Start from one!'],
 sira2:['Sayıları sırayla ye. En küçük sayıdan başla!','Eat the numbers in order. Start from the smallest!'],
 sesAv:v=>[`${v} sesiyle başlayanları yakala!`,''],
 harfAv:L=>['',`Catch the pictures that start with ${L}!`],
 yavru:['Yavruları annelerine götür!','Take the babies to their mothers!'],
 cop:['Çöpleri doğru kutuya at!','Put the rubbish in the right bin!'],
 kutu:i=>[`Evet! ${KUTU[i][0]} kutusuna.`,`Yes! In the ${KUTE[i]} bin.`],
 mikrop:['Eldeki mikroplara dokun, köpükle temizle!','Tap the germs and wash them away with bubbles!'],
 temiz:['Eller tertemiz oldu! Yemekten önce ve tuvaletten sonra ellerimizi yıkarız.','The hands are sparkling clean! We wash our hands before we eat and after we use the toilet.'],
 yap:r=>[`${r[1]} yap! İki boya seç.`,`Make ${r[2]}! Choose two paints.`],
 oldu:r=>[`${r[1]} oldu.`,`It turned ${r[2]}.`],
 tekrar:['Sesleri dinle, sonra aynısını çal!','Listen to the sounds, then play the same!'],
 sende:['Şimdi sıra sende!','Now it’s your turn!'],
 bidaha:['Bir daha dinle.','Listen again.'],
 kos:k=>[`Zıpla ve ${SEK[k][0].toLocaleLowerCase('tr-TR')} topla!`,`Jump and collect the ${SEK[k][2]}!`],
 bu:k=>[`Bu ${SEK[k][1]}.`,`This is ${SEK[k][3]}.`],
 ayni:['Aynı sayıları yan yana ya da üst üste getir!','Put the same numbers next to each other!'],
 bes:['Toplamı beş olan sayıları yan yana ya da üst üste getir!','Put together numbers that make five!'],
 on:['Toplamı on olan sayıları yan yana ya da üst üste getir!','Put together numbers that make ten!'],
 aferin:['Aferin!','Well done!'],harika:['Harika! Oyunu bitirdin.','Great! You finished the game.'],
 dene:['Bir daha dene.','Try again.'],
 karma:['Karma oyun! Oyunlar arka arkaya gelecek.','Mixed games! The games will come one after another.'],
 kSon:['Tebrikler! Bütün oyunları bitirdin.','Congratulations! You finished all the games.'],
 kir:['Sıra kırmızı takımda!','It’s the red team’s turn!'],mav:['Sıra mavi takımda!','It’s the blue team’s turn!'],
 kirK:['Kırmızı takım daha çok yıldız topladı. İki takımı da alkışlayalım!','The red team got more stars. Let’s clap for both teams!'],
 mavK:['Mavi takım daha çok yıldız topladı. İki takımı da alkışlayalım!','The blue team got more stars. Let’s clap for both teams!'],
 esit:['İki takım da aynı sayıda yıldız topladı. Hepinize alkış!','Both teams got the same number of stars. A big clap for everyone!'],
 merkez:['Bir oyun seç ya da karma oyuna bas!','Choose a game or tap mixed games!']};

/* ---------- resimler ---------- */
const RES=new Map();
function res(src){let m=RES.get(src);if(!m){m=new Image();m.src=src;RES.set(src,m)}return m}
const sv=(k,c)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${I[k](c)}</svg>`;
function ikon(k,c){return !c&&D3[k]?res('u/i/'+D3[k]+'.webp'):res('data:image/svg+xml,'+encodeURIComponent(sv(k,c)))}
const yildizR=()=>res('u/m_yildiz.webp');
function koy(c,m,x,y,w,a=0,sx=1,sy=1){if(!m||!m.complete||!m.naturalWidth)return;const h=w*m.naturalHeight/m.naturalWidth;c.save();c.translate(x,y);if(a)c.rotate(a);if(sx!==1||sy!==1)c.scale(sx,sy);c.drawImage(m,-w/2,-h/2,w,h);c.restore()}

/* ---------- çizim yardımcıları ---------- */
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function kutu(c,x,y,w,h,r,f,s,lw){rr(c,x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw||4;c.stroke()}}
function yuv(c,x,y,r,f,s,lw){c.beginPath();c.arc(x,y,r,0,PI2);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw||4;c.stroke()}}
function met(c,t,x,y,b,f,s,lw){c.font=`800 ${b}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';if(s){c.lineJoin='round';c.strokeStyle=s;c.lineWidth=lw||b*.22;c.strokeText(t,x,y+b*.06)}c.fillStyle=f;c.fillText(t,x,y+b*.06)}
function koyu(h,o=.72){const n=parseInt(h.slice(1),16);return `rgb(${[n>>16,n>>8&255,n&255].map(v=>Math.round(v*o)).join()})`}
function bulut(c,x,y,s){c.fillStyle='#fff';[[0,0,1],[1,.1,.8],[-1,.15,.75],[.45,-.55,.8],[-.4,-.45,.7]].forEach(([a,b,r])=>{c.beginPath();c.arc(x+a*s,y+b*s,r*s,0,PI2);c.fill()})}
function gok(c,W,H,a,b){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)}
function tepe(c,W,H,y,f,kay=0,gen=360,boy=70){c.fillStyle=f;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20)c.lineTo(x,y-Math.sin((x+kay)/gen*PI2)*boy*.5-Math.sin((x+kay)/gen*2.3*PI2)*boy*.18);c.lineTo(W+20,H);c.closePath();c.fill()}
const SP={daire:c=>{c.arc(0,0,.86,0,PI2)},kare:c=>{c.rect(-.78,-.78,1.56,1.56)},ucgen:c=>{c.moveTo(0,-.95);c.lineTo(.98,.76);c.lineTo(-.98,.76);c.closePath()},
 yildiz:c=>{for(let i=0;i<10;i++){const r=i%2?.44:1.02,a=-Math.PI/2+i*Math.PI/5;c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}c.closePath()},
 kalp:c=>{c.moveTo(0,.92);c.bezierCurveTo(-1.5,-.1,-.85,-1.15,0,-.42);c.bezierCurveTo(.85,-1.15,1.5,-.1,0,.92)}};
function sekil(c,k,x,y,r,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);c.beginPath();SP[k](c);c.lineJoin='round';c.lineWidth=.3;c.strokeStyle='#fff';c.stroke();c.fillStyle=SEK[k][4];c.fill();c.lineWidth=.1;c.strokeStyle=koyu(SEK[k][4]);c.stroke();c.restore()}

/* ---------- kısa sesler ---------- */
const T0=()=>{const c=S.snd&&ac();return c?c.currentTime+.01:0};
const fx={pat(){const t=T0();if(t){nz(t,.12,'bandpass',1500,.6,1);osc(620,t,.12,'sine',.3,180)}},zip(){const t=T0();if(t)osc(300,t,.22,'sine',.28,720)},
 al(){const t=T0();if(t){osc(880,t,.12,'sine',.22);osc(1318,t+.08,.25,'sine',.22)}},tok(){const t=T0();if(t)osc(180,t,.16,'triangle',.4,90)},
 kay(){const t=T0();if(t)osc(520,t,.09,'sine',.12,430)},kopuk(){const t=T0();if(t){osc(420+rnd(300),t,.14,'sine',.26,1100)}},nota(f){const t=T0();if(t){osc(f,t,.5,'triangle',.4);osc(f*2,t,.3,'sine',.12)}}};

/* =====================================================================
   OYUNLAR
   kur(E) → {ciz(c,dt), bas(x,y), surukle(x,y), birak(x,y), tus(k)}
   E: W,H (en kısa kenar 600), lv 1–4, hedef([tr,en],sesli), ok(x,y), no(x,y), ilerle(n,top), bitir()
   ===================================================================== */
const OYNA=[
{id:'kos',ad:['Yıldız Koşusu','Star Run'],al:['Şekiller','Shapes'],c:'#2f9e44',a:'sekiller',art:'<rect y="84" width="160" height="26" fill="#7ac74f"/><rect x="94" y="54" width="52" height="13" rx="5" fill="#c98a4b"/><path d="M120 18l14 26h-28z" fill="#f07a12" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><circle cx="30" cy="24" r="11" fill="#e23744" stroke="#fff" stroke-width="4"/>@m_yildiz,34,32,58',kur(E){
  const {W,H}=E,ZEM=H-92,R=46,hiz=[165,190,215,240][E.lv-1],TUR=2,LAZ=5;let hed,al=0,tur=0,kam=0,px=Math.max(130,W*.24),y=ZEM-R,vy=0,yer=true,hak=0,sen=0,item=[],plat=[],eng=[],son=W*.75,a=0,dur=0,yildizR0=yildizR();
  const ks=shuf(Object.keys(SEK));
  const yeni=()=>{hed=ks[tur];al=0;E.hedef(Z.kos(hed))};yeni();
  const oteki=()=>pick(ks.filter(k=>k!==hed).slice(0,E.lv+1));
  const uret=()=>{const x=son+W*.2,t=rnd(4),p=[.8,.7,.62,.55][E.lv-1],k=()=>Math.random()<p?hed:oteki();
   if(t===0){plat.push({x,w:260,y:ZEM-150});item.push({x:x+80,y:ZEM-200,k:k()},{x:x+190,y:ZEM-200,k:k()});son=x+260}
   else if(t===1){eng.push({x:x+40,t:rnd(2)});item.push({x:x+40,y:ZEM-215,k:k()});son=x+110}
   else if(t===2){for(let i=0;i<2;i++)item.push({x:x+i*170,y:ZEM-(i?185:215),k:k()});son=x+250}
   else{item.push({x:x+20,y:ZEM-R,k:hed});son=x+90}};
  const zipla=()=>{if(dur)return;if(yer||hak>0){if(!yer)hak--;vy=-860;yer=false;fx.zip()}};
  return {bot(){const dx=kam+px;if(yer&&(eng.some(e=>e.x-dx>70&&e.x-dx<150)||item.some(i=>i.k===hed&&i.y<ZEM-120&&i.x-dx>40&&i.x-dx<120)))zipla()},bas:zipla,tus:zipla,ciz(c,dt){
   if(dur>0){dur-=dt;if(dur<=0)dur=0}
   const v=dur?0:hiz*(sen>0?.35:1);if(sen>0)sen-=dt;kam+=v*dt;while(son-kam<W*1.4)uret();
   vy+=2150*dt;const oy=y;y+=vy*dt;yer=false;const dx=kam+px;
   for(const p of plat)if(dx>p.x-20&&dx<p.x+p.w+20&&vy>=0&&oy+R<=p.y+6&&y+R>=p.y){y=p.y-R;vy=0;yer=true}
   if(y>=ZEM-R){y=ZEM-R;vy=0;yer=true}if(yer)hak=1;
   eng.forEach(e=>{if(!e.v&&Math.abs(e.x-dx)<54&&y+R>ZEM-46){e.v=1;sen=.9;fx.tok();if(yer)vy=-420}});
   item.forEach(i=>{if(!i.g&&Math.hypot(i.x-dx,i.y-y)<R+34){i.g=1;if(i.k===hed){al++;E.ok(px+30,i.y);E.ilerle(tur*LAZ+al,TUR*LAZ);if(al===LAZ){tur++;if(tur===TUR)E.bitir();else{dur=1.6;item=item.filter(q=>q.x<dx);plat=plat.filter(q=>q.x<dx+W);eng=eng.filter(q=>q.x<dx+W*.5);son=Math.max(dx+W*.6,...plat.map(q=>q.x+q.w));yeni()}}}else{E.no(px+30,i.y,Z.bu(i.k))}}});
   item=item.filter(i=>!i.g&&i.x>kam-60);plat=plat.filter(p=>p.x+p.w>kam-60);eng=eng.filter(e=>e.x>kam-60);
   gok(c,W,H,'#7fd3ff','#e6f8ff');yuv(c,W-90,86,44,'#ffd84d');for(let i=0;i<5;i++){const bx=((i*330-kam*.12)%(W+360)+W+360)%(W+360)-160;bulut(c,bx,80+(i%3)*52,26+(i%2)*8)}
   tepe(c,W,H,ZEM-30,'#bfe6a4',kam*.25,620,130);tepe(c,W,H,ZEM+8,'#97d779',kam*.5,430,80);
   c.fillStyle='#8b5a2b';c.fillRect(0,ZEM,W,H-ZEM);c.fillStyle='#a87243';for(let i=-1;i<W/90+2;i++){const bx=i*90-kam%90;c.fillRect(bx+8,ZEM+44,34,12);c.fillRect(bx+50,ZEM+66,26,10)}c.fillStyle='#4fae3f';c.fillRect(0,ZEM,W,24);c.fillStyle='#6fcf55';c.fillRect(0,ZEM,W,10);
   plat.forEach(p=>{const x=p.x-kam;kutu(c,x,p.y,p.w,34,12,'#c98a4b','#7a4a1f',5);kutu(c,x,p.y,p.w,12,6,'#6fcf55')});
   eng.forEach(e=>{const x=e.x-kam;e.t?koy(c,ikon('tas'),x,ZEM-26,86):(kutu(c,x-34,ZEM-54,68,56,10,'#d9944f','#7a4a1f',5),c.strokeStyle='#7a4a1f',c.lineWidth=4,c.beginPath(),c.moveTo(x-30,ZEM-50),c.lineTo(x+30,ZEM-2),c.moveTo(x+30,ZEM-50),c.lineTo(x-30,ZEM-2),c.stroke())});
   item.forEach(i=>sekil(c,i.k,i.x-kam,i.y+Math.sin(E.t*3+i.x)*5,31));
   a=yer?Math.sin(E.t*11)*.09:cl(vy/3500,-.25,.25);c.fillStyle='rgba(0,0,0,.14)';c.beginPath();c.ellipse(px,ZEM+6,40*(1-(ZEM-R-y)/600),8,0,0,PI2);c.fill();koy(c,yildizR0,px,y-4+(yer?Math.abs(Math.sin(E.t*11))*-5:0),R*2.35,a)}}}},

{id:'blok',ad:['Sayı Blokları','Number Blocks'],al:['Matematik','Maths'],c:'#5b4fd6',a:'sayilar',art:'<g stroke="#fff" stroke-width="3" font-family="\'Baloo 2\',sans-serif" font-weight="800" font-size="26" text-anchor="middle"><rect x="22" y="66" width="36" height="36" rx="8" fill="#e23744"/><rect x="60" y="66" width="36" height="36" rx="8" fill="#2f9e44"/><rect x="98" y="66" width="36" height="36" rx="8" fill="#f2a100"/><rect x="60" y="28" width="36" height="36" rx="8" fill="#2f9e44"/><g fill="#fff" stroke="none"><text x="40" y="93">1</text><text x="78" y="93">3</text><text x="116" y="93">2</text><text x="78" y="55">3</text></g></g><path d="M78 4v16m-7-7l7 8 7-8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',kur(E){
  const {W,H,lv}=E,SU=5,SA=6,TOP=lv<3?0:lv===3?5:10,MX=[3,4,4,9][lv-1],HED=[5,6,6,7][lv-1],cs=Math.min((H-26)/(SA+1),(W-40)/SU),gx=(W-cs*SU)/2,gy=H-14-cs*SA;
  const RK=['','#e23744','#f2a100','#2f9e44','#2f7de1','#7d3fb0','#e0518f','#0f93a3','#8b5a2b','#5b6b8c'],es=(a,b)=>TOP?a+b===TOP:a===b;
  const g=Array.from({length:SU},()=>[]);let d=null,say0=0,pat=[],bek=0,ip=SU>>1;
  E.hedef(TOP===5?Z.bes:TOP?Z.on:Z.ayni);
  const yeni=()=>{const us=g.filter(k=>k.length).map(k=>k[k.length-1].n);let n=us.length&&Math.random()<.68?(TOP?TOP-pick(us):pick(us)):1+rnd(MX);d={n,k:SU>>1,y:-1,x:SU>>1,h:0}};
  const kon=(k,i)=>[gx+(k+.5)*cs,gy+(SA-1-i+.5)*cs];
  const bak=()=>{for(let k=0;k<SU;k++)for(let i=0;i<g[k].length;i++)for(const [a,b] of [[k,i+1],[k+1,i]]){const o=g[a]&&g[a][b],s=g[k][i];if(o&&es(s.n,o.n)){[[k,i,s],[a,b,o]].forEach(([p,q,r])=>{const [x,y]=kon(p,q);pat.push({x,y,n:r.n,t:0})});g[k]=g[k].filter(z=>z!==s&&z!==o);if(a!==k)g[a]=g[a].filter(z=>z!==o);say0++;const [x,y]=kon(k,i);E.ok(x,y);E.ilerle(Math.min(say0,HED),HED);bek=.55;if(say0>=HED){d=null;E.bitir()}return true}}return false};
  const birak=()=>{const k=d.k;g[k].push({n:d.n,o:0});fx.tok();d=null;bek=.22;if(!bak()&&g[k].length>=SA){g[k].splice(0,3);E.hata++}};
  const sec=x=>{const k=cl(Math.floor((x-gx)/cs),0,SU-1);if(!d)return;d.k=k;d.h=1;fx.kay()};
  const blk=(c,x,y,n,o=1)=>{const s=cs*.92*o;kutu(c,x-s/2,y-s/2,s,s,s*.2,RK[n],koyu(RK[n]),5);kutu(c,x-s*.38,y-s*.4,s*.76,s*.16,s*.08,'rgba(255,255,255,.32)');met(c,n,x,y-(lv<4?s*.08:0),s*.56,'#fff');if(lv<4){const a=s*.15;for(let i=0;i<n;i++)yuv(c,x+(i-(n-1)/2)*a,y+s*.34,s*.05,'#fff')}};
  return {bot(){if(!d||d.h)return;let k=g.findIndex(s=>s.length&&es(s[s.length-1].n,d.n));if(k<0)k=g.map((s,i)=>[s.length,i]).sort((a,b)=>a[0]-b[0])[0][1];sec(gx+(k+.5)*cs)},bas:sec,tus(k){if(d&&k!==0){d.k=cl(d.k+k,0,SU-1);fx.kay()}else if(d)d.h=1},ciz(c,dt){
   gok(c,W,H,'#3b2f8f','#7a63e0');for(let i=0;i<26;i++)yuv(c,(i*197)%W,(i*131)%H,2+i%3,'rgba(255,255,255,.35)');
   kutu(c,gx-10,gy-10-cs,cs*SU+20,cs*(SA+1)+20,22,'rgba(255,255,255,.13)','rgba(255,255,255,.45)',4);
   for(let k=0;k<SU;k++)kutu(c,gx+k*cs+3,gy-cs+2,cs-6,cs*(SA+1)-4,14,d&&d.k===k?'rgba(255,255,255,.2)':'rgba(0,0,0,.12)');
   if(bek>0){bek-=dt;if(bek<=0&&!E.son)bak()}else if(!d&&!E.son)yeni();
   g.forEach((s,k)=>s.forEach((b,i)=>{const [x,y]=kon(k,i);b.y=b.y==null?y:b.y+(y-b.y)*Math.min(1,dt*14);blk(c,x,b.y,b.n)}));
   if(d){d.x+=(d.k-d.x)*Math.min(1,dt*18);d.y+=dt*(d.h?11:[.75,.85,.95,1][lv-1]);const alt=SA-1-g[d.k].length;if(d.y>=alt&&Math.abs(d.x-d.k)<.35)birak();else{d.y=Math.min(d.y,alt);const ax=gx+(d.k+.5)*cs,ay=gy+(alt+.5)*cs,s=cs*.88;c.setLineDash([10,8]);kutu(c,ax-s/2,ay-s/2,s,s,14,null,'rgba(255,255,255,.7)',3);c.setLineDash([]);blk(c,gx+(d.x+.5)*cs,gy+(d.y+.5)*cs,d.n)}}
   pat=pat.filter(p=>(p.t+=dt*2.6)<1);pat.forEach(p=>{c.globalAlpha=1-p.t;blk(c,p.x,p.y,p.n,1+p.t*.5);c.globalAlpha=1})}}}},

{id:'tirtil',ad:['Sayı Tırtılı','Number Caterpillar'],al:['Matematik','Maths'],c:'#7cb518',a:'sayilar',art:'<g stroke="#3c7a12" stroke-width="3"><circle cx="30" cy="78" r="14" fill="#8fd14f"/><circle cx="52" cy="70" r="15" fill="#ffd84d"/><circle cx="76" cy="74" r="16" fill="#8fd14f"/><circle cx="102" cy="62" r="20" fill="#5fb52f"/></g><circle cx="96" cy="58" r="4" fill="#1a2260"/><circle cx="110" cy="58" r="4" fill="#1a2260"/><path d="M95 69q8 7 15 0" stroke="#1a2260" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="134" cy="26" r="16" fill="#e23744" stroke="#fff" stroke-width="4"/><text x="134" y="34" font-family="\'Baloo 2\',sans-serif" font-weight="800" font-size="24" text-anchor="middle" fill="#fff">3</text>',kur(E){
  const {W,H,lv}=E,N=[5,7,10,10][lv-1],TUR=2,RC=['#e23744','#f08a24','#2f7de1','#7d3fb0','#d1306f','#0f93a3'];let tur=0,bas0=1,sir,yem=[],iz=[],bx,by,hx,hy,aci=0,uz=3,sari=0,tit=0;
  const kur=()=>{bas0=lv<4?1:2+rnd(9);sir=bas0;yem=[];bx=hx=W/2;by=hy=H/2;iz=[];for(let i=0;i<400;i++)iz.push([bx-i*2,by]);uz=3;for(let n=bas0;n<bas0+N;n++){let x,y,d=0;do{x=60+rnd(W-120);y=60+rnd(H-120);d++}while(d<400&&(Math.hypot(x-bx,y-by)<130||yem.some(q=>Math.hypot(q.x-x,q.y-y)<Math.max(84,112-d*.1))));yem.push({n,x,y,c:RC[n%6]})}E.hedef(lv<4?Z.sira:Z.sira2)};kur();
  const git=(x,y)=>{hx=cl(x,30,W-30);hy=cl(y,30,H-30)};
  return {bot(){const f=yem.find(f=>!f.g&&f.n===sir);if(f)git(f.x,f.y)},bas:git,surukle:git,ciz(c,dt){
   const dx=hx-bx,dy=hy-by,m=Math.hypot(dx,dy);if(m>6&&!E.son){const v=Math.min(m*6,300)*dt,q=Math.atan2(dy,dx);aci=q;const ad=Math.max(1,Math.ceil(v/2));for(let i=0;i<ad;i++){bx+=Math.cos(q)*v/ad;by+=Math.sin(q)*v/ad;iz.unshift([bx,by])}if(iz.length>2600)iz.length=2600}
   if(tit>0)tit-=dt;
   for(const f of yem)if(!f.g&&Math.hypot(f.x-bx,f.y-by)<58){if(f.n===sir){f.g=1;uz++;sir++;E.ok(f.x,f.y,SAYI(f.n));E.ilerle(tur*N+sir-bas0,TUR*N);if(sir===bas0+N){tur++;if(tur===TUR)E.bitir();else later(()=>{if(!E.son)kur()},1300)}}else if(!f.u||E.t-f.u>2.2){f.u=E.t;tit=.4;E.no(f.x,f.y,null)}}
   gok(c,W,H,'#c9efa2','#a5dd7c');for(let i=0;i<34;i++){const x=(i*173+40)%W,y=(i*257+60)%H;c.strokeStyle='#7fc258';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x-6,y-14);c.moveTo(x+4,y);c.lineTo(x+10,y-13);c.stroke();if(i%6===0){[0,1,2,3,4].forEach(j=>yuv(c,x+40+Math.cos(j*1.256)*7,y+Math.sin(j*1.256)*7,5,'#fff'));yuv(c,x+40,y,4.5,'#ffc21a')}}
   yem.forEach(f=>{if(f.g)return;const s=f.n===sir&&E.bosta>5?1+Math.sin(E.t*8)*.12:1,t=f.u&&E.t-f.u<.4?Math.sin(E.t*50)*6:0;yuv(c,f.x+t,f.y,36*s,f.c,'#fff',6);c.strokeStyle='#5a3a14';c.lineWidth=5;c.beginPath();c.moveTo(f.x+t,f.y-34*s);c.lineTo(f.x+t+6,f.y-48*s);c.stroke();met(c,f.n,f.x+t,f.y,f.n>9?34:42,'#fff')});
   for(let i=uz;i>0;i--){const q=iz[Math.min(iz.length-1,i*20)];yuv(c,q[0],q[1],24-i*.45,i%2?'#ffd84d':'#8fd14f','#3c7a12',4)}
   c.save();c.translate(bx+(tit>0?Math.sin(E.t*50)*5:0),by);c.strokeStyle='#3c7a12';c.lineWidth=4;[-1,1].forEach(s=>{c.beginPath();c.moveTo(s*10,-26);c.lineTo(s*18,-46);c.stroke();yuv(c,s*18,-48,6,'#e23744')});yuv(c,0,0,33,'#5fb52f','#3c7a12',4);const ex=Math.cos(aci)*4,ey=Math.sin(aci)*4;[-1,1].forEach(s=>{yuv(c,s*12,-6,9,'#fff');yuv(c,s*12+ex,-6+ey,5,'#1a2260')});c.strokeStyle='#1a2260';c.lineWidth=4;c.lineCap='round';c.beginPath();c.arc(0,6,10,.3,Math.PI-.3);c.stroke();c.restore()}}}},

{id:'labirent',ad:['Labirent','Maze'],al:['Matematik: yön','Maths: directions'],c:'#e67700',a:'sayilar',art:'<g stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"><path d="M12 10h136v90H12zM46 10v56M46 66h36M82 38v28M116 40v60M82 38h34"/></g>@@ari,8,74,28@@cicek,120,14,26',kur(E){
  const {W,H,lv}=E,TUR=3,Y=shuf(YOL);let tur=0,nx,ny,cs,ox,oy,du,p,hd,yol=[],ax,ay,iz,bitti=0;
  const kur=()=>{let a=[4,5,6,7][lv-1]+(tur>1?1:0),b=[3,4,4,5][lv-1];if(W<H)[a,b]=[b,a];nx=a;ny=b;cs=Math.min((W-50)/nx,(H-50)/ny);ox=(W-cs*nx)/2;oy=(H-cs*ny)/2;
   du=Array.from({length:nx*ny},()=>[1,1,1,1]);const zi=new Set([0]),yg=[0];while(yg.length){const i=yg[yg.length-1],x=i%nx,y=i/nx|0,k=[[0,-1,0],[1,0,1],[0,1,2],[-1,0,3]].filter(([dx,dy])=>x+dx>=0&&x+dx<nx&&y+dy>=0&&y+dy<ny&&!zi.has((y+dy)*nx+x+dx));if(!k.length){yg.pop();continue}const [dx,dy,d]=pick(k),j=(y+dy)*nx+x+dx;du[i][d]=0;du[j][(d+2)%4]=0;zi.add(j);yg.push(j)}
   p=0;const uz=uzak(0);hd=uz.indexOf(Math.max(...uz));ax=0;ay=0;yol=[];iz=new Set([0]);bitti=0;E.hedef([Y[tur][2],Y[tur][3]])};
  const kom=i=>[[-nx,0],[1,1],[nx,2],[-1,3]].filter(([,d])=>!du[i][d]).map(([k])=>i+k);
  const uzak=s=>{const u=Array(nx*ny).fill(-1);u[s]=0;const q=[s];while(q.length){const i=q.shift();kom(i).forEach(j=>{if(u[j]<0){u[j]=u[i]+1;q.push(j)}})}return u};
  kur();
  const git=(x,y)=>{if(bitti||E.son)return;const a=Math.floor((x-ox)/cs),b=Math.floor((y-oy)/cs);if(a<0||b<0||a>=nx||b>=ny)return;const t=b*nx+a,s=yol.length?yol[yol.length-1]:p;if(t===s)return;const u=uzak(t);if(u[s]>3+(lv<3?1:0))return;let i=s;while(i!==t){i=kom(i).find(j=>u[j]===u[i]-1);yol.push(i)}};
  return {bot(){if(bitti||yol.length)return;const u=uzak(hd),t=kom(p).find(j=>u[j]<u[p]);if(t!=null)git(ox+(t%nx+.5)*cs,oy+((t/nx|0)+.5)*cs)},bas:git,surukle:git,tus(k){const s=yol.length?yol[yol.length-1]:p,t=s+(k===1?1:k===-1?-1:k===2?nx:-nx);if(kom(s).includes(t))yol.push(t)},ciz(c,dt){
   if(yol.length){const t=yol[0],tx=t%nx,ty=t/nx|0,v=dt*7,dx=tx-ax,dy=ty-ay,m=Math.hypot(dx,dy);if(m<=v){ax=tx;ay=ty;p=t;iz.add(t);yol.shift();fx.kay();if(p===hd){bitti=1;yol=[];tur++;E.ok(ox+(ax+.5)*cs,oy+(ay+.5)*cs);E.ilerle(tur,TUR);if(tur===TUR)E.bitir();else later(()=>{if(!E.son)kur()},1500)}}else{ax+=dx/m*v;ay+=dy/m*v}}
   gok(c,W,H,'#ffe2a8','#ffd07a');kutu(c,ox-12,oy-12,nx*cs+24,ny*cs+24,24,'#fff8e6','#c76a00',6);
   iz.forEach(i=>yuv(c,ox+(i%nx+.5)*cs,oy+((i/nx|0)+.5)*cs,cs*.09,'#ffc56b'));
   c.strokeStyle='#e67700';c.lineWidth=Math.max(9,cs*.11);c.lineCap='round';c.beginPath();for(let i=0;i<nx*ny;i++){const x=ox+i%nx*cs,y=oy+(i/nx|0)*cs;if(du[i][1]&&i%nx<nx-1){c.moveTo(x+cs,y);c.lineTo(x+cs,y+cs)}if(du[i][2]&&(i/nx|0)<ny-1){c.moveTo(x,y+cs);c.lineTo(x+cs,y+cs)}}c.stroke();
   const q=Y[Math.min(bitti?tur-1:tur,TUR-1)],b=1+Math.sin(E.t*4)*.05;koy(c,ikon(q[1]),ox+(hd%nx+.5)*cs,oy+((hd/nx|0)+.5)*cs,cs*.7*b);koy(c,ikon(q[0]),ox+(ax+.5)*cs,oy+(ay+.5)*cs-(bitti?Math.abs(Math.sin(E.t*9))*12:0),cs*.68)}}}},

{id:'balon',ad:['Balon Patlat','Balloon Pop'],al:['Matematik','Maths'],c:'#1aa6e8',a:'sayilar',art:'@@balon:#e23744,20,14,58@@balon:#ffc21a,66,34,58@@balon:#7d3fb0,102,6,54<g font-family="\'Baloo 2\',sans-serif" font-weight="800" font-size="24" text-anchor="middle" fill="#fff"><text x="49" y="46">2</text><text x="95" y="66">5</text><text x="129" y="37">4</text></g>',kur(E){
  const {W,H,lv}=E,MX=[5,10,20,20][lv-1],TUR=[5,6,7,8][lv-1],RC=['#e23744','#f08a24','#2f9e44','#2f7de1','#7d3fb0','#d1306f','#0f93a3'];let tur=0,h,b=[],z=0,son=0,bek=0;const L=shuf(Array.from({length:MX},(_,i)=>i+1));
  const yeni=()=>{h=L[tur%L.length];E.hedef(Z.patlat(h));bek=0};yeni();
  const ek=n=>{let x,d=0;do{x=60+rnd(W-120);d++}while(d<30&&b.some(q=>q.y>H-150&&Math.abs(q.x-x)<100));b.push({x,y:H+70,n,c:pick(RC),v:(50+rnd(35)+lv*9)*H/600,f:Math.random()*6})};
  return {bot(){const q=b.find(q=>q.n===h&&q.y<H-20&&!b.some(z=>z!==q&&Math.hypot(z.x-q.x,z.y-q.y)<60));return q&&!bek?[q.x,q.y]:0},bas(x,y){if(bek)return;for(let i=b.length-1;i>=0;i--){const q=b[i];if(Math.hypot(q.x-x,q.y-y)<58){if(q.n===h){b.splice(i,1);fx.pat();E.ok(q.x,q.y);tur++;E.ilerle(tur,TUR);bek=1;if(tur===TUR)E.bitir();else later(()=>{if(!E.son)yeni()},1000)}else{q.s=.5;E.no(q.x,q.y,SAYI(q.n))}return}}},ciz(c,dt){
   z-=dt;if(z<=0&&b.length<9){z=.85;const var0=b.some(q=>q.n===h&&q.y>H*.25);son++;ek(!var0&&son%2?h:1+rnd(MX))}
   gok(c,W,H,'#5cc3ff','#dff5ff');bulut(c,W*.2+Math.sin(E.t*.2)*30,110,34);bulut(c,W*.75-Math.sin(E.t*.15)*40,190,40);bulut(c,W*.45,330,28);tepe(c,W,H,H-36,'#9ddc7e',0,520,60);
   b.forEach(q=>{q.y-=q.v*dt;if(q.s>0)q.s-=dt;const x=q.x+Math.sin(E.t*1.6+q.f)*10+(q.s>0?Math.sin(E.t*50)*7:0),p=q.n===h&&E.bosta>7?1+Math.sin(E.t*8)*.08:1;c.strokeStyle='#8a8a8a';c.lineWidth=3;c.beginPath();c.moveTo(x,q.y+58);c.quadraticCurveTo(x+10,q.y+82,x,q.y+104);c.stroke();c.fillStyle=q.c;c.beginPath();c.moveTo(x-9,q.y+64);c.lineTo(x+9,q.y+64);c.lineTo(x,q.y+50);c.fill();c.beginPath();c.ellipse(x,q.y,47*p,56*p,0,0,PI2);c.fill();c.lineWidth=4;c.strokeStyle=koyu(q.c,.8);c.stroke();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.ellipse(x-18,q.y-26,8,14,.5,0,PI2);c.fill();met(c,q.n,x,q.y,q.n>9?48:58,'#fff')});b=b.filter(q=>q.y>-130)}}}},

{id:'meyve',ad:['Meyve Topla','Fruit Catch'],al:['Matematik: sayma','Maths: counting'],c:'#d1306f',a:'sayilar',art:'@@elma,24,6,34@@limon,70,20,32@@armut,108,4,34<path d="M38 72h84l-10 32H48z" fill="#d9944f" stroke="#7a4a1f" stroke-width="4" stroke-linejoin="round"/><path d="M44 84h72" stroke="#7a4a1f" stroke-width="3"/>',kur(E){
  const {W,H,lv}=E,TUR=3,AR=[[1,3],[2,5],[3,7],[5,9]][lv-1];let tur=0,m,n,al,top=0,yap=0,d=[],z=0,sx=W/2,hx=W/2,bek=0,ic=[];const M=shuf(MEY),NS=Array.from({length:TUR},()=>AR[0]+rnd(AR[1]-AR[0]+1));top=NS.reduce((a,b)=>a+b);
  const yeni=()=>{m=M[tur];n=NS[tur];al=0;ic=[];d=[];bek=0;E.hedef(Z.topla(n,m),`${n} × `,m[0])};yeni();
  const git=x=>{hx=cl(x,70,W-70)};
  return {bot(){const q=d.filter(q=>q.m===m).sort((a,b)=>b.y-a.y)[0];if(q)git(q.x)},bas:git,surukle:git,tus(k){hx=cl(hx+k*90,70,W-70)},ciz(c,dt){
   sx+=(hx-sx)*Math.min(1,dt*13);const sy=H-82;z-=dt;if(z<=0&&!bek&&!E.son){z=[1.25,1.1,.95,.82][lv-1];const o=M.slice(0,lv<3?3:5).filter(q=>q!==m);d.push({m:Math.random()<.58?m:pick(o),x:60+rnd(W-120),y:-40,v:(150+lv*22)*H/600,a:0,w:Math.random()*2-1})}
   d.forEach(q=>{q.y+=q.v*dt;q.a+=q.w*dt;if(!q.g&&q.y>sy-46&&q.y<sy+10&&Math.abs(q.x-sx)<76){q.g=1;if(bek)return;if(q.m===m){al++;yap++;ic.push(1);E.ok(q.x,sy-40,SAYI(al));E.ilerle(yap,top);if(al===n){tur++;bek=1;if(tur===TUR)E.bitir();else later(()=>{if(!E.son)yeni()},1600)}}else E.no(q.x,sy-40,Z.buDegil)}});d=d.filter(q=>!q.g&&q.y<H+50);
   gok(c,W,H,'#ffe3f0','#fff6d8');tepe(c,W,H,H-90,'#c5ec9f',0,600,80);tepe(c,W,H,H-34,'#8fd46c',90,480,40);c.fillStyle='#8b5a2b';[[-10,130],[W-120,130]].forEach(([x])=>{});
   for(let i=0;i<W/110+1;i++){yuv(c,i*110,8,66,i%2?'#57b947':'#6bc95a')}
   d.forEach(q=>koy(c,ikon(q.m[0]),q.x,q.y,74,q.a));
   c.save();c.translate(sx,sy);for(let i=0;i<Math.min(ic.length,7);i++)koy(c,ikon(m[0]),-50+(i%4)*33+(i>3?16:0),-24-(i>3?20:0),46);c.beginPath();c.moveTo(-86,-18);c.lineTo(86,-18);c.lineTo(66,58);c.lineTo(-66,58);c.closePath();c.fillStyle='#e0a05a';c.fill();c.lineWidth=6;c.lineJoin='round';c.strokeStyle='#7a4a1f';c.stroke();c.lineWidth=4;c.beginPath();c.moveTo(-78,8);c.lineTo(78,8);c.moveTo(-72,32);c.lineTo(72,32);c.stroke();met(c,al,0,22,46,'#fff','#7a4a1f',12);c.restore()}}}},

{id:'sesavi',ad:['Ses Avcısı','Sound Hunter'],al:['Türkçe','Letters'],c:'#d0263a',a:'sesler',art:'<circle cx="38" cy="40" r="27" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="4"/>@@ari,20,22,36<circle cx="112" cy="62" r="30" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="4"/>@@araba,92,42,40<text x="82" y="34" font-family="\'Baloo 2\',sans-serif" font-weight="800" font-size="34" text-anchor="middle" fill="#ffd84d">A</text>',kur(E){
  const {W,H,lv}=E,TUR=2,AD=4;let tur=0,h,b=[],al=0,bek=0;const en=EM();
  const gr=en?shuf(Object.keys(ABCW).filter(L=>ABCW[L].length>=4)):shuf(lv<3?[0,1,4,6]:[0,1,3,4,5,6,7]);
  const kel=k=>en?ABCW[k].map(w=>({k:w[0],s:w[1]})):VOW[k].w.map(w=>({k:w[0],s:w[1]}));
  const yeni=()=>{h=gr[tur];al=0;bek=0;const o=shuf(en?gr.filter(k=>k!==h):[0,1,4,5,6].filter(k=>k!==h)),D=shuf(kel(h)).slice(0,AD).map(w=>({...w,d:1})),Y=shuf(o.flatMap(kel)).filter(w=>!D.some(q=>q.k===w.k)).slice(0,[3,4,5,6][lv-1]).map(w=>({...w,d:0}));
   b=[];shuf([...D,...Y]).forEach(w=>{let x,y,d=0;do{x=80+rnd(W-160);y=80+rnd(H-160);d++}while(d<400&&b.some(q=>Math.hypot(q.x-x,q.y-y)<Math.max(112,156-d*.12)));const a=Math.random()*6.28,v=16+lv*8;b.push({...w,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v})});
   E.hedef(en?Z.harfAv(h):Z.sesAv(VOW[h].v),en?h:VOW[h].V+' '+VOW[h].v)};yeni();
  return {bot(){const q=b.find(q=>q.d&&!q.g);return q&&!bek?[q.x,q.y]:0},bas(x,y){if(bek)return;const q=b.filter(q=>!q.g).sort((a,z)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(z.x-x,z.y-y))[0];if(!q||Math.hypot(q.x-x,q.y-y)>72)return;if(q.d){q.g=1;fx.pat();al++;E.ok(q.x,q.y,[q.s,q.s]);E.ilerle(tur*AD+al,TUR*AD);if(al===AD){tur++;bek=1;if(tur===TUR)E.bitir();else later(()=>{if(!E.son)yeni()},1700)}}else{q.u=.5;E.no(q.x,q.y,[q.s,q.s])}},ciz(c,dt){
   gok(c,W,H,'#ff9aa8','#ffd9b0');for(let i=0;i<14;i++)yuv(c,(i*211+E.t*8)%(W+60)-30,(i*149)%H,10+i%4*7,'rgba(255,255,255,.22)');
   b.forEach((q,i)=>{if(q.g)return;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.x<72||q.x>W-72)q.vx=Math.abs(q.vx)*(q.x<72?1:-1);if(q.y<72||q.y>H-72)q.vy=Math.abs(q.vy)*(q.y<72?1:-1);for(let j=0;j<i;j++){const r=b[j];if(r.g)continue;const dx=q.x-r.x,dy=q.y-r.y,m=Math.hypot(dx,dy)||1;if(m<134){const s=(134-m)*dt*2;q.x+=dx/m*s;q.y+=dy/m*s;r.x-=dx/m*s;r.y-=dy/m*s}}
    if(q.u>0)q.u-=dt;const x=q.x+(q.u>0?Math.sin(E.t*50)*7:0);yuv(c,x,q.y,66,'rgba(255,255,255,.82)','#fff',6);koy(c,ikon(q.k),x,q.y,84);c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=6;c.lineCap='round';c.beginPath();c.arc(x,q.y,54,3.6,4.3);c.stroke()})}}}},

{id:'yavru',ad:['Yavrusunu Bul','Find the Baby'],al:['Fen','Science'],c:'#1c8a38',a:'dunya',art:'@o/y_tavuk,18,18,76@o/y_civciv,100,52,44',kur(E){
  const {W,H,lv}=E,TUR=2,AD=3,Y=shuf(YAV),yat=W>H,R=y=>res(`u/o/y_${y}.webp`),BA={inek:'buzagi',koyun:'kuzu',at:'tay',tavuk:'civciv',kedi:'ykedi',kopek:'ykopek'};let tur=0,an=[],ya=[],tut=null,al=0;
  const s=Math.min(yat?W/4.4:W/3.3,yat?H/2.5:H/3.6);
  const kur=()=>{al=0;const L=Y.slice(tur*AD,tur*AD+AD);an=L.map((q,i)=>({q,x:W*(i+.5)/AD,y:H*.27}));ya=shuf(L).map((q,i)=>({q,x0:W*(i+.5)/AD,y0:H*.76,x:W*(i+.5)/AD,y:H*.76}));E.hedef(Z.yavru)};kur();
  return {bot(){const b=ya.find(b=>!b.g);if(!b)return 0;const a=an.find(a=>a.q===b.q);return [b.x,b.y,a.x,a.y]},bas(x,y){tut=ya.find(b=>!b.g&&Math.hypot(b.x-x,b.y-y)<s*.55)||null;if(tut)fx.kay()},surukle(x,y){if(tut){tut.x=x;tut.y=y}},birak(){const b=tut;tut=null;if(!b)return;const a=an.find(a=>Math.hypot(a.x-b.x,a.y-b.y)<s*.75);if(!a)return;if(a.q===b.q){b.g=1;b.x0=a.x+s*.34;b.y0=a.y+s*.32;al++;E.ok(a.x,a.y,[a.q[1],a.q[2]]);E.ilerle(tur*AD+al,TUR*AD);if(al===AD){tur++;if(tur===TUR)E.bitir(2600);else later(()=>{if(!E.son)kur()},3000)}}else{a.u=.5;E.no(a.x,a.y,Z.dene)}},ciz(c,dt){
   gok(c,W,H,'#a9e3ff','#e9f9d8');tepe(c,W,H,H*.5,'#bfe89b',0,700,60);tepe(c,W,H,H*.62,'#9bd873',200,560,40);
   c.strokeStyle='#fff';c.lineWidth=9;c.lineCap='round';c.beginPath();for(let x=20;x<W;x+=62){c.moveTo(x,H*.47);c.lineTo(x,H*.55)}c.moveTo(0,H*.49);c.lineTo(W,H*.49);c.moveTo(0,H*.53);c.lineTo(W,H*.53);c.stroke();
   an.forEach(a=>{if(a.u>0)a.u-=dt;const y=tut&&Math.hypot(tut.x-a.x,tut.y-a.y)<s*.75;kutu(c,a.x-s*.56,a.y-s*.5,s*1.12,s*1.04,34,y?'#fff3b8':'rgba(255,255,255,.85)','#fff',6);koy(c,R(a.q[0]),a.x+(a.u>0?Math.sin(E.t*50)*7:0)-(ya.some(b=>b.g&&b.q===a.q)?s*.1:0),a.y,s*.86)});
   ya.forEach(b=>{if(b!==tut){b.x+=(b.x0-b.x)*Math.min(1,dt*9);b.y+=(b.y0-b.y)*Math.min(1,dt*9)}koy(c,R(BA[b.q[0]]),b.x,b.y+(b===tut||b.g?0:Math.abs(Math.sin(E.t*3+b.x0))*-9),s*(b===tut?.72:b.g?.44:.62))})}}}},

{id:'cop',ad:['Çöpü Ayır','Sort the Rubbish'],al:['Sosyal: çevre','Our planet'],c:'#0a857c',a:'dunya',art:'<g stroke="#fff" stroke-width="4" stroke-linejoin="round"><path d="M16 56h36l-4 46H20z" fill="#2166c4"/><path d="M62 56h36l-4 46H66z" fill="#f5b400"/><path d="M108 56h36l-4 46h-28z" fill="#1e9a50"/><path d="M12 48h44v9H12zM58 48h44v9H58zM104 48h44v9h-44z" fill="#1a2260"/></g>@@gazete,17,8,34@@pet,63,6,36@@camsise,109,6,36',kur(E){
  const {W,H,lv}=E,KS=[2,3,4,4][lv-1],TOP=[6,7,8,10][lv-1],kt=[0,1,2,3].slice(0,KS),L=shuf(ATIK.map((a,i)=>({k:a[0],t:a[1],e:COPE[i],h:a[2]})).filter(a=>a.h<KS)),yat=W>H;while(L.length<TOP)L.push(...shuf(L));
  let i=0,o=null,bek=0,tut=0;const kw=yat?Math.min(210,(W-60)/KS-16):Math.min(250,W/2-30),kh=yat?H*.36:H*.22;
  const K0=kt.map((k,j)=>yat||KS<3?{k,x:W*(j+.5)/KS,y:H-kh*.62,w:kw}:{k,x:W*(j%2?.74:.26),y:H-kh*(j<2?1.75:.62),w:kw});
  const by=yat?H*.3:H*.24;const yeni=()=>{o={...L[i],x:-70,y:by-48,u:0};bek=0;ses([o.t,o.e])};E.hedef(Z.cop);later(()=>{if(!E.son&&!o)yeni()},2300);
  const at=k=>{if(!o||bek)return;if(k.k===o.h){bek=1;o.uc=k;o.tt=0;o.sx=o.x;o.sy=o.y;E.ok(k.x,k.y-60,Z.kutu(k.k));i++;E.ilerle(i,TOP);if(i===TOP)E.bitir(1900);else later(()=>{if(!E.son)yeni()},2300)}else{k.u=.5;o.x=Math.min(o.x,W/2);E.no(k.x,k.y-40,Z.dene)}};
  const bul=(x,y)=>K0.find(k=>Math.abs(k.x-x)<k.w/2+8&&Math.abs(k.y-y)<kh*.68);
  return {bot(){if(!o||bek)return 0;const k=K0.find(k=>k.k===o.h);return [k.x,k.y]},bas(x,y){if(o&&!bek&&Math.hypot(o.x-x,o.y-y)<80){tut=1;return}const k=bul(x,y);if(k)at(k)},surukle(x,y){if(tut&&o&&!bek){o.x=x;o.y=y}},birak(x,y){if(!tut)return;tut=0;if(!o||bek)return;const k=bul(o.x,o.y+20);o.y=by-48;if(k){o.x=W/2;at(k)}},ciz(c,dt){
   gok(c,W,H,'#bdeee8','#effbe4');bulut(c,W*.16,60,26);bulut(c,W*.84,84,30);tepe(c,W,H,H*.62,'#c8ebb0',0,520,70);
   kutu(c,-20,by,W+40,34,8,'#4a5568','#2d3648',5);for(let x=-60;x<W+60;x+=60){yuv(c,x+(E.t*70%60),by+17,9,'#a0aec0')}
   if(o&&!bek&&!tut)o.x+=Math.min(150*dt,Math.max(0,W/2-o.x));
   K0.forEach(k=>{if(k.u>0)k.u-=dt;const r=KUTU[k.k][1],x=k.x+(k.u>0?Math.sin(E.t*50)*7:0),w=k.w,h=kh*.78,y=k.y;kutu(c,x-w*.42,y-h*.36,w*.84,h*.84,16,r,koyu(r),6);kutu(c,x-w*.48,y-h*.5,w*.96,h*.2,12,koyu(r,.86),koyu(r),5);yuv(c,x,y+h*.1,h*.22,'#fff');koy(c,ikon(KUTU[k.k][2]),x,y+h*.1,h*.32);met(c,EM()?capE(KUTE[k.k]):KUTU[k.k][0],x,y-h*.4,Math.min(30,w*.16),'#fff')});
   if(o){let x=o.x,y=o.y,s=100,a=0;if(o.uc){o.tt=Math.min(1,o.tt+dt*2.2);const t=o.tt;x=o.sx+(o.uc.x-o.sx)*t;y=o.sy+(o.uc.y-kh*.35-o.sy)*t-Math.sin(t*Math.PI)*70;s=100*(1-t*.55);a=t*4;if(t>=1)o=null}if(o){if(!o.uc)yuv(c,x,y,58,'rgba(255,255,255,.75)');koy(c,ikon(o.k),x,y,s,a)}}}}}},

{id:'mikrop',ad:['Mikrop Yakala','Germ Catcher'],al:['Sağlık','Health'],c:'#0f93c8',a:'hareket',art:'@@el,42,16,84<g stroke="#2d6a12" stroke-width="3"><circle cx="34" cy="34" r="15" fill="#8fd14f"/><circle cx="128" cy="66" r="13" fill="#c77dff"/></g><g fill="#1a2260"><circle cx="29" cy="32" r="3"/><circle cx="39" cy="32" r="3"/><circle cx="124" cy="64" r="2.6"/><circle cx="133" cy="64" r="2.6"/></g>',kur(E){
  const {W,H,lv}=E,TOP=[10,14,18,22][lv-1],el=res('u/i/o_el.webp'),s=Math.min(W,H)*.98,cx=W/2,cy=H/2+10,RC=['#8fd14f','#c77dff','#ff9f43','#4dd0e1'],B=[];let m=[],z=0,al=0,kop=[],bitti=0;
  E.hedef(Z.mikrop);
  for(let i=0;i<30;i++)B.push([rnd(W),rnd(H),8+rnd(20),12+rnd(24)]);
  const ek=()=>{for(let d=0;d<30;d++){const a=Math.random()*6.28,r=Math.sqrt(Math.random()),x=cx+Math.cos(a)*r*s*.23,y=cy-s*.03+Math.sin(a)*r*s*.36;if(m.every(q=>Math.hypot(q.x-x,q.y-y)>94)){m.push({x,y,c:pick(RC),t:0,om:lv<3?99:4.2-lv*.35,f:Math.random()*6});return}}};
  return {bot(){const q=m.find(q=>!q.g);return q?[q.x,q.y]:0},bas(x,y){if(bitti)return;const q=m.filter(q=>!q.g).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(!q||Math.hypot(q.x-x,q.y-y)>64)return;q.g=1;al++;fx.kopuk();for(let i=0;i<9;i++)kop.push({x:q.x+rnd(60)-30,y:q.y+rnd(60)-30,r:8+rnd(18),t:0,v:30+rnd(60)});E.ok(q.x,q.y,0,1);E.ilerle(al,TOP);if(al===TOP){bitti=1;ses(Z.temiz);E.bitir(5600,1)}},ciz(c,dt){
   gok(c,W,H,'#c6ecff','#eefaff');B.forEach(b=>{b[1]-=b[3]*dt;if(b[1]<-30)b[1]=H+30;yuv(c,b[0]+Math.sin(E.t+b[2])*8,b[1],b[2],'rgba(255,255,255,.55)','rgba(120,195,235,.6)',2)});
   koy(c,el,cx,cy,s*.96);z-=dt;m=m.filter(q=>!q.g&&(q.t+=dt)<q.om);if(z<=0&&!bitti&&m.length<Math.min([3,4,4,5][lv-1],TOP-al)){z=.35;ek()}
   m.forEach(q=>{const p=Math.min(1,q.t*4,(q.om-q.t)*4),r=33*p,x=q.x+Math.sin(E.t*2+q.f)*7,y=q.y+Math.cos(E.t*2.3+q.f)*5;c.save();c.translate(x,y);c.rotate(Math.sin(E.t*3+q.f)*.16);c.strokeStyle=koyu(q.c,.62);c.lineWidth=5;c.lineCap='round';for(let i=0;i<8;i++){const a=i*PI2/8;c.beginPath();c.moveTo(Math.cos(a)*r*.9,Math.sin(a)*r*.9);c.lineTo(Math.cos(a)*r*1.3,Math.sin(a)*r*1.3);c.stroke()}yuv(c,0,0,r,q.c,koyu(q.c,.62),4);[-1,1].forEach(k=>{yuv(c,k*r*.36,-r*.18,r*.24,'#fff');yuv(c,k*r*.36,-r*.12,r*.12,'#1a2260')});c.strokeStyle='#1a2260';c.lineWidth=3.5;c.beginPath();c.arc(0,r*.3,r*.3,.15,Math.PI-.15);c.stroke();c.restore()});
   kop=kop.filter(k=>(k.t+=dt)<1.1);kop.forEach(k=>{k.y-=k.v*dt;c.globalAlpha=1-k.t/1.1;yuv(c,k.x,k.y,k.r,'rgba(255,255,255,.9)','#8fd3f5',3);c.globalAlpha=1})}}}},

{id:'boya',ad:['Boya Karıştır','Mix the Paint'],al:['Sanat','Art'],c:'#e0518f',a:'renkler',art:'<path d="M80 8c-8 14-19 23-19 36a19 19 0 0 0 38 0c0-13-11-22-19-36z" fill="#f08a24" stroke="#fff" stroke-width="4"/><rect x="16" y="60" width="38" height="42" rx="8" fill="#e23744" stroke="#fff" stroke-width="4"/><rect x="106" y="60" width="38" height="42" rx="8" fill="#ffcc00" stroke="#fff" stroke-width="4"/><path d="M58 82h14M65 75v14M88 78h14M88 87h14" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',kur(E){
  const {W,H,lv}=E,TUR=lv<3?4:5,L=shuf(RENK.slice(0,lv<2?4:lv<3?5:6)).slice(0,TUR),PT=lv<2?POTS:POTS,yat=W>H;while(L.length<TUR)L.push(pick(RENK));let tur=0,r,sec=[],sonuc=null,t=0,bek=0,ip=0,dam=[];
  const px=j=>W*(j+.5)/4,py=H-88,kx=yat?W*.62:W*.5,ky=yat?H*.4:H*.5,tx=yat?W*.24:W*.5,ty=yat?H*.38:H*.18;
  const yeni=()=>{r=L[tur];sec=[];sonuc=null;bek=0;ip=0;E.hedef(Z.yap(r))};yeni();
  return {bot(){if(bek)return 0;const k=r[0].split('+').find(k=>!sec.some(p=>p.k===k)),j=PT.findIndex(p=>p.k===k);return [px(j),py]},bas(x,y){if(bek)return;const j=[0,1,2,3].find(j=>Math.abs(px(j)-x)<Math.min(80,W/8)&&Math.abs(py-y)<90);if(j==null)return;const p=PT[j];if(sec.includes(p)){return}sec.push(p);fx.kopuk();for(let i=0;i<8;i++)dam.push({x:px(j),y:py-60,tx:kx+rnd(60)-30,ty:ky,c:p.c,t:-i*.06});ses(EM()?['',{k:'Red',s:'Yellow',m:'Blue',b:'White'}[p.k]]:[p.n,'']);if(sec.length===2){bek=1;const k=sec.map(q=>q.k).sort().join('+');later(()=>{if(E.son)return;sonuc=RENK.find(q=>q[0]===k);t=0;if(sonuc===r){E.ok(kx,ky,Z.oldu(r));tur++;E.ilerle(tur,TUR);if(tur===TUR)E.bitir(1700);else later(()=>{if(!E.son)yeni()},2300)}else{ip++;E.no(kx,ky,Z.oldu(sonuc),Z.dene);later(()=>{if(E.son)return;sec=[];sonuc=null;bek=0},2400)}},900)}},ciz(c,dt){
   gok(c,W,H,'#fff0f7','#ffe2ee');[['#ffd0e2',.1,.12,60],['#d7ecff',.92,.2,70],['#fff0b8',.86,.62,54],['#d8f5d0',.08,.6,58]].forEach(([f,a,b,s])=>yuv(c,W*a,H*b,s,f));
   const rk=MIX[r[0]][1],b=1+Math.sin(E.t*3)*.03,k=.78;kutu(c,tx-104,ty-92,208,184,34,'#fff','#f3b6d0',6);c.save();c.translate(tx,ty-4);c.scale(b*k*1.6,b*k*1.6);c.beginPath();c.moveTo(0,-54);c.bezierCurveTo(-14,-26,-36,-8,-36,16);c.arc(0,16,36,Math.PI,0,true);c.bezierCurveTo(36,-8,14,-26,0,-54);c.fillStyle=rk;c.fill();c.lineWidth=5;c.strokeStyle=koyu('#'+rk.slice(1),.78);c.stroke();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-14,18,6,13,.3,0,PI2);c.fill();c.restore();
   c.save();c.translate(kx,ky);c.beginPath();c.moveTo(-104,-60);c.lineTo(104,-60);c.bezierCurveTo(104,60,60,92,0,92);c.bezierCurveTo(-60,92,-104,60,-104,-60);c.closePath();c.fillStyle='#eef4fb';c.fill();c.save();c.clip();t=Math.min(1,t+dt*1.4);if(sonuc){c.fillStyle=MIX[sonuc[0]][1];c.fillRect(-120,-30,240,140);c.globalAlpha=1-t;sec.forEach((p,i)=>{c.fillStyle=p.c;c.beginPath();c.arc(i?34:-34,40,70*(1-t*.3),E.t*6,E.t*6+PI2);c.fill()});c.globalAlpha=1}else sec.forEach((p,i)=>{c.fillStyle=p.c;c.beginPath();c.ellipse(sec.length>1?(i?46:-46)*Math.cos(E.t*(bek?5:0)):0,50,sec.length>1?66:92,50,0,0,PI2);c.fill()});c.restore();c.lineWidth=7;c.strokeStyle='#8fa6bd';c.stroke();kutu(c,-116,-74,232,22,11,'#dbe6f2','#8fa6bd',5);c.restore();
   [0,1,2,3].forEach(j=>{const p=PT[j],x=px(j),s=Math.min(62,W/10),v=sec.includes(p),ii=ip&&!bek&&r[0].split('+').includes(p.k)?Math.sin(E.t*8)*7:0;kutu(c,x-s,py-56-ii-(v?14:0),s*2,120,18,p.c,p.k==='b'?'#c9b9c9':koyu(p.c),6);kutu(c,x-s*1.1,py-68-ii-(v?14:0),s*2.2,24,10,'#f7f7fb','#b9b9c9',5);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x-s*.72,py-34-ii-(v?14:0),s*.26,74)});
   dam=dam.filter(d=>(d.t+=dt*1.9)<1);dam.forEach(d=>{if(d.t<0)return;yuv(c,d.x+(d.tx-d.x)*d.t,d.y+(d.ty-d.y)*d.t-Math.sin(d.t*Math.PI)*90,12,d.c,'rgba(0,0,0,.12)',2)})}}}},

{id:'tekrar',ad:['Sesi Tekrarla','Copy the Tune'],al:['Müzik','Music'],c:'#1a2260',a:'muzik',art:'<g stroke="#fff" stroke-width="4"><path d="M78 54V12A44 44 0 0 0 36 54z" fill="#e23744"/><path d="M84 54V12a44 44 0 0 1 42 42z" fill="#ffc21a"/><path d="M78 60v42a44 44 0 0 1-42-42z" fill="#2f9e44"/><path d="M84 60v42a44 44 0 0 0 42-42z" fill="#2f7de1"/></g>',kur(E){
  const {W,H,lv}=E,TOP=[3,4,5,6][lv-1],RC=['#e23744','#ffc21a','#2f9e44','#2f7de1'],NT=[523,659,784,1047],s=Math.min(W,H)*.44,cx=W/2,cy=H/2;let dz=[rnd(4)],i=0,ya=[0,0,0,0],oy=1,yb=0;
  const cal=(ge=500)=>{oy=1;i=0;dz.forEach((k,j)=>later(()=>{if(E.son)return;ya[k]=.42;fx.nota(NT[k])},ge+j*650));later(()=>{if(!E.son){oy=0;i=0}},ge+dz.length*650)};
  E.hedef(Z.tekrar);cal(3200);E.dinle=()=>{ses(Z.bidaha);cal(1500)};
  const ek=()=>{let k;do{k=rnd(4)}while(dz.length>1&&k===dz[dz.length-1]&&k===dz[dz.length-2]);dz.push(k)};
  return {bot(){if(oy)return 0;const k=dz[i];return [cx+(k%2?1:-1)*s*.5,cy+(k>1?1:-1)*s*.5]},bas(x,y){if(oy)return;const dx=x-cx,dy=y-cy,m=Math.hypot(dx,dy);if(m>s*1.08||m<s*.2)return;const k=(dx>0?1:0)+(dy>0?2:0);ya[k]=.3;fx.nota(NT[k]);if(k===dz[i]){i++;if(i===dz.length){oy=1;E.ok(cx,cy,0,1);E.ilerle(dz.length,TOP);if(dz.length===TOP)E.bitir(900);else{ek();cal(1500)}}}else{oy=1;E.no(x,y,Z.bidaha);cal(1900)}},ciz(c,dt){
   gok(c,W,H,'#2a2f86','#5a3fa8');for(let q=0;q<16;q++){met(c,q%2?'♪':'♫',(q*197+E.t*14)%(W+60)-30,(q*121)%H,30+q%3*10,'rgba(255,255,255,.16)')}
   yuv(c,cx,cy,s*1.12,'#fff');[[Math.PI,1.5],[1.5,2],[.5,1],[0,.5]].forEach((_,k)=>{const a0=[Math.PI,Math.PI*1.5,Math.PI*.5,0][k],o=.04;ya[k]=Math.max(0,ya[k]-dt);const y=ya[k]>0,r=s*(y?1.06:1),ox=(k%2?1:-1)*s*.035,yy=(k>1?1:-1)*s*.035;c.beginPath();c.moveTo(cx+ox,cy+yy);c.arc(cx+ox,cy+yy,r,a0+o*0,a0+Math.PI/2);c.closePath();c.fillStyle=RC[k];c.fill();if(y){c.fillStyle='rgba(255,255,255,.5)';c.fill()}c.lineWidth=5;c.strokeStyle=koyu(RC[k],.8);c.stroke()});
   yuv(c,cx,cy,s*.24,'#fff','#1a2260',6);koy(c,yildizR(),cx,cy-2,s*.4*(oy?1:1+Math.sin(E.t*6)*.06));for(let j=0;j<TOP;j++)yuv(c,cx+(j-(TOP-1)/2)*30,H-20,9,j<dz.length-(oy&&i===0?0:0)?'#ffd84d':'rgba(255,255,255,.3)')}}}}
];
const BY={};OYNA.forEach(o=>BY[o.id]=o);

/* ---------- küçük kapak resmi ---------- */
function kapak(o){const a=o.art.replace(/@@([a-z0-9]+)(?::(#[0-9a-f]+))?,([\d.]+),([\d.]+),([\d.]+)/g,(_,k,c,x,y,w)=>!c&&D3[k]?`<image href="u/i/${D3[k]}.webp" x="${x}" y="${y}" width="${w}" height="${w}"/>`:`<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 64 64">${I[k](c)}</svg>`).replace(/@([a-z_\/]+),([\d.]+),([\d.]+),([\d.]+)/g,(_,f,x,y,w)=>`<image href="u/${f}.webp" x="${x}" y="${y}" width="${w}" height="${w}"/>`);
 return `<svg viewBox="0 0 160 110" class="oyk" aria-hidden="true">${a}</svg>`}

/* ---------- ekranlar ---------- */
const KR={ac:null,tk:false};/* karma oyun durumu */
const L3=(t,e)=>EM()?e:t;
function hub(){KR.ac=null;return head('oyunlar','#dd4510',L3('Oyunlar','Games'),L3('Koş, zıpla, patlat, topla! Bir oyun seç ya da karma oyuna bas.','Run, jump, pop and catch! Choose a game or tap mixed games.'))+
 `<section class="band oyh" lang="${EM()?'en':'tr'}"><div class="wrap"><div class="oykar"><button class="oykb" data-act="oyKarma"><span class="oyz" aria-hidden="true">${['#ffd84d','#fff','#7fe3a0'].map(c=>`<i style="background:${c}"></i>`).join('')}</span><b>${L3('Karma Oyun','Mixed Games')}</b><small>${KR.tk?L3('6 oyun, takımlar sırayla oynar','6 games, teams take turns'):L3('5 oyun arka arkaya','5 games in a row')}</small></button>
 <div class="oytk" role="group"><button data-act="oyTk" data-v="0" aria-pressed="${!KR.tk}">${L3('Tek başına','One player')}</button><button data-act="oyTk" data-v="1" aria-pressed="${KR.tk}"><i style="background:#e23744"></i><i style="background:#2f7de1"></i>${L3('İki takım','Two teams')}</button></div></div>
 <div class="oygr">${OYNA.map(o=>`<a class="oyc" href="#oyun-${o.id}" style="--o:${o.c}">${kapak(o)}<b>${yaz(o.ad)}</b><small>${yaz(o.al)}</small></a>`).join('')}</div></div></section>`}
function sayfa(id){const o=BY[id];if(!o)return null;const k=KR.ac,tk=k&&k.tk?k.i%2:-1;
 return `<section class="oys" lang="${EM()?'en':'tr'}" style="--o:${o.c}" id="oys"><div class="oyb"><button class="oyx" id="oyd" data-act="oyDinle" aria-label="${L3('Yeniden dinle','Listen again')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
 <div class="oyt"><h1 class="oyad">${yaz(o.ad)}${tk>=0?` <span class="oytm t${tk}">${tk?L3('Mavi takım','Blue team'):L3('Kırmızı takım','Red team')}</span>`:''}</h1><p id="oyh" aria-live="polite"></p></div>
 <div class="oyi">${k?`<span class="oyn">${k.i+1}/${k.l.length}</span>`:''}<div class="oyp"><i id="oyp"></i></div></div>
 <button class="oyx" data-act="oyTam" aria-label="${L3('Tam ekran','Full screen')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
 <div class="oya" id="oya"><canvas id="oyv" tabindex="0" aria-label="${yaz(o.ad)}"></canvas><div class="oyson" id="oyson" hidden></div></div></section>`}

/* ---------- motor ---------- */
let AK=null;/* çalışan oyun */
function dur(){if(AK){AK.kapat();AK=null}}
function oynat(id){dur();const o=BY[id],al=$('#oya'),cv=$('#oyv');if(!o||!cv)return;
 const c=cv.getContext('2d'),E={W:600,H:600,lv:LV(o.a),t:0,son:false,hata:0,bosta:0,dinle:null};let raf=0,ilk=0,g=null,par=[],yz=[],hs=null,kapandi=false,basili=false,olc=1;
 const boy=()=>{const w=al.clientWidth,h=al.clientHeight,d=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(h*d);return [w,h,d]};
 const kurul=()=>{const [w,h]=boy();const s=Math.min(w,h)/600||1;E.W=Math.round(w/s);E.H=Math.round(h/s);E.son=false;E.hata=0;E.t=0;E.bosta=0;E.dinle=null;par=[];yz=[];ilerle(0,1);g=o.kur(E)};
 const ilerle=(n,t)=>{const p=$('#oyp');if(p)p.style.width=Math.round(100*n/t)+'%'};
 E.ilerle=ilerle;
 E.hedef=(p,ek,ik)=>{hs=p;const h=$('#oyh');if(h){h.innerHTML=ik?`${esc(ek)}${D3[ik]?`<img src="u/i/${D3[ik]}.webp" alt="">`:`<svg viewBox="0 0 64 64">${I[ik]()}</svg>`} <span>${esc(yaz(p))}</span>`:`${ek?`<b class="oyek">${esc(ek)}</b> `:''}<span>${esc(yaz(p))}</span>`}
  if(E.basla)ses(p);else{E.basla=1;const k=KR.ac,tk=k&&k.tk;ses(o.ad,250,...(tk?[k.i%2?Z.mav:Z.kir,250]:[]),p)}};
 const sac=(x,y,n=14)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,v=120+rnd(260);par.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,c:pick(['#ffd84d','#ff7a9c','#7fe3a0','#7fd3ff','#fff']),t:0,r:5+rnd(7)})}};
 E.ok=(x,y,soz,sessiz)=>{E.bosta=0;sac(x,y);if(!sessiz)fx.al();yz.push({x,y,t:0});if(soz)ses(soz)};
 E.no=(x,y,...soz)=>{E.hata++;E.bosta=0;fx.tok();const s=soz.filter(Boolean);if(s.length)ses(...s,...(E.hata%2===0&&hs&&!E.dinle?[350,hs]:[]))};
 E.bitir=(ms=700,sus)=>{if(E.son)return;E.son=true;later(()=>{if(kapandi)return;for(let i=0;i<5;i++)sac(rnd(E.W),rnd(E.H*.6),18);const yl=E.hata<=2?3:E.hata<=5?2:1;bitis(yl,sus)},ms)};
 function bitis(yl,sus){const el=$('#oyson'),k=KR.ac;chime(true);for(let i=0;i<yl;i++)later(star,250+i*300);let son=false;if(k){k.y[k.tk?k.i%2:0]+=yl;son=k.i+1>=k.l.length}
  const y3=n=>`<div class="oyy">${[0,1,2].map(i=>`<svg viewBox="0 0 64 64" class="${i<n?'v':''}" style="--d:${i*.18}s">${I.yildiz()}</svg>`).join('')}</div>`;
  if(k&&son){const [a,b]=k.y;el.innerHTML=k.tk?`<h2>${L3('Karma oyun bitti!','All games finished!')}</h2><div class="oytp"><div class="t0"><b>${a}</b><span>${L3('Kırmızı takım','Red team')}</span></div><div class="t1"><b>${b}</b><span>${L3('Mavi takım','Blue team')}</span></div></div>`:`<h2>${L3('Tebrikler!','Congratulations!')}</h2>${y3(3)}<p>${L3(`${k.l.length} oyunda ${a} yıldız topladın.`,`You got ${a} stars in ${k.l.length} games.`)}</p>`;
   el.innerHTML+=`<div class="row"><button class="big" style="--c:#dd4510" data-act="oyKarma">${L3('Yeni karma oyun','New mixed games')}</button><button class="ghost" data-act="oyHub">${L3('Oyunlara dön','Back to games')}</button></div>`;ses(k.tk?(a>b?Z.kirK:b>a?Z.mavK:Z.esit):Z.kSon);KR.ac=null}
  else{el.innerHTML=`<h2>${L3('Harika!','Great!')}</h2>${y3(yl)}<div class="row">${k?`<button class="big" style="--c:#1c8a38" data-act="oySonra">${L3('Sıradaki oyun','Next game')}</button>`:`<button class="big" style="--c:#1c8a38" data-act="oyYine">${L3('Yeniden oyna','Play again')}</button><button class="ghost" data-act="oyHub">${L3('Başka oyun','Another game')}</button>`}</div>`;if(!sus)ses(Z.harika)}
  el.hidden=false}
 const nok=e=>{const r=cv.getBoundingClientRect(),s=E.W/r.width;return [(e.clientX-r.left)*s,(e.clientY-r.top)*s]};
 const bas=e=>{e.preventDefault();ac();try{cv.setPointerCapture(e.pointerId)}catch(_){}basili=true;if(!E.son&&g.bas)g.bas(...nok(e))},sur=e=>{if(basili&&!E.son&&g.surukle)g.surukle(...nok(e))},kal=e=>{if(!basili)return;basili=false;if(g.birak)g.birak(...nok(e))};
 const tus=e=>{if(!g||!g.tus||E.son||/^(INPUT|BUTTON|A)$/.test(document.activeElement.tagName)&&e.key===' ')return;const k={ArrowLeft:-1,ArrowRight:1,ArrowDown:o.id==='labirent'?2:0,ArrowUp:-2,' ':0}[e.key];if(k===undefined)return;e.preventDefault();g.tus(k)};
 cv.addEventListener('pointerdown',bas);cv.addEventListener('pointermove',sur);cv.addEventListener('pointerup',kal);cv.addEventListener('pointercancel',kal);cv.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('keydown',tus);
 let bt=0;const yenile=()=>{clearTimeout(bt);bt=setTimeout(()=>{if(kapandi)return;const w=al.clientWidth,h=al.clientHeight,s=Math.min(w,h)/600||1,W=Math.round(w/s),H=Math.round(h/s);if(Math.abs(W-E.W)<12&&Math.abs(H-E.H)<12){boy();return}if(E.son)return;E.basla=0;kurul()},200)};addEventListener('resize',yenile);
 const kare=ts=>{raf=requestAnimationFrame(kare);const dt=Math.min(.05,(ts-(ilk||ts))/1000);ilk=ts;E.t+=dt;E.bosta+=dt;const s=cv.width/E.W;c.setTransform(s,0,0,s,0,0);g.ciz(c,dt);
  par=par.filter(p=>(p.t+=dt)<.9);par.forEach(p=>{p.vy+=500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=1-p.t/.9;yuv(c,p.x,p.y,p.r,p.c);c.globalAlpha=1});
  yz=yz.filter(p=>(p.t+=dt)<.8);yz.forEach(p=>{c.save();c.globalAlpha=1-p.t/.8;c.translate(p.x,p.y-50-p.t*70);c.scale(22,22);c.beginPath();SP.yildiz(c);c.fillStyle='#ffd84d';c.fill();c.lineWidth=.16;c.strokeStyle='#fff';c.stroke();c.restore()})};
 AK={id,E,get g(){return g},kapat(){kapandi=true;cancelAnimationFrame(raf);removeEventListener('keydown',tus);removeEventListener('resize',yenile);clearTimeout(bt)},dinle(){if(E.son)return;if(E.dinle)E.dinle();else if(hs)ses(hs)}};
 kurul();raf=requestAnimationFrame(kare)}

/* ---------- eylemler ---------- */
const git=id=>{const h='#oyun-'+id;if(location.hash===h)api.render(false);else location.hash=h};
const A={
 oyKarma(){const n=KR.tk?6:5,l=shuf(OYNA.map(o=>o.id)).slice(0,n);KR.ac={l,i:0,tk:KR.tk,y:[0,0]};git(l[0])},
 oyTk(b){KR.tk=b.dataset.v==='1';api.render(true)},
 oySonra(){const k=KR.ac;if(!k){location.hash='#oyunlar';return}k.i++;git(k.l[k.i])},
 oyYine(){api.render(false)},oyHub(){KR.ac=null;if(document.fullscreenElement)document.exitFullscreen();location.hash='#oyunlar'},
 oyDinle(){if(AK)AK.dinle()},
 oyTam(){const e=document.documentElement;if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{const f=e.requestFullscreen||e.webkitRequestFullscreen;if(f)try{const p=f.call(e);if(p&&p.catch)p.catch(()=>{})}catch(_){}}}};

/* ---------- seslendirilecek bütün sözler ---------- */
function soz(){const L=[],e=(...p)=>p.forEach(q=>L.push(q));OYNA.forEach(o=>e(o.ad));Object.values(Z).forEach(z=>{if(Array.isArray(z))e(z)});
 for(let n=1;n<=20;n++)e(SAYI(n),Z.patlat(n));MEY.forEach(m=>{for(let n=1;n<=9;n++)e(Z.topla(n,m))});
 VOW.forEach(v=>{e(Z.sesAv(v.v));v.w.forEach(w=>e([w[1],'']))});Object.keys(ABCW).forEach(k=>{if(ABCW[k].length>=4){e(Z.harfAv(k));ABCW[k].forEach(w=>e(['',w[1]]))}});
 YAV.forEach(y=>e([y[1],y[2]]));YOL.forEach(y=>e([y[2],y[3]]));ATIK.forEach((a,i)=>e([a[1],COPE[i]]));[0,1,2,3].forEach(i=>e(Z.kutu(i)));RENK.forEach(r=>e(Z.yap(r),Z.oldu(r)));Object.keys(SEK).forEach(k=>e(Z.kos(k),Z.bu(k)));POTS.forEach((p,i)=>e([p.n,['Red','Yellow','Blue','White'][i]]));
 e(['Oyunlar','Games']);return [...new Set(L.flatMap(([t,g])=>[t,g?'@'+g:'']).filter(Boolean))]}

return {A,hub,sayfa,dur,soz,liste:OYNA,var:id=>!!BY[id],karmada:()=>!!KR.ac,karmaBitir(){KR.ac=null},ac(h){if(h.startsWith('oyun-'))oynat(h.slice(5));},giris:()=>[EM()?'@'+Z.merkez[1]:Z.merkez[0]],test:()=>AK}
};
