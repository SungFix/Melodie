/* Modo Extremo: escuta a música e escreve notas novas para o instrumento escolhido.
   1. descobre as notas que a música usa e o acorde de cada meio compasso;
   2. mede quantas vezes cada compasso já apareceu: quanto mais repetido, mais ele é variado;
   3. preenche os espaços com passagens, arpejos, viradas e dobras que caem dentro do acorde;
   4. acelera um pouco.
   O sorteio parte da própria música, então a fase sai sempre igual e dá para treinar. */
const RX={vel:1.12,rola:1.2,_c:new WeakMap()};
const fase=(s,i,df)=>DIF[df].rx?remix(s,i):s;
function sorte(t){let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return()=>{h=(h+0x6d2b79f5)>>>0;let x=Math.imul(h^h>>>15,1|h);x^=x+Math.imul(x^x>>>7,61|x);return((x^x>>>14)>>>0)/4294967296}}
/* notas usadas e acordes, a partir de tudo que tem altura */
function harmonia(s){const C=comp(s),tot=Array(12).fill(0),ME=[],N=[];for(let b=0;b<s.bars;b++){const t=C.inf[b].tam;ME.push([C.ini[b],t/2],[C.ini[b]+t/2,t/2])}
  s.tr.forEach((x,k)=>{if(INSM[x.i].kit||familia(x.i)==='ritmo'||familia(x.i)==='efeito')return;for(const[p,m,d]of x.ev){tot[m%12]+=Math.min(8,d);N.push([p,m,d,k])}});N.sort((a,b)=>a[0]-b[0]);
  const soma=tot.reduce((a,b)=>a+b,0)||1,MA=[0,2,4,5,7,9,11],ME_=[0,2,3,5,7,8,10];let bom=[-1,0,MA];
  for(let r=0;r<12;r++)for(const E of[MA,ME_]){const v=E.reduce((a,g)=>a+tot[(r+g)%12],0)+tot[r]*.6+tot[(r+7)%12]*.3+tot[(r+E[2])%12]*.2;if(v>bom[0])bom=[v,r,E]}
  const esc=new Set(tot.map((v,k)=>v/soma>.03?k:-1).filter(k=>k>=0));if(esc.size<6)for(const g of bom[2])esc.add((bom[1]+g)%12);
  let ini=0,ult=new Set([bom[1],(bom[1]+bom[2][2])%12,(bom[1]+7)%12]);
  const ac=ME.map(([p,t])=>{const h=Array(12).fill(0);let bx=null;while(ini<N.length&&N[ini][0]<p-64)ini++;for(let j=ini;j<N.length&&N[j][0]<p+t;j++){const[a,m,d]=N[j],v=Math.min(p+t,a+d)-Math.max(p,a);if(v<=0)continue;h[m%12]+=v;if(!bx||m<bx)bx=m}
    if(bx===null)return ult;let q=[-1,null];for(let r=0;r<12;r++)for(const A of[[0,4,7],[0,3,7]]){let v=0;for(let k=0;k<12;k++)v+=A.includes((k-r+12)%12)?h[k]:-h[k]*.45;v+=h[r]*.4+(bx%12===r?t*.35:0);if(v>q[0]||!q[1])q=[v,new Set(A.map(k=>(r+k)%12))]}
    /* acorde de duas notas, sem terça na música: não inventa a terça */
    const T=[...q[1]];if(h[T[1]]<.01&&!esc.has(T[1]))q[1].delete(T[1]);return ult=q[1]});
  return{esc,N,ac,em(p){const b=C.bar(p+.001);return ac[b*2+(p-C.ini[b]>=C.inf[b].tam/2-.01?1:0)]}}}
