/* Partida: julgamento, placar, pausa e resultado */
/* no Extremo as notas também correm mais na pista */
const JN=['Perfeito','Ótimo','Bom','Errou'],recs=guarda.get('rec',{});
const letra=a=>a>=97?'S':a>=90?'A':a>=80?'B':a>=65?'C':'D',minseg=t=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const Jogo={
  modo:'fora',e:{t:0,st:.12,notas:[],baixo:[0,0,0,0],toque:[0,0,0,0],fx:[],juiz:null,combo:0},espera:0,
  async comeca(s,i,df,volta,bt){
    if(this.oc)return;s=fase(s,i,df);this.oc=true;bt=bt?.querySelector('span')||bt;const tx=bt?.textContent;
    try{await Som.ligar();await Som.aquecer(s,p=>{if(bt)bt.textContent='Afinando '+p+'%'})}catch{if(bt)bt.textContent=tx;this.oc=false;return avisa('Sem som','O navegador não liberou o som. Toque no botão outra vez.')}
    if(bt)bt.textContent=tx;this.oc=false;
    this.p?.parar();Object.assign(this,{s,i,df,volta});const ct=this.ct=contagem(s),lead=ct.tam*ct.st;
    this.p=new Tocador(s,0,lead,{foco:this.g=grupo(s,i)});this.q={pts:0,combo:0,max:0,hit:[0,0,0,0],acc:0,vida:50,mudo:false,fim:false};
    Object.assign(this.e,{mapa:rolagem(s),lin:linhas(s),notas:partitura(s,i,df),combo:0,juiz:null,conta:''});this.e.baixo.fill(0);this.e.fx.length=0;this.dur=dura(s);
    /* esperas: trechos de três segundos ou mais sem seta, do fim da última até a próxima */
    this.esp=[];{let f=0;for(const n of this.e.notas){if(n.t-f>=3)this.esp.push([f,n.t]);f=Math.max(f,n.t+n.len)}}this.proxima(-1);
    contaBips(ct,ct.st,this.p.t0-lead);
    document.activeElement?.blur();document.body.style.overflow='hidden';
    this.seg='';$('hZ').textContent='de '+minseg(this.dur);this.nome=nomeFaixa(s,i)+', '+DIF[df].n;$('hT').textContent=$('uT').textContent=s.t;$('hI').textContent=$('uI').textContent=this.nome;$('uC').replaceChildren(capa(s,64));
    this.mostra('joga');this.placar();Hud.lugar()},
  mostra(m){this.modo=m;$('jogo').hidden=m==='fora';$('pPausa').hidden=m!=='pausa';$('pFim').hidden=m!=='fim';$('mexe').hidden=m!=='edita';$('jogo').classList.toggle('edita',m==='edita');$('pausa').hidden=m!=='joga'&&m!=='edita';if(m==='pausa')$('volta').focus();if(m==='fim')$('denovo').focus()},
  pausar(){if(this.modo!=='joga'||this.q.fim)return;this.espera=0;Som.ac.suspend();const t=Math.max(0,this.e.t);$('uP').style.width=Math.min(100,t/this.dur*100)+'%';$('uA').textContent=minseg(t)+' de '+minseg(this.dur)+' · '+$('hP').textContent+' de precisão · '+this.q.hit[3]+(this.q.hit[3]===1?' erro':' erros');this.mostra('pausa')},
  voltar(){this.mostra('joga');document.activeElement?.blur();this.e.baixo.fill(0);this.espera=performance.now()+1500},
  sair(){this.p?.parar();this.p=null;Som.ligar();this.espera=0;this.mostra('fora');document.body.style.overflow='';this.volta?.()},
  mudo(m){if(this.q.mudo===m)return;this.q.mudo=m;for(const k of this.g)this.p.faixa(k).m.gain.setTargetAtTime(m?0:1,Som.ac.currentTime,m?.015:.004)},
  placar(){const q=this.q,n=q.hit.reduce((a,b)=>a+b);$('hS').textContent=q.pts.toLocaleString('pt-BR');$('hC').textContent=q.combo;{const m=1+Math.min(3,Math.floor(q.combo/20)),x=$('hX');x.textContent='×'+m;x.style.setProperty('--p',m===4?1:q.combo%20/20);x.classList.toggle('sobe',m>1)}const pr=n?Math.round(q.acc/n*100):100;$('hP').textContent=pr+'%';$('hL').textContent=letra(pr);$('hE').textContent=q.hit[3];const v=$('vida').firstElementChild.style;v.width=q.vida+'%';v.background=q.vida<25?ap.cores[1]:'';this.e.combo=q.combo},
  erro(conta=true){const q=this.q;if(conta){q.hit[3]++;$('hE').getAnimations().forEach(a=>a.cancel());$('hE').animate([{background:'#ff7b72',color:'#1d0503',textShadow:'none'},{background:'#ff7b72',color:'#1d0503',textShadow:'none',offset:.6},{}],650)}q.combo=0;q.vida=Math.max(0,q.vida-DIF[this.df].dano);this.e.juiz={s:JN[3],t:performance.now()};this.mudo(true);Som.bip(110,Som.ac.currentTime,.14,.09,'square');this.placar();if(q.vida<=0&&!ap.treino)this.acaba(false)},
  acerto(n,dt){const q=this.q,w=DIF[this.df].jan,a=Math.abs(dt),j=a<.045*w?0:a<.09*w?1:2,p=performance.now();n.st=n.len?2:1;q.hit[j]++;q.acc+=[1,.75,.4][j];q.combo++;q.max=Math.max(q.max,q.combo);
    if(n.de?.st===2)q.pts+=150; // tocou ao lado sem soltar a comprida
    q.pts+=[350,200,100][j]*(1+Math.min(3,Math.floor(q.combo/20)));q.vida=Math.min(100,q.vida+[2.4,1.6,.8][j]);this.e.juiz={s:JN[j],t:p};this.e.fx.push({l:n.l,t:p,j,d:dt,n:!n.len,z:n.de&&.72});this.mudo(false);this.placar()},
  aperta(l){if(this.modo!=='joga'||this.espera||this.q.fim)return;this.e.baixo[l]=1;this.e.toque[l]=performance.now();const t=this.p.agora(),w=.135*DIF[this.df].jan;
    for(const n of this.e.notas){if(n.t>t+w)break;if(!n.st&&n.l===l&&Math.abs(n.t-t)<=w)return this.acerto(n,t-n.t)}
    if((this.df==='dificil'||this.df==='extremo')&&t>0){this.q.vida=Math.max(1,this.q.vida-2);this.placar()}},
  solta(l){this.e.baixo[l]=0},
  /* contador da próxima seta: só aparece nas esperas longas; nos três últimos segundos ele pulsa */
  proxima(t){const w=this.esp.find(x=>t>=x[0]+.35&&t<x[1]),c=Hud.el('prox').classList;c.toggle('on',!!w);if(!w){this.falta=0;return}const r=w[1]-t,n=Math.ceil(r);c.toggle('leve',r<1.3);$('hN').style.setProperty('--p',(r/(w[1]-w[0])).toFixed(3));
    if(n!==this.falta){this.falta=n;$('hQ').textContent=n;if(n<4&&!CALMO)$('hN').animate([{transform:'scale(1.16)'},{transform:'none'}],{duration:320,easing:'ease-out'})}},
  anda(t){this.proxima(t);const q=this.q,w=.135*DIF[this.df].jan;
    for(const n of this.e.notas){if(n.t>t+.2)break;
      if(!n.st){if(t-n.t>w){n.st=3;this.erro();if(q.fim)return}}
      else if(n.st===2){if(t>=n.t+n.len){n.st=1;q.pts+=100;this.e.fx.push({l:n.l,t:performance.now(),j:0});this.placar()}else if(!this.e.baixo[n.l]){if(t>n.t+n.len-.14)n.st=1;else{n.st=3;this.erro(false);if(q.fim)return}}}}
    const f=Math.max(0,Math.min(1,t/this.dur)),sg=minseg(Math.min(this.dur,Math.floor(Math.max(0,t))))+Math.floor(f*100);$('prog').firstElementChild.style.width=f*100+'%';if(sg!==this.seg){this.seg=sg;$('hA').textContent=minseg(Math.min(this.dur,Math.floor(Math.max(0,t))));$('hF').textContent=Math.floor(f*100)+'%'}if(t>this.dur+.6)this.acaba(true)},
  acaba(bom){const q=this.q;if(q.fim)return;q.fim=true;if(!bom)Som.out.gain.setTargetAtTime(0,Som.ac.currentTime,.3);
    setTimeout(()=>{if(this.q!==q||this.modo==='fora')return;this.p.parar();const n=q.hit.reduce((a,b)=>a+b)||1,a=Math.round(q.acc/n*100),k=[this.s.id,this.i,this.df].join('_'),v=recs[k],novo=bom&&!ap.treino&&(!v||q.pts>v.p);if(novo){recs[k]={p:q.pts,a};guarda.set('rec',recs)}
      const foi=Math.min(100,Math.max(0,Math.round(this.e.t/this.dur*100)));$('zO').textContent=this.s.t+' · '+this.nome;
      $('zT').textContent=!bom?'A energia acabou':q.hit[3]===0?'Sem nenhum erro!':a>=90?'Que show!':a>=70?'Mandou bem':'Chegou ao fim';
      $('zMsg').textContent=!bom?'Você chegou a '+foi+'% da música. Tente uma dificuldade menor ou ligue o treino em Aparência.':novo?'':ap.treino?'No treino o recorde não é salvo.':v?'Seu recorde é '+v.p.toLocaleString('pt-BR')+'.':'';$('zMsg').hidden=!$('zMsg').textContent;
      $('zN').textContent=bom?letra(a):foi+'%';$('zA').textContent=bom?a+'%':'da música';$('zR').style.setProperty('--p',(bom?a:foi)/100);$('zR').classList.toggle('mal',!bom);
      $('zS').replaceChildren(q.pts.toLocaleString('pt-BR'),...(novo?[el('span',{textContent:'Novo recorde'})]:[]));
      const cor=['#f2f2f2','#a6a6a6','#636363','#ff7b72'],nm=['Perfeito','Ótimo','Bom','Erros'];$('zF').replaceChildren(...q.hit.map((h,k)=>el('i',{style:'flex:'+h+';background:'+cor[k],hidden:!h})));$('zF').setAttribute('aria-label',nm.map((x,k)=>x+' '+q.hit[k]).join(', '));
      $('zB').replaceChildren(...q.hit.map((h,k)=>el('div',{},el('b',{textContent:h}),el('span',{},el('i',{style:'background:'+cor[k]}),nm[k]))),el('div',{},el('b',{textContent:q.max}),el('span',{textContent:'Sequência'})),el('div',{},el('b',{textContent:a+'%'}),el('span',{textContent:'Precisão'})));this.mostra('fim')},bom?200:1000)},
  quadro(){if(this.modo==='fora')return;if(this.modo==='edita')return Hud.pv.quadro();const cv=$('cv'),d=nitidez(),W=innerWidth,H=innerHeight;if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
    const p=performance.now();mede(p);if(this.espera&&p>=this.espera){this.espera=0;Som.ac.resume()}
    const t=this.modo==='fim'?this.e.t:this.p.agora();if(this.modo==='joga'&&!this.espera&&!this.q.fim)this.anda(t);
    this.e.t=t;const ct=this.ct,L=ct.tam*ct.st;this.e.conta=this.espera?Math.ceil((this.espera-p)/500):t<0&&t>-L?(k=>k>=ct.n-1?'Já!':String(k+1))(Math.floor((t+L)/(ct.bt*ct.st))):'';
    const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);this.G=desenha(g,{x:0,y:0,w:W,h:H},this.e,this.s.rx?{...ap,vel:ap.vel*RX.rola}:ap)}
};
const SETAS={ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3},qual=c=>SETAS[c]??(ap.teclas.indexOf(c)+1?ap.teclas.indexOf(c):undefined);
addEventListener('keydown',e=>{if(Jogo.modo==='fora'||Jogo.modo==='edita')return;
  if(e.code==='Escape'){e.preventDefault();return Jogo.modo==='joga'?Jogo.pausar():Jogo.modo==='pausa'?Jogo.voltar():0}
  const l=qual(e.code);if(Jogo.modo==='joga'&&l!==undefined){e.preventDefault();if(!e.repeat)Jogo.aperta(l)}});
