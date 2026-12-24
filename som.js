/* Som: instrumentos sintetizados e tocador de músicas */
const $=i=>document.getElementById(i);
const SR=32000,HZ=m=>440*2**((m-69)/12);
const INS=[
 {id:'pia',n:'Piano de cauda',g:'Pianos',lo:60},{id:'pbr',n:'Piano forte',g:'Pianos',lo:60},{id:'psu',n:'Piano suave',g:'Pianos',lo:60},{id:'psl',n:'Piano de saloon',g:'Pianos',lo:60},
 {id:'pel',n:'Piano elétrico',g:'Pianos',lo:60},{id:'pfm',n:'Elétrico anos 80',g:'Pianos',lo:60},{id:'cra',n:'Cravo',g:'Pianos',lo:60},{id:'cla',n:'Clavinete',g:'Pianos',lo:48},{id:'cel',n:'Celesta',g:'Pianos',lo:72},{id:'cxm',n:'Caixinha de música',g:'Pianos',lo:72},
 {id:'gui',n:'Guitarra',g:'Cordas',lo:52},{id:'vio',n:'Violão',g:'Cordas',lo:52},{id:'bai',n:'Baixo',g:'Cordas',lo:33},{id:'cor',n:'Cordas',g:'Cordas',lo:55},
 {id:'sax',n:'Saxofone',g:'Sopros e outros',lo:55},{id:'fla',n:'Flauta',g:'Sopros e outros',lo:67},{id:'tec',n:'Sanfona',g:'Sopros e outros',lo:60},{id:'syn',n:'Sintetizador',g:'Sopros e outros',lo:60},{id:'mar',n:'Marimba',g:'Sopros e outros',lo:60},
 {id:'bat',n:'Bateria',g:'Ritmo',kit:['Bumbo','Caixa','Tom','Prato','Chimbal aberto','Chimbal','Palma'],lane:[0,1,3,3,2,-1,1]},
 {id:'per',n:'Percussão',g:'Ritmo',kit:['Zabumba','Bacalhau','Triângulo','Agogô grave','Agogô agudo','Caxixi'],lane:[0,1,2,3,2,-1]}];
const INSM=Object.fromEntries(INS.map(i=>[i.id,i]));
let _sd=7;const rnd=()=>{_sd=(_sd*16807)%2147483647;return _sd/1073741823.5-1};
const TAU=2*Math.PI;
function corda(f,dur,bright,damp){ // corda pinçada, afinada
  const n=(dur+.12)*SR|0,o=new Float32Array(n),P=SR/f-.5,L=Math.max(2,Math.floor(P-.2)),fr=P-L,c=(1-fr)/(1+fr),b=new Float32Array(L);
  let lp=0,mean=0;for(let i=0;i<L;i++){lp+=bright*(rnd()-lp);b[i]=lp;mean+=lp/L}
  let pk=1e-6;for(let i=0;i<L;i++){b[i]-=mean;pk=Math.max(pk,Math.abs(b[i]))}
  let i=0,pv=0,ax=0,ay=0;const rel=dur*SR;
  for(let k=0;k<n;k++){const x=b[i]/pk,av=(x+pv)*.5*damp;pv=x;const y=c*av+ax-c*ay;ax=av;ay=y;b[i]=y*pk;i=(i+1)%L;o[k]=x*(k>rel?Math.max(0,1-(k-rel)/(.12*SR)):1)}
  return o}
function soma(f,dur,A,env,rel,det=0,vib=0){ // soma de harmônicos
  const n=(dur+rel)*SR|0,o=new Float32Array(n),w=TAU*f/SR,H=A.filter((_,h)=>f*(h+1)<SR*.45).length;
  for(let k=0;k<n;k++){const s=k/SR,e=env(s)*(s>dur?Math.max(0,1-(s-dur)/rel):1),p=w*k+(vib?vib*Math.sin(TAU*5.2*s)*Math.min(1,s*3):0);let v=0;
    for(let h=0;h<H;h++){v+=A[h]*Math.sin(p*(h+1));if(det)v+=A[h]*.7*Math.sin(p*(h+1)*(1+det)+h)}o[k]=v*e}
  return o}
