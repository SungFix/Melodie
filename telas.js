/* Telas: biblioteca, aparência e ligações entre as partes */
const nomeTecla=c=>c.replace(/^Key|^Digit/,'').replace('Space','Espaço').replace('Semicolon','Ç / ;').replace(/^Numpad/,'Num ');
let tela='menu',aba='minhas',sel=null,iFaixa=0,df=guarda.get('df','normal'),ouve=null;if(!DIF[df])df='normal';
const pvB=new Previa($('pvBib')),pvA=new Previa($('pvApa'));
/* as quatro telas do menu, cada uma com a sua seta: [nome, tela, lado] */
const TELAS={jogar:['Jogar','bib'],catalogo:['Catálogo','bib'],editor:['Editor','edi'],opcoes:['Opções','apa']},ORDEM=Object.keys(TELAS);
TELAS.publicar=['Publicar música','pub']; // abre a partir do catálogo, por isso não tem coluna no menu
function ir(k){const T=TELAS[k];tela=T?T[1]:'menu';pararOuvir();menuB(false);if(tela!=='edi')Ed.para();for(const z of['menu','bib','pub','edi','apa'])$(z).hidden=z!==tela;$('topo').hidden=!T;$('tempo').hidden=tela!=='edi';
  if(T){const l=k==='publicar'?1:ORDEM.indexOf(k),c=el('canvas'),d=nitidez(),g=c.getContext('2d');c.width=c.height=34*d;c.setAttribute('aria-hidden','true');g.scale(d,d);nota(g,{...ap,forma:Array(4).fill('seta')},l,17,17,26);$('tN').replaceChildren(c,T[0])}
  scrollTo(0,0);
  if(tela==='bib'){aba=k==='catalogo'?'geral':'minhas';$('bib').className=aba==='geral'?'cat':'';$('busca').value='';sel=null;lista()}
  if(tela==='pub')Publica.abre();if(tela==='edi')Ed.campos();if(tela==='apa')controles();if(tela==='menu')Menu.abre()}
const sobeTela=()=>ir(tela==='pub'?'catalogo':'menu');$('volta0').onclick=sobeTela;
addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&tela!=='menu'&&tela!=='edi'&&Jogo.modo==='fora'&&!document.querySelector('dialog[open]')&&$('fB').hidden&&!e.target.matches?.('input'))sobeTela()});

const nomeC=s=>{const l=[...new Set((s.c||[[0,4,4]]).map(k=>k[1]+'/'+k[2]))];return l.length>3?'variado':l.join(' e ')};
const chaveDe=x=>x.tipo+(x.chave||x.s.id);
/* músicas suas marcadas como principais: valem só neste navegador e funcionam mesmo sem a biblioteca geral */
let fixas=guarda.get('fixas',[]);if(!Array.isArray(fixas))fixas=[];
/* músicas do catálogo guardadas em Jogar: ficam inteiras neste navegador e tocam mesmo sem internet */
let salvas=guarda.get('salvas',{});if(!salvas||typeof salvas!=='object'||Array.isArray(salvas))salvas={};for(const k in salvas)try{salvas[k].s=limpa(salvas[k].s)}catch{delete salvas[k]}
const guardaSalva=x=>{if(salvas[x.chave])delete salvas[x.chave];else salvas[x.chave]={s:x.s,em:Date.now()};if(!guarda.set('salvas',salvas)&&salvas[x.chave]){delete salvas[x.chave];throw Error('Não há espaço neste navegador para guardar mais músicas.')}};
const minhasFixas=()=>fixas.filter(id=>Nuvem.minhas[id]&&!Nuvem.geral.some(g=>g.de===Nuvem.uid&&g.s.id===id&&Nuvem.prin.has(g.chave))).map(id=>({s:Nuvem.minhas[id].s,tipo:'minha',fixa:1}));
const ehPrin=x=>x.fixa||Nuvem.prin.has(x.chave);
function todas(){if(aba==='geral')return Nuvem.geral.map(g=>({...g,tipo:'geral'}));const fx=minhasFixas(),pr=Nuvem.geral.filter(g=>Nuvem.prin.has(g.chave)),po=(a,b)=>b.em-a.em;
  return[...fx,...pr.map(g=>({...g,tipo:'geral'})),...Object.values(Nuvem.minhas).sort(po).filter(m=>!fx.some(f=>f.s.id===m.s.id)).map(m=>({s:m.s,tipo:'minha'})),...Object.entries(salvas).filter(([k])=>!Nuvem.prin.has(k)).sort((a,b)=>po(a[1],b[1])).map(([chave,m])=>({s:m.s,tipo:'salva',chave}))]}
