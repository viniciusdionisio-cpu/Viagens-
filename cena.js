// ---------- cena: rodotrem canavieiro desenhado em canvas ----------
// unidades próprias: altura 215; caminhão com 550 de comprimento, y=0 é o chão da roda
const cena={anda:false,usina:false,carga:0,alerta:false,ceu:'dia'};
{const cv=document.getElementById('cena'),X=cv.getContext('2d'),HU=215,CHAO=176,L=550,VEL=150,TAU=Math.PI*2;
let W=400,S=1,D=1,sp={},v=0,dist=0,usx=null,carga=null,pt=0,poeira=[],fumo=[],buz=0,ult=0,raf=0,rec=0,visivel=true,primeira=true;
const parado=matchMedia('(prefers-reduced-motion:reduce)');
const sorte=s=>()=>(s=(s*16807)%2147483647)/2147483647,lim01=x=>Math.min(1,Math.max(0,x)),suave=x=>x*x*(3-2*x);
const folha=(w,h,f)=>{const c=document.createElement('canvas'),k=S*D;c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const g=c.getContext('2d');g.scale(k,k);f(g);return{c,w,h}};
const poe=(q,x,y)=>X.drawImage(q.c,x,y,q.c.width/(S*D),q.c.height/(S*D));
const poli=(g,cor,...p)=>{g.fillStyle=cor;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const risco=(g,cor,w,...p)=>{g.strokeStyle=cor;g.lineWidth=w;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
const caixa=(g,cor,x,y,w,h,r=0)=>{g.fillStyle=cor;g.beginPath();r?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()};
const grad=(g,y0,y1,...c)=>{const q=g.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q};
function canavial(sem,alto,verdes,seca){const w=264;return folha(w,96,g=>{const r=sorte(sem);g.lineCap='round';
  for(let i=0;i<74;i++){const x=i/74*w+r()*5,h=alto*(.72+r()*.3),cor=verdes[Math.floor(r()*verdes.length)];
    for(const o of[-w,0,w]){const a=x+o;if(a<-40||a>w+40)continue;risco(g,seca,1.700,a,96,a+1,96-h*.55);
      g.strokeStyle=cor;for(let k=0;k<5;k++){const l=k%2?1:-1,b=96-h*(.38+k*.13),c=(10+((i*7+k*5)%9))*l;g.lineWidth=2.100-k*.2;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+c*.35,b-15,a+c,b-6+((i+k)%4)*2);g.stroke()}}}})}
function carreta(g,a,b,rb0,rb1){ // caixa de a até b; rebaixo do chassi entre rb0 e rb1
  const w=b-a;poli(g,'#e9b445',b,-105,b+9,-102,b+9,-36,b,-34);for(let y=-96;y<-42;y+=7)for(let k=0;k<2;k++)caixa(g,'#8a5a14',b+2.500+k*3.500,y,1.100,1.300);
  risco(g,'#b67b1c',1.600,b+1,-88,b+8,-60);risco(g,'#b67b1c',1.600,b+8,-88,b+1,-60);
  caixa(g,grad(g,-105,-34,'#eab03a','#d99a26','#b06f1d'),a,-105,w,71);
  caixa(g,'#f6c95c',a,-105,w,1.600);caixa(g,'#a96d16',a,-101,w,1.400);
  for(let x=a+5;x<b-14;x+=16){caixa(g,'#c58820',x,-98,13,12,1);for(let i=0;i<3;i++)for(let j=0;j<3;j++)caixa(g,'#6b4310',x+2.500+i*3.500,-96+j*3.500,1.300,1.500)}
  for(let x=a+3;x<b-4;x+=11){caixa(g,'#8f5a18',x,-48,9,15,3);caixa(g,'#c98b2b',x+1.500,-47,2,13,1)}
  // tela
  const n=Math.max(3,Math.round(w/52)),pw=(w-8)/n;g.beginPath();g.moveTo(a+4,-83);for(let i=0;i<n;i++)g.quadraticCurveTo(a+4+pw*(i+.5),-76,a+4+pw*(i+1),-84);g.lineTo(b-9,-50);for(let i=n;i>0;i--)g.quadraticCurveTo(a+4+pw*(i-.5),-40,a+4+pw*(i-1),-48);g.closePath();
  g.fillStyle=grad(g,-84,-42,'#5d3c1e','#3f2817');g.globalAlpha=.93;g.fill();g.save();g.clip();g.globalAlpha=.13;for(let x=a-40;x<b;x+=3){risco(g,'#f0c070',.5,x,-86,x+40,-40);risco(g,'#f0c070',.5,x+40,-86,x,-40)}
  g.globalAlpha=.4;for(let i=0;i<n;i++)risco(g,'#e0a63c',2.200,a+16+pw*i,-86,a+30+pw*i,-40);g.restore();g.globalAlpha=1;risco(g,'#24150c',1,a+4,-83,a+4,-48);
  // chassi
  caixa(g,'#b87a22',a,-35,w,7);caixa(g,'#7d4a17',a,-29,w,1.500);
  poli(g,'#a9672a',rb0-9,-30,rb1+9,-30,rb1,-12,rb0,-12);caixa(g,'#7a421c',rb0,-14,rb1-rb0,2);
  for(let x=rb0+3;x<rb1-4;x+=13){caixa(g,'#fff',x,-20,3.500,2.200);caixa(g,'#d3261b',x+3.500,-20,3.500,2.200)}
  for(let x=a+8;x<b-4;x+=23)risco(g,'#d59a35',2.600,x,-50,x+3,-29);
  g.save();g.globalAlpha=.32;caixa(g,grad(g,-60,-10,'rgba(150,62,26,0)','#96401c'),a,-60,w,50);g.restore()}
function monte(g,w,s){const r=sorte(s);g.lineCap='round';const top=x=>5+15*Math.pow(Math.sin(Math.PI*lim01(x/w)),.45);
  g.fillStyle='#8f7a35';g.beginPath();g.moveTo(0,30);for(let x=0;x<=w;x+=6)g.lineTo(x,30-top(x));g.lineTo(w,30);g.fill();
  const c=['#d9c27a','#b9a04c','#8fa04a','#e6d79c','#a5803c','#6f8a3a'];for(let i=0;i<w*1.900;i++){const x=4+r()*(w-10),y=30-r()*top(x),a=(r()-.5)*2,l=4+r()*6;risco(g,c[i%6],1.900,x-Math.cos(a)*l/2,y-Math.sin(a)*l/2,x+Math.cos(a)*l/2,y+Math.sin(a)*l/2)}}
function cavalo(g){
  caixa(g,'#3b3034',384,-27,120,7);caixa(g,grad(g,-37,-13,'#94908c','#5f5a58'),447,-37,33,23,5);risco(g,'#47413f',1.500,456,-37,456,-14);risco(g,'#47413f',1.500,470,-37,470,-14);
  poli(g,'#4b3d35',390,-34,442,-34,438,-28,394,-28);
  // cabine
  g.beginPath();g.moveTo(470,-30);g.lineTo(470,-82);g.quadraticCurveTo(470,-91,479,-92);g.lineTo(524,-93);g.quadraticCurveTo(534,-92,536,-85);g.lineTo(544,-54);g.quadraticCurveTo(547,-46,547,-30);g.closePath();g.fillStyle=grad(g,-93,-30,'#ffffff','#f4f5f7','#cfd5db');g.fill();
  caixa(g,'#dfe4e9',470,-80,13,48);risco(g,'#b9c0c7',.8,484,-84,484,-32);risco(g,'#b9c0c7',.8,524,-54,526,-32);risco(g,'#c4cbd2',.8,484,-50,524,-50);
  poli(g,'#1f2a33',488,-82,516,-82,522,-56,488,-56);poli(g,'#54707f',492,-82,502,-82,496,-56,488,-56,488,-70);
  poli(g,'#1b252d',525,-83,533,-83,541,-55,531,-55);poli(g,'#5f7d8c',528,-81,531,-81,537,-58,534,-58);
  poli(g,'#eef1f4',520,-94,536,-90,540,-83,522,-86);caixa(g,'#23272b',520,-79,6,17,2);
  caixa(g,'#33383d',488,-47,7,2.500,1);g.fillStyle='#3a4046';g.font='700 7px "Saira Condensed",sans-serif';g.fillText('3344',501,-40);
  // para-lama e para-choque
  g.beginPath();g.moveTo(476,-36);g.lineTo(547,-36);g.lineTo(549,-9);g.lineTo(526,-9);g.arc(506,-13,18,.2,Math.PI*1.020,true);g.lineTo(478,-14);g.closePath();g.fillStyle=grad(g,-36,-9,'#7b8187','#4f5459');g.fill();
  for(let y=-45;y<-37;y+=3)caixa(g,'#555b60',541,y,6,1.500);caixa(g,'#8c9298',528,-22,21,3);caixa(g,'#fdf6d8',540,-32,7,8,2);caixa(g,'#ff9c2b',537,-32,3,8,1);
  caixa(g,'#3d4145',480,-18,9,3);risco(g,'#444',.7,481,-92,478,-106);risco(g,'#444',.7,496,-92,494,-108);
  g.save();g.globalAlpha=.28;caixa(g,grad(g,-34,-8,'rgba(150,62,26,0)','#96401c'),470,-34,78,26);g.restore()}
const roda=(cor,claro,furos)=>folha(28,28,g=>{g.translate(14,14);const c=(r,k)=>{g.fillStyle=k;g.beginPath();g.arc(0,0,r,0,TAU);g.fill()};c(13,'#17130f');g.strokeStyle='#3a302a';g.lineWidth=1.500;g.setLineDash([2.200,2.200]);g.beginPath();g.arc(0,0,12,0,TAU);g.stroke();g.setLineDash([]);
  c(8.200,cor);c(6.800,claro);for(let i=0;i<furos;i++){const a=i/furos*TAU;g.fillStyle='#2a201b';g.beginPath();g.arc(Math.cos(a)*5.100,Math.sin(a)*5.100,1,0,TAU);g.fill()}c(3,cor);c(1.500,'#2a201b');risco(g,cor,1.200,0,-6.500,0,-3)});
const bola=c=>folha(40,40,g=>{const q=g.createRadialGradient(20,20,0,20,20,20);q.addColorStop(0,c);q.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));g.fillStyle=q;g.fillRect(0,0,40,40)});
function monta(){const cw=cv.clientWidth;if(!cw)return;D=Math.min(2,devicePixelRatio||1);S=Math.min(1.500,Math.max(.8,cw/400));W=cw/S;cv.style.height=HU*S+'px';cv.width=Math.round(cw*D);cv.height=Math.round(HU*S*D);
  const no=(w,f)=>folha(w,130,g=>{g.translate(0,120);f(g)});
  sp={fundo:canavial(7,58,['#3f6b2f','#4c7a35','#35602b'],'#7d7440'),frente:canavial(23,82,['#5d9a37','#79b244','#4b8530','#8fbf55'],'#b99c58'),
    c1:no(L,g=>carreta(g,2,204,72,138)),c2:no(L,g=>carreta(g,216,452,290,372)),cab:no(L+4,cavalo),m1:folha(198,30,g=>monte(g,198,5)),m2:folha(230,30,g=>monte(g,230,9)),
    r1:roda('#7d4526','#b06a3c',8),r2:roda('#8f969c','#dfe4e8',10),po:bola('rgba(206,112,66,0.55)'),fu:bola('rgba(255,255,255,0.6)'),lu:bola('rgba(255,236,170,0.95)'),ve:bola('rgba(255,50,30,0.95)'),am:bola('rgba(255,160,40,1)'),
    palha:folha(320,46,g=>{const r=sorte(41);g.fillStyle='#b48a4c';g.beginPath();g.moveTo(0,46);for(let x=0;x<=320;x+=4)g.lineTo(x,7+3*Math.sin(x/320*TAU*3)+2*Math.sin(x/320*TAU*11));g.lineTo(320,46);g.fill();const c=['#e3c48a','#d2ab66','#9a6f38','#f0dcae','#80592c','#c49a56'];g.lineCap='round';
      for(let i=0;i<620;i++){const x=r()*320,y=7+r()*39,a=(r()-.5)*1.600,l=5+r()*12,k=c[i%6];for(const o of[-320,0,320])if(x+o>-14&&x+o<334)risco(g,k,1+r()*.2,x+o,y,x+o+Math.cos(a)*l,y+Math.sin(a)*l)}}),
    nuv:[3,8,15].map(s=>folha(170,60,g=>{const r=sorte(s*97),p=[...Array(13)].map((_,i)=>[18+i*11+r()*6,40-Math.sin((i+.5)/13*Math.PI)*17+r()*5,9+Math.sin((i+.5)/13*Math.PI)*10+r()*4]);for(const[k,dy]of[['#b9cad8',4],['#ffffff',0]])for(const[x,y,q]of p){g.fillStyle=k;g.beginPath();g.arc(x,y+dy-1,q*(dy?1:.93),0,TAU);g.fill()}g.globalCompositeOperation='destination-out';g.fillStyle=grad(g,42,58,'rgba(0,0,0,0)','#000');g.fillRect(0,42,170,18)})),
    us:folha(230,130,g=>{caixa(g,'#8d949c',20,14,13,116);caixa(g,'#8d949c',48,26,12,104);for(const[x,y,w]of[[20,14,13],[48,26,12]]){caixa(g,'#c8372a',x,y+6,w,7);caixa(g,'#c8372a',x,y+22,w,7);caixa(g,'#5f666e',x-1,y,w+2,3)}
      poli(g,'#c3cad0',66,130,66,62,104,46,142,62,142,130);poli(g,'#98a1a9',66,62,104,46,142,62,142,66,66,66);caixa(g,'#a9b2b9',142,76,70,54);for(let x=72;x<138;x+=11)caixa(g,'#ffe08a',x,76,6,8);for(let x=148;x<208;x+=12)caixa(g,'#ffe08a',x,86,7,8);for(let x=146;x<212;x+=11)risco(g,'#8b949b',1,x,98,x,130);
      caixa(g,'#e2e6e9',2,84,17,46,3);poli(g,'#7a838b',142,70,206,34,210,38,146,76)})};
  desenha(0)}