function golpe(kit,c){
  const T=kit==='bat'?[.32,.22,.34,1.3,.24,.05,.2][c]:[.36,.09,.5,.28,.24,.09][c],n=T*SR|0,o=new Float32Array(n);let ph=0,l=0,l2=0;
  const tom=(s,a,b,q)=>{ph+=TAU*(a+b*Math.exp(-s*q))/SR;return Math.sin(ph)};
  for(let k=0;k<n;k++){const s=k/SR,r=rnd();l+=.45*(r-l);l2+=.75*(r-l2);const hi=r-l2;let v=0;
    if(kit==='bat'){
      if(c===0)v=Math.tanh(1.7*tom(s,48,130,38))*Math.exp(-s*11)*.95+hi*.45*Math.exp(-s*260);
      else if(c===1)v=(.5*tom(s,185,70,50)*Math.exp(-s*24)+(r-l)*.75*Math.exp(-s*19))*.85;
      else if(c===2)v=(tom(s,98,75,22)*Math.exp(-s*10)+(r-l)*.15*Math.exp(-s*60))*.85;
      else if(c===6)v=(r-l)*1.1*Math.exp(-s*24)*(s<.03?(s*100%1<.6?1:.2):1)*.8;
      else{const m=(Math.sin(s*TAU*5310)>0?1:-1)*(Math.sin(s*TAU*7930)>0?1:-1);v=(hi*1.5+m*.13)*Math.exp(-s*[0,0,0,3.6,15,75][c])*[0,0,0,.3,.21,.17][c]}
    }else{
      if(c===0)v=Math.tanh(1.5*tom(s,62,80,30))*Math.exp(-s*9)*.9;
      else if(c===1)v=(hi*1.4+tom(s,420,200,60)*.4)*Math.exp(-s*60)*.6;
      else if(c===2)v=(Math.sin(s*TAU*4120)+.6*Math.sin(s*TAU*6780)+.4*Math.sin(s*TAU*9310))*Math.exp(-s*8)*.13;
      else if(c===5)v=hi*Math.min(1,s*60)*Math.exp(-Math.max(0,s-.02)*45)*.5;
      else{const f=c===3?660:990;v=(Math.sin(s*TAU*f)+.6*Math.sin(s*TAU*f*1.51)+.3*Math.sin(s*TAU*f*2.7))*Math.exp(-s*16)*.3}}
    o[k]=v*Math.min(1,(n-k)/200)}
  return o}
function sintese(i,m,d){
  const f=HZ(m),pass=(o,a,g,z)=>{let l=0;for(let k=0;k<o.length;k++){l+=a*(Math.tanh(o[k]*g)*z-l);o[k]=l}return o};
  switch(i){
    case'bat':case'per':return golpe(i,m);
    case'gui':return pass(corda(f,d,.55,.997),.42,2.6,.42);
    case'vio':return pass(corda(f,d+.15,.4,.9985),.6,1,.5);
    case'bai':return pass(corda(f,d,.2,.998),.3,1.8,.62);
    case'tec':return soma(f,d,[1,.55,.42,.22,.16,.09,.06],s=>Math.min(1,s/.012)*(.75+.25*Math.exp(-s*6))*.085,.1,.0045);
    case'pia':return soma(f,d+.1,[1,.5,.28,.2,.1,.07],s=>Math.min(1,s/.003)*(.75*Math.exp(-s*(1.6+f/500))+.25*Math.exp(-s*9))*.3,.18,.0008);
    case'syn':return soma(f,d,[1,.5,.33,.25,.2,.17,.14,.12,.1],s=>Math.min(1,s/.005)*(.55+.45*Math.exp(-s*9))*.085,.06,.006);
    case'fla':{const o=soma(f,d,[1,.22,.08,.03],s=>Math.min(1,s/.05)*.27,.09,0,.12);let l=0;for(let k=0;k<o.length;k++){l+=.3*(rnd()-l);o[k]+=l*.03*Math.min(1,k/900)*Math.min(1,(o.length-k)/3000)}return o}
    case'mar':return soma(f,.5,[1,0,0,.35,0,0,0,0,0,.08],s=>Math.min(1,s/.002)*Math.exp(-s*7)*.38,.05);
    default:return soma(f,d,[1,.6,.4,.3,.18,.1],s=>Math.min(1,s/.14)*.085,.3,.005)}}

/* Instrumentos gravados. Um mp3 por instrumento, com as notas uma depois da outra em fatias de l segundos; as que faltam são afinadas a partir da mais próxima.
   n: notas gravadas, c: desafinação medida (centésimos de semitom), s e q: tempo e força do abafador, v: volume, sus: som que se sustenta (repete o miolo se a nota for longa)
   Créditos: pianos de cauda, forte e suave: Salamander Grand Piano, de Alexander Holm. Saxofone: tonejs-instruments, de Nicholaus Brosowsky. Demais: FluidR3 GM, por midi-js-soundfonts. Todos CC BY 3.0. */