const tempo=s=>{const d=Math.round(dura(s));return Math.floor(d/60)+':'+String(d%60).padStart(2,'0')};
const rolaFicha=()=>{if(innerWidth<821)$('bib').scrollIntoView({behavior:CALMO?'auto':'smooth'})};
/* convite que aparece quando não há músicas, com o que fazer em seguida */
const vazio=(t,p,...b)=>el('div',{className:'vazio'},el('h2',{textContent:t}),el('p',{textContent:p}),el('div',{className:'opc'},...b.map(([i,n,f,go])=>el('button',{className:go?'go':'',onclick:f},ico(i),el('span',{textContent:n})))));
function lista(){
  const cat=aba==='geral',web=Nuvem.web,q=$('busca').value.trim().toLowerCase(),P=Nuvem.ped,T=todas();let V=T;
  if(!cat||!web){V=T.filter(x=>(x.s.t+' '+x.s.a).toLowerCase().includes(q));if(cat){if(P.fam)V=V.filter(x=>naFase(x.s).some(i=>familia(x.s.tr[i].i)===P.fam));if(P.ordem==='curtidas')V=[...V].sort((a,b)=>(Nuvem.curt.get(b.chave)||0)-(Nuvem.curt.get(a.chave)||0))}}
  $('filtros').hidden=!cat;$('bPub').hidden=!cat;$('bImp2').hidden=$('colar').hidden=cat;document.querySelectorAll('[data-ord]').forEach(b=>{b.hidden=b.dataset.ord==='jogadas'&&!web;b.setAttribute('aria-pressed',b.dataset.ord===P.ordem)});
  if(sel){const n=T.find(x=>chaveDe(x)===chaveDe(sel));sel=n||(cat&&web?sel:null)}
  if(!sel&&V.length&&innerWidth>820){sel=V[0];iFaixa=0}
  const E=Nuvem.estado;$('estado').textContent=cat&&E==='espera'?'Procurando músicas…':T.length&&!V.length?'Nenhuma música com esse nome.':'';
  const nomeG=x=>cat?'':ehPrin(x)?'Em destaque':x.tipo==='minha'?'Minhas músicas':'Guardadas do catálogo';let ug='';
  const itens=V.flatMap(x=>{const c=Nuvem.curt.get(x.chave)||0,jg=Nuvem.jog.get(x.chave)||0,m=melhor(x.s),g=nomeG(x),L=el('span',{className:'lado'},...(c?[el('span',{className:'cur',title:c+(c===1?' curtida':' curtidas')},ico('amei'),String(c))]:[]),...(cat&&jg?[el('span',{className:'cur',title:'Tocada '+jg+(jg===1?' vez':' vezes')},ico('tocar'),String(jg))]:[]),...(m?[el('i',{className:'nt',textContent:m,title:'Sua melhor nota nesta música'})]:[]),el('span',{textContent:tempo(x.s)}));
    const b=el('button',{className:cat?'cd':'it'},capa(x.s,cat?168:52),el('b',{textContent:x.s.t}),el('small',{textContent:x.s.a}),L);if(cat&&ehPrin(x))b.append(el('em',{textContent:'Destaque'}));b.setAttribute('aria-pressed',!!sel&&chaveDe(x)===chaveDe(sel));b.onclick=()=>{sel=x;iFaixa=0;pararOuvir();lista();rolaFicha()};const r=g&&g!==ug?[el('h3',{textContent:g}),b]:[b];ug=g;return r});
  if(!T.length&&!(cat&&E==='espera')){const criar=['editar','Criar uma música',()=>ir('editor'),1];
    if(!cat)itens.push(vazio('Sua lista está vazia','Crie uma música, traga um arquivo MIDI ou guarde alguma do catálogo.',criar,['importar','Importar',()=>$('bImp2').click()],['lupa','Ver o catálogo',()=>ir('catalogo')]));
    else if(E==='fora')itens.push(web||Nuvem.git?vazio('O catálogo não respondeu','Confira a sua internet e tente de novo.',['denovo','Tentar de novo',()=>web?Nuvem.procura():Nuvem.leGit(),1]):vazio('O catálogo ainda não está ligado aqui','Enquanto isso, dá para trocar músicas por código com qualquer pessoa.',['codigo','Usar um código',()=>$('colar').click(),1]));
    else if(P.busca||P.fam)itens.push(vazio('Nada encontrado','Nenhuma música combina com essa busca.',['denovo','Limpar a busca',()=>{$('busca').value='';$('fam').value='';Nuvem.ped={...P,busca:'',fam:''};web?Nuvem.procura():lista()},1]));
    else itens.push(vazio('O catálogo está esperando a primeira música','Publique a sua e ela aparece aqui para todo mundo.',['cima','Publicar uma música',()=>$('bPub').click(),1],criar.slice(0,3)))}
  if(cat&&web&&Nuvem.mais)itens.push(el('button',{className:'mais',textContent:'Mostrar mais',onclick:async e=>{e.target.disabled=true;try{await Nuvem.procura(true)}catch(x){avisa('Não deu certo',x.message)}}}));
  $('itens').replaceChildren(...itens);document.querySelector('.ficha').hidden=!sel;$('bib').classList.toggle('so',!sel);if(sel)ficha()}
/* melhor nota que a pessoa já tirou na música, em qualquer instrumento e dificuldade */
const melhor=s=>{const l=Object.entries(recs).filter(([k])=>k.startsWith(s.id+'_')).map(([,v])=>v.a);return l.length?letra(Math.max(...l)):''};
const menuB=v=>{$('fB').hidden=!v;$('maisB').setAttribute('aria-expanded',v)};
function ficha(){if(!sel)return;
  const s=sel.s,fs=naFase(s);if(!fs.includes(iFaixa))iFaixa=fs[0];const marca=(b,v)=>{b.setAttribute('aria-pressed',v);return b};
  $('fT').textContent=s.t;$('fC').replaceChildren(capa(s,64));$('fA').replaceChildren(el('span',{textContent:s.a}),info('tempo',tempo(fase(s,iFaixa,df))),info('metro',textoBpm(fase(s,iFaixa,df))+' BPM'),el('span',{textContent:nomeC(s)}));
  $('fI').replaceChildren(...fs.map(i=>{const g=grupo(s,i),b=el('button',{onclick:()=>{iFaixa=i;ficha()}},desIns(s.tr[i].i),el('span',{textContent:nomeFaixa(s,i)}),...(g.length>1?[el('small',{textContent:g.length+' juntos'})]:[]));if(g.length>1)b.title=[...new Set(g.map(k=>INSM[s.tr[k].i].n))].join(', ');return marca(b,i===iFaixa)}));
  $('fD').replaceChildren(...Object.entries(DIF).map(([k,d])=>{const n=partitura(s,iFaixa,k).length;return marca(el('button',{onclick:()=>{if(ouve)pararOuvir();df=k;guarda.set('df',k);ficha()}},el('b',{textContent:d.n}),el('small',{textContent:n+(n===1?' nota':' notas')})),k===df)}));
  pvB.musica(s,iFaixa,df);const r=recs[[s.id,iFaixa,df].join('_')],n=pvB.e.notas.length;$('tocar').disabled=!n;
  $('recorde').replaceChildren(...(!n?['Este instrumento não tem notas para jogar.']:r?[el('i',{className:'nt',textContent:letra(r.a)}),el('span',{textContent:'Seu recorde'}),el('b',{textContent:r.p.toLocaleString('pt-BR')}),el('span',{textContent:r.a+'% de precisão'})]:['Você ainda não tem recorde aqui.']));
  const B=[],bt=(i,n,f)=>B.push(el('button',{onclick:async()=>{menuB(false);try{await f()}catch(e){avisa('Não deu certo',e.message)}}},ico(i),el('span',{textContent:n})));
  if(sel.tipo==='minha'){bt('editar','Editar',()=>editar(s));bt('cima',Nuvem.publicada(s.id)?'Atualizar no catálogo':'Publicar no catálogo',()=>publicar(s));bt('estrela',fixas.includes(s.id)?'Tirar das principais':'Pôr nas principais',()=>{fixas=fixas.includes(s.id)?fixas.filter(k=>k!==s.id):[s.id,...fixas];guarda.set('fixas',fixas);lista()})}else bt('editar','Fazer minha versão',()=>editar({...structuredClone(s),id:novoId(),t:(s.t+' (minha versão)').slice(0,60),a:guarda.get('artista','')||'Anônimo'}));
  const cu=$('curte');cu.hidden=sel.tipo!=='geral'||Nuvem.git;if(!cu.hidden){const am=Nuvem.minhaCurt.includes(sel.chave),ch=sel.chave;cu.replaceChildren(ico(am?'amei':'coracao'));cu.title=am?'Descurtir':'Curtir';cu.setAttribute('aria-label',cu.title);cu.classList.toggle('amou',am);cu.onclick=async()=>{try{await Nuvem.curte(ch)}catch(e){avisa('Não deu certo',e.message)}}}
  const gu=$('guardaB'),x0=sel,tem=x0.chave&&salvas[x0.chave];gu.hidden=!(x0.tipo==='geral'||x0.tipo==='salva');if(!gu.hidden){gu.replaceChildren(ico(tem?'marcou':'marca'));gu.title=tem?'Tirar da minha lista':'Guardar na minha lista';gu.setAttribute('aria-label',gu.title);gu.setAttribute('aria-pressed',!!tem);gu.onclick=()=>{try{guardaSalva(x0);if(x0.tipo==='salva'){sel=null;lista()}else ficha()}catch(e){avisa('Não deu certo',e.message)}}}
  if(sel.tipo==='geral'){if(Nuvem.dono){const ch=sel.chave;bt('estrela',Nuvem.prin.has(ch)?'Tirar das principais':'Pôr nas principais',()=>Nuvem.destaca(ch))}}
  bt('codigo','Copiar código',()=>codigo(s));
  if(sel.tipo==='geral'){const it=sel;if(Nuvem.git)bt('olho','Abrir no GitHub',()=>Nuvem.abreGit(it));
    else if(Nuvem.web&&!Nuvem.ehMinha(it))bt('alerta','Denunciar',async()=>{if(await pergunta('Denunciar esta música?','Use se ela tiver algo ofensivo ou for cópia de alguém. Com denúncias suficientes, ela sai do catálogo até ser conferida.','Denunciar')){await Nuvem.denuncia(it);avisa('Obrigado','A denúncia foi enviada.')}})}
  if(sel.tipo==='minha')bt('lixo','Apagar',async()=>{if(await pergunta('Apagar a música?','“'+s.t+'” será apagada das suas músicas e não dá para desfazer.'+(Nuvem.publicada(s.id)?' A versão publicada continua no catálogo.':''),'Apagar')){await Nuvem.apaga(s.id);sel=null;lista()}});
  const no=sel.tipo==='geral'?Nuvem.ehMinha(sel)&&sel:sel.tipo==='minha'&&Nuvem.publicada(s.id),ti=$('tirar');ti.hidden=!no;ti.onclick=()=>tirar(no);
  $('fB').replaceChildren(...B)}
