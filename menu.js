/* Menu principal: a própria pista do jogo. Cada opção é uma coluna; clicar nela ou apertar a seta dela no teclado abre a tela */
const Menu={e:{t:0,notas:[],lin:[],baixo:[0,0,0,0],toque:[-9e9,-9e9,-9e9,-9e9],fx:[],juiz:null,combo:0,quieta:1},cv:$('mCv'),foco:-1,indo:false,prox:0,
  abre(){$('mAnim').hidden=!CALMO;this.desde=performance.now();this.indo=false;this.foco=-1;this.e.baixo.fill(0);this.e.fx.length=0;document.activeElement?.blur()},
  quadro(){const c=this.cv,d=nitidez(),W=c.clientWidth,H=c.clientHeight,e=this.e,pn=performance.now();if(!W)return;mede(pn);if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
    const ce=W<700,A={...ap,forma:Array(4).fill('seta'),ori:'baixo',larg:ce?W:Math.min(960,W*.8),pos:0,incl:ce?0:46,tras:.18,vel:.75,dist:ce?27:29,tam:ce?84:62,vao:0,nevoa:true,brilho:true,fx:!CALMO,julga:false,grade:true,pulso:true,borda:ce?0:ap.borda};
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
  vai(l){if(this.indo!==false)return;this.indo=l;this.som(l);if(CALMO||!this.G)return ir(ORDEM[l]);this.sobe(l)},
  /* a coluna escolhida acende, vem para a frente e sobe até sair, levando a seta e o nome dela, e puxa as outras logo atrás.
     Embaixo fica só o fundo, com uma luz da cor dela; a tela nova aparece inteira, de uma vez, quando as colunas já saíram.
     A tela já abre no começo: clicar ou apertar qualquer tecla pula o resto */
  sobe(l){const G=this.G,M=$('menu'),cv=this.cv,W=cv.clientWidth,H=cv.clientHeight,d=cv.width/W,S=G.P((l-1.5)*G.lw,0),ti=M.querySelector('h1'),bot=[0,1,2,3].map(i=>$('m'+i)),cor=ap.cores[l];
    M.style.animation='none';ir(ORDEM[l]);M.hidden=false;M.inert=true;M.style.background='none';$('mTela').style.visibility='hidden';this.e.fx.length=0;
    const Z=[$('topo'),$(TELAS[ORDEM[l]][1])];for(const z of Z)z.style.animation='none';const al=$('tN').firstChild;al.style.opacity=0;
    const A={...ap,forma:Array(4).fill('seta')},base=el('canvas'),bg=base.getContext('2d'),c=cv.getContext('2d');base.width=cv.width;base.height=cv.height;
    /* bordas das colunas, em linha reta de cima a baixo da tela */
    const X=[0,1,2,3,4].map(i=>{const a=G.P((i-2)*G.lw,0),b=G.P((i-2)*G.lw,G.L*.5),k=(b[0]-a[0])/(b[1]-a[1]);return y=>a[0]+(y-a[1])*k}),fora=60;
    const col=i=>{c.beginPath();c.moveTo(X[i](-fora),-fora);c.lineTo(X[i+1](-fora),-fora);c.lineTo(X[i+1](H),H);c.lineTo(X[i](H),H);c.closePath()};
    const lim=k=>Math.max(0,Math.min(1,k)),su=k=>k<.5?4*k*k*k:1-(2-2*k)**3/2;let t0=0,vivo=true,pop=false;
    const pousa=()=>{if(pop)return;pop=true;al.style.opacity='';al.animate([{transform:'scale(0)'},{transform:'scale(1.3)',offset:.6},{transform:'none'}],{duration:260,easing:'ease-out'})};
    const fim=()=>{if(!vivo)return;vivo=false;removeEventListener('pointerdown',fim,true);removeEventListener('keydown',fim,true);M.hidden=tela!=='menu';M.inert=false;M.style.animation=M.style.background=ti.style.transform=$('mTela').style.visibility='';for(const b of bot)b.style.transform=b.style.transition='';for(const z of Z){z.style.transform='';if(z.hidden)z.style.animation=''}pousa()};
    addEventListener('pointerdown',fim,true);addEventListener('keydown',fim,true);for(const b of bot)b.style.transition='none';
    const poe=(i,t)=>{const eu=i===l,ap_=Math.sin(Math.PI*lim(t/140)),q=su(lim((t-(eu?90:150+Math.abs(i-l)*75))/(eu?480:460))),z=eu?1+.05*lim((t-60)/160):1,dy=(eu?ap_*7:0)-q*(H+fora),m=(X[i](H)+X[i+1](H))/2;if(q>=1){bot[i].style.transform=`translateY(${-H*2}px)`;return}
      c.save();c.translate(m,dy);c.scale(z,1);c.translate(-m,0);col(i);c.fillStyle=ap.fundo;c.fill();c.save();c.clip();c.drawImage(base,0,0,W,H);
      if(eu){const b=c.createLinearGradient(0,H,0,0);b.addColorStop(0,cor+'b0');b.addColorStop(1,cor+'20');c.globalAlpha=lim(t/70);c.fillStyle=b;c.fillRect(-W,-fora,W*3,H+fora);c.globalAlpha=1}c.restore();
      c.strokeStyle=ap.linha;c.lineWidth=ap.borda||1;col(i);c.stroke();if(eu)nota(c,A,l,S[0],S[1],G.s*(1+.08*ap_));c.restore();bot[i].style.transform=`translateY(${dy}px) scale(${z})`};
    const passo=pn=>{if(!vivo)return;t0||=pn;const t=pn-t0;if(t>=920)return fim();this.e.toque[l]=-9e9;this.quadro();bg.setTransform(1,0,0,1,0,0);bg.clearRect(0,0,base.width,base.height);bg.drawImage(cv,0,0);
      c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);
      const f=1-su(lim((t-560)/340));if(f>0){c.globalAlpha=f;const b=c.createLinearGradient(0,0,0,H);b.addColorStop(0,ap.fundo);b.addColorStop(1,ap.fundo2);c.fillStyle=b;c.fillRect(0,0,W,H);
        const o=c.createLinearGradient(0,H,0,H*.1);o.addColorStop(0,cor+'55');o.addColorStop(1,cor+'00');c.globalAlpha=lim((t-90)/200)*(1-lim((t-330)/230));col(l);c.fillStyle=o;c.fill();c.globalAlpha=1}
      for(const z of Z)z.style.transform=f<1?`translateY(${f*22}px)`:'';
      for(let i=0;i<4;i++)if(i!==l)poe(i,t);poe(l,t);ti.style.transform=`translateY(${-su(lim((t-160)/420))*H*.5}px)`;
      if(t>760)pousa();requestAnimationFrame(passo)};
    passo(performance.now())}
};
ORDEM.forEach((k,l)=>{const b=$('m'+l);b.onclick=()=>Menu.vai(l);b.onpointerenter=e=>{if(e.pointerType==='mouse')Menu.passa(l)};b.onpointerleave=()=>{if(Menu.foco===l)Menu.foco=-1};b.onfocus=()=>{if(b.matches(':focus-visible'))Menu.passa(l)};b.onblur=()=>{if(Menu.foco===l)Menu.foco=-1}});
for(const t of['pointerdown','keydown'])addEventListener(t,()=>Menu.acorda(),{once:true,capture:true});
addEventListener('keydown',e=>{if(tela!=='menu'||Jogo.modo!=='fora'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;const l=e.code in SETAS?SETAS[e.code]:ap.teclas.indexOf(e.code);if(l>=0&&l<4){e.preventDefault();Menu.vai(l)}});
$('mAnim').onclick=()=>{movimento(true);$('mAnim').hidden=true};
{const b=$('mTela');b.hidden=!document.fullscreenEnabled;b.onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}}

Nuvem.avisar=()=>{if(tela==='bib'&&Jogo.modo==='fora')lista()};Nuvem.liga();ir('menu');
(function laco(){try{if(Jogo.modo!=='fora')Jogo.quadro();else if(tela==='menu')Menu.quadro();else if(tela==='bib'){if(sel)pvB.quadro()}else if(tela==='apa')pvA.quadro();else Ed.quadro()}finally{requestAnimationFrame(laco)}})();