const GRAV={pia:{n:Array.from({length:30},(_,i)=>21+i*3),s:.28,q:14,v:1,sus:0},
  sax:{n:[49,51,53,55,58,60,62,64,66,68,70,72,74,76,78,80],c:[-2,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0],l:4.7,s:0.1,q:26,v:0.8,sus:1},
  pbr:{n:[24,30,36,42,48,54,60,66,72,78,84,90,96,102],c:[-24,-10,-8,-4,-4,-4,0,-2,4,4,10,12,24,24],l:5.2,s:0.28,q:14,v:1,sus:0},
  psu:{n:[24,30,36,42,48,54,60,66,72,78,84,90,96,102],c:[-22,-10,-8,-4,-4,-4,0,-2,4,4,10,12,24,24],l:5.2,s:0.34,q:11,v:0.9,sus:0},
  pel:{n:[28,32,36,40,44,48,52,56,60,64,68,72,76,80,84,88,92,96,100],c:[2,2,2,2,2,-2,2,2,2,0,0,0,0,0,2,-2,-2,2,2],l:3.2,s:0.22,q:16,v:0.95,sus:0},
  pfm:{n:[28,32,36,40,44,48,52,56,60,64,68,72,76,80,84,88,92,96,100],c:[4,2,1,5,5,2,3,3,3,3,3,3,3,3,2,3,2,4,4],l:3.2,s:0.28,q:12,v:0.95,sus:0},
  cra:{n:[28,32,36,40,44,48,52,56,60,64,68,72,76,80,84,88,92,96,100],c:[-4,-4,-6,0,0,-4,0,0,0,0,-2,-2,-2,2,0,0,0,0,0],l:2.8,s:0.14,q:28,v:0.75,sus:0},
  psl:{n:[28,32,36,40,44,48,52,56,60,64,68,72,76,80,84,88,92,96,100],c:[-8,-4,-2,-8,-6,-4,-4,-2,-2,-2,-12,2,0,0,0,-4,4,12,14],l:3.2,s:0.26,q:14,v:0.95,sus:0},
  cel:{n:[28,32,36,40,44,48,52,56,60,64,68,72,76,80,84,88,92,96,100],c:[2,0,-2,-2,0,0,0,0,0,0,0,0,0,0,10,10,2,6,6],l:2.8,s:0.8,q:3.5,v:0.8,sus:0},
  cxm:{n:[28,32,36,40,44,48,52,56,60,64,68,72,76,80,84,88,92,96,100],c:[0,2,4,2,2,2,2,2,2,2,2,2,0,2,2,2,2,2,2],l:2.8,s:1.2,q:2.5,v:0.8,sus:0},
  cla:{n:[28,32,36,40,44,48,52,56,60,64,68,72,76,80,84,88,92,96,100],c:[-4,8,8,0,0,0,8,6,6,0,6,6,0,0,0,0,0,0,0],l:2.8,s:0.08,q:40,v:0.8,sus:0}};
const Grav={am:{},pr:{},
  carrega(i){if(!GRAV[i])return;return this.pr[i]??=(async()=>{const G=GRAV[i],m={},dec=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return Som.ac.decodeAudioData(await r.arrayBuffer())},poe=(b,n,a,z,k)=>{const c=[0,1].slice(0,b.numberOfChannels).map(h=>b.getChannelData(h)),x=c[0];let pk=0;for(let j=a;j<z;j++)pk=Math.max(pk,Math.abs(x[j]));let e=a;while(e<z&&c.every(y=>Math.abs(y[e])<pk*.025))e++;const i0=Math.max(a,e-60);m[n]={c,i:i0,z,sr:b.sampleRate,k,at:ataque(x,b.sampleRate,i0,z)}};
      if(G.l){const b=await dec('sons/'+i+'.mp3');G.n.forEach((n,k)=>poe(b,n,Math.round(k*G.l*b.sampleRate),Math.min(b.length,Math.round((k+1)*G.l*b.sampleRate)-200),G.c[k]))}
      else await Promise.all(G.n.map(async n=>{const b=await dec('piano/p'+n+'.mp3');poe(b,n,0,b.length-4,0)}));
      this.am[i]=m;for(const k of[...Som.mem.keys()])if(k.startsWith(i))Som.mem.delete(k)})().catch(()=>{delete this.pr[i]})}, // sem a gravação, toca um som sintetizado parecido
  buf(i,m,d){const G=GRAV[i],n=G.n.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a),{c,i:a,z,sr,k:ct}=this.am[i][n],p=2**((m-n-ct/100)/12),solta=G.s,tem=(z-a-4)/p,quer=(d+solta)*sr,T=Math.floor(G.sus?quer:Math.min(quer,tem)),b=Som.ac.createBuffer(c.length,Math.max(200,T),sr);
    const A=Math.floor((z-a)*.35),Z=Math.floor((z-a)*.72),R=Z-A,X=Math.floor(sr*.12); // miolo que se repete, com emenda suave
    const le=(s,x)=>{const q=x|0,f=x-q,y0=s[q-1]||0,y1=s[q]||0,y2=s[q+1]||0,y3=s[q+2]||0;return(((.5*(y3-y0)+1.5*(y1-y2))*f+(y0-2.5*y1+2*y2-.5*y3))*f+.5*(y2-y0))*f+y1};
    c.forEach((s,h)=>{const o=b.getChannelData(h);for(let j=0;j<o.length;j++){let x=j*p,y;if(G.sus&&x>=Z){x=A+(x-A)%R;y=le(s,a+x);if(x-A<X){const u=(x-A)/X;y=y*Math.sqrt(u)+le(s,a+x+R)*Math.sqrt(1-u)}}else y=le(s,a+x);const t=j/sr-d;if(t>0)y*=Math.exp(-t*G.q)*Math.max(0,1-t/solta);o[j]=y*G.v}for(let j=0;j<96&&j<o.length;j++)o[o.length-1-j]*=j/96});return b}};