/* tirar do catálogo: só aparece para quem publicou. Pelo GitHub, a pessoa confirma lá e o jogo confere se saiu */
async function tirar(it){const n='“'+it.s.t+'”',guardada=!!Nuvem.minhas[it.s.id],fica=guardada?' Ela continua nas suas músicas.':' Copie o código antes se quiser guardar.';
  try{if(!Nuvem.git){if(!await pergunta('Tirar do catálogo?',n+' some do catálogo para todo mundo.'+fica,'Tirar'))return;await Nuvem.retira(it)}
    else{const url=Nuvem.linkTira(it);if(!await janela({t:'Tirar do catálogo?',m:n+' some do catálogo para todo mundo.'+fica+' A página do GitHub abre já preenchida: clique no botão verde Create e volte para cá.',b:[['Abrir o GitHub',()=>{open(url,'_blank','noopener');return true},1],['Cancelar',()=>null]]}))return;
      if(!await janela({t:'Falta só confirmar',m:'Clicou em Create no GitHub? Use a mesma conta que publicou'+(it.por?' ('+it.por+')':'')+'.',b:[['Já enviei',async(v,q)=>{q.disabled=true;$('dE').textContent='Conferindo…';try{for(let i=0;i<3;i++){if(await Nuvem.saiu(it))return true;if(i<2)await new Promise(r=>setTimeout(r,2500))}}finally{q.disabled=false}throw Error('O pedido ainda não apareceu. Confira se você clicou em Create e tente de novo daqui a um minuto.')},1],['Abrir de novo',()=>{open(url,'_blank','noopener');return false}],['Cancelar',()=>null]]}))return}
    if(sel?.tipo==='geral')sel=null;if(tela==='pub'){Publica.lista();if(Publica.s)Publica.mostra()}else lista();avisa('Pronto',n+' saiu do catálogo.')}catch(e){avisa('Não deu certo',e.message)}}