function remix(s,i){if(s.rx)return s;const g0=grupo(s,i),chave=i+'|'+g0.map(k=>k+'.'+s.tr[k].ev.length+'.'+s.tr[k].ch.length+'.'+s.tr[k].ch.filter(e=>e[3]).length+'.'+s.tr[k].i).join()+'|'+s.bpm+'|'+s.bars+'|'+(s.sj||0);
  let M=RX._c.get(s);if(!M)RX._c.set(s,M=new Map());if(M.has(chave))return M.get(chave);
  const C=comp(s),H=harmonia(s),g=g0.filter(k=>s.tr[k].ev.length),L=g.length?toques(s,g):[],novas=new Map(),R=sorte(s.t+s.bars+familia(s.tr[i].i));
  const poe=(k,p,m,d)=>{(novas.get(k)||novas.set(k,[]).get(k)).push([p,m,d])};
  /* quantas vezes o compasso já apareceu antes */
  const bar=Array.from({length:s.bars},()=>[]);for(const q of L)bar[q.b].push(q);const vis=new Map();
  const niv=bar.map((Q,b)=>{const c=Q.map(q=>Math.round((q.p-C.ini[b])*6)+':'+q.n.map(n=>n[2]).sort().join()).join(';'),v=vis.get(c)||0;vis.set(c,v+1);return Math.min(.95,[.38,.58,.76,.88][Math.min(3,v)]+b/s.bars*.12+(b%4===3?.12:0))});
  /* tamanho do passo de preenchimento: rápido, mas que a mão alcança */
  const grade=b=>{const st=60/(bpmEm(s,C.ini[b])*RX.vel)/4,Q=bar[b],ter=Q.filter(q=>{const o=q.p-C.ini[b];return Math.abs(o-Math.round(o*2)/2)>.06}).length>Q.length*.25;let u=ter?4/3:1;while(u*st>.19)u/=2;while(u*st<.09)u*=2;return u};
  const soando=(p,fora)=>{const r=[];let a=0,z=H.N.length;while(a<z){const h=(a+z)>>1;H.N[h][0]<=p+.01?a=h+1:z=h}for(let j=a-1;j>=0&&j>a-60;j--){const n=H.N[j];if(n[0]+n[2]>p+.05&&!fora.includes(n[3]))r.push(n[1])}return r};
  const perto=(m,ok,lo,hi)=>{for(let d=0;d<8;d++)for(const x of R()<.5?[m+d,m-d]:[m-d,m+d])if(x>=lo&&x<=hi&&ok(((x%12)+12)%12))return x;return m};
  /* quantas notas novas cabem no compasso: até 1,9 vez o que já havia, entre 4,5 e 7 toques por segundo */
  const cota=bar.map((Q,b)=>{const seg=(tempoDe(s,C.ini[b+1]??C.tot)-tempoDe(s,C.ini[b]))/RX.vel,r=Q.length/seg;return Math.max(0,Math.min(7,Math.max(4.5,r*1.9))*(.7+.35*niv[b])*seg-Q.length)});
  const usou=bar.map(()=>0),melo=L.filter(q=>q.mel.length);
  if(melo.length){const lim={};for(const k of g){const n=s.tr[k].ev.map(e=>e[1]);if(n.length)lim[k]=[Math.min(...n),Math.min(100,Math.max(...n)+7)]}
    melo.forEach((e,j)=>{const nx=melo[j+1],b=e.b,nv=niv[b],u=grade(b),k=e.a[1],a=e.a[2],[lo,hi]=lim[k],inst=s.tr[k].i,riff=['gpm','g28','g30','g29'].includes(inst)||familia(inst)==='baixo',ac=H.em(e.p),fimB=C.ini[b+1]??C.tot;
      /* dobra em terça ou quinta nas batidas fortes dos trechos já conhecidos */
      const forte=e.w>=3.2&&C.inf[b].g.some(z=>Math.abs(z-(e.p-C.ini[b]))<.1);
      if(forte&&nv>.7&&e.mel.length===1&&R()<nv-.25){const up=riff?a+7:[3,4,5,7].map(d=>a+d).find(m=>ac.has(m%12))??a+12;if(up<=hi+5&&(H.esc.has(up%12)||ac.has(up%12)))poe(k,e.p,up,Math.max(u,e.a[3]))}
      const ate=Math.min(nx?nx.p:e.p+Math.min(8,e.d+4),e.p+16),V=[];for(let p=e.p+u;p<ate-u*.6;p+=u)V.push(Q(p));if(!V.length)return;
      if(ate-e.p>=12&&!nx)return;
      const n=Math.max(nv>.5?1:0,Math.min(V.length,Math.round(V.length*nv*(V.length>6?.75:1)),Math.ceil(cota[b]*Math.min(1,V.length/Math.max(1,C.inf[b].tam/u-bar[b].length)))));if(!n)return;const z=nx?nx.a[2]:a,dif=z-a,sor=R();let P=[],T=[];
      if(!riff&&Math.abs(dif)>=3&&n>=2||riff&&Math.abs(dif)>=3&&nv>.8&&n>=2&&sor<.5){ // passagem pela escala até a próxima nota
        P=V.slice(-n);const dir=Math.sign(dif),c=[];for(let m=z-dir;c.length<n&&Math.abs(m-z)<14;m-=dir)if(H.esc.has(((m%12)+12)%12)&&m>=lo-2&&m<=hi)c.unshift(m);while(c.length<n)c.unshift(c.length%2?a:perto(a+(dir>0?-2:2),x=>H.esc.has(x),lo-2,hi));T=c}
      else if(riff){ // palhetada na mesma nota, com saltos de quinta e oitava
        P=n>=V.length?V:V.filter((_,x)=>(x+1)%Math.max(1,Math.round(V.length/n))===0||x===V.length-1).slice(-n);T=P.map((p,x)=>{const t=nv>.7&&x===P.length-1?(sor<.5?12:7):0,m=a+t;return m<=hi+3&&(H.esc.has(m%12)||ac.has(m%12))?m:a})}
      else{ // arpejo do acorde, subindo e voltando, ou eco do que acabou de tocar
        P=n>=V.length?V:V.slice(-n);const c=[];for(let m=a+1;m<=Math.min(hi,a+13);m++)if(ac.has(m%12))c.push(m);if(c.length<2)for(let m=a-1;m>=Math.max(lo,a-13);m--)if(ac.has(m%12))c.push(m);
        if(!c.length)c.push(a);if(sor<.34)T=P.map((_,x)=>{const y=x%(c.length*2);return c[y<c.length?y:c.length*2-1-y]});else if(sor<.67)T=P.map((_,x)=>x%2?a:c[(x>>1)%c.length]);else{const ant=melo.slice(Math.max(0,j-3),j+1).map(q=>q.a[2]);T=P.map((_,x)=>perto(ant[x%ant.length]+(nv>.7?12:0),y=>ac.has(y),lo,hi))}}
      const naNota=new Set();P.forEach((p,x)=>{let m=T[x];if(m===undefined)return;const bb=C.bar(p+.001);if(usou[bb]>=cota[bb]*(p-C.ini[bb])/C.inf[bb].tam+.6)return;usou[bb]++;const A=H.em(p),of=p-C.ini[bb],bat=C.inf[bb].g.some(y=>Math.abs(y-of)<.05),cl=soando(p,[]).some(y=>{const d=((y-m)%12+12)%12;return d===1||d===11});if((bat||cl)&&!A.has(((m%12)+12)%12)&&!riff)m=perto(m,y=>A.has(y),lo-2,hi);while(m<21)m+=12;while(m>105)m-=12;const c=p+'_'+m;if(naNota.has(c))return;naNota.add(c);poe(k,p,m,Q(u*.95))})})}
  /* bateria: bumbo dobrado, notas fantasmas e viradas no fim de cada quatro compassos. Se a pessoa toca outra coisa, a bateria ganha só as viradas */
  const eu=L.some(q=>q.kit.length),kits=s.tr.map((_,k)=>k).filter(k=>INSM[s.tr[k].i].kit&&s.tr[k].ev.length&&!s.tr[k].calado),kt=eu?kits.find(k=>g.includes(k)&&['bat','btc','bjz','bva','bel','b80'].includes(s.tr[k].i))??kits.find(k=>g.includes(k)):kits.find(k=>['bat','btc','bjz','bva','bel','b80'].includes(s.tr[k].i));
  if(kt!==undefined&&INSM[s.tr[kt].i].gm){const id=s.tr[kt].i,pc=n=>peca(id,n),tem=new Set(s.tr[kt].ev.map(e=>e[0]+'_'+e[1])),at=new Map();for(const e of s.tr[kt].ev)(at.get(C.bar(e[0]+.001))||at.set(C.bar(e[0]+.001),[]).get(C.bar(e[0]+.001))).push(e);
    const bate=(p,n)=>{const x=pc(n),c=Q(p)+'_'+x;if(p>=C.tot||tem.has(c))return;tem.add(c);poe(kt,Q(p),x,1)},cv=new Map(),lat=!['bat','btc','bjz','bva','bel','b80'].includes(id);
    for(let b=0;b<s.bars;b++){const E=at.get(b);if(!E?.length)continue;const ch=E.map(e=>Math.round((e[0]-C.ini[b])*6)+'.'+e[1]).join(),v=cv.get(ch)||0;cv.set(ch,v+1);const nv=Math.min(.95,[.35,.55,.75,.9][Math.min(3,v)]+b/s.bars*.1),I=C.inf[b],st=60/(bpmEm(s,C.ini[b])*RX.vel)/4;let u=1;while(u*st<.09)u*=2;
      const vira=b%4===3||b===s.bars-1,fim=I.tam,ini=fim-I.bt*(nv>.7&&fim>=I.bt*3?2:1);
      if(vira&&(at.get(b+1)||eu)){const TO=nv>.6?[38,38,48,48,47,45,43,43]:[38,48,45,43];let x=0;const q=Math.round((fim-ini)/u);for(let p=ini;p<fim-.01;p+=u,x++)bate(C.ini[b]+p,lat?[54,56,60,61][x%4]:TO[Math.floor(x/q*TO.length)]);if(b+1<s.bars&&!lat)bate(C.ini[b+1],49)}
      if(!eu)continue;const bu=lat?null:pc(36),ca=lat?null:pc(38);
      for(const e of E){const o=e[0]-C.ini[b];if(vira&&o>=ini-.1)continue;if(e[1]===bu&&o>=u&&R()<nv*.6)bate(e[0]-u,36);else if(e[1]===ca&&R()<nv*.5){bate(e[0]+u*(R()<.5?1:3),38)}else if(lat&&R()<nv*.35)bate(e[0]+u,INSM[id].gm[e[1]])}}}
  const n={...s,tr:s.tr.map(x=>({...x})),bpm:s.bpm*RX.vel,rx:1};
  for(const[k,ev]of novas){const ja=new Set(s.tr[k].ev.map(e=>Q(e[0])+'_'+e[1])),v=new Set(),E=ev.filter(e=>{const c=e[0]+'_'+e[1];return e[0]<C.tot&&!ja.has(c)&&!v.has(c)&&v.add(c)}).sort((a,b)=>a[0]-b[0]);if(!E.length)continue;const{pd,nj,ch,...x}=n.tr[k];n.tr.push({...x,ev:E,ch:[],de:k,nova:1})}
  M.set(chave,n);return n}
