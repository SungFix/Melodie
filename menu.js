/* Menu principal: a própria pista do jogo. Cada opção é uma coluna; clicar nela ou apertar a seta dela no teclado abre a tela */
const Menu={e:{t:0,notas:[],lin:[],baixo:[0,0,0,0],toque:[-9e9,-9e9,-9e9,-9e9],fx:[],juiz:null,combo:0,quieta:1},cv:$('mCv'),foco:-1,indo:false,prox:0,
  abre(){$('mAnim').hidden=!CALMO;this.desde=performance.now();this.indo=false;this.foco=-1;this.e.baixo.fill(0);this.e.fx.length=0;document.activeElement?.blur()},
  quadro(){const c=this.cv,d=nitidez(),W=c.clientWidth,H=c.clientHeight,e=this.e,pn=performance.now();if(!W)return;mede(pn);if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
    const ce=W<700,A={...ap,forma:Array(4).fill('seta'),ori:'baixo',larg:ce?W:Math.min(960,W*.8),pos:0,incl:ce?0:46,tras:.18,vel:.75,dist:ce?27:29,tam:ce?84:62,vao:0,nevoa:true,brilho:true,fx:!CALMO,julga:false,grade:true,pulso:true,borda:ce?0:ap.borda,semAlvo:this.liso};
    if(!CALMO){e.t=pn/1000;/* as notas do fundo são sorteadas e somem ao passar pelo alvo; a coluna apontada recebe mais */
      while(this.prox<e.t+5){this.prox=Math.max(this.prox,e.t+1.6);const l=this.foco>=0&&Math.random()<.6?this.foco:Math.floor(Math.random()*4);e.notas.push({t:this.prox,l,len:Math.random()<.16?.7:0,st:0});this.prox+=[.5,.5,1,1.5][Math.floor(Math.random()*4)]}
      for(const n of e.notas){if(n.st===0&&n.t<=e.t){n.st=n.len?2:1;e.toque[n.l]=pn;e.fx.push({l:n.l,t:pn,j:1,n:!n.len})}if(n.st===2&&e.t>n.t+n.len)n.st=1}while(e.notas[0]?.st===1)e.notas.shift();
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
  vai(l){if(this.indo!==false)return;this.indo=l;this.som(l);if(CALMO||!this.G)return ir(ORDEM[l]);this.sobe(l)},
  /* desenha o nome de um botão numa imagem e diz em que ponto da pista ele está */
  nome(b,G,H,d){const c=el('canvas'),g=c.getContext('2d'),B=b.getBoundingClientRect(),w=B.width+40,L=[...b.children].filter(x=>x.offsetWidth).map(x=>[x,x.getBoundingClientRect(),getComputedStyle(x)]),R=L[0][1],y0=R.top-24,h=L.at(-1)[1].bottom-y0+24,x=R.left+R.width/2,y=R.top+R.height/2;
    c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);g.scale(d,d);g.textAlign='center';for(const[e,q,S]of L){g.font=`${S.fontWeight} ${S.fontSize} ${S.fontFamily}`;if('letterSpacing'in g)g.letterSpacing=S.letterSpacing==='normal'?'0px':S.letterSpacing;const m=g.measureText(e.textContent),yy=q.top+q.height/2-y0+(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2;g.fillStyle=S.color;g.shadowColor='#121212';g.shadowBlur=10*d;g.shadowOffsetY=0;g.fillText(e.textContent,w/2,yy);g.shadowBlur=6*d;g.shadowOffsetY=2*d;g.fillText(e.textContent,w/2,yy)}
    const a=H-G.mg-y,D=G.k?G.L*(1/(1-a/G.L*(1-1/(1+G.k)))-1)/G.k:a,f=G.P(0,D)[2];return{c,w,h,y:y-y0,d:D,f,u:(x-G.cc)/f}},
  /* a linha da opção escolhida segue pista acima, na própria perspectiva: a ponta de baixo corre para o fundo levando a seta e o nome, com um rastro da cor dela.
     As outras vão em seguida, uma a cada batida, da mais perto para a mais longe. Enquanto isso o fundo vai ficando transparente, e a tela nova aparece inteira por trás, como uma troca.
     A tela já abre no começo: clicar ou apertar qualquer tecla pula o resto */
  sobe(l){const G=this.G,M=$('menu'),cv=this.cv,W=cv.clientWidth,H=cv.clientHeight,d=cv.width/W,S=G.P((l-1.5)*G.lw,0),ti=M.querySelector('h1'),bot=[0,1,2,3].map(i=>$('m'+i)),cor=ap.cores[l];
    /* os nomes passam a ser desenhados junto com as linhas, do ponto exato em que estavam: assim andam grudados nelas, sem tremer */
    const nomes=bot.map(b=>this.nome(b,G,H,d));M.style.animation='none';ir(ORDEM[l]);M.hidden=false;M.inert=true;M.style.background='none';$('mOp').style.visibility=$('mTela').style.visibility='hidden';this.e.fx.length=0;
    const Z=[$('topo'),$(TELAS[ORDEM[l]][1])];for(const z of Z)z.style.animation='none';const al=$('tN').firstChild;al.style.opacity=0;
    /* a tela nova já nasce no tamanho certo: desenha antes de aparecer (a segunda vez acerta o que mudou de medida na primeira) */
    for(let i=0;i<2;i++)tela==='edi'?Ed.quadro():tela==='apa'?pvA.quadro():sel&&pvB.quadro();
    const A={...ap,forma:Array(4).fill('seta')},vez=[0,1,2,3].sort((a,b)=>Math.abs(a-l)-Math.abs(b-l)||a-b),base=el('canvas'),bg=base.getContext('2d'),c=cv.getContext('2d');base.width=cv.width;base.height=cv.height;
    /* trecho da coluna i entre duas distâncias da pista */
    const col=(i,d1,d2)=>{const u=(i-2)*G.lw;c.beginPath();for(const[x,y]of[[u,d1],[u+G.lw,d1],[u+G.lw,d2],[u,d2]])c.lineTo(...G.P(x,y));c.closePath()},topo=G.L*1.02,vai=G.L*1.3-G.atras;
    const lim=k=>Math.max(0,Math.min(1,k)),su=k=>k<.5?4*k*k*k:1-(2-2*k)**3/2;let t=0,ant=0,vivo=true,pop=false;
    const pousa=()=>{if(pop)return;pop=true;al.style.opacity='';al.animate([{transform:'scale(0)'},{transform:'scale(1.3)',offset:.6},{transform:'none'}],{duration:260,easing:'ease-out'})};
    const fim=()=>{if(!vivo)return;vivo=false;removeEventListener('pointerdown',fim,true);removeEventListener('keydown',fim,true);M.hidden=tela!=='menu';M.inert=false;M.style.animation=M.style.background=ti.style.transform=$('mOp').style.visibility=$('mTela').style.visibility='';this.voando=false;for(const z of Z)if(z.hidden)z.style.animation='';pousa()};
    addEventListener('pointerdown',fim,true);addEventListener('keydown',fim,true);this.voando=true;
    const poe=(i,t)=>{const eu=i===l,k=lim((t-50-vez.indexOf(i)*115)/440),an=vai*k**2.1,e=G.atras+an,u=(i-1.5)*G.lw,lz=eu?lim(t/70):lim(k*6);
      /* rastro */
      if(an>0&&e-G.L*.5<topo){const y1=Math.max(G.atras,e-G.L*(eu?.5:.22)),y2=Math.min(topo,e),a=G.P(u,y1),b=G.P(u,Math.max(e,y1+1)),q=c.createLinearGradient(a[0],a[1],b[0],b[1]);q.addColorStop(0,ap.cores[i]+'00');q.addColorStop(1,ap.cores[i]+(eu?'70':'38'));col(i,y1,y2);c.globalAlpha=1-lim((k-.68)/.3);c.fillStyle=q;c.fill();c.globalAlpha=1}
      if(e<topo){c.save();col(i,e,topo);c.clip();c.drawImage(base,0,0,W,H);const a=G.P(u,e),b=G.P(u,topo),q=c.createLinearGradient(a[0],a[1],b[0],b[1]);q.addColorStop(0,ap.cores[i]+(eu?'b0':'58'));q.addColorStop(1,ap.cores[i]+(eu?'28':'00'));c.globalAlpha=lz;c.fillStyle=q;c.fillRect(0,0,W,H);c.restore();
        if(an>0){const p=G.P((i-2)*G.lw,e),z=G.P((i-1)*G.lw,e);c.strokeStyle=mistura(ap.cores[i],'#ffffff',.3);c.lineWidth=(eu?5:3)*p[2];c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(z[0],z[1]);c.stroke()}}
      const p=G.P(u,an);if(p[1]>-G.s)eu?nota(c,A,i,p[0],p[1],G.s*p[2]*(1+.08*Math.sin(Math.PI*lim(t/140)))):alvo(c,A,i,p[0],p[1],G.s*p[2],false,true);
      const N=nomes[i],n=G.P(N.u,N.d+an),z=n[2]/N.f;if(n[1]>-40){c.globalAlpha=lim((n[1]+20)/(H*.12));c.drawImage(N.c,n[0]-N.w/2*z,n[1]-N.y*z,N.w*z,N.h*z);c.globalAlpha=1}};
    const passo=pn=>{if(!vivo)return;/* se o computador engasgar num quadro, a animação espera em vez de pular */t+=ant?Math.min(45,pn-ant):0;ant=pn;if(t>=960)return fim();this.e.fx.length=0;this.liso=true;this.quadro();this.liso=false;bg.setTransform(1,0,0,1,0,0);bg.clearRect(0,0,base.width,base.height);bg.drawImage(cv,0,0);
      c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);
      const m=lim((t-90)/760),f=1-m*m*(3-2*m);if(f>0){c.globalAlpha=f;const b=c.createLinearGradient(0,0,0,H);b.addColorStop(0,ap.fundo);b.addColorStop(1,ap.fundo2);c.fillStyle=b;c.fillRect(0,0,W,H);
        c.globalAlpha=1}
      for(let i=0;i<4;i++)if(i!==l)poe(i,t);poe(l,t);ti.style.transform=`translateY(${-su(lim((t-160)/420))*H*.5}px)`;
      if(t>800)pousa();requestAnimationFrame(passo)};
    requestAnimationFrame(passo)}
};
ORDEM.forEach((k,l)=>{const b=$('m'+l);b.onclick=()=>Menu.vai(l);b.onpointerenter=e=>{if(e.pointerType==='mouse')Menu.passa(l)};b.onpointerleave=()=>{if(Menu.foco===l)Menu.foco=-1};b.onfocus=()=>{if(b.matches(':focus-visible'))Menu.passa(l)};b.onblur=()=>{if(Menu.foco===l)Menu.foco=-1}});
for(const t of['pointerdown','keydown'])addEventListener(t,()=>Menu.acorda(),{once:true,capture:true});
addEventListener('keydown',e=>{if(tela!=='menu'||Jogo.modo!=='fora'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;const l=e.code in SETAS?SETAS[e.code]:ap.teclas.indexOf(e.code);if(l>=0&&l<4){e.preventDefault();Menu.vai(l)}});
$('mAnim').onclick=()=>{movimento(true);$('mAnim').hidden=true};
{const b=$('mTela');b.hidden=!document.fullscreenEnabled;b.onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}}

Nuvem.avisar=()=>{if(tela==='pub'){Publica.lista();if(Publica.s&&!$('pbD').hidden&&!Publica.oc)Publica.mostra()}if(tela==='bib'&&Jogo.modo==='fora')lista()};Nuvem.liga();ir('menu');
(function laco(){try{if(Jogo.modo!=='fora')Jogo.quadro();else if(tela==='menu')Menu.quadro();else if(tela==='bib'){if(sel)pvB.quadro()}else if(tela==='apa')pvA.quadro();else if(tela==='pub'){if(!$('pbF').hidden)pvC.quadro()}else if(!Menu.voando)Ed.quadro()}finally{requestAnimationFrame(laco)}})();
