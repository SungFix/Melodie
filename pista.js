/* Aparência e desenho da pista. Tudo que a pessoa muda está em `ap`. */
const guarda={get(k,d){try{return JSON.parse(localStorage.getItem('estrada_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('estrada_'+k,JSON.stringify(v));return true}catch{return false}}};
const CALMO=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PADRAO={ori:'baixo',larg:440,tam:100,forma:'seta',vel:1,incl:0,pos:0,dist:11,vao:0,opac:100,borda:2,texto:100,alt:48,
  cores:['#ff8fb0','#7cc4ff','#7fe0a8','#ffc46b'],fundo:'#1c1c1c',fundo2:'#101010',pista:'#262626',faixa:'#2b2b2b',linha:'#454545',alvo:'#8c8c8c',contorno:'#0d0d0d',letra:'#f2f2f2',estilo:'relevo',nevoa:true,pulso:true,
  grade:true,fx:true,brilho:true,julga:true,hud:{l:{},p:{}},teclas:['KeyD','KeyF','KeyJ','KeyK'],sinc:0,vol:80,foco:60,treino:false};
const TEMAS={
  'Cinza':{},
  'Cinza total':{cores:['#f2f2f2','#b8b8b8','#b8b8b8','#f2f2f2']},
  'Ameixa':{cores:['#ffd23f','#ff6b57','#3fd0c0','#ff9ecb'],fundo:'#2b1238',fundo2:'#2b1238',pista:'#3a1a4a',faixa:'#432052',linha:'#5b2f70',alvo:'#b48fc4',contorno:'#2b1238',letra:'#fff3dc'},
  'Papel':{cores:['#1a5fd0','#d62839','#0a8f5b','#e08700'],fundo:'#f4f1ea',fundo2:'#f4f1ea',pista:'#ffffff',faixa:'#f0ece2',linha:'#d5cfc0',alvo:'#8b8576',contorno:'#1d1b18',letra:'#1d1b18'},
  'Asfalto':{cores:['#ffffff','#ffcc00','#ffcc00','#ffffff'],fundo:'#4d7a3a',fundo2:'#2f5426',pista:'#3b3d42',faixa:'#3b3d42',linha:'#d9d9d9',alvo:'#a9abb0',contorno:'#17181a',letra:'#ffffff'},
  'Fundo do mar':{cores:['#ffe08a','#ff8f70','#8df0d2','#d7f3ff'],fundo:'#0b5c78',fundo2:'#052b45',pista:'#073f5c',faixa:'#0a4a69',linha:'#1c6f8d',alvo:'#7cc5d8',contorno:'#04243a',letra:'#eafaff'},
  'Sorvete':{cores:['#f0527f','#7b5bd6','#1b9e8c','#ef8b1d'],fundo:'#ffd9e4',fundo2:'#d5efe8',pista:'#fff8f2',faixa:'#fdeef1',linha:'#f0c9d4',alvo:'#c48fa3',contorno:'#5a2440',letra:'#5a2440'},
  'Preto e branco':{cores:['#ffffff','#bdbdbd','#bdbdbd','#ffffff'],fundo:'#000000',fundo2:'#000000',pista:'#0e0e0e',faixa:'#171717',linha:'#333333',alvo:'#777777',contorno:'#000000',letra:'#ffffff'}};
const FAIXAS={larg:[200,1000],tam:[50,160],vel:[.5,2.5],incl:[0,100],pos:[-100,100],dist:[3,40],vao:[0,40],opac:[0,100],borda:[0,12],texto:[50,180],alt:[10,90],sinc:[-200,300],vol:[0,100],foco:[0,100]};
const OPC={ori:['baixo','cima','esq','dir'],forma:['seta','circulo','losango','quadrado','barra','estrela'],estilo:['relevo','lisa','vazada']};
const INFOS={musica:'Música',pontos:'Pontos',mult:'Multiplicador',energia:'Energia',sequencia:'Sequência',tempo:'Tempo',andamento:'Andamento',precisao:'Precisão',erros:'Erros'};
function limpaAp(o){const r=structuredClone(PADRAO),hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);if(!o||typeof o!=='object')return r;
  for(const k in r){const v=o[k],d=PADRAO[k];if(FAIXAS[k]){if(Number.isFinite(v))r[k]=Math.min(FAIXAS[k][1],Math.max(FAIXAS[k][0],v))}
    else if(OPC[k]){if(OPC[k].includes(v))r[k]=v}else if(typeof d==='boolean'){if(typeof v==='boolean')r[k]=v}
    else if(k==='cores'){if(Array.isArray(v)&&v.length===4&&v.every(hex))r[k]=[...v]}
    else if(k==='hud'){for(const t of['l','p'])for(const p in INFOS){const c=v?.[t]?.[p];if(Array.isArray(c)&&c.length===4&&c.every(Number.isFinite))r.hud[t][p]=[Math.min(1,Math.max(0,c[0])),Math.min(1,Math.max(0,c[1])),Math.min(2.5,Math.max(.5,c[2])),c[3]?1:0]}
      if(!v&&o.placar==='off')for(const t of['l','p'])for(const p in INFOS)r.hud[t][p]=[.5,.5,1,0]}
    else if(k==='teclas'){if(Array.isArray(v)&&v.length===4&&v.every(x=>typeof x==='string'&&x.length<20))r[k]=[...v]}
    else if(hex(v))r[k]=v}
  return r}
let ap=(()=>{const o=guarda.get('ap',null),v=TEMAS.Ameixa;
  if(o&&!('estilo'in o)&&Object.keys(v).every(k=>String(o[k])===String(v[k]))){for(const k in v)delete o[k];if(!o.borda)delete o.borda} // quem usava as cores antigas de fábrica passa para o cinza
  return limpaAp(o)})();

const ROT=[Math.PI,Math.PI/2,-Math.PI/2,0];
function forma(g,tipo,l,x,y,s,cor,borda,lw,vert=true){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();
  if(tipo==='seta'){g.rotate(ROT[l]);g.moveTo(.5,0);g.lineTo(.02,-.48);g.lineTo(.02,-.2);g.lineTo(-.46,-.2);g.lineTo(-.46,.2);g.lineTo(.02,.2);g.lineTo(.02,.48);g.closePath()}
  else if(tipo==='circulo')g.arc(0,0,.44,0,TAU);
  else if(tipo==='losango'){g.moveTo(0,-.5);g.lineTo(.5,0);g.lineTo(0,.5);g.lineTo(-.5,0);g.closePath()}
  else if(tipo==='quadrado')g.roundRect(-.42,-.42,.84,.84,.14);
  else if(tipo==='barra')vert?g.roundRect(-.62,-.17,1.24,.34,.1):g.roundRect(-.17,-.62,.34,1.24,.1);
  else{for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?.23:.52;g.lineTo(Math.cos(a)*r,Math.sin(a)*r+.03)}g.closePath()}
  g.lineJoin='round';if(borda){g.lineWidth=lw;g.strokeStyle=borda;g.stroke()}if(cor){g.fillStyle=cor;g.fill()}g.restore()}

const mistura=(c,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
function nota(g,a,l,x,y,s,vert){const c=a.cores[l];if(a.estilo==='vazada'){forma(g,a.forma,l,x,y,s,a.contorno,a.contorno,.26,vert);forma(g,a.forma,l,x,y,s*.92,null,c,.13,vert);return}
  forma(g,a.forma,l,x,y,s,c,a.contorno,.17,vert);if(a.estilo==='relevo'){forma(g,a.forma,l,x,y,s*.9,mistura(c,'#ffffff',.18),mistura(c,'#000000',.22),.05,vert);forma(g,a.forma,l,x,y,s*.5,mistura(c,'#ffffff',.55),null,0,vert)}}
function geo(r,a){const v=a.ori==='baixo'||a.ori==='cima',Lm=v?r.h:r.w,C=v?r.w:r.h,w=Math.min(C,a.larg*(r.k||1)),lw=w/4,s=lw*.74*a.tam/100,mg=Math.max(s*.6,Lm*a.dist/100),L=Lm-mg,k=a.incl/100*2.4,cc=(v?r.x:r.y)+C/2+a.pos/100*(C-w)/2;
  const P=(u,d)=>{const f=1/(1+k*Math.max(d/L,-.12)),A=k?L*(1-f)/(1-1/(1+k)):d,c=cc+u*f;return a.ori==='baixo'?[c,r.y+r.h-mg-A,f]:a.ori==='cima'?[c,r.y+mg+A,f]:a.ori==='esq'?[r.x+mg+A,c,f]:[r.x+r.w-mg-A,c,f]};
  return{v,lw,s,mg,L,k,cc,w,P,vel:L/(1.55/a.vel),atras:k?-.12*L:-mg-2,seta:(x,y)=>Math.max(0,Math.min(3,Math.floor(((v?x:y)-cc)/lw+2)))}}

/* e = {t, lin (linhas do compasso, em segundos), notas, baixo[4], toque[4], fx[], juiz, combo, conta} */
function desenha(g,r,e,a=ap){
  const G=geo(r,a),{P,lw,s,L,v}=G,pn=performance.now(),pol=(cor,u1,u2,d1,d2)=>{const p=[P(u1,d1),P(u2,d1),P(u2,d2),P(u1,d2)];g.fillStyle=cor;g.beginPath();p.forEach(q=>g.lineTo(q[0],q[1]));g.closePath();g.fill()};
  g.save();g.beginPath();g.rect(r.x,r.y,r.w,r.h);g.clip();
  if(a.fundo===a.fundo2)g.fillStyle=a.fundo;else{const q=g.createLinearGradient(0,r.y,0,r.y+r.h);q.addColorStop(0,a.fundo);q.addColorStop(1,a.fundo2);g.fillStyle=q}g.fillRect(r.x,r.y,r.w,r.h);
  const LX=l=>(l-2)*lw,m=lw*a.vao/200;
  g.globalAlpha=a.opac/100;for(let l=0;l<4;l++)pol(l%2?a.faixa:a.pista,LX(l)+m,LX(l+1)-m,G.atras,L*1.02);g.globalAlpha=1;
  const on=l=>e.baixo[l]||pn-e.toque[l]<90;
  if(a.brilho)for(let l=0;l<4;l++){const k=e.baixo[l]?1:Math.max(0,1-(pn-e.toque[l])/220);if(!k)continue;const p=P((l-1.5)*lw,0),q=P((l-1.5)*lw,L*.75),b=g.createLinearGradient(p[0],p[1],q[0],q[1]);b.addColorStop(0,a.cores[l]+'88');b.addColorStop(1,a.cores[l]+'00');g.globalAlpha=k;pol(b,LX(l)+m,LX(l+1)-m,G.atras,L*.75);g.globalAlpha=1}
  const lin=(u1,d1,u2,d2,w)=>{const p=P(u1,d1),q=P(u2,d2);g.strokeStyle=a.linha;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()};
  let bat=0;if(e.lin){let u=null;for(const[p,fo]of e.lin){const t=p,d=(t-e.t)*G.vel;if(t<=e.t)u=t;else if(u!==null&&!bat)bat=Math.min(1,(e.t-u)/(t-u));if(d>L)break;if(a.grade&&d>=G.atras)lin(-2*lw+m,d,2*lw-m,d,(fo?4:1.5)*P(0,d)[2])}if(u===null)bat=1}
  if(a.borda){lin(-2*lw+m,G.atras,-2*lw+m,L*1.02,a.borda);lin(2*lw-m,G.atras,2*lw-m,L*1.02,a.borda)}
  for(let l=0;l<4;l++){const q=P((l-1.5)*lw,0);const pu=a.pulso&&!CALMO?1+.07*(1-bat)**3:1;forma(g,a.forma,l,q[0],q[1],s*(on(l)?.9:pu),on(l)?mistura(a.cores[l],'#ffffff',.25):mistura(a.pista,a.fundo,.35),on(l)?a.letra:a.alvo,.08,v)}
  const N=e.notas;for(let i=N.length-1;i>=0;i--){const n=N[i],d=(n.t-e.t)*G.vel;if(d>L*1.15||n.t+n.len-e.t<-.45||n.st===1)continue;const u=(n.l-1.5)*lw;
    if(G.k&&d+n.len*G.vel<G.atras)continue;
    g.globalAlpha=n.st===3?.28:1;const d1=n.st===2?0:d,p=P(u,d1);
    if(n.len){const d2=Math.min(L*1.2,Math.max(d1,(n.t+n.len-e.t)*G.vel)),h=s*.2,q=P(u,d2);
      for(const[w,c]of[[h,a.contorno],[h*.66,a.cores[n.l]]]){g.fillStyle=c;pol(c,u-w,u+w,d1,d2);g.beginPath();g.arc(q[0],q[1],w*q[2],0,TAU);g.fill()}}
    if(!(G.k&&d1<G.atras))n.st===2?forma(g,a.forma,n.l,p[0],p[1],s*(1+.05*Math.sin(pn/40)),a.letra,a.cores[n.l],.12,v):nota(g,a,n.l,p[0],p[1],s*p[2],v);
    g.globalAlpha=1}
  if(a.nevoa){const A=P(0,L),B=P(0,L*(G.k?.55:.78)),t=a.ori==='cima'?a.fundo2:a.ori==='baixo'?a.fundo:mistura(a.fundo,a.fundo2,.5),q=g.createLinearGradient(A[0],A[1],B[0],B[1]);q.addColorStop(0,t);q.addColorStop(1,t+'00');g.fillStyle=q;const z=[A,B];v?g.fillRect(G.cc-G.w/2-8,Math.min(A[1],B[1]),G.w+16,Math.abs(A[1]-B[1])):g.fillRect(Math.min(A[0],B[0]),G.cc-G.w/2-8,Math.abs(A[0]-B[0]),G.w+16)}
  for(let i=e.fx.length-1;i>=0;i--){const f=e.fx[i],k=(pn-f.t)/260;if(k>=1||k<0){e.fx.splice(i,1);continue}if(!a.fx)continue;
    const q=P((f.l-1.5)*lw,0),n=f.j===0?12:7,c=a.cores[f.l],o=1-(1-k)**3;g.globalAlpha=(1-k)*.9;forma(g,a.forma,f.l,q[0],q[1],s*(1+o*.55),null,c,.1*(1-k)+.02,v);g.fillStyle=mistura(c,'#ffffff',.35);for(let z=0;z<n;z++){const an=z/n*TAU+f.l*.7,r1=s*(.5+o*(.55+(z%3)*.14));g.beginPath();g.arc(q[0]+Math.cos(an)*r1,q[1]+Math.sin(an)*r1,s*.055*(1-k)+.6,0,TAU);g.fill()}g.globalAlpha=1}
  const cx=v?G.cc:r.x+r.w/2,cy=v?r.y+r.h*a.alt/100:Math.max(r.y+30,Math.min(r.y+r.h-40,G.cc-G.w/2-34)),tx=a.texto/100*Math.min(1,(r.k||1)*1.15);
  const diz=(z,y,t,c)=>{g.font=`700 ${t}px Lexend,system-ui,sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=t*.16;g.strokeStyle=a.contorno===a.letra?a.fundo:a.contorno;if(a.contorno!==c)g.strokeText(z,cx,y);g.fillStyle=c;g.fillText(z,cx,y)};
  const ja=e.juiz?(pn-e.juiz.t)/550:2;
  if(a.julga&&!e.quieta&&ja>=0&&ja<1){g.globalAlpha=Math.min(1,2*(1-ja));diz(e.juiz.s,cy,34*tx*(CALMO?1:1+.28*Math.max(0,1-ja*7)),e.juiz.s==='Errou'?'#ff7b72':e.juiz.s==='Perfeito'?a.letra:mistura(a.letra,a.fundo,.25));if(e.combo>4)diz(e.combo,cy+32*tx,24*tx,a.letra);g.globalAlpha=1}
  if(e.conta)diz(e.conta,v?cy:r.y+r.h/2,72*tx,a.letra);
  g.restore();return G}

/* Ícones e capa */
const ICO={tocar:'M7 4l13 8-13 8z',parar:'M6 6h12v12H6z',gravar:'M12 6a6 6 0 100 12 6 6 0 000-12z',laco:'~M4 11V9a3 3 0 013-3h12M16 3l3 3-3 3M20 13v2a3 3 0 01-3 3H5M8 21l-3-3 3-3',metro:'~M9 3h6l4 18H5zM12 15l6-9M7 15h10',desf:'~M9 7L4 12l5 5M4 12h10a6 6 0 016 6',refaz:'~M15 7l5 5-5 5M20 12H10a6 6 0 00-6 6',lapis:'~M4 20l1-5L16 4l4 4L9 19zM13 7l4 4',sel:'~M4 8V4h4M12 4h2M18 4h2v4M20 12v2M20 18v2h-4M12 20h-2M6 20H4v-4M4 12v-1',borr:'~M8 20l-5-5L14 4l6 6-10 10zM9 9l6 6M8 20h12',baixo:'~M12 5v14M6 13l6 6 6-6',cima:'~M12 19V5M6 11l6-6 6 6',esq:'~M15 5l-7 7 7 7',dir:'~M9 5l7 7-7 7',menos:'~M5 12h14',maisz:'~M5 12h14M12 5v14'};
function ico(n){const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),p=document.createElementNS(N,'path'),t=ICO[n][0]==='~';s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',ICO[n].slice(t?1:0));for(const[k,v]of Object.entries(t?{fill:'none',stroke:'currentColor','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round'}:{fill:'currentColor'}))p.setAttribute(k,v);s.append(p);return s}
/* capa: a altura das barras vem de quantas notas a música tem em cada pedaço, e a cor é sempre a mesma para a mesma música */
const _capa=new WeakMap();
function capa(s,z){const c=document.createElement('canvas'),d=2;c.width=c.height=z*d;c.style.cssText=`width:${z}px;height:${z}px`;c.className='capa';c.setAttribute('aria-hidden','true');const g=c.getContext('2d');g.scale(d,d);
  let B=_capa.get(s);if(!B){const n=7,t=comp(s).tot,q=Array(n).fill(0);let k=7;for(const h of s.t)k=(k*31+h.charCodeAt(0))>>>0;for(const x of s.tr)for(const e of x.ev)q[Math.min(n-1,Math.floor(e[0]/t*n))]++;const mx=Math.max(1,...q),mn=Math.min(...q);B={k,h:q.map((v,i)=>.26+.34*(mx>mn?(v-mn)/(mx-mn):.5)+.3*((k>>i*3&7)/7))};_capa.set(s,B)}
  const cor=ap.cores[(B.k>>>3)%4],f=g.createLinearGradient(0,0,z,z);f.addColorStop(0,mistura('#262626',cor,.26));f.addColorStop(1,mistura('#161616',cor,.08));g.fillStyle=f;g.fillRect(0,0,z,z);
  const l=z*.72/7;g.fillStyle=cor;B.h.forEach((h,i)=>{const a=h*z*.74;g.beginPath();g.roundRect(z*.14+i*l+l*.17,(z-a)/2,l*.66,a,l*.33);g.fill()});return c}

/* Prévia que se joga sozinha */
class Previa{
  constructor(cv){this.cv=cv;this.e={t:0,st:.12,notas:[],baixo:[0,0,0,0],toque:[0,0,0,0],fx:[],juiz:null,combo:0};this.relogio=null}
  musica(s,i,df){const q=s.id+i+df+s.tr[i].ch.length;if(q===this.q)return;this.q=q;this.e.notas=partitura(s,i,df);this.e.lin=linhas(s);this.dur=dura(s);this.t0=performance.now()/1000;this.ult=-1;this.e.combo=0;this.e.juiz=null}
  quadro(){const c=this.cv,w=c.clientWidth,h=c.clientHeight;if(!w||!h||!this.dur)return;const d=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
    const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);const e=this.e;e.quieta=this.quieta;let t=this.relogio?this.relogio():CALMO?6:(performance.now()/1000-this.t0)%(this.dur+1.5)-1;
    if(t<this.ult-.2){e.notas.forEach(n=>n.st=0);e.combo=0}this.ult=t;e.t=t;
    for(const n of e.notas){if(n.t>t)break;if(!n.st){n.st=n.len&&t<n.t+n.len?2:1;if(t-n.t<.3){e.toque[n.l]=performance.now();e.fx.push({l:n.l,t:performance.now(),j:0});e.combo++;e.juiz={s:'Perfeito',t:performance.now()}}}if(n.st===2&&t>n.t+n.len)n.st=1}
    for(let l=0;l<4;l++)e.baixo[l]=e.notas.some(n=>n.st===2&&n.l===l)?1:0;
    const vt=ap.ori==='baixo'||ap.ori==='cima',k=Math.min(1,Math.max(h/Math.max(innerHeight,500),w/innerWidth,vt?w/ap.larg*.62:0));
    desenha(g,{x:0,y:0,w,h,k:this.real?Math.min(1,Math.max(w/innerWidth,h/innerHeight)):k},e)}
}
