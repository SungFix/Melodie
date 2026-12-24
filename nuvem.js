/* Catálogo (compartilhado) e minhas músicas (neste navegador e, quando dá, na conta)
   songs/<pessoa> = {lista:{<id>:{z:código compactado (ou c: música em JSON, nas antigas), em:data}}}   ·   likes/<pessoa> = {ids:[...]}   ·   data/users/<pessoa>/<id> = {c, em} */
const MAXP=60;
/* Catálogo público na internet (Supabase). Com endereço e chave preenchidos, o jogo aberto fora do Claude usa este banco.
   A chave é a pública, feita para ficar no site; quem protege os dados são as funções de servidor/banco.sql. */
const REDE={url:'',chave:''};
const POR=24;
/* Enquanto esse banco não existe, o site usa o próprio repositório: cada música é uma issue aberta com o código dentro.
   Qualquer pessoa lê sem conta; para publicar, é preciso ter conta no GitHub. */
const GIT='SungFix/Melodie',MARCA='[música] ',TIRA='[remover] ';
const Nuvem={db:null,uid:null,dono:false,geral:[],prin:new Set(),curt:new Map(),minhaCurt:[],jog:new Map(),web:false,git:false,mais:false,ped:{ordem:'novas',busca:'',fam:''},estado:'espera',avisar(){},fila:Promise.resolve(),
  minhas:guarda.get('minhas',{}),
  async liga(){
    const falha=()=>{if(this.estado==='espera'){this.estado='fora';this.avisar()}};const tm=setTimeout(falha,10000);
    try{const c=window.claude;if(!c?.use){clearTimeout(tm);if(REDE.url){this.web=true;return this.procura()}this.git=true;return this.leGit()}
      const[db,us]=await Promise.all([c.use('db'),c.use('user')]);if(!db){clearTimeout(tm);return falha()}
      this.db=db;this.uid=await us?.id()??null;this.dono=(await us?.isOwner())??false;
      db.collection('songs').onSnapshot(async q=>{if(!await this.lerGeral(q))return;if(!q.metadata.fromCache){clearTimeout(tm);this.estado='ok'}this.avisar()},()=>{clearTimeout(tm);this.estado='fora';this.avisar()});
      db.collection('likes').onSnapshot(q=>{this.curt.clear();this.minhaCurt=[];for(const d of q.docs){const ids=d.data()?.ids;if(!Array.isArray(ids))continue;const l=[...new Set(ids.filter(x=>typeof x==='string'))];if(d.id===this.uid)this.minhaCurt=l;for(const x of l)this.curt.set(x,(this.curt.get(x)||0)+1)}this.avisar()},()=>{});
      if(this.uid)db.collection('data/users/'+this.uid).get().then(async q=>{if(q.metadata.fromCache)return;const la=new Map(q.docs.map(d=>[d.id,d.data()]));
        for(const[id,d]of la)try{const l=this.minhas[id];if(!l||(+d.em||0)>l.em)this.minhas[id]={s:{...await this.abreMus(d),id},em:+d.em||0,nv:1}}catch{}
        for(const id in this.minhas)if(this.minhas[id].nv&&!la.has(id))delete this.minhas[id];guarda.set('minhas',this.minhas);this.avisar()}).catch(()=>{});
    }catch{clearTimeout(tm);falha()}},
  /* ---- catálogo pelo GitHub ---- */
  /* pedidos de remoção: outra issue, com o número da música. Só valem se vierem da mesma conta que publicou, e só para o que foi publicado antes deles */
  async leGit(){this.estado='espera';this.avisar();try{const j=[];for(let p=1;p<=5;p++){const l=await(await fetch('https://api.github.com/repos/'+GIT+'/issues?state=open&per_page=100&page='+p,{headers:{Accept:'application/vnd.github+json'},cache:'no-store',signal:AbortSignal.timeout(15000)})).json();if(!Array.isArray(l))throw 0;j.push(...l);if(l.length<100)break}
      const pd=this.pedidos=[];for(const i of j)if(!i.pull_request&&i.user?.login&&String(i.title).startsWith(TIRA))for(const m of(i.body||'').matchAll(/remover: ?([a-z0-9]{4,20})/g))pd.push({id:m[1],por:i.user.login,num:i.number});
      const r=[],ja=new Set(),pr=new Set(),cu=new Map();for(const i of j)try{if(i.pull_request||!String(i.title).startsWith(MARCA))continue;const des=(i.labels||[]).some(l=>l.name==='destaque');
        for(const c of(i.body||'').match(CODIGO)||[])try{const s=await decMus(c),k=i.user?.login+'/'+s.id;if(ja.has(k)||pd.some(p=>p.id===s.id&&p.por===i.user?.login&&p.num>i.number))continue;ja.add(k);const chave='g'+i.number+'-'+s.id;r.push({s,em:Date.parse(i.created_at)||0,chave,num:i.number,por:i.user?.login});cu.set(chave,i.reactions?.['+1']|0);if(des)pr.add(chave)}catch{}}catch{}
      this.geral=r;this.curt=cu;this.prin=pr;this.estado='ok'}catch{this.estado='fora'}this.avisar()},
  /* contas do GitHub que já publicaram por este navegador */
  eus:guarda.get('eus',[]),
  souEu(l,t0){for(const g of this.geral)if(g.por&&g.em>t0&&l.some(s=>s.id===g.s.id)&&!this.eus.includes(g.por)){this.eus.push(g.por);guarda.set('eus',this.eus)}},
  linkTira(it){return'https://github.com/'+GIT+'/issues/new?title='+encodeURIComponent(TIRA+it.s.t+' · '+it.s.a)+'&body='+encodeURIComponent('Pedido para tirar esta música do catálogo do Compasso. Só vale se for enviado pela mesma conta que publicou.\n\nremover: '+it.s.id)},
  /* saiu? true; false se ainda não chegou; erro se o pedido veio de outra conta */
  async saiu(it){await this.leGit();if(this.estado!=='ok')throw Error('O GitHub não respondeu. Tente de novo daqui a um minuto.');if(!this.geral.some(g=>g.s.id===it.s.id&&g.por===it.por))return true;
    if(this.pedidos.some(p=>p.id===it.s.id&&p.num>it.num&&p.por!==it.por))throw Error('O pedido chegou por outra conta. Entre no GitHub com a conta '+it.por+', que foi a que publicou, e envie de novo.');return false},
  abreGit(it){open('https://github.com/'+GIT+'/issues/'+it.num,'_blank','noopener')},
  /* páginas de publicar do GitHub para uma ou várias músicas. O que cabe no endereço já vai preenchido; o que não cabe, a pessoa cola de uma vez só */
  async linkGit(l){const P=[[]];let tam=0;for(const s of l){const c=await codMus(s);if(c.length>60000)throw Error('“'+s.t+'” é grande demais para publicar por aqui. Tire alguns instrumentos ou compassos.');if(tam+c.length>60000){P.push([]);tam=0}tam+=c.length+2;P.at(-1).push([s,c])}
    return P.map(p=>{const u=x=>'https://github.com/'+GIT+'/issues/new?title='+encodeURIComponent(MARCA+(p.length>1?p.length+' músicas':p[0][0].t)+' · '+p[0][0].a)+'&body='+encodeURIComponent(x),c=p.map(x=>x[1]).join('\n\n'),t=u(c);return{l:p.map(x=>x[0]),url:t.length<7600?t:u(''),cola:t.length<7600?'':c}})},
  /* ---- catálogo público ---- */
  segredo(){let k=guarda.get('segredo','');if(typeof k!=='string'||k.length<24){k=Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('');guarda.set('segredo',k)}return k},
  async pede(f,d={}){let r,j;try{r=await fetch(REDE.url+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:REDE.chave,Authorization:'Bearer '+REDE.chave,'Content-Type':'application/json'},body:JSON.stringify({chave:this.segredo(),...d}),signal:AbortSignal.timeout(15000)});j=await r.json().catch(()=>null)}catch{throw Error('Sem conexão com o catálogo. Confira a internet e tente de novo.')}
    if(!r.ok)throw Error(j?.code==='P0001'?j.message:'O catálogo não respondeu direito. Tente de novo daqui a pouco.');return j},
  /* busca uma página; pedidos antigos que chegam atrasados são ignorados */
  async procura(mais=false){const n=this.vez=(this.vez||0)+1;if(!mais){this.estado='espera';this.avisar()}
    try{const l=await this.pede('catalogo',{...this.ped,pula:mais?this.geral.length:0,quantas:POR});if(n!==this.vez)return;if(!mais){this.geral=[];this.prin.clear();this.curt.clear();this.jog.clear();this.minhaCurt=[]}
      for(const x of Array.isArray(l)?l:[])try{if(this.geral.some(g=>g.chave===x.id))continue;const s=limpa(x.dados);this.geral.push({s,em:Date.parse(x.criada)||0,chave:x.id,minha:!!x.minha});this.curt.set(x.id,x.curtidas|0);this.jog.set(x.id,x.jogadas|0);if(x.destaque)this.prin.add(x.id);if(x.curti)this.minhaCurt.push(x.id)}catch{}
      this.mais=l.length===POR;this.estado='ok'}catch(e){if(n!==this.vez)return;if(!mais)this.estado='fora';else{this.avisar();throw e}}this.avisar()},
  denuncia(it){if(this.git)return this.abreGit(it);return this.pede('denunciar',{qual:it.chave})},
  jogou(it){if(this.web)this.pede('jogou',{qual:it.chave}).catch(()=>{})},
  ehMinha(x){return this.git?(this.eus.length?this.eus.includes(x.por):!!this.minhas[x.s.id]):this.web?x.minha:!!this.uid&&x.de===this.uid},
  /* songs/destaques = {ids:[...]}: músicas principais, que só quem é dono do jogo escolhe */
  async lerGeral(q){const vez=this.leu=(this.leu||0)+1,r=[],pr=q.docs.find(d=>d.id==='destaques')?.data()?.ids;
    for(const d of q.docs){const l=d.data()?.lista;if(!l||typeof l!=='object')continue;for(const id of Object.keys(l).slice(0,MAXP))try{const s=await this.abreMus(l[id]);s.id=id;r.push({s,em:+l[id].em||0,de:d.id,chave:d.id+':'+id})}catch{}}
    if(vez!==this.leu)return false;this.prin=new Set((Array.isArray(pr)?pr:[]).filter(x=>typeof x==='string'));this.geral=r.sort((a,b)=>this.prin.has(b.chave)-this.prin.has(a.chave)||b.em-a.em);return true},
  /* as músicas vão compactadas: cabem muito mais no mesmo espaço */
  async abreMus(d){return typeof d.z==='string'?decMus(d.z):limpa(JSON.parse(d.c))},
  naFila(f){const r=this.fila.then(f);this.fila=r.catch(()=>{});return r},
  async mexe(col,de,f){return this.naFila(async()=>{const ref=this.db.doc(col+'/'+de),sn=await ref.get();if(sn.metadata.fromCache)throw Error('Sem conexão com o catálogo agora. Tente de novo daqui a pouco.');
    const n=f(structuredClone(sn.data()??{}));try{await ref.set(n)}catch(e){throw Error(e?.code==='invalid_argument'?'Você abriu o jogo só pelo link, e por esse caminho dá para jogar e criar, mas não publicar nem curtir. Use Copiar código para mandar a sua música.':e?.code==='quota_exceeded'?'O catálogo está cheio.':'O catálogo não respondeu. Tente de novo daqui a pouco.')}})},
  /* publica uma ou várias de uma vez; devolve as que não deram certo com o motivo */
  async publica(s){const e=(await this.publicaVarias([s]))[0];if(e)throw Error(e.erro)},
  async publicaVarias(l,anda=()=>{}){const ruim=[],boas=l.filter(s=>s.tr.reduce((a,x)=>a+x.ev.length,0)>=8||!ruim.push({s,erro:'A música ainda está quase vazia. Ponha pelo menos 8 sons antes de publicar.'}));if(!boas.length)return ruim;
    if(this.web){let k=0;for(const s of boas){anda(++k,boas.length);try{await this.pede('publicar',{nova:s,fams:[...new Set(naFase(s).map(i=>familia(s.tr[i].i)))],seg:Math.round(dura(s))})}catch(e){ruim.push({s,erro:e.message})}}this.ped={ordem:'novas',busca:'',fam:''};await this.procura();return ruim}
    if(!this.db||!this.uid)throw Error('O catálogo não está ligado aqui. Use Copiar código para mandar a sua música.');
    const Z=[];for(const s of boas){anda(Z.length+1,boas.length);Z.push([s,await codMus(s)])}
    await this.mexe('songs',this.uid,d=>{const l=d.lista??={};let tam=JSON.stringify(d).length;for(const[s,z]of Z){const velho=l[s.id]?JSON.stringify(l[s.id]).length:0;if(!velho&&Object.keys(l).length>=MAXP){ruim.push({s,erro:'Cada pessoa pode ter até '+MAXP+' músicas no catálogo. Tire uma para publicar outra.'});continue}if(tam-velho+z.length+80>235000){ruim.push({s,erro:'O seu espaço no catálogo encheu. Tire uma música para publicar esta.'});continue}l[s.id]={z,em:Date.now()};tam+=z.length+80-velho}return d});return ruim},
  async retira(it){if(this.web){if(!await this.pede('retirar',{qual:it.chave}))throw Error('Só quem publicou pode tirar esta música.');return this.procura()}return this.mexe('songs',it.de,d=>{if(d.lista)delete d.lista[it.s.id];return d})},
  destaca(ch){return this.mexe('songs','destaques',d=>{const i=new Set(Array.isArray(d.ids)?d.ids:[]);i.has(ch)?i.delete(ch):i.add(ch);const ha=new Set(this.geral.map(g=>g.chave));return{ids:[...i].filter(k=>ha.has(k))}})},
  async curte(ch){if(this.git)return this.abreGit(this.geral.find(g=>g.chave===ch));if(this.web){const v=await this.pede('curtir',{qual:ch});this.minhaCurt=this.minhaCurt.filter(k=>k!==ch);if(v)this.minhaCurt.push(ch);this.curt.set(ch,Math.max(0,(this.curt.get(ch)||0)+(v?1:-1)));return this.avisar()}if(!this.db||!this.uid)return Promise.reject(Error('Para curtir, abra o jogo no Claude com a sua conta conectada.'));return this.mexe('likes',this.uid,d=>{const i=new Set(Array.isArray(d.ids)?d.ids:[]);i.has(ch)?i.delete(ch):i.add(ch);return{ids:[...i].slice(-500)}})},
  publicada(id){return this.geral.find(x=>this.ehMinha(x)&&x.s.id===id)},
  async salva(s){const em=Date.now();this.minhas[s.id]={s,em};const ok=guarda.set('minhas',this.minhas);let nv=false;
    if(this.db&&this.uid)try{const z=await codMus(s);await this.naFila(()=>this.db.doc('data/users/'+this.uid+'/'+s.id).set({z,em}));nv=true;if(this.minhas[s.id]){this.minhas[s.id].nv=1;guarda.set('minhas',this.minhas)}}catch{}
    this.avisar();if(!ok&&!nv)throw Error('Não consegui salvar aqui. Use Copiar código para guardar a música.');return nv?'Salva na sua conta e neste navegador.':'Salva só neste navegador. Copie o código se quiser uma cópia segura.'},
  async apaga(id){if(this.db&&this.uid)await this.naFila(()=>this.db.doc('data/users/'+this.uid+'/'+id).delete()).catch(()=>{if(this.minhas[id]?.nv)throw Error('Sem conexão agora. Tente de novo daqui a pouco.')});delete this.minhas[id];guarda.set('minhas',this.minhas);this.avisar()}
};