const rep=(q,off,y)=>{const k=((off%q.w)+q.w)%q.w;for(let x=-k;x<W;x+=q.w-.4)poe(q,x,y)};
function morro(off,y,a,cor){X.fillStyle=cor;X.beginPath();X.moveTo(0,CHAO);for(let x=0;x<=W+10;x+=10){const u=x+off;X.lineTo(x,y-Math.sin(u*.011)*a-Math.sin(u*.027+1)*a*.4)}X.lineTo(W+10,CHAO);X.fill()}
function brilho(q,x,y,t){poe2(q,x-t/2,y-t/2,t)}const poe2=(q,x,y,t)=>X.drawImage(q.c,x,y,t,t);
function desenha(dt){if(!sp.c1)return;const T=performance.now()/1000,alvoU=W-75;
  // estado
  if(primeira){primeira=false;rec=cena.usina?1:0;carga=cena.carga;usx=cena.usina?alvoU:null;v=cena.anda&&!cena.usina&&!parado.matches?VEL:0}
  if(cena.usina&&usx==null)usx=W+90;
  const quer=cena.usina?(usx>alvoU+1?Math.min(VEL,(usx-alvoU)*2.400+8):0):cena.anda?VEL:0;
  v+=(quer-v)*Math.min(1,dt*(quer<v?2.600:1.100));if(v<.3&&!quer)v=0;if(parado.matches){v=0;carga=cena.carga;usx=cena.usina?alvoU:null}
  dist+=v*dt;if(usx!=null){usx-=v*.45*dt;if(!cena.usina&&usx<-260)usx=null;if(cena.usina&&usx<alvoU)usx=alvoU}
  rec=lim01(rec+(cena.usina?dt:-dt)/3);if(parado.matches)rec=cena.usina?1:0;
  carga+=(cena.carga-carga)*Math.min(1,dt*.9);
  // câmera passeia da cabine até a última carreta
  const P=Math.max(0,L+40-W);if(dt)pt=(pt+dt)%26;const q=pt<8?0:pt<14?suave((pt-8)/6):pt<20?1:suave(1-(pt-20)/6),cam=(parado.matches?0:q*P)-suave(rec)*100,tx=(P?W-24-L:(W-L)/2)+cam,mundo=dist-cam;
  X.setTransform(S*D,0,0,S*D,0,0);X.clearRect(0,0,W+2,HU);const noite=cena.ceu==='noite',luz=cena.ceu!=='dia';
  if(noite){X.fillStyle='#fff';for(let i=0;i<46;i++){X.globalAlpha=.35+.5*Math.abs(Math.sin(T*.8+i*1.700));X.fillRect((i*83.700)%W,(i*37.300)%84,1.300,1.300)}X.globalAlpha=1}
  const sy={dia:48,cedo:84,tarde:80,noite:44}[cena.ceu],sx=W*.8,sr=noite?13:19;X.globalAlpha=noite?.35:.8;brilho(sp.lu,sx,sy,sr*4.6);X.globalAlpha=1;X.fillStyle=noite?'#f3eedd':'#fff3c4';X.beginPath();X.arc(sx,sy,sr,0,TAU);X.fill();
  X.globalAlpha={dia:.95,cedo:.6,tarde:.55,noite:.16}[cena.ceu];sp.nuv.forEach((n,i)=>{const k=W+190,x=((i*k/3+40-mundo*.03-T*2.500)%k+k)%k-180;poe(n,x,[4,44,22][i])});X.globalAlpha=1;
  morro(mundo*.06,104,9,'#7fa08c');morro(mundo*.14+300,118,7,'#557f4f');
  if(usx!=null){const ux=usx-cam*.45+0;poe(sp.us,ux-100,CHAO-20-130);if(dt&&Math.random()<dt*7)fumo.push([26,-1,0],[54,11,0])}
  fumo=fumo.filter(p=>(p[2]+=dt)<4.500);if(usx!=null)for(const p of fumo){const a=p[2]/4.500;X.globalAlpha=.75*(1-a);brilho(sp.fu,usx-cam*.45-100+p[0]+a*a*46,CHAO-150+15+p[1]-a*44,12+a*46)}else fumo=[];X.globalAlpha=1;
  if(usx==null||usx>W||usx<-120){rep(sp.fundo,mundo*.45,CHAO-20-96+5);rep(sp.frente,mundo*.8,CHAO-15-96+4)}else{X.fillStyle='#6d7a4a';X.fillRect(0,CHAO-24,W,10);X.save();X.beginPath();X.rect(0,0,Math.max(0,usx-cam*.45-112),HU);X.rect(usx-cam*.45+128,0,W*2,HU);X.clip();rep(sp.fundo,mundo*.45,CHAO-20-96+5);rep(sp.frente,mundo*.8,CHAO-15-96+4);X.restore()}
  // estrada de terra
  X.fillStyle=grad(X,CHAO-17,CHAO+22,'#a8492a','#c4603a','#9c4226');X.fillRect(0,CHAO-17,W+2,60);X.fillStyle='#7f331c';for(let i=0;i<26;i++){const k=W+60,x=((i*97.300-mundo)%k+k)%k-30;X.fillRect(x,CHAO-10+(i*7)%25,8+(i*5)%20,1.200)}
  // caminhão
  const b=i=>v/VEL*(Math.sin(dist*.071+i)+Math.sin(dist*.113+i*2.100))*.55;
  X.fillStyle='rgba(50,16,8,.42)';X.beginPath();X.ellipse(tx+L/2,CHAO+1,L/2+6,5.500,0,0,TAU);X.fill();
  if(carga>.02){poe(sp.m1,tx+4,CHAO-105-30+30*(1-carga)+4+b(1));poe(sp.m2,tx+219,CHAO-105-30+30*(1-carga)+4+b(2))}
  risco(X,'#5b3a1c',4,tx+200,CHAO-27,tx+222,CHAO-27);
  poe(sp.cab,tx,CHAO-120+b(3)*.7);poe(sp.c1,tx,CHAO-120+b(1));poe(sp.c2,tx,CHAO-120+b(2));
  for(const x of[28,57,152,181,242,271,401,430,506]){X.save();X.translate(tx+x,CHAO-13);X.rotate(dist/13);poe(x===506?sp.r2:sp.r1,-14,-14);X.restore()}
  // poeira
  if(dt&&v>15)for(const x of[28,57,181,271,430])if(Math.random()<dt*v/VEL*7)poeira.push([x+dist-10,Math.random()*5,0,.7+Math.random()*.7]);
  poeira=poeira.filter(p=>(p[2]+=dt)<1.700).slice(-90);for(const p of poeira){const a=p[2]/1.700;X.globalAlpha=.8*(1-a);brilho(sp.po,tx+p[0]-dist+v*p[2]*.35,CHAO-3-p[1]-a*17*p[3],10+a*46*p[3])}X.globalAlpha=1;
  // palhada, baliza e tambores passando na frente
  const fr=mundo*1.350;rep(sp.palha,fr,CHAO+13);const per=Math.max(1100,W+200),bx=((900-fr)%per+per)%per-60,dx=((1290-fr)%per+per)%per-60;
  for(let i=0;i<7;i++)caixa(X,i%2?'#f5c518':'#b3261e',bx-5,CHAO-34+i*8,3,8);caixa(X,'#f5c518',bx-2,CHAO-37,5,58,1);caixa(X,'#1d1a18',bx-2,CHAO+10,5,7);risco(X,'#1d1a18',2.500,bx-9,HU-4,bx,CHAO+21,bx+10,HU-4);
  for(const o of[0,17]){caixa(X,'#1f4f94',dx+o,CHAO+8,15,18,3);caixa(X,'#3a70bd',dx+o+2,CHAO+9,3,15,1);caixa(X,'#173c72',dx+o,CHAO+15,15,1.500)}
  // clima da hora
  const tom={cedo:'rgba(150,60,90,.22)',tarde:'rgba(190,60,20,.24)',noite:'rgba(18,12,44,.62)'}[cena.ceu];if(tom){X.globalCompositeOperation='source-atop';X.fillStyle=tom;X.fillRect(0,noite?70:92,W+2,HU);X.globalCompositeOperation='source-over'}
  const pisca=buz>0&&Math.sin(buz*22)>0;if(luz||pisca){X.globalCompositeOperation='lighter';const hx=tx+546,hy=CHAO-28,g=X.createLinearGradient(hx,0,hx+170,0);g.addColorStop(0,'rgba(255,236,170,.6)');g.addColorStop(1,'rgba(255,236,170,0)');poli(X,g,hx,hy-3,hx+170,hy-16,hx+170,hy+44,hx,hy+5);brilho(sp.lu,hx-2,hy,30);
    if(luz){brilho(sp.ve,tx+3,CHAO-31,20);for(const x of[40,85,130,175,235,290,345,400,445])brilho(sp.am,tx+x,CHAO-31,8)}X.globalCompositeOperation='source-over'}
  if(cena.alerta&&T%1<.5)for(const x of[4,214,538])brilho(sp.am,tx+x,CHAO-(x===538?28:32),30);
  if(buz>0)buz-=dt||.016}