/* instrumentos gravados em um arquivo só: cada nota toca direto do trecho dela, com laço nas que se sustentam. Não gasta memória por nota, então aguenta músicas com muitos instrumentos */
const Fita={am:{},pr:{},arq:{},
  abre(f){return this.arq[f]??=(async()=>{const r=await fetch('sons/'+f+'.mp3');if(!r.ok)throw 0;return Som.ac.decodeAudioData(await r.arrayBuffer())})().catch(e=>{delete this.arq[f];throw e})},
  carrega(i){return this.pr[i]??=(async()=>{const G=GMI[i],b=await this.abre(G.f||i),x=b.getChannelData(0),q=G.d||G.n.length,off=[];
      for(let k=0;k<q;k++){const a=Math.round(k*G.l*b.sampleRate),z=Math.min(b.length,Math.round((k+1)*G.l*b.sampleRate)-200);let pk=0;for(let j=a;j<z;j++)pk=Math.max(pk,Math.abs(x[j]));let e=a;while(e<z&&Math.abs(x[e])<pk*.025)e++;const i0=Math.max(a,e-60);off.push([i0/b.sampleRate,z/b.sampleRate,G.d?0:ataque(x,b.sampleRate,i0,z)])}
      this.am[i]={b,off}})().catch(()=>{delete this.pr[i]})},
  /* na guitarra pesada, cada nota toca duas vezes, com gravações vizinhas, uma para cada amplificador: é o som de duas guitarras */
  toca(i,m,d,dest,t,v,seg){const G=GMI[i],{b,off}=this.am[i],a=Som.ac,s=a.createBufferSource(),g=a.createGain();let k=m,p=1;if(G.g)v*=G.g[m]??1;if(!G.d){k=0;G.n.forEach((n,j)=>{if(Math.abs(n-m)<Math.abs(G.n[k]-m))k=j});if(seg)k=G.n[k]>=m&&k||k===G.n.length-1?k-1:k+1;p=2**((m-G.n[k])/12)}
    const[o,z,at]=off[k],L=G.k&&G.k[k],t0=Math.max(a.currentTime,t-at/p),fim=t0+(z-o)/p;s.buffer=b;s.playbackRate.value=p;g.gain.value=v;s.connect(g).connect(dest);if(L){s.loop=true;s.loopStart=o+L[0];s.loopEnd=o+L[1]}s.start(t0,o);if(dest.outro&&!seg)this.toca(i,m,d,dest.outro,t+.009,v,true);
    if(G.d)return s.stop(fim);const e=t+d;if(L||e<fim){g.gain.setValueAtTime(v,e);g.gain.setTargetAtTime(0,e,G.s/3)}s.stop(L?e+G.s*2.2:Math.min(fim,e+G.s*2.2))}};
/* quanto a gravação demora para abrir: o som começa esse tanto antes, para a nota ser ouvida na hora da seta */
function ataque(x,sr,a,z){const W=Math.max(1,Math.round(sr*.004)),E=[];let pk=0;for(let j=a;j<Math.min(z,a+sr*.4);j+=W){let e=0;for(let q=0;q<W;q++)e+=(x[j+q]||0)**2;e=Math.sqrt(e/W);E.push(e);pk=Math.max(pk,e)}const k=E.findIndex(v=>v>pk*.5);return Math.min(.12,Math.max(0,k)*.004)}
/* enquanto a gravação não chega, toca um som sintetizado da mesma família */
const RESERVA={orgao:'tec',boca:'tec',harpa:'vio',tambor:'mar',voz:'cor',metal:'tec',sino:'mar',onda:'syn',banjo:'vio',efeito:'syn',sax:'tec'};
/* Ambiente: quanto cada instrumento manda para a reverberação e para o eco, de 0 a 100.
   x.rv e x.ec são a escolha da música (ou do MIDI); sem eles vale o costume do instrumento. */
function ambPadrao(i){const I=INSM[i],n=+(/^g(\d+)$/.exec(i)?.[1]??-1),en=(a,b)=>n>=a&&n<=b;
  if(I?.kit)return[12,0];if(i==='bai'||en(32,39))return[8,0];if(i==='gpm'||en(29,30))return[14,0];if(i==='gui'||en(26,31))return[24,6];if(i==='vio'||en(24,25))return[38,14];
  if(i==='syn'||en(80,87))return[32,14];if(i==='cor'||en(40,55)||en(88,103))return[42,0];return[30,0]}