$('maisB').onclick=()=>{const v=$('fB').hidden;menuB(v);if(v)$('fB').firstElementChild?.focus()};
addEventListener('pointerdown',e=>{if(!$('fB').hidden&&!e.target.closest('#fB,#maisB'))menuB(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('fB').hidden){menuB(false);$('maisB').focus()}});
let tmB=0;const buscaWeb=()=>{Nuvem.ped.busca=$('busca').value.trim();sel=null;Nuvem.procura()};
$('busca').oninput=()=>{if(aba==='geral'&&Nuvem.web){clearTimeout(tmB);tmB=setTimeout(buscaWeb,350)}else lista()};
document.querySelectorAll('[data-ord]').forEach(b=>b.onclick=()=>{Nuvem.ped.ordem=b.dataset.ord;sel=null;Nuvem.web?Nuvem.procura():lista()});
$('fam').append(...Object.entries(FAM).filter(([k])=>k!=='efeito').map(([k,n])=>el('option',{value:k,textContent:n})));$('fam').onchange=()=>{Nuvem.ped.fam=$('fam').value;sel=null;Nuvem.web?Nuvem.procura():lista()};
$('bPub').onclick=()=>ir('publicar');
const codigo=async s=>mostraCodigo('Código da música','Mande para qualquer pessoa. Ela abre o jogo, toca em Usar código e cola.',await codMus(limpa(s)));
$('colar').onclick=async()=>{const s=await janela({t:'Usar código',m:'Cole aqui o código de uma música.',x:'',edita:1,b:[['Adicionar',async v=>{const s=await decMus(v);if(Nuvem.minhas[s.id]||Nuvem.geral.some(g=>g.s.id===s.id&&!Nuvem.ehMinha(g)))s.id=novoId();await Nuvem.salva(s);return s},1],['Cancelar',null]]});if(s){if(tela==='pub')return Publica.escolhe(s);ir('jogar');sel={s,tipo:'minha'};iFaixa=0;lista()}};
/* abre a tela de publicar já com a música escolhida */
async function publicar(s){Publica.quer=limpa(s);ir('publicar')}
const info=(i,t)=>el('span',{},ico(i),t);
const pvC=new Previa($('pvPub'));
const Publica={s:null,quer:null,oc:false,marc:new Set(),nomes:new Map(),
  abre(){this.para?.();this.s=null;this.marc.clear();this.nomes.clear();const q=this.quer;this.quer=null;this.lista();if(q)this.escolhe(q);else if(innerWidth>820){const m=this.minhas()[0];m?this.escolhe(m.s):this.vazio()}else $('pbF').hidden=true},
  minhas(){return Object.values(Nuvem.minhas).sort((a,b)=>b.em-a.em)},
  vazio(){$('pbF').hidden=true},
  lista(){const l=this.minhas(),T=this.s&&!l.some(m=>m.s.id===this.s.id)?[{s:this.s},...l]:l,q=$('pbQ').value.trim().toLowerCase(),V=T.filter(m=>(m.s.t+' '+m.s.a).toLowerCase().includes(q)),ja=V.filter(m=>Nuvem.publicada(m.s.id)),nao=V.filter(m=>!ja.includes(m));$('pbQ').closest('label').hidden=T.length<7;
    const linha=m=>{const s=m.s,n=naFase(s).length,on=this.marc.has(s.id),b=el('button',{className:'it',onclick:()=>{if(this.marc.size>1)return this.alterna(s.id);this.escolhe(s);if(innerWidth<821)$('pbF').scrollIntoView({behavior:CALMO?'auto':'smooth'})}},capa(s,52),el('b',{textContent:s.t}),el('small',{textContent:(s.a==='Anônimo'?'':s.a+' · ')+n+(n===1?' instrumento':' instrumentos')}),el('span',{className:'lado'},el('span',{textContent:tempo(s)}))),c=el('button',{className:'cx',onclick:()=>this.alterna(s.id)},ico('certo'));
      c.setAttribute('role','checkbox');c.setAttribute('aria-checked',on);c.setAttribute('aria-label','Marcar '+s.t);b.setAttribute('aria-pressed',this.marc.size>1?on:this.s?.id===s.id);const L=el('div',{className:'lin'},c,b);L.dataset.id=s.id;return L};
    const grupo=(t,l,f)=>{if(!l.length)return[];const h=el('h3',{},t,el('span',{textContent:l.length}));if(l.length>1){const td=l.every(m=>this.marc.has(m.s.id));h.append(el('button',{textContent:td?'Desmarcar todas':'Marcar todas',onclick:()=>{for(const m of l)td?this.marc.delete(m.s.id):this.marc.add(m.s.id);this.muda()}}))}return[h,...l.map(linha)]},y=$('pbL').scrollTop;
    const K=$('pbIr'),nm=this.marc.size;K.hidden=nm<2;K.querySelector('span').textContent='Continuar com '+nm+' músicas';
    $('pbL').replaceChildren(...(!T.length?[el('p',{className:'nada',textContent:'Você ainda não tem músicas salvas. Crie uma no editor ou importe um arquivo MIDI.'})]:!V.length?[el('p',{className:'nada',textContent:'Nenhuma música com esse nome.'})]:[...grupo('Prontas para publicar',nao),...grupo('Já no catálogo',ja)]));$('pbL').scrollTop=y},
  escolhe(s){this.s=structuredClone(s);this.marc=new Set([s.id]);this.lista();$('pbF').hidden=false;$('pvPub').hidden=false;$('pbV').hidden=true;$('pbD').hidden=false;$('pbR').hidden=true;$('pbT').value=s.t;$('pbA').value=s.a==='Anônimo'?guarda.get('artista','')||'':s.a;this.mostra()},
  alterna(id){this.marc.has(id)?this.marc.delete(id):this.marc.add(id);this.muda();$('pbL').querySelector('[data-id="'+id+'"] .cx')?.focus({preventScroll:true})},
  /* uma marcada abre a ficha dela; duas ou mais abrem a publicação de várias */
  muda(){const L=this.minhas().filter(m=>this.marc.has(m.s.id));if(L.length===1)return this.escolhe(L[0].s);this.s=null;this.lista();if(!L.length)return this.vazio();this.varias(L.map(m=>m.s))},
  varias(L){const vz=s=>s.tr.reduce((a,x)=>a+x.ev.length,0)<8,ok=L.filter(s=>!vz(s)),sem=L.some(s=>s.a==='Anônimo'),A=el('input',{id:'pbVA',maxLength:40,autocomplete:'off',placeholder:'Anônimo',value:this.art??(guarda.get('artista','')||''),oninput:e=>this.art=e.target.value}),M=el('p',{className:'av',hidden:true}),B=el('button',{className:'go grande'},ico('cima'),el('span',{textContent:'Publicar '+ok.length+' músicas'}));M.setAttribute('aria-live','polite');B.disabled=!ok.length;
    const y=$('pbV').querySelector('.nomes')?.scrollTop||0,U=el('div',{className:'nomes'},...L.map(s=>{const i=el('input',{maxLength:60,autocomplete:'off',value:this.nomes.get(s.id)??s.t,oninput:e=>this.nomes.set(s.id,e.target.value)});i.setAttribute('aria-label','Nome de '+s.t);const x=el('button',{className:'ic',title:'Tirar da seleção',onclick:()=>{this.marc.delete(s.id);this.muda()}},ico('fechar'));x.setAttribute('aria-label','Tirar '+s.t+' da seleção');return el('div',{},capa(s,40),i,vz(s)?el('small',{textContent:'Quase vazia, fica de fora'}):Nuvem.publicada(s.id)?el('small',{textContent:'Atualiza'}):'',x)}));
    B.onclick=()=>this.mandaVarias(ok,A.value.trim(),B,M);$('pbF').hidden=false;$('pvPub').hidden=$('pbD').hidden=$('pbR').hidden=true;$('pbV').hidden=false;
    $('pbV').replaceChildren(el('h2',{textContent:L.length+' músicas marcadas'}),...(sem?[el('label',{htmlFor:'pbVA',textContent:'Artista das que estão sem nome'}),A]:[]),el('p',{className:'rot',textContent:'Confira os nomes'}),U,M,B,el('p',{className:'nota',textContent:'Aparecem para todo mundo que abrir o jogo. Publique só músicas suas.'}));U.scrollTop=y},
  async mandaVarias(L,art,B,M){if(this.oc)return;const diz=(t,mal)=>{M.textContent=t;M.hidden=!t;M.classList.toggle('mal',!!mal)};if(art)guarda.set('artista',art);
    const l=L.map(s=>limpa({...s,t:(this.nomes.get(s.id)??s.t).trim()||s.t,a:s.a==='Anônimo'&&art?art:s.a}));this.oc=true;B.disabled=true;
    try{let ruim=[];if(Nuvem.git){const P=await Nuvem.linkGit(l);this.oc=false;this.passos(P,0);for(const s of l)await Nuvem.salva(s).catch(()=>{});return}
      ruim=await Nuvem.publicaVarias(l,(k,n)=>diz('Publicando '+k+' de '+n+'…'));for(const s of l)await Nuvem.salva(s).catch(()=>{});this.oc=false;this.feito(l.filter(s=>!ruim.some(x=>x.s.id===s.id)),ruim)}catch(e){this.oc=false;B.disabled=false;diz(e.message,1)}},
  sons(){return this.s.tr.reduce((a,x)=>a+x.ev.length,0)},
  mostra(){const s=this.s,fs=naFase(s);$('pbCapa').replaceChildren(capa(s,72));$('pbInfo').replaceChildren(info('tempo',tempo(s)),info('metro',textoBpm(s)+' BPM'),el('span',{textContent:nomeC(s)}));$('pbG').replaceChildren(...fs.map(i=>el('span',{},desIns(s.tr[i].i),nomeFaixa(s,i))));pvC.musica(s,fs[0],'normal');
    const p=Nuvem.publicada(s.id),fora=Nuvem.estado==='fora',semConta=!Nuvem.git&&!Nuvem.web&&!Nuvem.uid,b=$('pbOk'),ti=$('pbTira');ti.hidden=!p;ti.disabled=this.oc;ti.onclick=()=>tirar(p);b.replaceChildren(ico('cima'),el('span',{textContent:this.oc?'Publicando…':Nuvem.git?'Publicar pelo GitHub':p?'Atualizar no catálogo':'Publicar no catálogo'}));
    this.aviso(Nuvem.estado==='espera'?'':this.sons()<8?'A música ainda está quase vazia. Ponha pelo menos 8 sons antes de publicar.':fora?'O catálogo não respondeu agora. Você pode tentar mesmo assim.':semConta?'Entre na sua conta do Claude para publicar.':p&&!Nuvem.git?'Esta música já está no catálogo. Publicar de novo troca a versão antiga por esta.':'')},
  aviso(t,mal){const m=$('pbM');m.textContent=t;m.classList.toggle('mal',!!mal);m.hidden=!t},
  async manda(){if(this.oc||!this.s)return;const s=limpa({...this.s,t:$('pbT').value,a:$('pbA').value});if(!$('pbT').value.trim()){this.aviso('Dê um nome para a música.',1);return $('pbT').focus()}if(this.sons()<8)return this.aviso('A música ainda está quase vazia. Ponha pelo menos 8 sons antes de publicar.',1);
    if($('pbA').value.trim())guarda.set('artista',s.a);this.oc=true;this.mostra();
    try{if(Nuvem.git){const P=await Nuvem.linkGit([s]);this.passos(P,0);await Nuvem.salva(s).catch(()=>{})}
      else{await Nuvem.publica(s);await Nuvem.salva(s).catch(()=>{});this.feito([s])}this.s=s}catch(e){this.oc=false;this.mostra();return this.aviso(e.message,1)}this.oc=false;this.lista()},
  troca(...f){const R=$('pbR');$('pbD').hidden=$('pbV').hidden=true;R.hidden=false;R.replaceChildren(...f);R.focus({preventScroll:true})},
  bt(i,n,f,go){return el('button',{className:go?'go':'',onclick:f},ico(i),el('span',{textContent:n}))},
  feito(l,ruim=[]){this.para?.();this.marc.clear();this.nomes.clear();this.lista();const n=l.length;this.troca(...(n?[el('div',{className:'ok'},ico('certo')),el('h2',{textContent:n>1?n+' músicas publicadas!':'Publicada!'}),el('p',{textContent:n>1?'Todas já estão no catálogo.':'“'+l[0].t+'” já está no catálogo.'})]:[el('h2',{textContent:'Nenhuma foi publicada'})]),...(ruim.length?[el('p',{className:'rot',textContent:ruim.length>1?ruim.length+' não foram:':'Uma não foi:'}),el('ul',{},...ruim.slice(0,8).map(x=>el('li',{textContent:x.s.t+': '+x.erro})))]:[]),
    el('div',{className:'opc'},this.bt('lupa','Ver no catálogo',()=>{ir('catalogo');const x=Nuvem.geral.find(g=>g.s.id===l[0]?.id);if(x){sel=x;iFaixa=0;lista()}},1),this.bt('cima','Publicar mais',()=>{this.vazio();this.s=null;this.lista()})))},
  /* envio pelo GitHub: uma página por vez. Ao voltar para o jogo, ele confere sozinho se a música chegou */
  passos(P,k){this.para?.();const p=P[k],n=p.l.length,todas=P.flatMap(x=>x.l),t0=Date.now()-9e4,m=el('p',{className:'av'}),chegou=l=>l.every(s=>Nuvem.geral.some(g=>g.s.id===s.id&&g.em>t0));m.setAttribute('aria-live','polite');let foi=false,vendo=false;
    const abre=async()=>{if(p.cola)try{await navigator.clipboard.writeText(p.cola);m.textContent='Código copiado. Cole na página que abriu.'}catch{return mostraCodigo('Código','O navegador não deixou copiar sozinho. Copie daqui e cole na página do GitHub.',p.cola).then(()=>open(p.url,'_blank','noopener'))}foi=true;open(p.url,'_blank','noopener')};
    const ve=async(vezes,b)=>{if(vendo)return;vendo=true;if(b)b.disabled=true;m.textContent='Conferindo se chegou…';for(let i=0;i<vezes;i++){await Nuvem.leGit();if(this.passo!==p)return;if(chegou(p.l)){Nuvem.souEu(p.l,t0);if(P[k+1])return this.passos(P,k+1);return this.feito(todas)}if(i<vezes-1)await new Promise(r=>setTimeout(r,2500))}vendo=false;if(b)b.disabled=false;m.textContent=b?'Ainda não apareceu. Confira se você clicou em Create no GitHub'+(p.cola?' e se o código foi colado':'')+', e tente de novo daqui a um minuto.':''};
    const volta=()=>{if(foi&&this.passo===p&&!document.hidden)ve(2)};this.passo=p;addEventListener('focus',volta);this.para=()=>{removeEventListener('focus',volta);this.passo=null};
    const q=this.bt('certo','Já enviei',()=>ve(3,q));
    this.troca(el('h2',{textContent:P.length>1?'Página '+(k+1)+' de '+P.length:n>1?'Falta só enviar as '+n+' músicas':'Falta só enviar'}),...(P.length>1?[el('p',{textContent:n>1?'Nesta vão '+n+' músicas.':'Nesta vai “'+p.l[0].t+'”.'})]:[]),
      el('ol',{},...[p.cola?'Clique em Copiar e abrir. A página do GitHub abre em outra aba.':'Clique em Abrir o GitHub. A página já vem preenchida.',...(p.cola?['Lá, clique na caixa de texto grande e cole'+(matchMedia('(pointer:coarse)').matches?': segure o dedo nela e toque em Colar.':' com Ctrl V.')]:[]),'Clique no botão verde Create.','Volte para cá. O jogo confere sozinho.'].map(x=>el('li',{textContent:x}))),
      el('div',{className:'opc'},this.bt('cima',p.cola?'Copiar e abrir':'Abrir o GitHub',abre,1),q),m,el('p',{className:'nota',textContent:'Seu nome de usuário do GitHub fica visível na página da música.'}))}
};
$('pbD').onsubmit=e=>{e.preventDefault();Publica.manda()};$('pbT').oninput=()=>Publica.aviso('');$('pbQ').oninput=()=>{$('pbL').scrollTop=0;Publica.lista()};$('pbIr').onclick=()=>$('pbF').scrollIntoView({behavior:CALMO?'auto':'smooth'});$('pbN').onclick=()=>ir('editor');$('pbI').onclick=()=>$('bImp2').click();$('pbC').onclick=()=>$('colar').click();
function pararOuvir(){ouve?.parar();ouve=null;pvB.relogio=null;pvB.q=null;rotOuvir('Ouvir')}
function rotOuvir(t){$('ouvir').replaceChildren(ico(t==='Parar'?'parar':'fone'),el('span',{textContent:t}))}
$('ouvir').onclick=async()=>{if(ouve){pararOuvir();return ficha()}const s0=sel.s,s=fase(s0,iFaixa,df),b=$('ouvir');b.disabled=true;try{await Som.ligar();await Som.aquecer(s,p=>rotOuvir(p+'%'))}finally{b.disabled=false}if(sel.s!==s0||tela!=='bib'){rotOuvir('Ouvir');return}ouve=new Tocador(s,0,.3);rotOuvir('Parar');pvB.q=null;ficha();const o=ouve;pvB.relogio=()=>{const t=o.agora();if(t>dura(s)+.5&&ouve===o)setTimeout(()=>{if(ouve===o){pararOuvir();ficha()}});return t}};
$('tocar').onclick=()=>{pararOuvir();ficha();const x=sel;if(x.tipo==='geral')Nuvem.jogou(x);Jogo.comeca(x.s,iFaixa,df,lista,$('tocar'))};

