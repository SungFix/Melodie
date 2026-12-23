/* Músicas: formato, validação, código para compartilhar, setas automáticas e as três músicas de fábrica
   música = {id,t:título,a:autor,bpm,bars,c:[[compasso,em cima,embaixo]],tr:[{i:instrumento,v:volume,ev:[[passo,nota,duração]],ch:[[passo,seta,duração]],nj:1 se não dá para escolher na fase}]}  (passo = semicolcheia)
   tp:[[passo, fator]], se houver, são as mudanças de velocidade: dali em diante vale bpm × fator */
const el=(t,p={},...f)=>{const{style,...r}=p,e=Object.assign(document.createElement(t),r);if(style)e.style.cssText=style;e.append(...f);return e};
const novoId=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]||'z').join('');
function limpa(o){ // aceita só o que é uma música válida
  if(!o||typeof o!=='object'||!Array.isArray(o.tr))throw Error('Isto não é uma música deste jogo.');
  const num=(v,a,b,d)=>Number.isFinite(+v)?Math.min(b,Math.max(a,Math.round(+v))):d,txt=(v,d,n)=>(typeof v==='string'&&v.trim()?v.trim():d).slice(0,n),bars=num(o.bars,1,128,16);
  const c=[];for(const k of(Array.isArray(o.c)?o.c:[]).filter(k=>Array.isArray(k)&&k.every(Number.isInteger)&&k[0]>=0&&k[0]<bars&&DEN.includes(k[2])&&k[1]>=1&&tamDe(k[1],k[2])<=64).sort((a,b)=>a[0]-b[0])){const u=c.at(-1);if(u?.[0]===k[0])c.pop();if(String(c.at(-1)?.slice(1))!==String(k.slice(1)))c.push(k.slice(0,3))}if(c[0]?.[0]!==0)c.unshift([0,4,4]);
  const mx=comp({bars,c}).tot;
  const lista=(l,a,b)=>{const visto=new Set();return(Array.isArray(l)?l:[]).slice(0,3000).filter(e=>Array.isArray(e)&&e.every(Number.isFinite)&&e[0]>=0&&e[0]<mx&&e[1]>=a&&e[1]<=b).map(e=>[Q(e[0]),e[1]|0,Q(Math.min(64,Math.max(1/12,Number.isFinite(e[2])?e[2]:1)))]).filter(e=>e[0]<mx).filter(e=>{const k=e[0]+'_'+e[1];return!visto.has(k)&&visto.add(k)}).sort((x,y)=>x[0]-y[0]||x[1]-y[1])};
  const pedal=l=>{const u=[];for(const k of(Array.isArray(l)?l:[]).slice(0,1500).filter(k=>Array.isArray(k)&&k.length===2&&k.every(Number.isFinite)&&k[0]<k[1]&&k[1]>0&&k[0]<mx).map(k=>[Q(Math.max(0,k[0])),Q(Math.min(mx,k[1]))]).sort((a,b)=>a[0]-b[0]))if(k[0]>=(u.at(-1)?.[1]??0)&&k[1]>k[0])u.push(k);return u.length?{pd:u}:{}};
  const tr=o.tr.slice(0,MAXTR).filter(x=>x&&Object.hasOwn(INSM,x.i)).map(x=>({i:x.i,v:num(x.v,0,100,80),ev:lista(x.ev,INSM[x.i].kit?0:21,INSM[x.i].kit?INSM[x.i].kit.length-1:108),ch:lista(x.ch,0,3),...(x.nj?{nj:1}:{}),...(Number.isFinite(x.rv)?{rv:num(x.rv,0,100,30)}:{}),...(Number.isFinite(x.ec)?{ec:num(x.ec,0,100,0)}:{}),...pedal(x.pd)}));
  if(!tr.length)throw Error('A música não tem nenhum instrumento.');
  const tp=(Array.isArray(o.tp)?o.tp:[]).slice(0,2000).filter(k=>Array.isArray(k)&&k.length===2&&k.every(Number.isFinite)&&k[0]>=0&&k[0]<mx&&k[1]>=.05&&k[1]<=20);
  return acertaTempo({id:typeof o.id==='string'&&/^[a-z0-9]{4,20}$/.test(o.id)&&o.id!=='undefined'?o.id:novoId(),t:txt(o.t,'Sem nome',60),a:txt(o.a,'Anônimo',40),bpm:num(o.bpm,40,240,120),bars,c,tr,...(tp.length?{tp}:{})})}