const ambDe=x=>{const p=ambPadrao(x.i);return[x.rv??p[0],x.ec??p[1]]};
/* sala: ruído que some aos poucos, com os graves durando mais que os agudos, e alguns reflexos no começo */
function sala(ac){const sr=ac.sampleRate,T=Math.floor(sr*2.4),b=ac.createBuffer(2,T,sr),pre=Math.floor(sr*.016);let z=22222;const rnd=()=>{z=(z*1664525+1013904223)>>>0;return z/2147483648-1};
  for(let h=0;h<2;h++){const o=b.getChannelData(h);let g=0,m=0;for(let j=pre;j<T;j++){const t=(j-pre)/sr,x=rnd();g+=.045*(x-g);m+=.32*(x-m);o[j]=(g*3.1*Math.exp(-t*2.5)+(m-g)*Math.exp(-t*3.6)+(x-m)*.35*Math.exp(-t*7.5))*Math.min(1,t/.012+.15)*Math.min(1,(T-j)/(sr*.2))}
    for(const[ms,k]of h?[[23,.8],[37,.55],[58,.42],[83,.3]]:[[19,.8],[42,.55],[53,.42],[91,.3]]){const c=Math.floor(ms*sr/1000);for(let j=0;j<24;j++)o[c+j]+=k*(1-j/24)}}
  return b}
/* a sala fica ligada o tempo todo; o eco é de cada música, porque segue a velocidade dela */
function criaSala(ac,saida){const e=ac.createGain(),hp=ac.createBiquadFilter(),c=ac.createConvolver(),v=ac.createGain();hp.type='highpass';hp.frequency.value=75;c.buffer=sala(ac);v.gain.value=REVF;e.connect(hp).connect(c).connect(v).connect(saida);return e}
function criaEco(ac,saida,rev){const e=ac.createGain(),d=ac.createDelay(1.5),lp=ac.createBiquadFilter(),hp=ac.createBiquadFilter(),v=ac.createGain();lp.type='lowpass';lp.frequency.value=3200;hp.type='highpass';hp.frequency.value=110;v.gain.value=.34;e.connect(d).connect(lp).connect(hp);hp.connect(v).connect(d);hp.connect(saida);const q=ac.createGain();q.gain.value=.3;hp.connect(q).connect(rev);return{e,d,hp}}
const REVF=1.15;
/* Amplificador de guitarra. Recebe todas as notas da faixa já somadas, então os acordes distorcem juntos, como numa guitarra de verdade.
   an: filtros antes, g: saturação, de: filtros depois (o alto-falante), n: nível na saída */
const AMPS={/* no baixo, o grave passa limpo por fora (lp: até que frequência, e quanto) e só os médios saturam */
  baixo:{an:[['highpass',95],['peaking',950,6,.5],['peaking',2400,7,.7]],g:[10],de:[['highpass',85],['peaking',700,-2,.8],['peaking',1900,4,.8],['lowpass',4000]],n:.17,lp:[190,1.1]},
  baixop:{an:[['highpass',110],['peaking',1200,10,.6],['peaking',2800,8,.7]],g:[34],de:[['highpass',100],['peaking',500,-2,.8],['peaking',2300,7,.7],['lowpass',5000]],n:.16,lp:[180,1.05]},
  limpa:{an:[['highpass',80],['peaking',300,-2,.8],['peaking',3000,3.5,.6]],g:[1.7],de:[['highpass',80],['peaking',480,-2,.9],['peaking',2700,3,.7],['lowpass',6500]],n:.62},
  drive:{an:[['highpass',130],['peaking',900,5,.7],['peaking',3000,5,.7]],g:[26],de:[['highpass',95],['peaking',450,-3,.9],['peaking',2500,5,.8],['lowpass',5400],['lowpass',6800]],n:.17},
  pesada:{an:[['highpass',105],['peaking',850,7,.6],['lowpass',7500]],g:[55,2.2],de:[['highpass',78],['peaking',115,4,1],['peaking',430,-6,.8],['peaking',2700,6,.9],['lowpass',5000],['lowpass',6200]],n:.15,du:1}};
const _curva={};
const curva=g=>_curva[g]??=Float32Array.from({length:8193},(_,i)=>{const x=(i-4096)/4096*g;return Math.tanh(x+.18)-Math.tanh(.18)});
function criaAmp(ac,tipo,saida){const A=AMPS[tipo],lado=pan=>{const e=ac.createGain();let u=e;const poe=n=>{u.connect(n);u=n},fil=l=>l.forEach(([t,f,g=0,q=.707])=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.gain.value=g;b.Q.value=t==='peaking'?q:-3.01;poe(b)});
    fil(A.an);A.g.forEach((g,k)=>{if(k){const h=ac.createBiquadFilter();h.type='highpass';h.frequency.value=90;poe(h)}const w=ac.createWaveShaper();w.curve=curva(g);w.oversample='4x';poe(w)});fil(A.de);const v=ac.createGain();v.gain.value=A.n;poe(v);if(pan){const p=ac.createStereoPanner();p.pan.value=pan;poe(p)}u.connect(saida);if(A.lp){const b=ac.createBiquadFilter(),h=ac.createBiquadFilter(),c=ac.createDynamicsCompressor(),k=ac.createGain();b.type='lowpass';b.frequency.value=A.lp[0];h.type='highpass';h.frequency.value=34;b.Q.value=h.Q.value=-3.01;c.threshold.value=-26;c.ratio.value=3;c.attack.value=.012;c.release.value=.15;k.gain.value=A.lp[1];e.connect(h).connect(b).connect(c).connect(k).connect(saida)}return e};
  if(!A.du)return lado(0);const e=lado(-.65);e.outro=lado(.65);return e}
