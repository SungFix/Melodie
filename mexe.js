/* Informações da partida: cada uma é uma peça solta.
   ap.hud guarda só o que a pessoa mexeu, [x, y, tamanho, visível], com x e y de 0 a 1 do espaço livre da tela.
   'l' vale para tela deitada e 'p' para tela em pé. O que ela não mexeu usa o lugar automático. */
const Hud={
  pv:new Previa($('cv')),sel:null,
  el:k=>document.querySelector('[data-p="'+k+'"]'),
  tipo:()=>innerHeight>innerWidth?'p':'l',
  pista(){const W=innerWidth,H=innerHeight,v=ap.ori==='baixo'||ap.ori==='cima',C=v?W:H,w=Math.min(C,ap.larg),c=C/2+ap.pos/100*(C-w)/2;return v?{v,x:c-w/2,y:0,w,h:H}:{v,x:0,y:c-w/2,w:W,h:w}},
  /* lugar automático, em pixels: [x, y, tamanho, visível] */
  auto(){const W=innerWidth,H=innerHeight,P=this.pista(),o={},med=(k,z)=>{const e=this.el(k);e.style.fontSize=16*z+'px';return[e.offsetWidth,e.offsetHeight]};
    const coluna=(L,x,y,z,meio)=>{const m=L.map(k=>med(k,z)),g=10*z;if(meio)y=(H-m.reduce((a,b)=>a+b[1]+g,-g))/2;L.forEach((k,i)=>{o[k]=[x,y,z,1];y+=m[i][1]+g})};
    const linha=(L,x,y,lim,zm,meio)=>{const t=L.reduce((a,k)=>a+med(k,1)[0],0),g=8,z=Math.max(.5,Math.min(zm,(lim-g*(L.length-1))/t));let h=0;const m=L.map(k=>med(k,z));if(meio)x=(W-m.reduce((a,b)=>a+b[0]+g,-g))/2;L.forEach((k,i)=>{h=Math.max(h,m[i][1])});L.forEach((k,i)=>{o[k]=[x,y<0?H+y-h:y+(h-m[i][1])/2,z,1];x+=m[i][0]+g});return h};
    const cima=ap.ori==='baixo';
    /* o contador da próxima seta fica no meio da pista, que está vazia quando ele aparece */
    {const z=H<500?.75:1,m=med('prox',z);o.prox=[P.x+(P.w-m[0])/2,P.v?H*.38-m[1]/2:P.y+(P.h-m[1])/2,z,1]}
    if(H>W){const b=cima?W-86:W-24,h=linha(['tempo','precisao','erros'],12,cima?12:-12,b,1);linha(['pontos','mult','energia'],12,cima?20+h:-20-h,b,1);for(const k of['musica','sequencia','andamento'])o[k]=[(W-med(k,.8)[0])/2,H*.3,.8,0]}
    else{const z=H<500?.72:1,e=z*.85;coluna(['musica','pontos','energia','sequencia'],16,14,e);med('mult',e);o.mult=[16+med('pontos',e)[0]+6,o.pontos[1]+(med('pontos',e)[1]-med('mult',e)[1])/2,e,1];
      const L=['tempo','andamento','precisao','erros'];if(P.v&&W-P.x-P.w>=200*z)coluna(L,P.x+P.w+16,0,z,1);else linha(L,0,cima?12:-12,W-560>420?W-560:W-24,.85,1)}
    return o},
  lugar(){for(const k in INFOS)this.el(k).hidden=false;const W=innerWidth,H=innerHeight,J=$('jogo').style,A=this.auto(),L=ap.hud[this.tipo()],P=this.pista(),lim=n=>Math.min(1,Math.max(0,n));this.at={};
    J.setProperty('--letra',ap.letra);J.setProperty('--contra',ap.fundo===ap.letra?ap.contorno:ap.fundo);
    for(const k in INFOS){const e=this.el(k),c=L[k];let p;e.hidden=false;if(c)p=c;else{const a=A[k];e.style.fontSize=16*a[2]+'px';p=[lim(a[0]/Math.max(1,W-e.offsetWidth)),lim(a[1]/Math.max(1,H-e.offsetHeight)),a[2],a[3]]}
      this.at[k]=p;this.poe(k,P)}},
  /* a posição é parte do espaço livre, então a peça nunca sai da tela, mesmo se o texto crescer */
  poe(k,P=this.pista()){const e=this.el(k),[x,y,z,v]=this.at[k];e.hidden=!v;Object.assign(e.style,{fontSize:16*z+'px',left:x*100+'%',top:y*100+'%',transform:'translate('+-x*100+'%,'+-y*100+'%)'});
    if(v){const b=e.getBoundingClientRect();e.classList.toggle('fundo',b.right>P.x&&b.left<P.x+P.w&&b.bottom>P.y&&b.top<P.y+P.h)}},
  guarda(k){const a=this.at[k];ap.hud[this.tipo()][k]=[+a[0].toFixed(4),+a[1].toFixed(4),+a[2].toFixed(2),a[3]];guarda.set('ap',ap)},

  abre(){const s=DEMO,T={hT:s.t,hI:'Guitarra, Normal',hS:'12.350',hX:'×2',hC:'27',hA:'0:42',hZ:'de '+minseg(dura(s)),hF:'64%',hP:'94%',hL:'A',hE:'3',hQ:'4'};for(const i in T)$(i).textContent=T[i];
    $('hX').style.setProperty('--p',.35);$('hN').style.setProperty('--p',.6);$('vida').firstElementChild.style.cssText='width:70%';$('prog').firstElementChild.style.width='64%';this.pv.real=true;this.pv.musica(s,0,'normal');
    document.body.style.overflow='hidden';$('mP').classList.toggle('alto',this.tipo()==='p'&&ap.ori!=='baixo');this.sel=null;Jogo.mostra('edita');this.lugar();this.pinta();$('mF').focus()},
  fecha(){this.sel=null;this.pinta();Jogo.mostra('fora');document.body.style.overflow='';$('bMexe').focus()},
  escolhe(k){if(this.sel!==k){this.sel=k;this.pinta()}},
  pinta(){const k=this.sel;for(const q in INFOS){const e=this.el(q);e.classList.toggle('sel',q===k);if(Jogo.modo==='edita'){e.tabIndex=0;e.setAttribute('aria-label',INFOS[q]+'. Mova com as setas do teclado.')}else{e.removeAttribute('tabindex');e.removeAttribute('aria-label')}}
    $('mL').replaceChildren(...Object.keys(INFOS).map(q=>{const v=this.at?.[q]?.[3],b=el('button',{textContent:INFOS[q],title:v?'Esconder':'Mostrar'});b.dataset.k=q;b.setAttribute('aria-pressed',!!v);b.onclick=()=>{this.at[q][3]=v?0:1;this.poe(q);this.guarda(q);this.sel=v?null:q;this.pinta();$('mL').querySelector('[data-k='+q+']').focus()};return b}));
    $('mZ').hidden=!k;$('mD').hidden=!!k;if(k){$('mN').textContent='Tamanho: '+INFOS[k];$('mT').value=Math.round(this.at[k][2]*100);$('mO').textContent=$('mT').value+'%'}
    $('mD').textContent='Arraste cada informação para onde quiser. Toque em uma para mudar o tamanho. Os botões acima mostram e escondem.'},
  /* move em pixels; perto do meio, das margens, da pista ou de outra peça, ela encaixa e mostra a linha */
  move(k,x,y,enc){const e=this.el(k),W=innerWidth,H=innerHeight,w=e.offsetWidth,h=e.offsetHeight,P=this.pista(),gx=[],gy=[];
    if(enc){const add=(G,t,n,a,b)=>G.push([a,a],[b-n,b],[(a+b-n)/2,(a+b)/2]);add(gx,W,w,12,W-12);add(gy,H,h,12,H-12);if(P.v)gx.push([P.x-w-16,P.x-16],[P.x+P.w+16,P.x+P.w+16]);else gy.push([P.y-h-16,P.y-16],[P.y+P.h+16,P.y+P.h+16]);
      for(const q in INFOS)if(q!==k&&this.at[q][3]){const b=this.el(q).getBoundingClientRect();add(gx,W,w,b.left,b.right);add(gy,H,h,b.top,b.bottom)}}
    const perto=(G,v)=>G.reduce((m,g)=>Math.abs(g[0]-v)<Math.abs((m?m[0]:v+7)-v)?g:m,null),ax=perto(gx,x),ay=perto(gy,y);if(ax)x=ax[0];if(ay)y=ay[0];
    $('gX').hidden=!ax;$('gY').hidden=!ay;if(ax)$('gX').style.left=ax[1]+'px';if(ay)$('gY').style.top=ay[1]+'px';
    this.at[k][0]=Math.min(1,Math.max(0,x/Math.max(1,W-w)));this.at[k][1]=Math.min(1,Math.max(0,y/Math.max(1,H-h)));this.poe(k,P)}
};
{let d=null;const H=$('hud'),larga=()=>{if(!d)return;const k=d.k;if(d.foi){Hud.guarda(k);const a=Hud.el(k).getBoundingClientRect(),m=$('mP');m.classList.remove('some');const b=m.getBoundingClientRect();if(a.right>b.left&&a.left<b.right&&a.bottom>b.top&&a.top<b.bottom)m.classList.toggle('alto')}d=null;$('gX').hidden=$('gY').hidden=true;$('mP').classList.remove('some')};
H.addEventListener('pointerdown',e=>{const p=e.target.closest('.pc');if(Jogo.modo!=='edita'||!p||d||e.button)return;const b=p.getBoundingClientRect();d={k:p.dataset.p,id:e.pointerId,x:e.clientX-b.left,y:e.clientY-b.top,x0:e.clientX,y0:e.clientY};p.setPointerCapture(e.pointerId);Hud.escolhe(d.k)});
H.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;if(!d.foi&&Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<4)return;d.foi=true;$('mP').classList.add('some');Hud.move(d.k,e.clientX-d.x,e.clientY-d.y,!e.altKey)});
for(const n of['pointerup','pointercancel','lostpointercapture'])H.addEventListener(n,e=>{if(d&&e.pointerId===d.id)larga()});
H.addEventListener('focusin',e=>{const p=e.target.closest('.pc');if(p&&Jogo.modo==='edita')Hud.escolhe(p.dataset.p)});
$('cv').addEventListener('pointerdown',()=>{if(Jogo.modo==='edita'){Hud.sel=null;Hud.pinta()}});
addEventListener('keydown',e=>{if(Jogo.modo!=='edita'||$('dlg').open)return;if(e.code==='Escape'){e.preventDefault();return Hud.fecha()}const p=e.target.closest?.('.pc'),v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];if(!p||!v)return;e.preventDefault();const b=p.getBoundingClientRect(),n=e.shiftKey?20:4;Hud.move(p.dataset.p,b.left+v[0]*n,b.top+v[1]*n);Hud.guarda(p.dataset.p)})}
$('mT').oninput=()=>{const k=Hud.sel;if(!k)return;Hud.at[k][2]=$('mT').value/100;$('mO').textContent=$('mT').value+'%';Hud.poe(k);Hud.guarda(k)};
$('mV').onclick=()=>$('mP').classList.toggle('alto');$('mF').onclick=()=>Hud.fecha();$('bMexe').onclick=()=>Hud.abre();
$('mR').onclick=async()=>{if(await pergunta('Voltar ao padrão?','As informações voltam para os lugares e tamanhos de fábrica nesta tela.','Voltar')){ap.hud[Hud.tipo()]={};guarda.set('ap',ap);Hud.sel=null;Hud.lugar();Hud.pinta()}};