/* editor */
async function editar(s){Ed.abre(s);ir('editor')}
const tenta=f=>async()=>{try{await f()}catch(e){avisa('Não deu certo',e.message)}};
$('eTest').onclick=()=>{Ed.para();const s=limpa(Ed.s);if(!partitura(s,Ed.f,'dificil').length)return Ed.diz('Esta faixa está vazia. Ponha alguns sons ou setas para testar.');Jogo.comeca(s,Ed.f,'dificil',null,$('eTest'))};
$('eSalva').onclick=tenta(async()=>Ed.diz(await Nuvem.salva(limpa(Ed.s))));Object.assign(Acoes,{publicar:tenta(()=>publicar(Ed.s)),codigo:tenta(()=>codigo(Ed.s))});
Acoes.nova=async()=>{if(await pergunta('Começar outra música?','O que não foi salvo nesta música se perde.','Começar'))Ed.abre(Ed.nova())};Ed.diz(DICA.lapis);
{let r;try{r=limpa(guarda.get('rascunho',null))}catch{r=Ed.nova()}Ed.abre(r);Ed.verSetas(Ed.setas)}

/* aparência */
let abaA='tema',lado=-1,parte='forma';
/* partes da skin: [nome, opções, aviso curto] */
const PARTES={forma:['Formato',FORMAS],estilo:['Acabamento',ESTILOS],longa:['Comprida',LONGAS,'Como fica a nota que você segura.'],junta:['Toque ao lado',JUNTAS,'A nota que se toca enquanto segura a comprida.']};
/* escolha de skin: primeiro de quem é (todas ou uma direção), depois a parte da nota. Só as opções da parte aberta aparecem */
function skins(){
  const C=el('div',{className:'skins'}),ND=['Esquerda','Baixo','Cima','Direita'],
  pinta=(l,f,e,z)=>{const c=el('canvas'),d=Math.max(2,devicePixelRatio||1);c.width=c.height=z*d;c.style.cssText='width:'+z+'px;height:'+z+'px';c.setAttribute('aria-hidden','true');const g=c.getContext('2d');g.scale(d,d);const F=[...ap.forma],E=[...ap.estilo];if(f)F[l]=f;if(e)E[l]=e;nota(g,{...ap,forma:F,estilo:E},l,z/2,z/2,z*(F[l]==='barra'?.62:.74));return c},
  /* amostra de uma nota comprida */
  pintaL=(l,t)=>{const c=el('canvas'),d=Math.max(2,devicePixelRatio||1),W=64,H=104,z=ap.forma[l]==='barra'?34:38;c.width=W*d;c.height=H*d;c.style.cssText='width:'+W+'px;height:'+H+'px';c.setAttribute('aria-hidden','true');const g=c.getContext('2d'),A={...ap,longa:Array(4).fill(t),ori:'baixo'};g.scale(d,d);comprida(g,A,l,(u,d)=>[W/2+u,H-26-d,1],0,0,70,z,z/.74,false,0);nota(g,A,l,W/2,H-26,z);return c},
  /* amostra do toque ao lado, preso a um pedaço da comprida da coluna vizinha */
  pintaJ=(l,t)=>{const c=el('canvas'),d=Math.max(2,devicePixelRatio||1),W=88,H=72,z=40,b=l?l-1:1,x=l?65:23,x0=l?17:71;c.width=W*d;c.height=H*d;c.style.cssText='width:'+W+'px;height:'+H+'px';c.setAttribute('aria-hidden','true');const g=c.getContext('2d'),A={...ap,junta:Array(4).fill(t),longa:Array(4).fill('capsula'),forma:ap.forma.map((f,i)=>i===b?'circulo':f)};g.scale(d,d);aoLado(g,A,l,[x,H/2,1],[x0,H/2,1],z,true,true,0);comprida(g,A,b,(u,d)=>[x0+u,H+20-d,1],0,0,130,36,48,false,0);return c},
  poe=(k,v)=>{ap[k]=lado<0?Array(4).fill(v):ap[k].map((x,i)=>i===lado?v:x);guarda.set('ap',ap);monta(k+v)},
  tem=(k,v)=>lado<0?ap[k].every(x=>x===v):ap[k][lado]===v,
  bt=(ch,n,on,f,...x)=>{const b=el('button',{onclick:f},...x,el('span',{textContent:n}));b.dataset.k=ch;b.setAttribute('aria-pressed',on);return b},
  monta=foco=>{const l=lado<0?0:lado;C.replaceChildren(
      el('div',{className:'quem'},bt('q-1','Todas',lado<0,()=>{lado=-1;monta('q-1')},el('i',{},...[0,1,2,3].map(i=>pinta(i,0,0,20)))),...[0,1,2,3].map(i=>bt('q'+i,ND[i],lado===i,()=>{lado=i;monta('q'+i)},pinta(i,0,0,40)))),
      el('div',{className:'partes',role:'group'},...Object.keys(PARTES).map(k=>{const b=el('button',{textContent:PARTES[k][0],onclick:()=>{parte=k;monta('parte'+k)}});b.dataset.k='parte'+k;b.setAttribute('aria-pressed',k===parte);return b})),
      ...(PARTES[parte][2]?[el('p',{className:'dica',textContent:PARTES[parte][2]})]:[]),
      el('div',{className:'grade g-'+parte},...Object.entries(PARTES[parte][1]).map(([o,n])=>bt(parte+o,n,tem(parte,o),()=>poe(parte,o),parte==='forma'?pinta(l,o,0,56):parte==='estilo'?pinta(l,0,o,64):parte==='longa'?pintaL(l,o):pintaJ(l,o)))));
    if(foco)C.querySelector('[data-k="'+foco+'"]')?.focus({preventScroll:true})};
  monta();return C}