/* eco em colcheia pontuada; em música lenta cai para colcheia, para não virar outra nota */
const tempoEco=st=>{let t=st*3;while(t>.46)t/=1.5;while(t<.16)t*=2;return t};
/* pedal do MIDI: a nota que termina com ele apertado soa até ele subir */
const fimPedal=(x,e)=>{const p=x?.pd,f=e[0]+e[2];if(!p?.length)return f;let a=0,z=p.length-1;while(a<z){const h=(a+z+1)>>1;p[h][0]<=f?a=h:z=h-1}return p[a][0]<=f&&p[a][1]>f?p[a][1]:f};
const Som={ac:null,mem:new Map(),
  falta(i){return GMI[i]?!Fita.am[i]:!!GRAV[i]&&!Grav.am[i]},traz(i){return GMI[i]?Fita.carrega(i):Grav.carrega(i)},
  toca(i,m,d,dest,t,v){if(Fita.am[i])return Fita.toca(i,m,d,dest,t,v);const s=this.ac.createBufferSource(),g=this.ac.createGain();s.buffer=this.buf(i,m,d);g.gain.value=v;s.connect(g).connect(dest);const M=Grav.am[i],n=M&&GRAV[i].n.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a);s.start(M?Math.max(this.ac.currentTime,t-(M[n]?.at||0)):t)},
  async ligar(){if(!this.ac){const a=this.ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});this.out=a.createGain();const c=a.createDynamicsCompressor();c.threshold.value=-12;c.ratio.value=5;this.out.connect(c).connect(a.destination);this.rev=criaSala(a,this.out)}
    this.out.gain.cancelScheduledValues(0);this.out.gain.value=ap.vol/100;await Promise.race([this.ac.resume(),new Promise(r=>setTimeout(r,800))])},
  buf(i,m,d){if(GMI[i]){const I=INSM[i];if(I.base){m=trocaPeca(i,I.base,m);i=I.base}else if(I.ic)i=RESERVA[I.ic]||I.ic}const kit=INSM[i].kit,q=kit||i==='mar'?0:Math.max(.09,Math.round(d*50)/50),k=i+m+'_'+q;let b=this.mem.get(k);
    if(!b){if(Grav.am[i])b=Grav.buf(i,m,Math.max(.12,q));else{const a=sintese(GRAV[i]?i==='bai'?'bai':i==='sax'?'tec':i==='cel'||i==='cxm'?'mar':'pia':i,m,q);b=this.ac.createBuffer(1,a.length,SR);b.copyToChannel(a,0)}if(this.mem.size>900)this.mem.delete(this.mem.keys().next().value);this.mem.set(k,b)}return b},
  async aquecer(s,diz){const f=[...new Set(s.tr.map(x=>x.i))].filter(i=>this.falta(i));if(f.length){let ja=0;diz?.(0);await Promise.race([Promise.all(f.map(i=>this.traz(i).then(()=>diz?.(Math.round(++ja/f.length*100))))),new Promise(r=>setTimeout(r,25000))])}let t=performance.now(),n=0,tot=s.tr.reduce((a,x)=>a+x.ev.length,0);
    for(const x of s.tr)if(!Fita.am[x.i])for(const e of x.ev){n++;this.buf(x.i,e[1],duraNota(s,e,x));if(performance.now()-t>40){diz?.(Math.round(n/tot*100));await new Promise(r=>setTimeout(r));t=performance.now()}}},
  /* nota solta do editor, já com o ambiente da faixa */
  nota(i,m,d=.3,v=.8,em=0){if(!this.mao){const g=this.ac.createGain(),r=this.ac.createGain();g.connect(this.out);g.connect(r).connect(this.rev);this.mao={g,r}}const x=tela==='edi'&&Ed.x()?.i===i?Ed.x():{i};this.mao.r.gain.value=ambDe(x)[0]/100*ap.amb/100;const am=GMI[i]?.a,de=am?(this.mao[am]??=criaAmp(this.ac,am,this.mao.g)):this.mao.g;this.toca(i,m,d,de,Math.max(em,this.ac.currentTime),v)},
  bip(f,em,v=.2,d=.06,tipo='triangle'){const o=this.ac.createOscillator(),q=this.ac.createGain();o.type=tipo;o.frequency.value=f;q.gain.setValueAtTime(v,em);q.gain.exponentialRampToValueAtTime(.001,em+d);o.connect(q).connect(this.out);o.start(em);o.stop(em+d)}
};
let LENTO=1; // velocidade de escuta no editor; no jogo é sempre 1
const passo=s=>60/s.bpm/4/LENTO,dura=s=>tempoDe(s,comp(s).tot);
/* Mapa de velocidades. s.tp = [[passo, fator], ...]: daquele passo em diante a música anda a bpm × fator. passo(s) é só o do começo; quem precisa de tempo usa tempoDe e passoDe */
const _mapa=new WeakMap();
function mapa(s){let m=_mapa.get(s);if(m&&m.v===s.tp&&m.b===s.bpm&&m.l===LENTO)return m;const p=[0],t=[0],st=[passo(s)],f=[1];
  for(const[a,x]of s.tp||[]){const u=p.length-1,k=60/Math.min(600,Math.max(8,s.bpm*x))/4/LENTO;if(a<=p[u]){st[u]=k;f[u]=x;continue}t.push(t[u]+(a-p[u])*st[u]);p.push(a);st.push(k);f.push(x)}
  m={v:s.tp,b:s.bpm,l:LENTO,p,t,st,f};_mapa.set(s,m);return m}
