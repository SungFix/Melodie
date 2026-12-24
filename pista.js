/* Aparência e desenho da pista. Tudo que a pessoa muda está em `ap`. */
const guarda={get(k,d){try{return JSON.parse(localStorage.getItem('estrada_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('estrada_'+k,JSON.stringify(v));return true}catch{return false}}};
/* menos movimento: segue o aparelho, a não ser que a pessoa escolha aqui no jogo (guardado em 'anim') */
let CALMO=false;const menosMov=matchMedia('(prefers-reduced-motion: reduce)');
function movimento(v){if(v!==undefined)guarda.set('anim',v);else v=guarda.get('anim',null);CALMO=typeof v==='boolean'?!v:menosMov.matches;document.documentElement.classList.toggle('calmo',CALMO)}
movimento();menosMov.addEventListener('change',()=>movimento());
const PADRAO={ori:'baixo',larg:440,tam:100,forma:Array(4).fill('seta'),vel:1,incl:0,pos:0,dist:11,vao:0,opac:100,borda:2,texto:100,alt:48,
  cores:['#ff8fb0','#7cc4ff','#7fe0a8','#ffc46b'],fundo:'#1c1c1c',fundo2:'#101010',pista:'#262626',faixa:'#2b2b2b',linha:'#454545',alvo:'#8c8c8c',contorno:'#0d0d0d',letra:'#f2f2f2',estilo:Array(4).fill('relevo'),longa:Array(4).fill('capsula'),junta:Array(4).fill('circulo'),nevoa:true,pulso:true,
  grade:true,fx:true,brilho:true,julga:true,hud:{l:{},p:{}},teclas:['KeyD','KeyF','KeyJ','KeyK'],sinc:0,vol:80,amb:100,foco:60,treino:false};
const TEMAS={
  'Cinza':{},
  'Cinza total':{cores:['#f2f2f2','#b8b8b8','#b8b8b8','#f2f2f2']},
  'Ameixa':{cores:['#ffd23f','#ff6b57','#3fd0c0','#ff9ecb'],fundo:'#2b1238',fundo2:'#2b1238',pista:'#3a1a4a',faixa:'#432052',linha:'#5b2f70',alvo:'#b48fc4',contorno:'#2b1238',letra:'#fff3dc'},
  'Papel':{cores:['#1a5fd0','#d62839','#0a8f5b','#e08700'],fundo:'#f4f1ea',fundo2:'#f4f1ea',pista:'#ffffff',faixa:'#f0ece2',linha:'#d5cfc0',alvo:'#8b8576',contorno:'#1d1b18',letra:'#1d1b18'},
  'Asfalto':{cores:['#ffffff','#ffcc00','#ffcc00','#ffffff'],fundo:'#4d7a3a',fundo2:'#2f5426',pista:'#3b3d42',faixa:'#3b3d42',linha:'#d9d9d9',alvo:'#a9abb0',contorno:'#17181a',letra:'#ffffff'},
  'Fundo do mar':{cores:['#ffe08a','#ff8f70','#8df0d2','#d7f3ff'],fundo:'#0b5c78',fundo2:'#052b45',pista:'#073f5c',faixa:'#0a4a69',linha:'#1c6f8d',alvo:'#7cc5d8',contorno:'#04243a',letra:'#eafaff'},
  'Sorvete':{cores:['#f0527f','#7b5bd6','#1b9e8c','#ef8b1d'],fundo:'#ffd9e4',fundo2:'#d5efe8',pista:'#fff8f2',faixa:'#fdeef1',linha:'#f0c9d4',alvo:'#c48fa3',contorno:'#5a2440',letra:'#5a2440'},
  'Preto e branco':{cores:['#ffffff','#bdbdbd','#bdbdbd','#ffffff'],fundo:'#000000',fundo2:'#000000',pista:'#0e0e0e',faixa:'#171717',linha:'#333333',alvo:'#777777',contorno:'#000000',letra:'#ffffff'}};
const FAIXAS={larg:[200,1000],tam:[50,160],vel:[.5,2.5],incl:[0,100],pos:[-100,100],dist:[3,40],vao:[0,40],opac:[0,100],borda:[0,12],texto:[50,180],alt:[10,90],sinc:[-200,300],vol:[0,100],amb:[0,200],foco:[0,100]};
const OPC={ori:['baixo','cima','esq','dir']};
const INFOS={musica:'Música',pontos:'Pontos',mult:'Multiplicador',energia:'Energia',sequencia:'Sequência',tempo:'Tempo',andamento:'Andamento',precisao:'Precisão',erros:'Erros',prox:'Próxima seta'};
const FORMAS={seta:'Seta',seta2:'Seta cheia',setaclas:'Seta clássica',setafina:'Seta fina',setared:'Seta redonda',setacurta:'Seta curta',setalonga:'Seta longa',setalarga:'Seta larga',setafiada:'Seta afiada',setacurva:'Seta curvada',setatraco:'Seta de traço',setalanca:'Lança',
  setadupla:'Seta de duas pontas',setabarra:'Seta com base',setacauda:'Seta com cauda',setapart:'Seta partida',setapixel:'Seta pixel',setaveloz:'Seta veloz',divisa:'Divisa',dupla:'Divisa dupla',tripla:'Divisa tripla',triangulo:'Triângulo',dardo:'Dardo',placa:'Placa',cunha:'Cunha',semicirculo:'Semicírculo',gota:'Gota',
  disco:'Disco com seta',botao:'Botão com seta',losaseta:'Losango com seta',hexaseta:'Hexágono com seta',circulo:'Círculo',losango:'Losango',quadrado:'Quadrado',hexagono:'Hexágono',barra:'Barra',cruz:'Cruz',rosca:'Rosca',estrela:'Estrela',coracao:'Coração',raio:'Raio',gema:'Gema',
  vinil:'Vinil',musica:'Nota musical',colcheias:'Colcheias',sustenido:'Sustenido',equaliza:'Equalizador',palheta:'Palheta'};
const LONGAS={capsula:'Cápsula',fita:'Fita',linha:'Linha',trilho:'Trilho',blocos:'Blocos',divisas:'Divisas',contas:'Contas',eco:'Repetida',onda:'Onda',feixe:'Feixe de luz',corrente:'Corrente',zigzag:'Zigue-zague',tubo:'Tubo',tracejado:'Tracejado',som:'Onda sonora'};
const JUNTAS={circulo:'Círculo',anel:'Anel duplo',orbita:'Órbita',moldura:'Moldura',losango:'Losango',hexagono:'Hexágono',estouro:'Estouro',pingente:'Pingente',bolha:'Bolha',braco:'Braço',estrela:'Estrela',coracao:'Coração',flor:'Flor',mira:'Mira',vinil:'Vinil',simples:'Sem moldura'};
const ESTILOS={relevo:'Com relevo',brilho:'Brilhante',lisa:'Lisa',vazada:'Vazada',neon:'Neon',metal:'Metal',vidro:'Vidro',listras:'Listras',pontos:'Pontos',adesivo:'Adesivo'};
function limpaAp(o){const r=structuredClone(PADRAO),hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);if(!o||typeof o!=='object')return r;
  for(const k in r){const v=o[k],d=PADRAO[k];if(FAIXAS[k]){if(Number.isFinite(v))r[k]=Math.min(FAIXAS[k][1],Math.max(FAIXAS[k][0],v))}
    else if(OPC[k]){if(OPC[k].includes(v))r[k]=v}else if(typeof d==='boolean'){if(typeof v==='boolean')r[k]=v}
    else if(k==='cores'){if(Array.isArray(v)&&v.length===4&&v.every(hex))r[k]=[...v]}
    else if(k==='hud'){for(const t of['l','p'])for(const p in INFOS){const c=v?.[t]?.[p];if(Array.isArray(c)&&c.length===4&&c.every(Number.isFinite))r.hud[t][p]=[Math.min(1,Math.max(0,c[0])),Math.min(1,Math.max(0,c[1])),Math.min(2.5,Math.max(.5,c[2])),c[3]?1:0]}
      if(!v&&o.placar==='off')for(const t of['l','p'])for(const p in INFOS)r.hud[t][p]=[.5,.5,1,0]}
    else if(k==='forma'||k==='estilo'||k==='longa'||k==='junta'){const T=k==='forma'?FORMAS:k==='longa'?LONGAS:k==='junta'?JUNTAS:ESTILOS,w=typeof v==='string'?Array(4).fill(v):v;if(Array.isArray(w)&&w.length===4)r[k]=w.map((x,i)=>typeof x==='string'&&Object.hasOwn(T,x)?x:d[i])}
    else if(k==='teclas'){if(Array.isArray(v)&&v.length===4&&v.every(x=>typeof x==='string'&&x.length<20))r[k]=[...v]}
    else if(hex(v))r[k]=v}
  return r}
let ap=(()=>{const o=guarda.get('ap',null),v=TEMAS.Ameixa;
  if(o&&!('estilo'in o)&&Object.keys(v).every(k=>String(o[k])===String(v[k]))){for(const k in v)delete o[k];if(!o.borda)delete o.borda} // quem usava as cores antigas de fábrica passa para o cinza
  return limpaAp(o)})();

/* Formatos das notas: caminhos em medida unitária, já virados para cada direção. As pontas são arredondadas por igual. */
const _cam=new Map();
function caminho(tipo,l,vert=true){const vira=tipo.startsWith('seta')||['divisa','dupla','tripla','triangulo','dardo','placa','cunha','semicirculo','gota'].includes(tipo),ch=tipo+(vira?l:tipo==='barra'?+vert:'');let p=_cam.get(ch);if(p)return p;p=new Path2D();
  const poli=(P,r)=>{if(vira)P=P.map(([x,y])=>[[-x,-y],[-y,x],[y,-x],[x,y]][l]);const n=P.length,q=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];p.moveTo(...q(P[n-1],P[0]));for(let i=0;i<n;i++){const A=P[(i+n-1)%n],V=P[i],Z=P[(i+1)%n],d1=Math.hypot(A[0]-V[0],A[1]-V[1]),d2=Math.hypot(Z[0]-V[0],Z[1]-V[1]),co=((A[0]-V[0])*(Z[0]-V[0])+(A[1]-V[1])*(Z[1]-V[1]))/d1/d2;p.arcTo(...V,...q(V,Z),Math.min(r,Math.min(d1,d2)*.49*Math.sqrt((1-co)/(1+co))))}p.closePath()};
  const roda=(n,f)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU-Math.PI/2,R=f(i);return[Math.cos(a)*R,Math.sin(a)*R]});
  if(tipo==='seta')poli([[.52,0],[.02,-.5],[.02,-.21],[-.46,-.21],[-.46,.21],[.02,.21],[.02,.5]],.045);
  else if(tipo==='seta2')poli([[.54,0],[.02,-.54],[.02,-.27],[-.44,-.27],[-.44,.27],[.02,.27],[.02,.54]],.11);
  else if(tipo==='setaclas')poli([[.57,0],[.05,-.52],[-.17,-.3],[-.02,-.15],[-.5,-.15],[-.5,.15],[-.02,.15],[-.17,.3],[.05,.52]],.04);
  else if(tipo==='setafina')poli([[.56,0],[.12,-.4],[.12,-.11],[-.52,-.11],[-.52,.11],[.12,.11],[.12,.4]],.03);
  else if(tipo==='setared')poli([[.58,0],[.0,-.55],[-.02,-.2],[-.5,-.2],[-.5,.2],[-.02,.2],[.0,.55]],.18);
  else if(tipo==='setacurta')poli([[.52,0],[-.1,-.56],[-.1,-.25],[-.42,-.25],[-.42,.25],[-.1,.25],[-.1,.56]],.05);
  else if(tipo==='setalonga')poli([[.6,0],[.24,-.36],[.24,-.17],[-.58,-.17],[-.58,.17],[.24,.17],[.24,.36]],.045);
  else if(tipo==='setafiada')poli([[.6,0],[-.2,-.54],[-.02,-.17],[-.5,-.17],[-.5,.17],[-.02,.17],[-.2,.54]],.025);
  else if(tipo==='setacauda')poli([[.56,0],[.1,-.46],[.1,-.18],[-.36,-.18],[-.54,-.36],[-.54,-.06],[-.46,0],[-.54,.06],[-.54,.36],[-.36,.18],[.1,.18],[.1,.46]],.035);
  else if(tipo==='setapart'){poli([[.57,0],[.05,-.52],[.05,.52]],.06);poli([[-.1,-.2],[-.3,-.2],[-.3,.2],[-.1,.2]],.04);poli([[-.42,-.2],[-.54,-.2],[-.54,.2],[-.42,.2]],.03)}
  else if(tipo==='setapixel'){const u=.125,m=[[4.4,-.5],[3.4,-.5],[3.4,-1.5],[2.4,-1.5],[2.4,-2.5],[1.4,-2.5],[1.4,-3.5],[-.6,-3.5],[-.6,-1.5],[-3.9,-1.5]];poli([...m,...m.map(([x,y])=>[x,-y]).reverse()].map(([x,y])=>[x*u,y*u]),.004)}
  else if(tipo==='divisa')poli([[-.38,-.5],[.04,-.5],[.5,0],[.04,.5],[-.38,.5],[.06,0]],.05);
  else if(tipo==='triangulo')poli([[.56,0],[-.36,-.54],[-.36,.54]],.1);
  else if(tipo==='dupla'){poli([[-.54,-.44],[-.24,-.44],[.08,0],[-.24,.44],[-.54,.44],[-.22,0]],.04);poli([[-.06,-.44],[.24,-.44],[.56,0],[.24,.44],[-.06,.44],[.26,0]],.04)}
  else if(tipo==='dardo')poli([[.58,0],[-.46,-.5],[-.2,0],[-.46,.5]],.05);
  else if(tipo==='placa')poli([[.56,0],[.18,-.46],[-.48,-.46],[-.48,.46],[.18,.46]],.08);
  else if(tipo==='setaveloz'){poli([[.59,0],[.06,-.54],[-.12,-.36],[.02,0],[-.12,.36],[.06,.54]],.045);for(const[x,y]of[[-.36,-.24],[-.58,0],[-.36,.24]])poli([[x,y-.075],[-.1+(y?0:.05),y-.075],[-.1+(y?0:.05),y+.075],[x,y+.075]],.07)}
  else if(tipo==='setalarga')poli([[.57,0],[.08,-.55],[.08,-.35],[-.48,-.35],[-.48,.35],[.08,.35],[.08,.55]],.05);
  else if(tipo==='setatraco')poli([[.58,0],[.13,-.45],[-.02,-.3],[.17,-.105],[-.54,-.105],[-.54,.105],[.17,.105],[-.02,.3],[.13,.45]],.03);
  else if(tipo==='setalanca')poli([[.62,0],[.14,-.38],[-.12,-.13],[-.56,-.13],[-.56,.13],[-.12,.13],[.14,.38]],.03);
  else if(tipo==='setadupla')poli([[.59,0],[.17,-.45],[.17,-.17],[-.13,-.47],[-.13,-.16],[-.54,-.16],[-.54,.16],[-.13,.16],[-.13,.47],[.17,.17],[.17,.45]],.035);
  else if(tipo==='setabarra')poli([[.57,0],[.1,-.49],[.1,-.18],[-.28,-.18],[-.28,-.42],[-.5,-.42],[-.5,.42],[-.28,.42],[-.28,.18],[.1,.18],[.1,.49]],.045);
  else if(tipo==='tripla')for(const o of[-.37,-.01,.35])poli([[o-.2,-.42],[o,-.42],[o+.22,0],[o,.42],[o-.2,.42],[o+.02,0]],.03);
  else if(tipo==='cunha')poli([[.46,-.2],[.46,.2],[-.42,.53],[-.42,-.53]],.08);
  else if(tipo==='colcheias')p.addPath(new Path2D('M-.31-.42L.46-.55L.46 .22C.46 .36 .33 .46 .19 .46C.05 .46-.04 .38-.04 .27C-.04 .15 .11 .06 .3 .09L.3-.27L-.15-.19L-.15 .33C-.15 .47-.28 .57-.42 .57C-.55 .57-.63 .49-.63 .38C-.63 .26-.49 .17-.31 .2Z'));
  else if(tipo==='sustenido'){const a=.1,b=.3,c=.075,d=.27,V=.56,H=.52;poli([[-b,-V],[-a,-V],[-a,-d],[a,-d],[a,-V],[b,-V],[b,-d],[H,-d],[H,-c],[b,-c],[b,c],[H,c],[H,d],[b,d],[b,V],[a,V],[a,d],[-a,d],[-a,V],[-b,V],[-b,d],[-H,d],[-H,c],[-b,c],[-b,-c],[-H,-c],[-H,-d],[-b,-d]],.025);poli([[-a,-c],[-a,c],[a,c],[a,-c]],.01)}
  else if(tipo==='equaliza')[.52,1.02,.76,.4].forEach((h,i)=>p.roundRect(-.57+i*.305,.5-h,.225,h,.1));
  else if(tipo==='gota'||tipo==='setacurva'||tipo==='semicirculo'){const m=[[-1,0,0,-1],[0,1,-1,0],[0,-1,1,0],[1,0,0,1]][l];p.addPath(new Path2D({gota:'M.56 0C.32-.2 .06-.44-.14-.44C-.38-.44-.54-.24-.54 0C-.54 .24-.38 .44-.14 .44C.06 .44 .32 .2 .56 0Z',setacurva:'M.6 0C.32-.1 .13-.28 .05-.56C-.03-.4-.04-.29 0-.17C-.18-.16-.36-.19-.53-.26C-.47-.09-.47 .09-.53 .26C-.36 .19-.18 .16 0 .17C-.04 .29-.03 .4 .05 .56C.13 .28 .32 .1 .6 0Z',semicirculo:'M-.32-.52L-.04-.52C.27-.52 .5-.29 .5 0C.5 .29 .27 .52-.04 .52L-.32 .52C-.38 .52-.42 .48-.42 .42L-.42-.42C-.42-.48-.38-.52-.32-.52Z'}[tipo]),new DOMMatrix([...m,0,0]))}
  else if(tipo==='cruz'){const w=.19,f=.5;poli([[-w,-f],[w,-f],[w,-w],[f,-w],[f,w],[w,w],[w,f],[-w,f],[-w,w],[-f,w],[-f,-w],[-w,-w]],.06)}
  else if(tipo==='gema')poli([[-.3,-.42],[.3,-.42],[.55,-.12],[0,.54],[-.55,-.12]],.04);
  else if(['circulo','disco','vinil','rosca'].includes(tipo))p.arc(0,0,.47,0,TAU);
  else if(['quadrado','botao'].includes(tipo))p.roundRect(-.43,-.43,.86,.86,.15);
  else if(tipo==='losango'||tipo==='losaseta')poli([[0,-.55],[.55,0],[0,.55],[-.55,0]],.07);
  else if(tipo==='hexagono'||tipo==='hexaseta')poli(roda(6,()=>.52),.07);
  else if(tipo==='barra')vert?p.roundRect(-.62,-.18,1.24,.36,.18):p.roundRect(-.18,-.62,.36,1.24,.18);
  else if(tipo==='estrela')poli(roda(10,i=>i%2?.27:.57).map(([x,y])=>[x,y+.03]),.045);
  else if(tipo==='flor'){for(let i=0;i<120;i++){const a=i/120*TAU,R=.43+.085*Math.cos(a*6);p.lineTo(Math.cos(a)*R,Math.sin(a)*R)}p.closePath()}
  else if(tipo==='raio')poli([[.17,-.56],[-.36,.09],[-.05,.09],[-.17,.56],[.36,-.12],[.06,-.12]],.035);
  else p.addPath(new Path2D({coracao:'M0 .48C-.3 .27-.53 .06-.53-.17C-.53-.35-.4-.46-.26-.46C-.14-.46-.05-.4 0-.3C.05-.4 .14-.46 .26-.46C.4-.46 .53-.35 .53-.17C.53 .06 .3 .27 0 .48Z',palheta:'M0 .52C-.17 .52-.48-.04-.48-.24C-.48-.42-.22-.47 0-.47C.22-.47 .48-.42 .48-.24C.48-.04 .17 .52 0 .52Z',musica:'M-.03-.5L.1-.5C.12-.28 .42-.24 .34 .12C.29-.02 .22-.07 .11-.09L.11 .27C.11 .42-.04 .52-.2 .52C-.34 .52-.42 .43-.4 .32C-.38 .19-.2 .11-.03 .15Z'}[tipo]));
  _cam.set(ch,p);return p}
function forma(g,tipo,l,x,y,s,cor,borda,lw,vert=true){const p=caminho(tipo,l,vert);g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';if(borda){g.lineWidth=lw;g.strokeStyle=borda;g.stroke(p)}if(cor){g.fillStyle=cor;g.fill(p)}g.restore()}

const mistura=(c,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
/* o que vai dentro da peça: a seta do disco e do botão, e os sulcos do vinil */
function miolo(g,tipo,l,cor,clara){
  if(['disco','botao','losaseta','hexaseta'].includes(tipo)){g.save();const k=tipo==='losaseta'?.47:.56;g.scale(k,k);g.fillStyle=cor;g.fill(caminho('seta',l));g.restore()}
  else if(tipo==='rosca'){g.fillStyle=cor;g.beginPath();g.arc(0,0,.2,0,TAU);g.fill()}
  else if(tipo==='gema'){g.strokeStyle=cor;g.lineWidth=.035;const o=g.globalAlpha;g.globalAlpha=o*.6;g.beginPath();for(const P of[[[-.5,-.12],[.5,-.12]],[[-.27,-.4],[-.18,-.12],[0,.46],[.18,-.12],[.27,-.4]],[[-.18,-.12],[0,-.4],[.18,-.12]]])P.forEach((z,i)=>i?g.lineTo(...z):g.moveTo(...z));g.stroke();g.globalAlpha=o}
  else if(tipo==='vinil'){g.strokeStyle=cor;g.lineWidth=.018;const o=g.globalAlpha;g.globalAlpha=o*.55;for(const r of[.385,.325,.265]){g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}g.globalAlpha=o;g.fillStyle=clara;g.beginPath();g.arc(0,0,.175,0,TAU);g.fill();g.fillStyle=cor;g.beginPath();g.arc(0,0,.05,0,TAU);g.fill()}}
/* a borda de dentro é o traço do próprio caminho recortado por ele, então tem a mesma grossura em volta toda */
function nota(g,a,l,x,y,s,vert=true){const c=a.cores[l],t=a.forma[l],e=a.estilo[l],p=caminho(t,l,vert),B=k=>mistura(c,'#ffffff',k),E=k=>mistura(c,'#000000',k),ct=a.contorno;
  const deg=(...q)=>{const d=g.createLinearGradient(0,-.5,0,.5);q.forEach(([o,k])=>d.addColorStop(o,k));return d},risca=(k,w)=>{g.lineWidth=w;g.strokeStyle=k;g.stroke(p)},dentro=f=>{g.save();g.clip(p);f();g.restore()};
  g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
  if(e==='neon'){const o=g.globalAlpha;g.globalAlpha=o*.12;risca(c,.4);g.globalAlpha=o*.2;risca(c,.27);g.globalAlpha=o;g.fillStyle=mistura(ct,c,.16);g.fill(p);risca(c,.115);risca(B(.75),.04);miolo(g,t,l,B(.45),c)}
  else if(e==='vazada'){risca(ct,.17);g.fillStyle=mistura(ct,c,.14);g.fill(p);dentro(()=>risca(c,.24));miolo(g,t,l,c,mistura(ct,c,.45))}
  else if(e==='adesivo'){risca(ct,.3);risca('#ffffff',.22);g.fillStyle=deg([0,B(.22)],[1,c]);g.fill(p);dentro(()=>risca(E(.14),.05));miolo(g,t,l,ct,B(.6))}
  else{risca(ct,.17);
    if(e==='metal'){g.fillStyle=deg([0,B(.85)],[.2,B(.4)],[.44,E(.22)],[.5,B(.72)],[.72,c],[1,E(.42)]);g.fill(p);dentro(()=>risca(deg([0,'#ffffff'],[.45,B(.15)],[1,E(.5)]),.09))}
    else if(e==='vidro'){g.fillStyle=deg([0,mistura(ct,c,.62)],[.6,mistura(ct,c,.34)],[1,mistura(ct,c,.7)]);g.fill(p);dentro(()=>{risca(B(.3),.1);g.fillStyle=deg([0,'#ffffffb0'],[.42,'#ffffff18'],[1,'#ffffff00']);g.beginPath();g.ellipse(-.1,-.32,.42,.24,-.35,0,TAU);g.fill()})}
    else if(e==='listras'){g.fillStyle=c;g.fill(p);dentro(()=>{g.strokeStyle=B(.55);g.lineWidth=.12;g.beginPath();for(let k=-1.2;k<1.3;k+=.27){g.moveTo(k-.7,.7);g.lineTo(k+.7,-.7)}g.stroke();risca(E(.22),.09)})}
    else if(e==='pontos'){g.fillStyle=deg([0,B(.28)],[1,c]);g.fill(p);dentro(()=>{g.fillStyle=E(.3);for(let i=0;i<9;i++)for(let k=0;k<9;k++){const yy=-.6+i*.15,xx=-.66+k*.165+(i%2)*.082,R=.012+.062*Math.max(0,(yy+.5)/1.05);g.beginPath();g.arc(xx,yy,R,0,TAU);g.fill()}risca(B(.4),.08)})}
    else if(e==='lisa'){g.fillStyle=c;g.fill(p)}
    else if(e==='relevo'){g.fillStyle=deg([0,B(.3)],[.55,c],[1,E(.1)]);g.fill(p);dentro(()=>risca(deg([0,B(.72)],[.5,B(.12)],[1,E(.34)]),.15))}
    else{g.fillStyle=deg([0,E(.2)],[.5,c],[1,B(.4)]);g.fill(p);dentro(()=>{risca(E(.32),.07);g.fillStyle=deg([0,'#ffffffd9'],[.48,'#ffffff30'],[.5,'#ffffff30'],[1,'#ffffff30']);g.beginPath();g.ellipse(0,-.38,.62,.4,0,0,TAU);g.fill()})}
    miolo(g,t,l,ct,B(.6))}
  g.restore()}
/* a peça parada onde se acerta a nota */
function alvo(g,a,l,x,y,s,on,vert){const p=caminho(a.forma[l],l,vert),c=a.cores[l];g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.fillStyle=on?mistura(c,'#ffffff',.25):mistura(a.pista,a.fundo,.35);g.fill(p);g.save();g.clip(p);g.lineWidth=on?.13:.09;g.strokeStyle=on?a.letra:a.alvo;g.stroke(p);g.restore();miolo(g,a.forma[l],l,on?a.contorno:a.alvo,on?mistura(c,'#ffffff',.7):mistura(a.pista,a.alvo,.4));g.restore()}
function geo(r,a){const v=a.ori==='baixo'||a.ori==='cima',Lm=v?r.h:r.w,C=v?r.w:r.h,w=Math.min(C,a.larg*(r.k||1)),lw=w/4,s=lw*.74*a.tam/100,mg=Math.max(s*.6,Lm*a.dist/100),L=Lm-mg,k=a.incl/100*2.4,tr=a.tras||.12,cc=(v?r.x:r.y)+C/2+a.pos/100*(C-w)/2;
  const P=(u,d)=>{const f=1/(1+k*Math.max(d/L,-tr)),A=k?L*(1-f)/(1-1/(1+k)):d,c=cc+u*f;return a.ori==='baixo'?[c,r.y+r.h-mg-A,f]:a.ori==='cima'?[c,r.y+mg+A,f]:a.ori==='esq'?[r.x+mg+A,c,f]:[r.x+r.w-mg-A,c,f]};
  return{v,lw,s,mg,L,k,cc,w,P,vel:L/(1.55/a.vel),atras:k?-tr*L:-mg-2,seta:(x,y)=>Math.max(0,Math.min(3,Math.floor(((v?x:y)-cc)/lw+2)))}}

/* e = {t, lin (linhas do compasso, em segundos), notas, baixo[4], toque[4], fx[], juiz, combo, conta} */
/* Nota comprida: uma cápsula que envolve a peça e vai até o fim da nota. A largura vem do formato e o acabamento é o mesmo da peça,
   então serve para qualquer skin, virada para qualquer lado. */
const LARG={barra:.7,quadrado:.58,botao:.58,losango:.6,estrela:.6,seta:.59,seta2:.61,hexagono:.59,triangulo:.61};
/* outros desenhos para a nota comprida. Todos saem de trás da peça, são mais estreitos que ela e terminam no ponto certo do fim.
   O que se repete (blocos, contas...) é contado a partir do fim, para correr junto com a pista em vez de tremer. */
/* contorno do lado de onde o rastro sai: para cada coluna da peça, até onde ela vai. Assim o rastro começa rente à borda
   e não aparece nos vãos das peças abertas, como a divisa */
const _perfil=new Map();
function perfil(t,l,vert,sg){const k=t+l+vert+sg;let v=_perfil.get(k);if(v)return v;const g=document.createElement('canvas').getContext('2d'),c=caminho(t,l,vert),N=24;v=[];
  for(let i=0;i<=N;i++){const x=(i/N-.5)*1.2;let y=null;for(let j=60;j>0;j--){const q=j/60*.7*sg;if(vert?g.isPointInPath(c,x,q):g.isPointInPath(c,q,x)){y=j/60*.7;break}}v.push([x,y])}
  const tem=v.filter(z=>z[1]!==null);for(const z of v)if(z[1]===null)z[1]=tem.length?tem.reduce((a,b)=>Math.abs(b[0]-z[0])<Math.abs(a[0]-z[0])?b:a)[1]:0;_perfil.set(k,v);return v}
function rastro(g,a,l,P,u,d1,d2,s,lw,segura,pn,real){const c=a.cores[l],ct=a.contorno,t=a.longa[l],W=Math.min(s*(LARG[a.forma[l]]||.57),lw*.45),cl=mistura(c,'#ffffff',segura?.6:.4),cor=segura?mistura(c,'#ffffff',.22):mistura(c,a.pista,.12),al=g.globalAlpha;
  const faixa=(w,e1,e2,f,k)=>{const h=w*(k===undefined?1:k),fim=Math.max(e1,e2-h),p=P(u,e1),q=P(u,fim),z=P(u,fim+1),an=Math.atan2(z[1]-q[1],z[0]-q[0]),n=(o,d,m)=>{const x=P(u+m*d,o);return x};if(e2-e1<1)return;g.beginPath();g.moveTo(...n(e1,w,-1));g.lineTo(...n(fim,w,-1));g.arc(q[0],q[1],w*q[2],an-Math.PI/2,an+Math.PI/2,!1);g.lineTo(...n(e1,w,1));g.closePath();g.fillStyle=f;g.fill();return[p,q]};
  const sobe=(passo,sobra,f)=>{const m=real-sobra;for(let k=Math.max(0,Math.ceil((m-d2-passo)/passo));;k++){const d=m-k*passo;if(d<d1+s*.42)break;if(d<=d2+passo)f(d,k)}};
  const luz=(x,y)=>{const p=P(u,d1),q=P(u,Math.max(d2,d1+1)),z=g.createLinearGradient(p[0],p[1],q[0],q[1]);z.addColorStop(0,x);z.addColorStop(1,y);return z};
  g.save();{const p=P(u,d1),q=P(u,d1+s),vt=a.ori==='baixo'||a.ori==='cima',i=vt?1:0,sg=Math.sign(q[i]-p[i])||-1,z=s*p[2],V=perfil(a.forma[l],l,vt,sg),pt=(x,y)=>vt?[p[0]+x,p[1]+y*sg]:[p[0]+y*sg,p[1]+x],F=4000;
    g.beginPath();g.lineTo(...pt(-F,F));g.lineTo(...pt(-F,V[0][1]*z));for(const[x,y]of V)g.lineTo(...pt(x*z,(y-.03)*z));g.lineTo(...pt(F,V.at(-1)[1]*z));g.lineTo(...pt(F,F));g.closePath();g.clip()}
  g.lineJoin=g.lineCap='round';
  if(t==='fita'){const w=Math.min(W*.5,s*.2);faixa(w+s*.045,d1,d2+s*.045,ct);faixa(w,d1,d2,cor);faixa(w*.3,d1,d2-w*.7,cl)}
  else if(t==='linha'){const w=s*.055,r=s*.13;faixa(w+s*.04,d1,d2-r,ct);faixa(w,d1,d2-r,cor);const q=P(u,Math.max(d1,d2-r));for(const[k,f]of[[r+s*.04,ct],[r,cl]]){g.beginPath();g.arc(q[0],q[1],k*q[2],0,TAU);g.fillStyle=f;g.fill()}}
  else if(t==='trilho'){const w=W*.62,L=(x,y,k,f)=>{const p=P(x[0],x[1]),q=P(y[0],y[1]);g.strokeStyle=f;g.lineWidth=k*(p[2]+q[2])/2;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()},e=Math.max(d1,d2-s*.05);
    for(const[k,f]of[[s*.15,ct],[s*.075,cor]]){sobe(s*.42,s*.05,d=>d<=e+.5&&L([u-w,d],[u+w,d],k*.8,f));for(const m of[-1,1])L([u+m*w,d1],[u+m*w,e],k,f)}}
  else if(t==='blocos'){const w=Math.min(W*.72,s*.3),h=s*.3;sobe(s*.4,h,d=>{for(const[o,f]of[[s*.045,ct],[0,cor],[-w*.45,cl]]){const A=P(u-w-o,d-o),B=P(u+w+o,d-o),C=P(u+w+o,d+h+o),D=P(u-w-o,d+h+o);if(o<-1&&h+2*o<2)continue;g.fillStyle=f;g.strokeStyle=f;g.lineWidth=s*.07*A[2];g.beginPath();for(const z of[A,B,C,D])g.lineTo(z[0],z[1]);g.closePath();g.fill();if(o>=0)g.stroke()}})}
  else if(t==='divisas'){const w=Math.min(W*.8,s*.34),h=s*.2;sobe(s*.34,h*.6,(d,k)=>{const A=P(u-w,d+h*.5),B=P(u,d-h*.5),C=P(u+w,d+h*.5);for(const[z,f]of[[s*.2,ct],[s*.11,k%2?cor:cl]]){g.strokeStyle=f;g.lineWidth=z*B[2];g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(C[0],C[1]);g.stroke()}})}
  else if(t==='contas'){const r=Math.min(W*.42,s*.17);faixa(s*.03,d1,d2-r,ct);sobe(r*2.5,r,(d,k)=>{const q=P(u,d),R=(k%2?r*.62:r)*q[2];for(const[z,f]of[[R+s*.045*q[2],ct],[R,k%2?cl:cor]]){g.beginPath();g.arc(q[0],q[1],z,0,TAU);g.fillStyle=f;g.fill()}})}
  else if(t==='eco'){const z=s*(a.forma[l]==='barra'?.6:.5);faixa(s*.035,d1,d2-z*.5,mistura(c,a.pista,.55));sobe(s*.52,z*.5,d=>{const q=P(u,d);nota(g,a,l,q[0],q[1],z*q[2],a.ori==='baixo'||a.ori==='cima')})}
  else if(t==='onda'){const w=Math.min(W*.6,s*.26),e=Math.max(d1+1,d2-s*.05),n=Math.max(8,Math.min(160,Math.ceil((e-d1)/(s*.06)))),pts=[];for(let i=0;i<=n;i++){const d=d1+(e-d1)*i/n,k=Math.min(1,(d-d1)/(s*.5));pts.push(P(u+Math.sin((real-d)/(s*.19))*w*k,d))}for(const[z,f]of[[s*.2,ct],[s*.12,cor],[s*.035,cl]]){g.strokeStyle=f;g.lineWidth=z*(pts[0][2]+pts[n][2])/2;g.beginPath();for(const q of pts)g.lineTo(q[0],q[1]);g.stroke()}}
  else if(t==='corrente'){const h=s*.17;sobe(h*1.5,h,(d,k)=>{const q=P(u,d),z=P(u,d+1),an=Math.atan2(z[1]-q[1],z[0]-q[0]),w=k%2?s*.035:s*.13;for(const[x,f]of[[s*.13,ct],[s*.06,k%2?cl:cor]]){g.beginPath();g.ellipse(q[0],q[1],h*q[2],w*q[2],an,0,TAU);g.strokeStyle=f;g.lineWidth=x*q[2];g.stroke()}})}
  else if(t==='zigzag'){const w=Math.min(W*.6,s*.24),h=s*.26,e=Math.max(d1+1,d2),pts=[P(u,e)];for(let k=0;;k++){const d=real-h*.5-k*h;if(d>e)continue;if(d<d1)break;pts.push(P(u+(k%2?w:-w),d))}pts.push(P(u,d1));for(const[z,f]of[[s*.2,ct],[s*.12,cor],[s*.035,cl]]){g.strokeStyle=f;g.lineJoin='miter';g.lineWidth=z*(pts[0][2]+pts.at(-1)[2])/2;g.beginPath();for(const q of pts)g.lineTo(q[0],q[1]);g.stroke()}}
  else if(t==='tubo'){const w=Math.min(W*.62,s*.25);faixa(w+s*.045,d1,d2+s*.045,ct);faixa(w,d1,d2,cor);faixa(w*.68,d1,d2-w*.32,mistura(a.pista,ct,.5));faixa(w*.34,d1,d2-w*.66,luz(c+'c0',c+'20'))}
  else if(t==='som'){/* barrinhas como as de um som gravado; o tamanho de cada uma vem da posição dela, então não muda enquanto corre */
    const B=[.35,.7,1,.55,.85,.4,.95,.6,.3,.8,.5,.9];sobe(s*.15,s*.06,(d,k)=>{const w=W*.86*B[k%12],A=P(u-w,d),C=P(u+w,d);for(const[z,f]of[[s*.135,ct],[s*.07,k%3?cor:cl]]){g.strokeStyle=f;g.lineWidth=z*A[2];g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(C[0],C[1]);g.stroke()}})}
  else if(t==='tracejado'){const h=s*.24;sobe(s*.42,h,d=>{const A=P(u,Math.max(d,d1)),B=P(u,Math.min(d+h*.8,d2));for(const[z,f]of[[s*.27,ct],[s*.18,cor],[s*.05,cl]]){g.strokeStyle=f;g.lineWidth=z*A[2];g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke()}})}
  else{const k=segura&&!CALMO?1+.08*Math.sin(pn/60):1;faixa(W*.95*k,d1,d2,luz(c+(segura?'88':'60'),c+'10'));faixa(W*.5*k,d1,d2,luz(c+'c8',c+'30'));faixa(W*.16,d1,d2,luz('#ffffff',c+'90'));const q=P(u,d2),w=W*.6;const A=P(u-w,d2),B=P(u+w,d2);g.strokeStyle=cl;g.lineWidth=s*.07*q[2];g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke()}
  g.restore();g.globalAlpha=al}
function comprida(g,a,l,P,u,d1,d2,s,lw,segura,pn,real=d2){if(a.longa[l]!=='capsula')return rastro(g,a,l,P,u,d1,d2,s,lw,segura,pn,real);const w=Math.min(s*(LARG[a.forma[l]]||.57),lw*.485),df=Math.max(d1,d2-w*.55),p=P(u,d1),q=P(u,df),far=P(u,Math.max(df,d1+1)),an=Math.atan2(far[1]-p[1],far[0]-p[0]),c=a.cores[l],e=a.estilo[l],ct=a.contorno;
  const cap=k=>{const x=new Path2D(),r1=(w-k)*p[2],r2=(w-k)*q[2];if(r2<=0||r1<=0)return x;x.arc(p[0],p[1],r1,an+Math.PI/2,an+Math.PI*1.5);x.arc(q[0],q[1],r2,an-Math.PI/2,an+Math.PI/2);x.closePath();return x};
  const deg=(m,f)=>{const z=g.createLinearGradient(p[0],p[1],q[0]+Math.cos(an),q[1]+Math.sin(an));z.addColorStop(0,m);z.addColorStop(1,f);return z},tr=(x,k,cor)=>{g.lineWidth=k*s*p[2];g.strokeStyle=cor;g.stroke(x)},fd=mistura(a.pista,ct,.35),on=segura?.24+(CALMO?0:.05*Math.sin(pn/70)):0,b=cap(s*.03);
  g.lineJoin='round';
  if(e==='neon'){const o=g.globalAlpha;g.globalAlpha=o*.14;tr(b,.2,c);g.globalAlpha=o;g.fillStyle=deg(mistura(fd,c,.2+on),mistura(fd,c,.1+on));g.fill(b);tr(b,.055,c);tr(b,.02,mistura(c,'#ffffff',.7));return}
  tr(b,.13,ct);
  if(e==='vazada'){g.fillStyle=deg(mistura(fd,c,.12+on),mistura(fd,c,.06+on));g.fill(b);tr(b,.075,c);return}
  g.fillStyle=e==='lisa'?mistura(fd,c,.42+on):deg(mistura(fd,c,.46+on),mistura(fd,c,.26+on));g.fill(b);tr(b,.06,e==='lisa'?c:mistura(c,'#ffffff',.12));
  if(e==='brilho'||e==='relevo'){const x=g.globalAlpha;g.save();g.clip(b);g.globalAlpha=x*(e==='brilho'?.3:.13);const nx=-Math.sin(an),ny=Math.cos(an),sg=nx>0||(!nx&&ny>0)?-1:1,k=w*.62;g.strokeStyle='#ffffff';g.lineCap='round';g.lineWidth=w*(e==='brilho'?.2:.13)*p[2];g.beginPath();g.moveTo(p[0]+nx*sg*k*p[2],p[1]+ny*sg*k*p[2]);g.lineTo(q[0]+nx*sg*k*q[2],q[1]+ny*sg*k*q[2]);g.stroke();g.restore()}}
/* a nota que se toca enquanto segura a comprida: p é o centro dela, q é a comprida na mesma altura. Cada skin tem a moldura e a ligação dela */
function aoLado(g,a,l,p,q,z,v,liga,pn){const t=a.junta[l],c=a.cores[l],ct=a.contorno,cl=mistura(c,'#ffffff',.45),fd=mistura(a.pista,c,.16),[x,y]=p,an=Math.atan2(y-q[1],x-q[0]),D=Math.hypot(x-q[0],y-q[1]),ux=Math.cos(an),uy=Math.sin(an),em=(d,h=0)=>[q[0]+ux*d-uy*h,q[1]+uy*d+ux*h],al=g.globalAlpha;
  const risco=(P,w,f)=>{g.strokeStyle=f;g.lineWidth=w;g.beginPath();for(const o of P)g.lineTo(o[0],o[1]);g.stroke()},duas=(P,w)=>{risco(P,w*z+z*.1,ct);risco(P,w*z,c)},bola=(o,r,f)=>{g.beginPath();g.arc(o[0],o[1],r,0,TAU);g.fillStyle=f;g.fill()};
  const poli=(n,R,gi=0,R2)=>{g.beginPath();const m=R2?n*2:n;for(let i=0;i<m;i++){const o=gi+i/m*TAU,r=R2&&i%2?R2:R;g.lineTo(x+Math.cos(o)*r,y+Math.sin(o)*r)}g.closePath()},caixa=(f=fd,w=.065)=>{g.fillStyle=f;g.fill();g.strokeStyle=ct;g.lineWidth=z*(w+.065);g.stroke();g.strokeStyle=c;g.lineWidth=z*w;g.stroke()},circ=r=>{g.beginPath();g.arc(x,y,r*z,0,TAU)};
  g.save();g.lineJoin='round';g.lineCap='round';let k=.62;const r=.54;
  if(t==='circulo'){if(liga)duas([q,em(D-r*z)],.12);circ(r);caixa()}
  else if(t==='anel'){if(liga)for(const h of[-.1,.1])duas([em(0,h*z),em(D-r*z,h*z)],.05);circ(r+.04);caixa();circ(r-.09);g.strokeStyle=cl;g.lineWidth=z*.03;g.stroke();k=.52}
  else if(t==='orbita'){const gi=CALMO?0:pn/900;if(liga)for(let d=D-(r+.08)*z;d>0;d-=z*.17){bola(em(d),z*.065,ct);bola(em(d),z*.04,c)}circ(r-.05);g.fillStyle=fd;g.fill();g.lineWidth=z*.13;g.strokeStyle=ct;for(const[w,f]of[[.13,ct],[.07,c]])for(let i=0;i<3;i++){g.strokeStyle=f;g.lineWidth=z*w;g.beginPath();g.arc(x,y,z*r,gi+i*TAU/3,gi+i*TAU/3+1.35);g.stroke()}k=.6}
  else if(t==='moldura'){if(liga)duas([q,em(D-.48*z)],.12);g.beginPath();g.roundRect(x-z*.49,y-z*.49,z*.98,z*.98,z*.2);caixa();k=.66}
  else if(t==='losango'){if(liga)duas([q,em(D-.6*z)],.12);poli(4,z*.65);caixa();k=.5}
  else if(t==='hexagono'){if(liga)for(const h of[-.1,.1])duas([em(0,h*z),em(D-r*z,h*z)],.05);poli(6,z*.58,TAU/12);caixa();k=.62}
  else if(t==='estouro'){const e=D-.5*z;if(liga){const P=[];for(let i=0;i<=6;i++)P.push(em(e*i/6,i&&i<6?(i%2?.09:-.09)*z:0));duas(P,.07)}poli(10,z*.64,(CALMO?0:Math.sin(pn/260)*.06),z*.49);caixa(mistura(a.pista,c,.3),.05);k=.56}
  else if(t==='pingente'){if(liga)for(let d=D-(r+.1)*z,i=0;d>-z*.1;d-=z*.15,i++){const o=em(d);g.beginPath();g.ellipse(o[0],o[1],z*.1,z*(i%2?.035:.065),an,0,TAU);g.strokeStyle=ct;g.lineWidth=z*.1;g.stroke();g.strokeStyle=i%2?cl:c;g.lineWidth=z*.04;g.stroke()}circ(r-.03);caixa(mistura(a.pista,c,.34),.08);k=.56}
  else if(t==='bolha'){if(liga){const w=g.createLinearGradient(q[0],q[1],x,y);w.addColorStop(0,c+'20');w.addColorStop(1,c+'d0');risco([q,p],z*.1,w)}const G=g.createRadialGradient(x-z*.16,y-z*.2,z*.04,x,y,z*.62);G.addColorStop(0,cl+'70');G.addColorStop(.6,c+'38');G.addColorStop(.92,c+'70');G.addColorStop(1,c+'00');bola(p,z*.62,G);g.beginPath();g.arc(x,y,z*.47,-2.5,-1.7);g.strokeStyle='#ffffff';g.globalAlpha=al*.75;g.lineWidth=z*.055;g.stroke();g.globalAlpha=al;k=.62}
  else if(t==='braco'){const P=[liga?q:p,p];risco(P,z*1.02,ct);risco(P,z*.92,c);risco(P,z*.79,fd);k=.6}
  else if(t==='mira'){if(liga)duas([q,em(D-r*z)],.09);circ(r-.06);caixa(fd,.055);for(const[w,f]of[[.15,ct],[.075,cl]])for(let i=0;i<4;i++){const o=i*TAU/4,x1=Math.cos(o),y1=Math.sin(o);risco([[x+x1*z*.36,y+y1*z*.36],[x+x1*z*.62,y+y1*z*.62]],w*z,f)}k=.44}
  else if(t==='vinil'){if(liga){const e=em(D-.3*z,z*.2);duas([q,em(D-.62*z,z*.02),e],.08);bola(e,z*.1,ct)}circ(r+.02);g.fillStyle=ct;g.fill();g.strokeStyle=c;g.lineWidth=z*.06;g.stroke();g.lineWidth=z*.018;g.strokeStyle=cl;for(const R of[.46,.41,.36]){circ(R);g.globalAlpha=al*.45;g.stroke()}g.globalAlpha=al;circ(.3);g.fillStyle=mistura(a.pista,c,.45);g.fill();k=.46}
  else if(t==='estrela'||t==='coracao'||t==='flor'){const e={estrela:1.32,coracao:1.28,flor:1.24}[t];if(liga)duas([q,em(D-.4*z)],.12);g.save();g.translate(x,y+(t==='coracao'?z*.03:0));g.scale(z*e,z*e);const f=caminho(t,l,v);g.fillStyle=fd;g.fill(f);g.strokeStyle=ct;g.lineWidth=.13/e;g.stroke(f);g.strokeStyle=c;g.lineWidth=.065/e;g.stroke(f);g.restore();k=t==='flor'?.6:.48}
  else{if(liga)duas([q,p],.1);k=.8}
  g.restore();nota(g,a,l,x,y,z*k,v)}
function desenha(g,r,e,a=ap){
  const G=geo(r,a),{P,lw,s,L,v}=G,pn=performance.now(),pol=(cor,u1,u2,d1,d2)=>{const p=[P(u1,d1),P(u2,d1),P(u2,d2),P(u1,d2)];g.fillStyle=cor;g.beginPath();p.forEach(q=>g.lineTo(q[0],q[1]));g.closePath();g.fill()};
  g.save();g.beginPath();g.rect(r.x,r.y,r.w,r.h);g.clip();
  if(a.fundo===a.fundo2)g.fillStyle=a.fundo;else{const q=g.createLinearGradient(0,r.y,0,r.y+r.h);q.addColorStop(0,a.fundo);q.addColorStop(1,a.fundo2);g.fillStyle=q}g.fillRect(r.x,r.y,r.w,r.h);
  const LX=l=>(l-2)*lw,m=lw*a.vao/200;
  g.globalAlpha=a.opac/100;for(let l=0;l<4;l++)pol(l%2?a.faixa:a.pista,LX(l)+m,LX(l+1)-m,G.atras,L*1.02);g.globalAlpha=1;
  const on=l=>e.baixo[l]||pn-e.toque[l]<90;
  if(a.brilho)for(let l=0;l<4;l++){const k=e.baixo[l]?1:Math.max(0,1-(pn-e.toque[l])/220);if(!k)continue;const p=P((l-1.5)*lw,0),q=P((l-1.5)*lw,L*.75),b=g.createLinearGradient(p[0],p[1],q[0],q[1]);b.addColorStop(0,a.cores[l]+'88');b.addColorStop(1,a.cores[l]+'00');g.globalAlpha=k;pol(b,LX(l)+m,LX(l+1)-m,G.atras,L*.75);g.globalAlpha=1}
  const lin=(u1,d1,u2,d2,w)=>{const p=P(u1,d1),q=P(u2,d2);g.strokeStyle=a.linha;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()};
  /* distância até o alvo; com velocidade variável, conta pelo andamento */
  const M=e.mapa,et=M?M(e.t):e.t,ate=M?t=>(M(t)-et)*G.vel:t=>(t-et)*G.vel,ini=n=>M?((n.x??=M(n.t))-et)*G.vel:(n.t-et)*G.vel,fim=n=>M?((n.xf??=M(n.t+n.len))-et)*G.vel:(n.t+n.len-et)*G.vel;
  let bat=0;if(e.lin){let u=null;for(const[p,fo]of e.lin){const t=p,d=ate(t);if(t<=e.t)u=t;else if(u!==null&&!bat)bat=Math.min(1,(e.t-u)/(t-u));if(d>L)break;if(a.grade&&d>=G.atras)lin(-2*lw+m,d,2*lw-m,d,(fo?4:1.5)*P(0,d)[2])}if(u===null)bat=1}
  if(a.borda){lin(-2*lw+m,G.atras,-2*lw+m,L*1.02,a.borda);lin(2*lw-m,G.atras,2*lw-m,L*1.02,a.borda)}
  if(!a.semAlvo)for(let l=0;l<4;l++){const q=P((l-1.5)*lw,0);const pu=a.pulso&&!CALMO?1+.07*(1-bat)**3:1;let sc=on(l)?.92:pu;if(!CALMO)for(const f of e.fx)if(f.l===l){const m=pn-f.t;if(m>=0&&m<200)sc=Math.max(sc,.92+.2*Math.sin(Math.PI*Math.min(1,m/200)))}alvo(g,a,l,q[0],q[1],s*sc,on(l),v)}
  const N=e.notas;
  for(let i=N.length-1;i>=0;i--){const n=N[i],d=ini(n);if(d>L*1.15||n.t+n.len-e.t<-.45||n.st===1)continue;const u=(n.l-1.5)*lw;
    if(G.k&&fim(n)<G.atras)continue;
    g.globalAlpha=n.st===3?.28:1;const d1=n.st===2?0:d,p=P(u,d1);
    if(n.len)comprida(g,a,n.l,P,u,d1,Math.min(L*1.2,fim(n)),s,lw,n.st===2,pn,fim(n));
    /* toque ao lado: um círculo preso à comprida por um risco */
    /* toque ao lado, preso à comprida */
    if(n.de&&n.st!==1&&!(G.k&&d1<G.atras)){aoLado(g,a,n.l,p,P((n.de.l-1.5)*lw,d1),s*p[2],v,n.de.st!==1,pn);g.globalAlpha=1;continue}
    if(!(G.k&&d1<G.atras)){const z=n.len?s*.88:s;n.st===2?alvo(g,a,n.l,p[0],p[1],z*(CALMO?1:1+.04*Math.sin(pn/40)),true,v):nota(g,a,n.l,p[0],p[1],z*p[2],v)}
    g.globalAlpha=1}
  if(a.nevoa){const A=P(0,L),B=P(0,L*(G.k?.55:.78)),t=a.ori==='cima'?a.fundo2:a.ori==='baixo'?a.fundo:mistura(a.fundo,a.fundo2,.5),q=g.createLinearGradient(A[0],A[1],B[0],B[1]);q.addColorStop(0,t);q.addColorStop(1,t+'00');g.fillStyle=q;const z=[A,B];v?g.fillRect(G.cc-G.w/2-8,Math.min(A[1],B[1]),G.w+16,Math.abs(A[1]-B[1])):g.fillRect(Math.min(A[0],B[0]),G.cc-G.w/2-8,Math.abs(A[0]-B[0]),G.w+16)}
  /* acerto: a nota é puxada para o alvo e se desfaz, com um clarão, um contorno que abre e faíscas. Quanto melhor o acerto, mais forte */
  const sai=k=>1-(1-Math.min(1,k))**3,azar=(a,b)=>{const x=Math.sin(a*12.9898+b*78.233)*43758.5453;return x-Math.floor(x)},claro=(x,y,r,c,o)=>{const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,mistura(c,'#ffffff',.5)+'aa');z.addColorStop(.45,c+'55');z.addColorStop(1,c+'00');g.globalAlpha=o;g.fillStyle=z;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  const risca=(x,y,an,r1,r2,w,c,o)=>{g.globalAlpha=Math.max(0,o);g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x+Math.cos(an)*r1,y+Math.sin(an)*r1);g.lineTo(x+Math.cos(an)*r2,y+Math.sin(an)*r2);g.stroke()};g.lineCap='round';
  /* enquanto segura, saem faíscas do alvo */
  if(a.fx&&!CALMO)for(const n of N){if(n.t>e.t+.2)break;if(n.st!==2)continue;const q=P((n.l-1.5)*lw,0),c=a.cores[n.l];claro(q[0],q[1],s*(.95+.06*Math.sin(pn/70)),c,.55);for(let z=0;z<9;z++){const f=pn/430+z/9,k=f%1,id=Math.floor(f)*9+z,an=azar(id,n.l+1)*TAU;risca(q[0],q[1],an,s*(.5+k*.5),s*(.64+k*.56),s*.06*(1-k)+.4,z%3?c:mistura(c,'#ffffff',.6),1-k)}g.globalAlpha=1}
  for(let i=e.fx.length-1;i>=0;i--){const f=e.fx[i],m=pn-f.t;if(m>=460||m<0){e.fx.splice(i,1);continue}const l=f.l,u=(l-1.5)*lw,q=P(u,0),c=a.cores[l],cb=mistura(c,'#ffffff',.65),fo=[1,.8,.6][f.j]??1;
    if(f.n&&m<150){const k=m/150,z=P(u,CALMO?0:Math.max(-s*.6,Math.min(s*1.2,(f.d?-f.d*G.vel:0)*(1-sai(m/60))))),t=s*(f.z||1)*(CALMO||!a.fx?1:1+.22*sai(k));g.globalAlpha=(1-k)**1.4;nota(g,a,l,z[0],z[1],t,v);g.globalAlpha=(1-k)**2*.6;forma(g,a.forma[l],l,z[0],z[1],t,'#ffffff',null,0,v)}
    if(a.fx&&!CALMO){const k=sai(m/300),o=Math.max(0,1-m/300);if(o>0){claro(q[0],q[1],s*(.7+.65*k)*(.75+.25*fo),c,o*.8*fo);g.globalAlpha=o;forma(g,a.forma[l],l,q[0],q[1],s*(1.02+.62*k*fo),null,cb,.085*o+.01,v);if(!f.j&&m>50){const o2=Math.max(0,1-(m-50)/330);g.globalAlpha=o2*.45;forma(g,a.forma[l],l,q[0],q[1],s*(1.05+1.05*sai((m-50)/330)),null,c,.04*o2+.006,v)}}
      const n=[12,9,6][f.j]??12,k2=m/460,e2=sai(k2);for(let z=0;z<n;z++){const an=(z+azar(f.t,z)*.9)/n*TAU,al=.5+azar(z,f.t)*.95*fo,x1=s*(.48+e2*al),qd=s*.3*k2*k2;risca(q[0],q[1]+qd,an,x1,x1+s*(.16+.12*azar(z,l))*(1-k2),s*(.05+.03*azar(l,z+f.t))*(1-k2)+.4,z%3?c:cb,(1-k2)**1.2)}}
    g.globalAlpha=1}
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

/* Desenha com pelo menos o dobro dos pontos da tela, para as bordas ficarem lisas. Se o aparelho não der conta, volta ao normal sozinho. */
let _q={n:0,s:0,t:0,baixa:false};
function nitidez(){const d=devicePixelRatio||1;return _q.baixa?Math.min(2,d):Math.min(3,Math.max(2,d))}
function mede(p){const d=p-_q.t;_q.t=p;if(_q.baixa||d>120||d<=0)return;_q.s+=d;if(++_q.n>=90){if(_q.s/_q.n>23)_q.baixa=true;_q.n=_q.s=0}}
/* Prévia que se joga sozinha */
class Previa{
  constructor(cv){this.cv=cv;this.e={t:0,st:.12,notas:[],baixo:[0,0,0,0],toque:[0,0,0,0],fx:[],juiz:null,combo:0};this.relogio=null}
  musica(s,i,df){const q=s.id+i+df+(s.sj||0)+grupo(s,i).map(k=>s.tr[k].ch.length+'.'+s.tr[k].ch.filter(e=>e[3]).length+'.'+s.tr[k].ev.length).join();if(q===this.q)return;this.q=q;s=fase(s,i,df);this.e.notas=partitura(s,i,df);this.e.lin=linhas(s);this.e.mapa=rolagem(s);this.dur=dura(s);this.t0=performance.now()/1000;this.ult=-1;this.e.combo=0;this.e.juiz=null}
  quadro(){const c=this.cv,w=c.clientWidth,h=c.clientHeight;if(!w||!h||!this.dur)return;const d=nitidez();if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
    const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);const e=this.e;e.quieta=this.quieta;let t=this.relogio?this.relogio():CALMO?6:(performance.now()/1000-this.t0)%(this.dur+1.5)-1;
    if(t<this.ult-.2){e.notas.forEach(n=>n.st=0);e.combo=0}this.ult=t;e.t=t;
    for(const n of e.notas){if(n.t>t)break;if(!n.st){n.st=n.len&&t<n.t+n.len?2:1;if(t-n.t<.3){e.toque[n.l]=performance.now();e.fx.push({l:n.l,t:performance.now(),j:0,n:!n.len,z:n.de&&.72});e.combo++;e.juiz={s:'Perfeito',t:performance.now()}}}if(n.st===2&&t>n.t+n.len){n.st=1;if(t-n.t-n.len<.3)e.fx.push({l:n.l,t:performance.now(),j:0})}}
    for(let l=0;l<4;l++)e.baixo[l]=e.notas.some(n=>n.st===2&&n.l===l)?1:0;
    const vt=ap.ori==='baixo'||ap.ori==='cima',k=Math.min(1,Math.max(h/Math.max(innerHeight,500),w/innerWidth,vt?w/ap.larg*.62:0));
    desenha(g,{x:0,y:0,w,h,k:this.real?Math.min(1,Math.max(w/innerWidth,h/innerHeight)):k},e)}
}