function quadro(t){raf=0;if(!visivel||document.hidden||!cv.clientWidth)return;desenha(Math.min(.05,(t-ult)/1000||0));ult=t;if(!parado.matches)raf=requestAnimationFrame(quadro)}
cena.liga=()=>{if(!raf){ult=performance.now();raf=requestAnimationFrame(quadro)}};
const ro=new ResizeObserver(()=>{if(cv.clientWidth&&Math.abs(cv.clientWidth-W*S)>1)monta();cena.liga()});ro.observe(cv);
const io=new IntersectionObserver(e=>{visivel=e[e.length-1].isIntersecting;if(visivel)cena.liga()});io.observe(cv);
document.addEventListener('visibilitychange',cena.liga);monta();document.fonts?.ready.then(monta);
cena.icone=()=>{const w=cv.width,h=cv.height,s=Math.min(w,h),c=document.createElement('canvas');c.width=c.height=180;const g=c.getContext('2d');g.fillStyle='#2f8dbb';g.fillRect(0,0,180,180);g.drawImage(cv,w-s,0,s,s,0,0,180,180);return c.toDataURL('image/png')};
let som;cv.onclick=()=>{buz=.9;cena.liga();try{som??=new(window.AudioContext||webkitAudioContext)();som.resume();const t=som.currentTime,g=som.createGain(),f=som.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.05);g.gain.setValueAtTime(.16,t+.65);g.gain.linearRampToValueAtTime(0,t+.9);f.connect(g).connect(som.destination);for(const h of[185,233,277]){const o=som.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(h*.94,t);o.frequency.linearRampToValueAtTime(h,t+.08);o.connect(f);o.start(t);o.stop(t+.95)}}catch{}};
}