const _acha=(l,v)=>{let a=0,z=l.length-1;while(a<z){const h=(a+z+1)>>1;l[h]<=v?a=h:z=h-1}return a};
const tempoDe=(s,p)=>{const m=mapa(s),i=_acha(m.p,p);return m.t[i]+(p-m.p[i])*m.st[i]},passoDe=(s,t)=>{const m=mapa(s),i=_acha(m.t,t);return m.p[i]+(t-m.t[i])/m.st[i]};
const fatorEm=(s,p)=>{const m=mapa(s);return m.f[_acha(m.p,p+1e-6)]},bpmEm=(s,p)=>s.bpm*fatorEm(s,p);
/* quando a velocidade muda no meio da música, a pista corre junto: cada tempo ocupa quase sempre a mesma distância,
   então as notas vêm devagar na parte lenta e disparam quando acelera. A média continua a velocidade que a pessoa escolheu. */
const rolagem=s=>{if(!s.tp?.length)return null;const m=dura(s)/comp(s).tot;return t=>.88*passoDe(s,t)*m+.12*t};
const linhas=s=>comp(s).lin.map(([p,f])=>[tempoDe(s,p),f]);
/* quanto dura uma nota; com velocidade variável, arredonda de leve para reaproveitar os sons já preparados */
const duraNota=(s,e,x)=>{const f=fimPedal(x,e),pd=f>e[0]+e[2],d=Math.min(pd?8:1e9,(tempoDe(s,f)-tempoDe(s,e[0]))*.95);return(pd||s.tp?.length)&&d>.2?1.06**Math.round(Math.log(d)/Math.log(1.06)):d};
const textoBpm=s=>{const l=mapa(s).f.map(f=>Math.round(s.bpm*f)),a=Math.min(...l),b=Math.max(...l);return a===b?String(a):'de '+a+' a '+b};
/* Compassos. s.c = [[compasso inicial, em cima, embaixo], ...]; a grade é sempre em semicolcheias, então 4/4 = 16 passos, 3/4 = 12, 6/8 = 12, 7/8 = 14 */
/* posições e durações podem ser quebradas: a menor unidade é 1/12 de semicolcheia, que cabe fusa, semifusa e tercina sem erro de arredondamento */
const Q=x=>Math.round(Math.round(x*12)/12*1000)/1000;
const DEN=[2,4,8,16],tamDe=(n,d)=>n*16/d;
function infoDe(n,d){const u=16/d,c=d>=8&&n%3===0&&n>3; // composto (6/8, 9/8, 12/8): conta de três em três
  let g=[];if(c)for(let i=0;i<n;i+=3)g.push(i*u);else if(d>=8&&n>3){let i=0;while(n-i>3){g.push(i*u);i+=2}g.push(i*u)}else if(d>=8)g=[0];else for(let i=0;i<n;i++)g.push(i*u); // 5/8 = 2+3, 7/8 = 2+2+3
  return{n,d,tam:n*u,bt:c?3*u:u,g,c}}
const _comp=new WeakMap();
function comp(s){const ch=s.bars+JSON.stringify(s.c||0);let m=_comp.get(s);if(m?.ch===ch)return m;const L=s.c?.length?s.c:[[0,4,4]],ini=[],inf=[];let t=0,k=0,I=infoDe(L[0][1],L[0][2]);
  for(let b=0;b<s.bars;b++){while(L[k]&&L[k][0]<=b){I=infoDe(L[k][1],L[k][2]);k++}ini.push(t);inf.push(I);t+=I.tam}ini.push(t);
  const lin=[];for(let b=0;b<s.bars;b++)for(let q=0;q<inf[b].tam;q+=inf[b].bt)lin.push([ini[b]+q,q===0]);lin.push([t,true]);
  m={ch,ini,inf,tot:t,lin,bar(p){let a=0,z=s.bars-1;while(a<z){const h=(a+z+1)>>1;ini[h]<=p?a=h:z=h-1}return a}};_comp.set(s,m);return m}
