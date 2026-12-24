/* Menu principal: a própria pista do jogo. Cada opção é uma coluna; clicar nela ou apertar a seta dela no teclado abre a tela */
const Menu={e:{t:0,notas:[],lin:[],baixo:[0,0,0,0],toque:[-9e9,-9e9,-9e9,-9e9],fx:[],juiz:null,combo:0,quieta:1},cv:$('mCv'),foco:-1,indo:false,prox:0,
  abre(){this.indo=false;this.foco=-1;this.e.baixo.fill(0);this.e.fx.length=0;document.activeElement?.blur()},
  quadro(){const c=this.cv,d=nitidez(),W=c.clientWidth,H=c.clientHeight,e=this.e,pn=performance.now();if(!W)return;mede(pn);if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
    const ce=W<700,A={...ap,forma:Array(4).fill('seta'),ori:'baixo',larg:ce?W:Math.min(960,W*.8),pos:0,incl:ce?0:46,vel:.75,dist:ce?27:29,tam:ce?84:62,vao:0,nevoa:true,brilho:true,fx:!CALMO,julga:false,grade:true,pulso:true,borda:ce?0:ap.borda};
    if(!CALMO){e.t=pn/1000;/* as notas do fundo são sorteadas e somem ao passar pelo alvo; a coluna apontada recebe mais */
      while(this.prox<e.t+5){this.prox=Math.max(this.prox,e.t+1.6);const l=this.foco>=0&&Math.random()<.6?this.foco:Math.floor(Math.random()*4);e.notas.push({t:this.prox,l,len:Math.random()<.16?.7:0,st:0});this.prox+=[.5,.5,1,1.5][Math.floor(Math.random()*4)]}
      for(const n of e.notas){if(n.st===0&&n.t<=e.t){n.st=n.len?2:1;e.toque[n.l]=pn;e.fx.push({l:n.l,t:pn,j:1})}if(n.st===2&&e.t>n.t+n.len)n.st=1}while(e.notas[0]?.st===1)e.notas.shift();
      e.lin=[];for(let k=Math.floor(e.t);k<e.t+7;k++)e.lin.push([k,k%4===0])}
    for(let l=0;l<4;l++)e.baixo[l]=this.indo===l||this.foco===l&&!this.indo?1:0;const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);const G=desenha(g,{x:0,y:0,w:W,h:H},e,A);
    if(this.lg!==Math.round(G.w)){this.lg=Math.round(G.w);$('mOp').style.width=this.lg+'px'}
    const B=$('mLg').children;if(!CALMO)for(let k=0;k<4;k++)B[k].style.transform='scaleY('+(.62+.38*Math.abs(Math.sin(pn/(330+k*70)+k*1.3))).toFixed(3)+')'},
  /* toca uma nota, acende a coluna e só então troca de tela */
  async vai(l){if(this.indo!==false)return;this.indo=l;const pn=performance.now();this.e.toque[l]=pn;this.e.fx.push({l,t:pn,j:0});
    try{await Promise.race([Som.ligar(),new Promise(r=>setTimeout(r,250))]);const a=Som.ac,o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type='triangle';o.frequency.value=[523.25,659.26,783.99,1046.5][l];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(g).connect(Som.out);o.start(t);o.stop(t+.5)}catch{}
    setTimeout(()=>{if(tela==='menu')ir(ORDEM[l])},CALMO?0:210)}
};
ORDEM.forEach((k,l)=>{const b=$('m'+l);b.onclick=()=>Menu.vai(l);b.onpointerenter=e=>{if(e.pointerType==='mouse')Menu.foco=l};b.onpointerleave=()=>{if(Menu.foco===l)Menu.foco=-1};b.onfocus=()=>{if(b.matches(':focus-visible'))Menu.foco=l};b.onblur=()=>{if(Menu.foco===l)Menu.foco=-1}});
addEventListener('keydown',e=>{if(tela!=='menu'||Jogo.modo!=='fora'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;const l=e.code in SETAS?SETAS[e.code]:ap.teclas.indexOf(e.code);if(l>=0&&l<4){e.preventDefault();Menu.vai(l)}});
{const b=$('mTela');b.hidden=!document.fullscreenEnabled;b.onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}}

Nuvem.avisar=()=>{if(tela==='bib'&&Jogo.modo==='fora')lista()};Nuvem.liga();ir('menu');
(function laco(){try{if(Jogo.modo!=='fora')Jogo.quadro();else if(tela==='menu')Menu.quadro();else if(tela==='bib'){if(sel)pvB.quadro()}else if(tela==='apa')pvA.quadro();else Ed.quadro()}finally{requestAnimationFrame(laco)}})();
