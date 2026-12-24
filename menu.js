/* Menu principal: a própria pista do jogo. Cada opção é uma coluna; clicar nela ou apertar a seta dela no teclado abre a tela */
const Menu={e:{t:0,notas:[],lin:[],baixo:[0,0,0,0],toque:[-9e9,-9e9,-9e9,-9e9],fx:[],juiz:null,combo:0,quieta:1},cv:$('mCv'),foco:-1,indo:false,prox:0,
  abre(){this.desde=performance.now();this.indo=false;this.foco=-1;this.e.baixo.fill(0);this.e.fx.length=0;document.activeElement?.blur()},
  quadro(){const c=this.cv,d=nitidez(),W=c.clientWidth,H=c.clientHeight,e=this.e,pn=performance.now();if(!W)return;mede(pn);if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
    const ce=W<700,A={...ap,forma:Array(4).fill('seta'),ori:'baixo',larg:ce?W:Math.min(960,W*.8),pos:0,incl:ce?0:46,vel:.75,dist:ce?27:29,tam:ce?84:62,vao:0,nevoa:true,brilho:true,fx:!CALMO,julga:false,grade:true,pulso:true,borda:ce?0:ap.borda};
    if(!CALMO){e.t=pn/1000;/* as notas do fundo são sorteadas e somem ao passar pelo alvo; a coluna apontada recebe mais */
      while(this.prox<e.t+5){this.prox=Math.max(this.prox,e.t+1.6);const l=this.foco>=0&&Math.random()<.6?this.foco:Math.floor(Math.random()*4);e.notas.push({t:this.prox,l,len:Math.random()<.16?.7:0,st:0});this.prox+=[.5,.5,1,1.5][Math.floor(Math.random()*4)]}
      for(const n of e.notas){if(n.st===0&&n.t<=e.t){n.st=n.len?2:1;e.toque[n.l]=pn;e.fx.push({l:n.l,t:pn,j:1})}if(n.st===2&&e.t>n.t+n.len)n.st=1}while(e.notas[0]?.st===1)e.notas.shift();
      e.lin=[];for(let k=Math.floor(e.t);k<e.t+7;k++)e.lin.push([k,k%4===0])}
    for(let l=0;l<4;l++)e.baixo[l]=this.foco===l&&this.indo===false?1:0;const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);const G=this.G=desenha(g,{x:0,y:0,w:W,h:H},e,A);
    if(this.lg!==Math.round(G.w)){this.lg=Math.round(G.w);$('mOp').style.width=this.lg+'px'}
    const B=$('mLg').children;if(!CALMO)for(let k=0;k<4;k++)B[k].style.transform='scaleY('+(.62+.38*Math.abs(Math.sin(pn/(330+k*70)+k*1.3))).toFixed(3)+')'},
  /* cada coluna é uma nota do piano; a harmonia anda a cada quatro toques, então passar o mouse de um lado para o outro soa como música.
     O navegador só libera som depois do primeiro clique ou tecla na página; antes disso, fica em silêncio */
  HAR:[[60,64,67,72],[60,65,69,72],[60,64,69,76],[59,62,67,74]],conta:0,
  pronto(){return!!Som.ac&&Som.ac.state==='running'},
  soa(ms,v){if(Som.falta('pia'))for(const m of ms)Som.bip(440*2**((m-69)/12),Som.ac.currentTime,v*.3,.45);else ms.forEach((m,i)=>Som.nota('pia',m,1.1,v,Som.ac.currentTime+i*.012))},
  acorda(){Som.ligar();if(Som.falta('pia'))Som.traz('pia')?.catch?.(()=>{})},
  passa(l){this.foco=l;if(tela!=='menu'||this.indo!==false||performance.now()-this.desde<250)return;const pn=performance.now();if(!CALMO){this.e.toque[l]=pn;this.e.fx.push({l,t:pn,j:0})}
    const f=()=>this.soa([this.HAR[(this.conta++>>2)%4][l]],.62);if(this.pronto())return f();this.acorda();setTimeout(()=>{if(this.foco===l&&tela==='menu'&&this.indo===false&&this.pronto())f()},60)},
  async som(l){this.acorda();if(!this.pronto())await new Promise(r=>setTimeout(r,60));if(!this.pronto())return;const H=this.HAR[(this.conta>>2)%4];this.conta=(this.conta|3)+1;this.soa([H[0]-12,H[1],H[2],H[l]+12],.5)},
  /* a seta da coluna sai voando até a tela escolhida */
  vai(l){if(this.indo!==false)return;this.indo=l;const pn=performance.now();this.e.toque[l]=pn;this.e.fx.push({l,t:pn,j:0});this.som(l);if(CALMO||!this.G)return ir(ORDEM[l]);this.voa(l)},
  /* a câmera sobe junto com a seta: o menu desce, a tela nova chega por cima e a seta pousa ao lado do título dela.
     A tela já abre no começo; clicar ou apertar qualquer tecla pula o resto */
  voa(l){const G=this.G,M=$('menu'),H=innerHeight,u=(l-1.5)*G.lw,S=G.P(u,0),C=G.P(u,G.L*.5);M.style.animation='none';ir(ORDEM[l]);M.hidden=false;M.inert=true;
    const Z=[$('topo'),$(TELAS[ORDEM[l]][1])];for(const z of Z)z.style.animation='none';const al=$('tN').firstChild,R=al.getBoundingClientRect(),T=[R.left+R.width/2,R.top+R.height/2];al.style.opacity=0;
    const d=nitidez(),W=innerWidth,v=el('canvas',{id:'voo'}),g=v.getContext('2d'),A={...ap,forma:Array(4).fill('seta')},cor=ap.cores[l];v.width=W*d;v.height=H*d;document.body.append(v);
    const suave=k=>k<.5?4*k*k*k:1-(2-2*k)**3/2,lim=k=>Math.max(0,Math.min(1,k)),B2=[C[0]*.55+T[0]*.45,T[1]+H*.04],em=k=>[0,1].map(i=>(1-k)**3*S[i]+3*(1-k)**2*k*C[i]+3*(1-k)*k*k*B2[i]+k**3*T[i]);
    const poe=c=>{M.style.transform=`translateY(${c*H}px)`;for(const z of Z)z.style.transform=`translateY(${(c-1)*H}px)`};poe(0);let t0=0,vivo=true;
    const fim=()=>{if(!vivo)return;vivo=false;removeEventListener('pointerdown',fim,true);removeEventListener('keydown',fim,true);v.remove();M.hidden=tela!=='menu';M.inert=false;M.style.transform=M.style.animation='';for(const z of Z){z.style.transform='';if(z.hidden)z.style.animation='';}al.style.opacity='';al.animate([{transform:'scale(1.45)'},{transform:'scale(.9)',offset:.55},{transform:'none'}],{duration:240,easing:'ease-out'})};
    addEventListener('pointerdown',fim,true);addEventListener('keydown',fim,true);
    const passo=pn=>{if(!vivo)return;t0||=pn;const t=pn-t0;if(t>=760)return fim();this.quadro();poe(suave(lim((t-110)/600)));
      g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);const K=t=>suave(lim((t-90)/650)),k=K(t),ag=Math.sin(Math.PI*lim(t/110)),p=em(k),z=(G.s*(1+.4*Math.sin(Math.PI*Math.min(1,k*1.25)))*(1-k)+26*k)*(1-.12*ag);
      /* rastro: fita da cor da seta que afina para trás */
      const E=[],D=[];for(let i=0;i<=16;i++){const a=em(K(t-i*9)),b=em(K(t-i*9)-.02),x=a[0]-b[0],y=a[1]-b[1],h=Math.hypot(x,y)||1,w=z*.27*(1-i/16);E.push([a[0]-y/h*w,a[1]+x/h*w]);D.unshift([a[0]+y/h*w,a[1]-x/h*w])}
      const q=em(K(t-144));if(Math.hypot(q[0]-p[0],q[1]-p[1])>4){const c=g.createLinearGradient(p[0],p[1],q[0],q[1]);c.addColorStop(0,cor+'99');c.addColorStop(1,cor+'00');g.fillStyle=c;g.beginPath();for(const o of[...E,...D])g.lineTo(...o);g.fill()}
      g.globalAlpha=1;nota(g,A,l,p[0],p[1]+ag*G.s*.12,z);requestAnimationFrame(passo)};requestAnimationFrame(passo)}
};
ORDEM.forEach((k,l)=>{const b=$('m'+l);b.onclick=()=>Menu.vai(l);b.onpointerenter=e=>{if(e.pointerType==='mouse')Menu.passa(l)};b.onpointerleave=()=>{if(Menu.foco===l)Menu.foco=-1};b.onfocus=()=>{if(b.matches(':focus-visible'))Menu.passa(l)};b.onblur=()=>{if(Menu.foco===l)Menu.foco=-1}});
for(const t of['pointerdown','keydown'])addEventListener(t,()=>Menu.acorda(),{once:true,capture:true});
addEventListener('keydown',e=>{if(tela!=='menu'||Jogo.modo!=='fora'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;const l=e.code in SETAS?SETAS[e.code]:ap.teclas.indexOf(e.code);if(l>=0&&l<4){e.preventDefault();Menu.vai(l)}});
{const b=$('mTela');b.hidden=!document.fullscreenEnabled;b.onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}}

Nuvem.avisar=()=>{if(tela==='bib'&&Jogo.modo==='fora')lista()};Nuvem.liga();ir('menu');
(function laco(){try{if(Jogo.modo!=='fora')Jogo.quadro();else if(tela==='menu')Menu.quadro();else if(tela==='bib'){if(sel)pvB.quadro()}else if(tela==='apa')pvA.quadro();else Ed.quadro()}finally{requestAnimationFrame(laco)}})();