/* instrumentos que a pessoa pode escolher na fase: os liberados que têm notas; se nenhum sobrar, todos */
/* arruma as mudanças de velocidade: em ordem, sem repetição, e a do começo vira o bpm da música */
function acertaTempo(s){let l=(s.tp||[]).map(k=>[Math.max(0,Math.round(k[0]*1000)/1000),k[1]]).sort((a,b)=>a[0]-b[0]).filter((k,i,L)=>L[i+1]?.[0]!==k[0]);
  if(l[0]?.[0]===0){const v=s.bpm*l[0][1],b=Math.max(40,Math.min(240,Math.round(v))),q=s.bpm/b;s.bpm=b;l=l.slice(1).map(k=>[k[0],k[1]*q]);if(Math.abs(v/b-1)>.03)l.unshift([.001,v/b])}
  let u=1;l=l.map(k=>[k[0],Math.round(k[1]*1e4)/1e4]).filter(k=>Math.abs(k[1]-u)>.0008&&(u=k[1]));if(l.length)s.tp=l;else delete s.tp;return s}
const naFase=s=>{const t=s.tr.map((_,i)=>i),c=t.filter(i=>s.tr[i].ev.length||s.tr[i].ch.length),l=c.filter(i=>!s.tr[i].nj);return l.length?l:c.length?c:t};
const b64=u=>{let s='';for(const b of u)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
async function empacota(pre,o){const st=new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw'));return pre+'.'+b64(new Uint8Array(await new Response(st).arrayBuffer()))}
async function desempacota(pre,s){s=s.replace(/\s/g,'');if(!s.startsWith(pre+'.'))throw Error('Este código não é do tipo certo. Ele deve começar com '+pre+'.');
  try{const bin=atob(s.slice(pre.length+1).replace(/-/g,'+').replace(/_/g,'/')),u=Uint8Array.from(bin,c=>c.charCodeAt(0)),rd=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    let tot=0;const ps=[];for(;;){const{done,value}=await rd.read();if(done)break;tot+=value.length;if(tot>1e6)throw 0;ps.push(value)}
    return JSON.parse(await new Blob(ps).text())}catch{throw Error('O código está incompleto ou estragado. Copie de novo, do começo ao fim.')}}

function autoSetas(x){ // cria setas seguindo o ritmo e o sobe e desce das notas
  const I=INSM[x.i],by=new Map(),out=[];for(const e of x.ev)(by.get(e[0])||by.set(e[0],[]).get(e[0])).push(e);
  let l=1,pp=null,us=-9,uk=-1; // repetição mais rápida que uma semicolcheia alterna duas setas, senão não dá para apertar
  for(const s of[...by.keys()].sort((a,b)=>a-b)){const ev=by.get(s);
    if(I.kit){const ks=[...new Set(ev.map(e=>I.lane[e[1]]).filter(k=>k>=0))].slice(0,2);if(ks.length===1&&s-us<.99&&ks[0]===uk)ks[0]^=1;for(const k of ks)out.push([s,k,1]);if(ks.length){us=s;uk=ks[0]}continue}
    const p=Math.max(...ev.map(e=>e[1])),d=Math.max(...ev.map(e=>e[2])),L=d>=4?d:1;
    if(pp!==null&&p!==pp)l=(l+(p>pp?1:3)+(Math.abs(p-pp)>6?(p>pp?1:3):0))%4;else if(pp!==null&&s-us<.99)l^=1;pp=p;us=s;
    out.push([s,l,L]);if(d>=4&&ev.length>2)out.push([s,(l+2)%4,L])}
  return out}
const DIF={facil:{n:'Fácil',gap:.45,dano:5,jan:1.25},normal:{n:'Normal',gap:.23,dano:7,jan:1},dificil:{n:'Difícil',gap:0,dano:8,jan:.85}};
function partitura(s,i,df){const x=s.tr[i],gap=DIF[df].gap,src=x.ch.length?x.ch:autoSetas(x),out=[],ul=[-9,-9,-9,-9];let ut=-9,us=-1;
  for(let[p,l,d]of src){const t=tempoDe(s,p);if(gap){if(t-ut<gap-1e-6||p===us)continue}if(!gap&&!x.ch.length&&t-ul[l]<.13){const o=[1,2,3].map(k=>(l+k)%4).find(k=>t-ul[k]>=.13);if(o===undefined)continue;l=o} // setas automáticas nunca repetem a mesma tecla rápido demais
    ul[l]=t;ut=t;us=p;out.push({t,l,len:d>=2?tempoDe(s,p+d)-t-.1:0,st:0})}
  out.forEach((n,k)=>{if(!n.len)return;const nx=out.find((m,j)=>j>k&&m.t>n.t+.001&&(gap||m.l===n.l||!x.ch.length));if(nx)n.len=Math.min(n.len,nx.t-n.t-.1);if(n.len<.16)n.len=0});
  return out}

/* ---- músicas de fábrica ---- */
const FABRICA=(()=>{
  const N={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11},midi=s=>N[s.slice(0,-1)]+12*(+s.slice(-1)+1);
  const seq=s=>s?s.split(' ').map(x=>{const[a,b,c]=x.split(':');return[+a,midi(b),+c]}):[];
  const monta=(id,t,bpm,ins,f)=>{const tr=ins.map(([i,v])=>({i,v,ev:[],ch:[]}));let b=0;f((faixa,l)=>l.forEach(([s,n,d])=>[].concat(n).forEach(m=>tr[faixa].ev.push([b*16+s,m,d]))),()=>b++);return limpa({id,t,a:'Compasso',bpm,bars:b,tr})};
  const bate=(add,f,o)=>{for(const k in o)add(f,o[k].map(s=>[s,+k,1]))};
  // 1. Maré Alta
  const mare=monta('marealta','Maré Alta',124,[['gui',92],['bat',85],['bai',88],['tec',80]],(add,prox)=>{
    const CH={D:[50,4,7],C:[48,4,7],G:[43,4,7],A:[45,4,7],Bm:[47,3,7],Em:[52,3,7]};
    const GI=['0:A4:2 3:C5:1 4:A4:2 6:G4:2 8:F#4:2 10:G4:2 12:A4:4','0:G4:2 3:A4:1 4:G4:2 6:E4:2 8:C4:2 10:D4:2 12:E4:4','0:G4:2 3:B4:1 4:D5:2 6:B4:2 8:A4:2 10:G4:2 12:E4:4','0:D4:2 3:F#4:1 4:A4:2 6:F#4:2 8:D4:8'];
    const GR=['0:B4:4 4:D5:4 8:B4:2 10:A4:2 12:G4:4','0:C#5:4 4:E5:4 8:C#5:2 10:B4:2 12:A4:4','0:F#5:6 6:E5:2 8:D5:4 12:A4:4','0:D5:3 3:C#5:3 6:B4:2 8:F#4:8','0:B4:4 4:D5:4 8:G5:2 10:F#5:2 12:D5:4','0:E5:3 3:D5:3 6:C#5:2 8:B4:2 10:C#5:2 12:E5:4','0:D5:3 3:A4:3 6:F#4:2 8:A4:4 12:D5:4','0:D5:12'];
    const KP=['0:F#5:3 3:E5:3 6:D5:2 8:B4:4 12:D5:4','0:D5:3 3:E5:3 6:D5:2 8:B4:8','0:G5:3 3:F#5:3 6:E5:2 8:B4:4 12:E5:4','0:E5:2 2:F#5:2 4:G5:2 6:E5:2 8:C#5:4 12:A4:4'];
    for(const[sec,cs]of[['i','D C G D'],['v','D D C G D D C A'],['r','G A D Bm G A D D'],['p','Bm G Em A'],['r','G A D Bm G A D D'],['f','D D']])cs.split(' ').forEach((c,i,L)=>{
      const[r,t,q]=CH[c],ult=i===L.length-1,o=r>45?r-12:r,inv=k=>[[r+12,r+12+t,r+12+q],[r+12+t,r+12+q,r+24],[r+12+q,r+24,r+24+t]][k%3];
      if(sec==='f'&&ult){add(0,[[0,[50,57,62,66],14]]);add(2,[[0,38,14]]);add(3,[[0,[62,66,69,74],14]]);bate(add,1,{0:[0],3:[0]});return prox()}
      if('if'.includes(sec)){add(0,seq(GI[i]));add(2,[[0,o,3],[3,o,3],[6,o+7,2],[8,o+12,2],[10,o+7,2],[12,o,4]]);add(3,[[0,inv(i),4],[4,inv(i+1),4],[8,inv(i+2),4],[12,inv(i+1),4]])}
      if(sec==='v'){add(0,[[0,[r,r+7],2],[3,[r,r+7],1],[6,r+7,2],[8,r+12,2],[11,r+9,1],[12,r+7,4]]);add(2,[[0,o,3],[3,o,3],[6,o+7,2],[8,o,3],[11,o,1],[12,o+7,2],[14,o+12,2]]);add(3,(i%4===3?[[0,0,2],[2,1,2],[4,2,2],[6,1,2],[8,0,2],[10,1,2],[12,2,4]]:[[2,0,1],[6,1,1],[10,2,1],[13,1,1],[14,0,2]]).map(([s,k,d])=>[s,inv(k),d]))}
      if(sec==='r'){add(0,seq(GR[i]));add(2,[0,0,0,12,0,0,7,t].map((k,j)=>[j*2,o+k,2]));add(3,[[0,inv(1),4],[4,inv(2),2],[6,inv(1),2],[8,inv(0),4],[12,inv(1),2],[14,inv(2),2]])}
      if(sec==='p'){add(0,[0,1,2,3,2,1,2,1].map((k,j)=>[j*2,[r+12,r+12+t,r+12+q,r+24][k],2]));add(2,[[0,o,6],[6,o+7,2],[8,o+12,4],[12,o+7,4]]);add(3,seq(KP[i]))}
      const vira=ult&&sec!=='f';
      if(sec==='p')bate(add,1,{0:[0,8],2:vira?[3,6]:[3,6,11,14],1:vira?[4]:[4,12],5:[0,2,4,6,8,10,12,14]});
      else if(sec==='r')bate(add,1,{0:vira?[0,6]:[0,6,8,10],1:vira?[4]:[4,12],4:vira?[]:[14],5:[0,2,4,6,8,10,12]});
      else bate(add,1,{0:vira?[0,3]:[0,3,8,11],1:vira?[4]:[4,12],4:vira?[6]:[6,14],5:[0,2,4,8,10,12]});
      if(vira)bate(add,1,{1:[8,10],2:[12,13,14,15]});if(!i)bate(add,1,{3:[0]});prox()})});
  // 2. Varanda
  const var_=monta('varanda','Varanda',96,[['vio',88],['fla',82],['bai',84],['per',80]],(add,prox)=>{
    const C={C:[48,[64,67,71]],Am:[45,[60,64,67]],Dm:[50,[60,65,69]],G:[43,[59,65,69]],F:[41,[60,64,69]],Em:[40,[59,62,67]]};
    const FL=['0:E5:4 4:G5:4 8:B5:6 14:A5:2','0:G5:4 4:E5:4 8:C5:8','0:D5:3 3:F5:3 6:A5:2 8:G5:4 12:F5:4','0:E5:3 3:D5:3 6:B4:2 8:D5:8','0:E5:4 4:G5:4 8:C6:6 14:B5:2','0:A5:4 4:G5:4 8:E5:8','0:F5:3 3:E5:3 6:D5:2 8:F5:4 12:A5:4','0:G5:12'];
    const FB=['0:A5:4 4:C6:4 8:A5:4 12:F5:4','0:G5:4 4:B5:4 8:G5:4 12:E5:4','0:F5:2 2:E5:2 4:D5:2 6:F5:2 8:A5:4 12:G5:4','0:E5:6 6:G5:2 8:E5:8','0:A5:4 4:C6:4 8:A5:4 12:F5:4','0:G5:4 4:E5:4 8:G5:4 12:B5:4','0:A5:2 2:G5:2 4:F5:2 6:E5:2 8:D5:4 12:F5:4','0:G5:3 3:F5:3 6:D5:2 8:B4:8'];
    for(const[sec,cs]of[['i','C G'],['a','C Am Dm G C Am Dm G'],['b','F Em Dm C F Em Dm G'],['a','C Am Dm G C Am Dm C'],['f','C']])cs.split(' ').forEach((c,i)=>{const[r,ac]=C[c];
      if(sec==='f'){add(0,[[0,[48,...ac],12]]);add(1,seq('0:C5:12'));add(2,[[0,36,12]]);add(3,[[0,0,1],[0,2,1]]);return prox()}
      add(0,(i%2?[2,5,8,11,14]:[0,3,6,10,12]).map((s,k)=>[s,k%2?ac.slice(1):ac,k===4?2:2]));
      if(sec!=='i')add(1,seq((sec==='a'?FL:FB)[i]));
      const o=r>=48?r-12:r;add(2,[[0,o,6],[6,o+7,2],[8,o+7,6],[14,o,2]]);
      bate(add,3,{0:[0,6,8,14],1:[4,12],2:sec==='b'?[2,6,10,14]:[4,12],3:sec==='b'?[0,8]:[],4:sec==='b'?[3,11]:[],5:[0,2,4,6,8,10,12,14]});prox()})});
  // 3. Fliperama
  const fli=monta('fliperama','Fliperama',140,[['syn',84],['mar',86],['bai',88],['bat',84]],(add,prox)=>{
    const C={Em:[40,3,7],C:[36,4,7],G:[43,4,7],D:[38,4,7],Am:[45,3,7],B:[47,4,7]};
    const S1=['0:E5:2 2:G5:2 4:B5:2 6:G5:2 8:E5:2 10:F#5:2 12:G5:4','0:E5:2 2:G5:2 4:C6:2 6:G5:2 8:E5:2 10:D5:2 12:C5:4','0:D5:2 2:G5:2 4:B5:2 6:D6:2 8:B5:2 10:A5:2 12:G5:4','0:F#5:2 2:A5:2 4:D6:2 6:A5:2 8:F#5:2 10:E5:2 12:D5:4'];
    const S2=['0:B5:6 6:A5:2 8:G5:4 12:E5:4','0:G5:6 6:A5:2 8:B5:4 12:C6:4','0:D6:6 6:C6:2 8:B5:4 12:G5:4','0:A5:3 3:B5:3 6:A5:2 8:F#5:8','0:B5:6 6:A5:2 8:G5:4 12:B5:4','0:C6:3 3:B5:3 6:A5:2 8:G5:4 12:E5:4','0:F#5:3 3:G5:3 6:A5:2 8:B5:4 12:D#6:4','0:E6:12'];
    for(const[sec,cs]of[['i','Em Em'],['a','Em C G D Em C G D'],['b','Em C G D Em C B Em'],['c','Am C G B'],['b','Em C G D Em C B Em'],['f','Em']])cs.split(' ').forEach((c,i,L)=>{const[r,t,q]=C[c],m=r>=43?r+24:r+36,ult=i===L.length-1;
      if(sec==='f'){add(0,seq('0:E5:12'));add(1,[[0,[64,71,76],4]]);add(2,[[0,28+12,12]]);bate(add,3,{0:[0],3:[0]});return prox()}
      if(sec==='a')add(0,seq(S1[i%4]));if(sec==='b')add(0,seq(S2[i]));if(sec==='c')add(0,[[0,[m,m+t,m+q],3],[3,[m,m+t,m+q],3],[6,[m,m+t,m+q],2],[8,[m+t,m+q,m+12],8]]);
      if(sec==='i')add(1,[0,3,6,8,11,14].map((s,k)=>[s,[64,67,71,76,71,67][k],2]));
      else if(sec==='c')add(1,[0,1,2,3,4,3,2,1].map((k,j)=>[j*2,[m,m+t,m+q,m+12,m+12+t][k],2]));
      else add(1,(sec==='a'?[0,3,6,10,12]:[2,6,8,11,14]).map((s,k)=>[s,[m,m+q,m+12,m+t,m+q][k],2]));
      add(2,sec==='c'?[[0,r,8],[8,r+7,4],[12,r,4]]:[0,2,4,6,8,10,12,14].map((s,k)=>[s,r+(k%4===3?12:k%4===2?7:0),2]));
      if(sec==='i')bate(add,3,{0:[0,4,8,12],6:i?[4,12]:[]});else if(sec==='c')bate(add,3,{0:[0],6:[4,12],5:[0,4,8,12],2:ult?[8,10,12,13,14,15]:[]});
      else bate(add,3,{0:[0,4,8,12],1:ult?[4,10,12,14]:[4,12],4:[2,6,10,14],5:[0,4,8,12]});
      if(!i)bate(add,3,{3:[0]});prox()})});
  return[mare,var_,fli]})();