/* contagem antes de começar: pelo menos três batidas e pelo menos 1,2 s */
function contagem(s,b=0){const I=comp(s).inf[b],q=I.tam/I.bt,st=60/bpmEm(s,comp(s).ini[b])/4/LENTO;let n=q;while(n<3||n*I.bt*st<1.2)n+=q;return{n,bt:I.bt,tam:n*I.bt,st}}
function contaBips(c,st,t){for(let k=0;k<c.n;k++)Som.bip(k===c.n-1?1320:880,t+k*c.bt*st,.25)}
/* Toca uma música nota a nota, agendando um pouco à frente; edições entram na hora */
class Tocador{
  constructor(s,de=0,espera=0,o={}){this.s=s;this.o=o;this.tb=this.t0=Som.ac.currentTime+.12+espera-de;this.ate=de-1e-4;this.g=[];this.raw=0;this.rawAt=0;this.tm=setInterval(()=>this.agenda(),40);this.agenda()}
  faixa(i){return this.g[i]??=(()=>{const a=Som.ac,v=a.createGain(),m=a.createGain();v.connect(m).connect(Som.out);const r=a.createGain(),e=a.createGain();r.gain.value=e.gain.value=0;m.connect(r).connect(Som.rev);const am=GMI[this.s.tr[i]?.i]?.a;m.connect(e).connect((this.eco??=criaEco(a,Som.out,Som.rev)).e);return{v,m,r,e,am,en:am?criaAmp(a,am,v):v}})()}
  /* na fase, o instrumento da pessoa sobe e os outros descem; com muitos instrumentos, o fundo desce mais para não encobrir */
  nivel(v,i){if(this.o.foco===undefined)return v;const f=ap.foco/100;const G=[].concat(this.o.foco);if(G.includes(i)){const m=Math.max(.01,...G.map(k=>(this.s.tr[k]?.v??0)/100));return v/m*Math.max(m,.8*f)*(1+.5*f)/G.length**.25}const n=this.nt??=this.s.tr.filter(x=>x.ev.length).length;return v*(1-.75*f)/Math.max(1,n/6)**(f/2)}
  agenda(){const a=Som.ac,s=this.s,tot=comp(this.s).tot,L=this.o.laco;let fim=a.currentTime-this.tb+.35;if(fim<=this.ate)return;const vira=L&&fim>=L[1];if(vira)fim=L[1];if(this.eco||s.tr.length){this.faixa(0);const te=tempoEco((tempoDe(s,passoDe(s,Math.max(0,fim))+1)-Math.max(0,fim)));if(!(Math.abs((this.te??0)-te)<.004)){this.te===undefined?this.eco.d.delayTime.value=te:this.eco.d.delayTime.setTargetAtTime(te,a.currentTime,.08);this.te=te}}const p0=passoDe(s,this.ate)-.05,p1=passoDe(s,fim)+.05;
    this.s.tr.forEach((x,i)=>{const f=this.faixa(i);f.v.gain.value=x.mudo||x.calado?0:this.nivel(x.v/100,i);const[rv,ec]=ambDe(x),am=ap.amb/100,q=GMI[x.i]?.a;if(q!==f.am){f.am=q;f.en=q?criaAmp(a,q,f.v):f.v}f.r.gain.value=rv/100*am;f.e.gain.value=ec/100*am;for(const e of x.ev){if(e[0]<p0||e[0]>p1||e[0]>=tot)continue;const t=tempoDe(s,e[0]);if(t>=this.ate&&t<fim)Som.toca(x.i,e[1],duraNota(s,e,x),f.en,Math.max(a.currentTime,this.tb+t),1)}});
    if(this.o.metro?.())for(const[p,f]of comp(s).lin){const t=tempoDe(s,p);if(t>=fim||p>=tot)break;if(t>=this.ate)Som.bip(f?1500:1000,Math.max(a.currentTime,this.tb+t),.13,.04)}
    this.ate=fim;if(vira){this.tb+=L[1]-L[0];this.ate=L[0]-1e-6}}
  agora(){const a=Som.ac,c=a.currentTime,p=performance.now()/1000;if(c!==this.raw){this.raw=c;this.rawAt=p}
    let t=this.raw+(a.state==='running'?Math.min(.05,p-this.rawAt):0)-this.t0-Math.min(.3,a.outputLatency||a.baseLatency||0)-ap.sinc/1000;const L=this.o.laco;if(L&&t>=L[1]){this.t0+=L[1]-L[0];t-=L[1]-L[0]}return t}
  parar(){clearInterval(this.tm);for(const f of this.g)f?.m.disconnect();this.g=[];const e=this.eco;this.eco=null;if(e){const t=Som.ac.currentTime;e.hp.disconnect();e.e.disconnect()}}
}