addEventListener('keyup',e=>{const l=qual(e.code);if(l!==undefined)Jogo.solta(l)});
{const dedos=new Map();
$('cv').addEventListener('pointerdown',e=>{if(Jogo.modo!=='joga'||!Jogo.G)return;e.preventDefault();const l=Jogo.G.seta(e.clientX,e.clientY);dedos.set(e.pointerId,l);Jogo.aperta(l)});
for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(dedos.has(e.pointerId)){Jogo.solta(dedos.get(e.pointerId));dedos.delete(e.pointerId)}})}
$('jogo').addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)Jogo.pausar()});addEventListener('blur',()=>Jogo.e.baixo.fill(0));addEventListener('resize',()=>{if(Jogo.modo!=='fora')Hud.lugar()});
$('pausa').onclick=()=>Jogo.pausar();$('volta').onclick=()=>Jogo.voltar();$('sai1').onclick=$('sai2').onclick=()=>Jogo.sair();
$('reco').onclick=$('denovo').onclick=()=>Jogo.comeca(Jogo.s,Jogo.i,Jogo.df,Jogo.volta);

/* Janelinha de avisos e códigos (o navegador bloqueia alert e confirm aqui) */
function janela({t,m='',x,edita,b}){const d=$('dlg');$('dT').textContent=t;$('dM').textContent=m;$('dE').textContent='';const a=$('dX');a.hidden=x===undefined;a.value=x??'';a.readOnly=!edita;$('dB').replaceChildren();
  return new Promise(ok=>{const sai=v=>{d.onclose=null;if(d.open)d.close();ok(v)};d.onclose=()=>{if(!d.open)ok(null)};
    b.forEach(([n,f,go])=>{const q=document.createElement('button');q.textContent=n;if(go)q.className='go';q.onclick=async()=>{try{const r=f?await f(a.value,q):null;if(r!==false)sai(r)}catch(e){$('dE').textContent=e.message||'Não deu certo.'}};$('dB').append(q)});
    if(!d.open)d.showModal();if(x!==undefined&&!edita)a.select()})}
const avisa=(t,m)=>janela({t,m,b:[['Entendi',null,1]]}),pergunta=(t,m,sim)=>janela({t,m,b:[[sim,()=>true,1],['Cancelar',()=>null]]});
const mostraCodigo=(t,m,x)=>janela({t,m,x,b:[['Copiar',async(v,q)=>{try{await navigator.clipboard.writeText(v);q.textContent='Copiado'}catch{$('dX').select();throw Error('O navegador não deixou copiar sozinho. O texto já está selecionado: copie com Ctrl C ou segurando o dedo.')}return false},1],['Fechar',null]]});
