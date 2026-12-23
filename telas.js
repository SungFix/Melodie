/* Telas: biblioteca, aparência e ligações entre as partes */
const nomeTecla=c=>c.replace(/^Key|^Digit/,'').replace('Space','Espaço').replace('Semicolon','Ç / ;').replace(/^Numpad/,'Num ');
let tela='bib',aba='geral',sel={s:FABRICA[0],tipo:'fab'},iFaixa=0,df=guarda.get('df','normal'),ouve=null;if(!DIF[df])df='normal';
const pvB=new Previa($('pvBib')),pvA=new Previa($('pvApa'));
function ir(t){tela=t;pararOuvir();if(t!=='edi')Ed.para();for(const k of['bib','edi','apa'])$(k).hidden=k!==t;document.querySelectorAll('[data-ir]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ir===t));if(t==='bib')lista();if(t==='edi')Ed.campos();if(t==='apa')pvA.musica(sel.s,Math.min(iFaixa,sel.s.tr.length-1),df)}
document.querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>ir(b.dataset.ir));

const nomeC=s=>{const l=[...new Set((s.c||[[0,4,4]]).map(k=>k[1]+'/'+k[2]))];return l.length>3?'variado':l.join(' e ')};
const chaveDe=x=>x.tipo+(x.chave||x.s.id);
/* músicas suas marcadas como principais: valem só neste navegador e funcionam mesmo sem a biblioteca geral */
let fixas=guarda.get('fixas',[]);if(!Array.isArray(fixas))fixas=[];
const minhasFixas=()=>fixas.filter(id=>Nuvem.minhas[id]&&!Nuvem.geral.some(g=>g.de===Nuvem.uid&&g.s.id===id&&Nuvem.prin.has(g.chave))).map(id=>({s:Nuvem.minhas[id].s,tipo:'minha',fixa:1}));
const ehPrin=x=>x.fixa||Nuvem.prin.has(x.chave);
function todas(){return aba==='minhas'?Object.values(Nuvem.minhas).sort((a,b)=>b.em-a.em).map(m=>({s:m.s,tipo:'minha'})):[...minhasFixas(),...Nuvem.geral.map(g=>({...g,tipo:'geral'})),...FABRICA.map(s=>({s,tipo:'fab'}))]}
const tempo=s=>{const d=Math.round(dura(s));return Math.floor(d/60)+':'+String(d%60).padStart(2,'0')};
let escolheu=false;$('bib').addEventListener('click',()=>escolheu=true,true);
function lista(){
  document.querySelectorAll('[data-aba]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.aba===aba));
  const T=todas(),q=$('busca').value.trim().toLowerCase(),V=T.filter(x=>(x.s.t+' '+x.s.a).toLowerCase().includes(q));
  if(!escolheu&&aba==='geral'&&ehPrin(T[0])&&chaveDe(sel)!==chaveDe(T[0])){sel=T[0];iFaixa=0} // o jogo abre na música principal
  const n=T.find(x=>chaveDe(x)===chaveDe(sel));if(n)sel=n;
  $('estado').textContent=aba==='minhas'?(T.length?'':'Você ainda não salvou nenhuma música. Vá em Criar para fazer a primeira.'):Nuvem.estado==='espera'?'Procurando as músicas publicadas…':Nuvem.estado==='fora'?'A biblioteca geral não está disponível aqui agora. Você ainda pode jogar as de fábrica, criar e usar códigos.':Nuvem.geral.length?'':'Ninguém publicou ainda. A primeira pode ser a sua.';
  if(q&&!V.length&&T.length)$('estado').textContent='Nenhuma música com esse nome.';
  $('itens').replaceChildren(...V.map(x=>{const c=Nuvem.curt.get(x.chave)||0,b=el('button',{},capa(x.s,48),el('b',{textContent:x.s.t}),el('small',{textContent:x.tipo==='fab'?'Música do jogo':ehPrin(x)?(x.s.a==='Anônimo'?'Em destaque':x.s.a+', em destaque'):x.s.a}),el('span',{textContent:tempo(x.s)+(c?' · '+c+(c>1?' curtidas':' curtida'):'')}));b.setAttribute('aria-pressed',chaveDe(x)===chaveDe(sel));b.onclick=()=>{sel=x;iFaixa=0;pararOuvir();lista();if(innerWidth<821)$('bib').scrollIntoView({behavior:CALMO?'auto':'smooth'})};return b}));
  ficha()}
function ficha(){
  const s=sel.s,op=(d,l,v,f)=>d.replaceChildren(...l.map(([k,n])=>{const b=el('button',{textContent:n,onclick:()=>f(k)});b.setAttribute('aria-pressed',k===v);return b}));const fs=naFase(s);if(!fs.includes(iFaixa))iFaixa=fs[0];
  $('fT').textContent=s.t;$('fC').replaceChildren(capa(s,72));$('fA').textContent=(sel.tipo==='fab'?'Música do jogo':'Por '+s.a)+', '+textoBpm(s)+' batidas por minuto, compasso '+nomeC(s)+', '+tempo(s);
  op($('fI'),fs.map(i=>{const g=fs.filter(k=>s.tr[k].i===s.tr[i].i);return[i,INSM[s.tr[i].i].n+(g.length>1?' '+(g.indexOf(i)+1):'')]}),iFaixa,k=>{iFaixa=k;ficha()});op($('fD'),Object.entries(DIF).map(([k,d])=>[k,d.n]),df,k=>{df=k;guarda.set('df',k);ficha()});
  pvB.musica(s,iFaixa,df);const r=recs[[s.id,iFaixa,df].join('_')],n=pvB.e.notas.length;$('tocar').disabled=!n;
  $('recorde').textContent=!n?'Este instrumento não tem notas para jogar.':n+' notas. '+(r?'Seu recorde: '+r.p.toLocaleString('pt-BR')+' pontos, '+r.a+'%.':'Ainda sem recorde aqui.');
  const B=[],bt=(n,f)=>B.push(el('button',{textContent:n,onclick:async()=>{try{await f()}catch(e){avisa('Não deu certo',e.message)}}}));
  if(sel.tipo==='minha'){bt('Editar',()=>editar(s));bt(Nuvem.publicada(s.id)?'Atualizar publicação':'Publicar',()=>publicar(s));bt(fixas.includes(s.id)?'Tirar das principais':'Pôr nas principais',()=>{fixas=fixas.includes(s.id)?fixas.filter(k=>k!==s.id):[s.id,...fixas];guarda.set('fixas',fixas);lista()})}else bt('Fazer minha versão',()=>editar({...structuredClone(s),id:novoId(),t:(s.t+' (minha versão)').slice(0,60),a:guarda.get('artista','')||'Anônimo'}));
  if(sel.tipo==='geral'){bt(Nuvem.minhaCurt.includes(sel.chave)?'Descurtir':'Curtir',()=>Nuvem.curte(sel.chave));if(Nuvem.dono)bt(Nuvem.prin.has(sel.chave)?'Tirar das principais':'Pôr nas principais',()=>Nuvem.destaca(sel.chave));if(sel.de===Nuvem.uid||Nuvem.dono){const it=sel;bt('Tirar da biblioteca',async()=>{if(await pergunta('Tirar da biblioteca?','“'+s.t+'” some da biblioteca geral para todo mundo.','Tirar')){await Nuvem.retira(it);sel={s:FABRICA[0],tipo:'fab'};lista()}})}}
  bt('Copiar código',()=>codigo(s));
  if(sel.tipo==='minha')bt('Apagar',async()=>{if(await pergunta('Apagar a música?','“'+s.t+'” será apagada das suas músicas e não dá para desfazer.'+(Nuvem.publicada(s.id)?' A versão publicada continua na biblioteca.':''),'Apagar')){await Nuvem.apaga(s.id);sel={s:FABRICA[0],tipo:'fab'};lista()}});
  $('fB').replaceChildren(...B)}
document.querySelectorAll('[data-aba]').forEach(b=>b.onclick=()=>{aba=b.dataset.aba;const T=todas();if(T.length){sel=T[0];iFaixa=0;pararOuvir()}lista()});$('busca').oninput=lista;
const codigo=async s=>mostraCodigo('Código da música','Mande para qualquer pessoa. Ela abre o jogo, toca em Usar código e cola.',await empacota('NOTAS1',limpa(s)));
$('colar').onclick=async()=>{const s=await janela({t:'Usar código',m:'Cole aqui o código de uma música.',x:'',edita:1,b:[['Adicionar',async v=>{const s=limpa(await desempacota('NOTAS1',v));if(Nuvem.minhas[s.id])s.id=novoId();await Nuvem.salva(s);return s},1],['Cancelar',null]]});if(s){aba='minhas';sel={s,tipo:'minha'};iFaixa=0;lista()}};
async function publicar(s){s=limpa(s);if(!await pergunta('Publicar na biblioteca geral?','“'+s.t+'”, assinada como '+s.a+', vai aparecer para todo mundo que abrir este jogo. Publique só músicas suas.','Publicar'))return;await Nuvem.publica(s);await Nuvem.salva(s);avisa('Publicada!','“'+s.t+'” já está na biblioteca geral.')}
function pararOuvir(){ouve?.parar();ouve=null;pvB.relogio=null;pvB.q=null;$('ouvir').textContent='Ouvir'}
$('ouvir').onclick=async()=>{if(ouve){pararOuvir();return ficha()}const s=sel.s,b=$('ouvir');b.disabled=true;try{await Som.ligar();await Som.aquecer(s,p=>b.textContent=p+'%')}finally{b.disabled=false}if(sel.s!==s||tela!=='bib'){b.textContent='Ouvir';return}ouve=new Tocador(s,0,.3);b.textContent='Parar';pvB.q=null;ficha();const o=ouve;pvB.relogio=()=>{const t=o.agora();if(t>dura(s)+.5&&ouve===o)setTimeout(()=>{if(ouve===o){pararOuvir();ficha()}});return t}};
$('tocar').onclick=()=>{pararOuvir();ficha();Jogo.comeca(sel.s,iFaixa,df,lista,$('tocar'))};

/* editor */
async function editar(s){Ed.abre(s);ir('edi')}
const tenta=f=>async()=>{try{await f()}catch(e){avisa('Não deu certo',e.message)}};
$('eTest').onclick=()=>{Ed.para();const s=limpa(Ed.s);if(!partitura(s,Ed.f,'dificil').length)return Ed.diz('Esta faixa está vazia. Ponha alguns sons ou setas para testar.');Jogo.comeca(s,Ed.f,'dificil',null,$('eTest'))};
$('eSalva').onclick=tenta(async()=>Ed.diz(await Nuvem.salva(limpa(Ed.s))));Object.assign(Acoes,{publicar:tenta(()=>publicar(Ed.s)),codigo:tenta(()=>codigo(Ed.s))});
Acoes.nova=async()=>{if(await pergunta('Começar outra música?','O que não foi salvo nesta música se perde.','Começar'))Ed.abre(Ed.nova())};Ed.diz(DICA.lapis);
{let r;try{r=limpa(guarda.get('rascunho',null))}catch{r=Ed.nova()}Ed.abre(r);Ed.verSetas(Ed.setas)}

/* aparência */
function controles(){
  const C=$('ctl'),muda=(k,v)=>{ap[k]=v;guarda.set('ap',ap)},un={larg:' px',vel:'×',alt:'%',tam:'%',incl:'%',opac:'%',dist:'%',vao:'%',texto:'%',vol:'%',foco:'%',sinc:' ms',borda:' px',pos:''};
  const bar=(k,n)=>{const o=el('output'),p=()=>o.textContent=(k==='vel'?ap[k].toFixed(1).replace('.',','):ap[k])+un[k],i=el('input',{type:'range',id:'a_'+k,min:FAIXAS[k][0],max:FAIXAS[k][1],step:k==='vel'?.1:k==='larg'||k==='sinc'?10:1,value:ap[k]});i.oninput=()=>{muda(k,+i.value);p();if(k==='vol'&&Som.out)Som.out.gain.value=ap.vol/100};p();return el('label',{htmlFor:i.id},el('span',{textContent:n}),i,o)};
  const sim=(k,n)=>{const i=el('input',{type:'checkbox',id:'a_'+k,checked:ap[k]});i.onchange=()=>muda(k,i.checked);return el('label',{htmlFor:i.id,className:'sim'},el('span',{textContent:n}),i)};
  const op=(k,l)=>{const d=el('div',{className:'opc'});d.setAttribute('role','group');l.forEach(([v,n])=>{const b=el('button',{textContent:n});b.setAttribute('aria-pressed',ap[k]===v);b.onclick=()=>{muda(k,v);[...d.children].forEach(z=>z.setAttribute('aria-pressed',z===b))};d.append(b)});return d};
  const cor=(n,g,s,id)=>{const i=el('input',{type:'color',id:'c_'+id,value:g()});i.oninput=()=>{s(i.value);guarda.set('ap',ap)};return el('label',{htmlFor:i.id},el('span',{textContent:n}),i)};
  const sec=(t,...f)=>el('section',{},el('h2',{textContent:t}),...f),aplica=t=>{ap=limpaAp({...ap,...Object.fromEntries(['cores','fundo','fundo2','pista','faixa','linha','alvo','contorno','letra'].map(k=>[k,PADRAO[k]])),...t});guarda.set('ap',ap);const y=C.scrollTop;controles();C.scrollTop=y};
  const tm=el('div',{className:'opc'},...Object.entries(TEMAS).map(([n,t])=>{const k={...PADRAO,...t};return el('button',{className:'tema',onclick:()=>aplica(t)},el('i',{style:'background:'+k.pista+';box-shadow:0 0 0 2px '+k.fundo},...k.cores.map(c=>el('u',{style:'background:'+c}))),n)}),el('button',{textContent:'Sortear cores',onclick:()=>{const h=Math.random()*360,x=(a,s,l)=>{const f=k=>{k=(k+a/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)},cl=Math.random()<.4,p=cl?.95:.17;aplica({cores:[0,1,2,3].map(i=>x((h+40+i*(70+Math.random()*30))%360,.85,cl?.45:.64)),fundo:x(h,.4,cl?.88:.1),fundo2:x((h+40)%360,.45,cl?.82:.15),pista:x(h,.35,p),faixa:x(h,.35,cl?p-.03:p+.04),linha:x(h,.3,cl?.78:.33),alvo:x(h,.3,cl?.5:.65),contorno:x(h,.5,cl?.12:.06),letra:x(h,.4,cl?.12:.95)})}}));
  const tec=el('div',{className:'opc'},...[0,1,2,3].map(l=>{const b=el('button',{textContent:['Esquerda','Baixo','Cima','Direita'][l]+': '+nomeTecla(ap.teclas[l])});b.onclick=()=>{b.textContent='Aperte uma tecla…';const f=e=>{e.preventDefault();e.stopPropagation();removeEventListener('keydown',f,true);if(e.code&&!['Escape','Tab','Enter'].includes(e.code)&&!(e.code in SETAS)){const j=ap.teclas.indexOf(e.code);if(j>=0)ap.teclas[j]=ap.teclas[l];ap.teclas[l]=e.code;guarda.set('ap',ap)}const y=C.scrollTop;controles();C.scrollTop=y};addEventListener('keydown',f,true)};return b}));
  C.replaceChildren(
    sec('Temas prontos',tm),
    sec('Direção das notas',op('ori',[['baixo','Descem'],['cima','Sobem'],['esq','Vão para a esquerda'],['dir','Vão para a direita']])),
    sec('Formato das notas',op('forma',[['seta','Seta'],['circulo','Círculo'],['losango','Losango'],['quadrado','Quadrado'],['barra','Barra'],['estrela','Estrela']]),op('estilo',[['relevo','Com relevo'],['lisa','Lisa'],['vazada','Vazada']]),bar('tam','Tamanho das notas')),
    sec('Pista',bar('larg','Largura'),bar('pos','Posição na tela'),bar('incl','Inclinação 3D'),bar('vel','Velocidade'),bar('dist','Distância da borda'),bar('vao','Espaço entre as colunas'),bar('opac','Opacidade da pista'),bar('borda','Linha nas laterais')),
    sec('Cores',el('div',{className:'tintas'},...['Seta esquerda','Seta baixo','Seta cima','Seta direita'].map((n,i)=>cor(n,()=>ap.cores[i],v=>ap.cores[i]=v,'s'+i)),...[['pista','Pista'],['faixa','Coluna alternada'],['linha','Linhas'],['alvo','Alvo'],['contorno','Contorno'],['letra','Textos'],['fundo','Fundo em cima'],['fundo2','Fundo embaixo']].map(([k,n])=>cor(n,()=>ap[k],v=>ap[k]=v,k)))),
    sec('Placar e efeitos',op('placar',[['cima','Em cima'],['baixo','Embaixo'],['esq','À esquerda'],['dir','À direita'],['off','Esconder']]),sim('julga','Mostrar Perfeito, Ótimo e Bom'),bar('texto','Tamanho desse texto'),bar('alt','Altura desse texto'),sim('fx','Faíscas no acerto'),sim('brilho','Acender a coluna ao apertar'),sim('pulso','Alvos pulsam no ritmo'),sim('nevoa','Notas surgem aos poucos'),sim('grade','Linhas do compasso')),
    sec('Teclas',tec,el('p',{textContent:'As setas do teclado sempre funcionam também. No celular, toque na coluna. No difícil, apertar sem nota gasta energia.'})),
    sec('Som e treino',bar('vol','Volume'),bar('foco','Destaque do seu instrumento'),bar('sinc','Sincronia do som'),el('p',{textContent:'Créditos. Pianos de cauda, forte e suave: Salamander Grand Piano, de Alexander Holm. Baixo e saxofone: tonejs-instruments, de Nicholaus Brosowsky. Outros pianos: FluidR3 GM, menos o Elétrico anos 80, que é da coleção MusyngKite, adaptado e sob licença CC BY-SA 3.0 (creativecommons.org/licenses/by-sa/3.0). As outras gravações citadas até aqui estão sob licença CC BY 3.0 (creativecommons.org/licenses/by/3.0), adaptadas para este jogo. Todos os outros instrumentos e baterias gravados: FluidR3 GM, copyright 2000-2002 e 2008 Frank Wen, 2008 Toby Smithe, licença MIT, texto completo em licencas.txt. Ícones de piano, guitarra, violão, sintetizador e bateria: Lucide, licença ISC.'}),el('p',{textContent:'Se o som chega atrasado, como em fone Bluetooth, aumente a sincronia.'}),sim('treino','Treino: não perder por energia')),
    sec('Guardar e trocar',el('div',{className:'opc'},el('button',{textContent:'Copiar aparência',onclick:async()=>mostraCodigo('Código da aparência','Mande para alguém usar a sua pista.',await empacota('PISTA1',ap))}),el('button',{textContent:'Colar aparência',onclick:()=>janela({t:'Colar aparência',m:'Cole o código de uma pista.',x:'',edita:1,b:[['Usar',async v=>{const n=limpaAp(await desempacota('PISTA1',v));ap={...n,teclas:ap.teclas,sinc:ap.sinc,vol:ap.vol,treino:ap.treino};guarda.set('ap',ap);controles();return true},1],['Cancelar',null]]})}),el('button',{textContent:'Voltar ao padrão',onclick:async()=>{if(await pergunta('Voltar ao padrão?','A aparência atual se perde. Copie o código antes se quiser guardar.','Voltar')){ap=limpaAp(null);guarda.set('ap',ap);controles()}}}))))}
controles();
Nuvem.avisar=()=>{if(tela==='bib'&&Jogo.modo==='fora')lista()};Nuvem.liga();ir('bib');
(function laco(){try{if(Jogo.modo!=='fora')Jogo.quadro();else if(tela==='bib')pvB.quadro();else if(tela==='apa')pvA.quadro();else Ed.quadro()}finally{requestAnimationFrame(laco)}})();