function controles(){
  if(tela==='apa')pvA.musica(abaA==='notas'?VITRINE:DEMO,0,'dificil');
  const C=$('ctl'),muda=(k,v)=>{ap[k]=v;guarda.set('ap',ap)},un={larg:' px',vel:'×',alt:'%',tam:'%',incl:'%',opac:'%',dist:'%',vao:'%',texto:'%',vol:'%',amb:'%',foco:'%',sinc:' ms',borda:' px',pos:''};
  const bar=(k,n)=>{const o=el('output'),p=()=>o.textContent=(k==='vel'?ap[k].toFixed(1).replace('.',','):ap[k])+un[k],i=el('input',{type:'range',id:'a_'+k,min:FAIXAS[k][0],max:FAIXAS[k][1],step:k==='vel'?.1:k==='larg'||k==='sinc'?10:1,value:ap[k]});i.oninput=()=>{muda(k,+i.value);p();if(k==='vol'&&Som.out)Som.out.gain.value=ap.vol/100};p();return el('label',{htmlFor:i.id},el('span',{textContent:n}),i,o)};
  const sim=(k,n)=>{const i=el('input',{type:'checkbox',id:'a_'+k,checked:ap[k]});i.onchange=()=>muda(k,i.checked);return el('label',{htmlFor:i.id,className:'sim'},el('span',{textContent:n}),i)};
  const op=(k,l)=>{const d=el('div',{className:'opc'});d.setAttribute('role','group');l.forEach(([v,n])=>{const b=el('button',{textContent:n});b.setAttribute('aria-pressed',ap[k]===v);b.onclick=()=>{muda(k,v);[...d.children].forEach(z=>z.setAttribute('aria-pressed',z===b))};d.append(b)});return d};
  const cor=(n,g,s,id)=>{const i=el('input',{type:'color',id:'c_'+id,value:g()});i.oninput=()=>{s(i.value);guarda.set('ap',ap)};return el('label',{htmlFor:i.id},el('span',{textContent:n}),i)};
  const anima=(()=>{const i=el('input',{type:'checkbox',id:'a_anim',checked:!CALMO});i.onchange=()=>movimento(i.checked);return el('label',{htmlFor:i.id,className:'sim'},el('span',{textContent:'Animações do jogo'}),i)})();
  const sec=(t,...f)=>el('section',{},el('h2',{textContent:t}),...f),aplica=t=>{ap=limpaAp({...ap,...Object.fromEntries(['cores','fundo','fundo2','pista','faixa','linha','alvo','contorno','letra'].map(k=>[k,PADRAO[k]])),...t});guarda.set('ap',ap);const y=C.scrollTop;controles();C.scrollTop=y};
  const tm=el('div',{className:'temas'},...Object.entries(TEMAS).map(([n,t])=>{const k={...PADRAO,...t};const b=el('button',{className:'tema',onclick:()=>aplica(t)},el('i',{style:'background:linear-gradient('+k.fundo+','+k.fundo2+')'},el('em',{style:'background:'+k.pista},...k.cores.map(c=>el('u',{style:'background:'+c})))),el('span',{textContent:n}));b.setAttribute('aria-pressed',['fundo','pista','alvo'].every(z=>ap[z]===k[z])&&String(ap.cores)===String(k.cores));return b}),el('button',{className:'tema',title:'Sortear cores',onclick:()=>{const h=Math.random()*360,x=(a,s,l)=>{const f=k=>{k=(k+a/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)},cl=Math.random()<.4,p=cl?.95:.17;aplica({cores:[0,1,2,3].map(i=>x((h+40+i*(70+Math.random()*30))%360,.85,cl?.45:.64)),fundo:x(h,.4,cl?.88:.1),fundo2:x((h+40)%360,.45,cl?.82:.15),pista:x(h,.35,p),faixa:x(h,.35,cl?p-.03:p+.04),linha:x(h,.3,cl?.78:.33),alvo:x(h,.3,cl?.5:.65),contorno:x(h,.5,cl?.12:.06),letra:x(h,.4,cl?.12:.95)})}},el('i',{className:'sorte'},ico('denovo')),el('span',{textContent:'Sortear'})));
  const tec=el('div',{className:'opc'},...[0,1,2,3].map(l=>{const b=el('button',{textContent:['Esquerda','Baixo','Cima','Direita'][l]+': '+nomeTecla(ap.teclas[l])});b.onclick=()=>{b.textContent='Aperte uma tecla…';const f=e=>{e.preventDefault();e.stopPropagation();removeEventListener('keydown',f,true);if(e.code&&!['Escape','Tab','Enter'].includes(e.code)&&!(e.code in SETAS)){const j=ap.teclas.indexOf(e.code);if(j>=0)ap.teclas[j]=ap.teclas[l];ap.teclas[l]=e.code;guarda.set('ap',ap)}const y=C.scrollTop;controles();C.scrollTop=y};addEventListener('keydown',f,true)};return b}));
  const S={tema:[
    sec('Temas prontos',tm),
    sec('Cores',el('div',{className:'tintas'},...['Seta esquerda','Seta baixo','Seta cima','Seta direita'].map((n,i)=>cor(n,()=>ap.cores[i],v=>ap.cores[i]=v,'s'+i)),...[['pista','Pista'],['faixa','Coluna alternada'],['linha','Linhas'],['alvo','Alvo'],['contorno','Contorno'],['letra','Textos'],['fundo','Fundo em cima'],['fundo2','Fundo embaixo']].map(([k,n])=>cor(n,()=>ap[k],v=>ap[k]=v,k)))),
    sec('Guardar e trocar',el('div',{className:'opc'},el('button',{textContent:'Copiar aparência',onclick:async()=>mostraCodigo('Código da aparência','Mande para alguém usar a sua pista.',await empacota('PISTA1',ap))}),el('button',{textContent:'Colar aparência',onclick:()=>janela({t:'Colar aparência',m:'Cole o código de uma pista.',x:'',edita:1,b:[['Usar',async v=>{const n=limpaAp(await desempacota('PISTA1',v));ap={...n,teclas:ap.teclas,sinc:ap.sinc,vol:ap.vol,amb:ap.amb,treino:ap.treino};guarda.set('ap',ap);controles();return true},1],['Cancelar',null]]})}),el('button',{textContent:'Voltar ao padrão',onclick:async()=>{if(await pergunta('Voltar ao padrão?','A aparência atual se perde. Copie o código antes se quiser guardar.','Voltar')){ap=limpaAp(null);guarda.set('ap',ap);controles()}}})))],
   notas:[
    sec('Skins',skins()),sec('Tamanho e direção',bar('tam','Tamanho das notas'),op('ori',[['baixo','Descem'],['cima','Sobem'],['esq','Vão para a esquerda'],['dir','Vão para a direita']]))],
   pista:[
    sec('Pista',bar('larg','Largura'),bar('pos','Posição na tela'),bar('incl','Inclinação 3D'),bar('vel','Velocidade'),bar('dist','Distância da borda'),bar('vao','Espaço entre as colunas'),bar('opac','Opacidade da pista'),bar('borda','Linha nas laterais'))],
   placar:[
    sec('Informações da partida',el('p',{textContent:'Tempo, precisão, erros, energia, sequência e as outras ficam onde você quiser. Celular em pé e tela deitada guardam lugares diferentes.'}),el('button',{className:'go',onclick:()=>Hud.abre()},ico('setas'),el('span',{textContent:'Mover as informações'}))),
    sec('Efeitos',sim('julga','Mostrar Perfeito, Ótimo e Bom'),bar('texto','Tamanho desse texto'),bar('alt','Altura desse texto'),anima,sim('fx','Faíscas no acerto'),sim('brilho','Acender a coluna ao apertar'),sim('pulso','Alvos pulsam no ritmo'),sim('nevoa','Notas surgem aos poucos'),sim('grade','Linhas do compasso'))],
   som:[
    sec('Seu nome',(()=>{const i=el('input',{id:'nomeA',maxLength:40,value:guarda.get('artista','')||'',placeholder:'Anônimo'});i.oninput=()=>guarda.set('artista',i.value.trim());return el('label',{className:'nomeA',htmlFor:'nomeA'},el('span',{textContent:'Assina as músicas que você criar'}),i)})()),
    sec('Som e treino',bar('vol','Volume'),bar('amb','Eco e reverberação'),bar('foco','Destaque do seu instrumento'),bar('sinc','Sincronia do som'),el('p',{textContent:'Se o som chega atrasado, como em fone Bluetooth, aumente a sincronia.'}),sim('treino','Treino: não perder por energia')),
    sec('Teclas',tec,el('p',{textContent:'As setas do teclado sempre funcionam também. No celular, toque na coluna. No difícil, apertar sem nota gasta energia.'})),
    el('details',{},el('summary',{textContent:'Créditos dos sons e ícones'}),el('p',{textContent:'Pianos de cauda, forte e suave: Salamander Grand Piano, de Alexander Holm. Saxofone: tonejs-instruments, de Nicholaus Brosowsky. Outros pianos: FluidR3 GM, menos o Elétrico anos 80, que é da coleção MusyngKite, adaptado e sob licença CC BY-SA 3.0 (creativecommons.org/licenses/by-sa/3.0). As outras gravações citadas até aqui estão sob licença CC BY 3.0 (creativecommons.org/licenses/by/3.0), adaptadas para este jogo. Guitarras e baixo: Black And Green Guitars e Black And Blue Basses, de Karoryfer Samples, de domínio público (CC0), com amplificador simulado no próprio jogo. Todos os outros instrumentos e baterias gravados: FluidR3 GM, copyright 2000-2002 e 2008 Frank Wen, 2008 Toby Smithe, licença MIT, texto completo em licencas.txt. Ícones de piano, guitarra, violão, sintetizador e bateria: Lucide, licença ISC.'}))]};
  const N={tema:'Tema',notas:'Notas',pista:'Pista',placar:'Informações',som:'Som e teclas'};
  C.replaceChildren(el('div',{className:'abas'},...Object.keys(N).map(k=>{const b=el('button',{textContent:N[k],onclick:()=>{abaA=k;controles();C.scrollTop=0}});b.setAttribute('aria-pressed',k===abaA);return b})),...S[abaA])}
controles();
