/* Catálogo (compartilhado) e minhas músicas (neste navegador e, quando dá, na conta)
   songs/<pessoa> = {lista:{<id>:{c:música em JSON, em:data}}}   ·   likes/<pessoa> = {ids:[...]}   ·   data/users/<pessoa>/<id> = {c, em} */
const MAXP=12;
/* Catálogo público na internet (Supabase). Com endereço e chave preenchidos, o jogo aberto fora do Claude usa este banco.
   A chave é a pública, feita para ficar no site; quem protege os dados são as funções de servidor/banco.sql. */
const REDE={url:'',chave:''};
const POR=24;
const Nuvem={db:null,uid:null,dono:false,geral:[],prin:new Set(),curt:new Map(),minhaCurt:[],jog:new Map(),web:false,mais:false,ped:{ordem:'novas',busca:'',fam:''},estado:'espera',avisar(){},fila:Promise.resolve(),
  minhas:guarda.get('minhas',{}),
  async liga(){
    const falha=()=>{if(this.estado==='espera'){this.estado='fora';this.avisar()}};const tm=setTimeout(falha,10000);
    try{const c=window.claude;if(!c?.use){clearTimeout(tm);if(REDE.url){this.web=true;return this.procura()}return falha()}
      const[db,us]=await Promise.all([c.use('db'),c.use('user')]);if(!db){clearTimeout(tm);return falha()}
      this.db=db;this.uid=await us?.id()??null;this.dono=(await us?.isOwner())??false;
      db.collection('songs').onSnapshot(q=>{this.lerGeral(q);if(!q.metadata.fromCache){clearTimeout(tm);this.estado='ok'}this.avisar()},()=>{clearTimeout(tm);this.estado='fora';this.avisar()});
      db.collection('likes').onSnapshot(q=>{this.curt.clear();this.minhaCurt=[];for(const d of q.docs){const ids=d.data()?.ids;if(!Array.isArray(ids))continue;const l=[...new Set(ids.filter(x=>typeof x==='string'))];if(d.id===this.uid)this.minhaCurt=l;for(const x of l)this.curt.set(x,(this.curt.get(x)||0)+1)}this.avisar()},()=>{});
      if(this.uid)db.collection('data/users/'+this.uid).get().then(q=>{if(q.metadata.fromCache)return;const la=new Map(q.docs.map(d=>[d.id,d.data()]));
        for(const[id,d]of la)try{const l=this.minhas[id];if(!l||(+d.em||0)>l.em)this.minhas[id]={s:{...limpa(JSON.parse(d.c)),id},em:+d.em||0,nv:1}}catch{}
        for(const id in this.minhas)if(this.minhas[id].nv&&!la.has(id))delete this.minhas[id];guarda.set('minhas',this.minhas);this.avisar()}).catch(()=>{});
    }catch{clearTimeout(tm);falha()}},
  /* ---- catálogo público ---- */
  segredo(){let k=guarda.get('segredo','');if(typeof k!=='string'||k.length<24){k=Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('');guarda.set('segredo',k)}return k},
  async pede(f,d={}){let r,j;try{r=await fetch(REDE.url+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:REDE.chave,Authorization:'Bearer '+REDE.chave,'Content-Type':'application/json'},body:JSON.stringify({chave:this.segredo(),...d}),signal:AbortSignal.timeout(15000)});j=await r.json().catch(()=>null)}catch{throw Error('Sem conexão com o catálogo. Confira a internet e tente de novo.')}
    if(!r.ok)throw Error(j?.code==='P0001'?j.message:'O catálogo não respondeu direito. Tente de novo daqui a pouco.');return j},
  /* busca uma página; pedidos antigos que chegam atrasados são ignorados */
  async procura(mais=false){const n=this.vez=(this.vez||0)+1;if(!mais){this.estado='espera';this.avisar()}
    try{const l=await this.pede('catalogo',{...this.ped,pula:mais?this.geral.length:0,quantas:POR});if(n!==this.vez)return;if(!mais){this.geral=[];this.prin.clear();this.curt.clear();this.jog.clear();this.minhaCurt=[]}
      for(const x of Array.isArray(l)?l:[])try{if(this.geral.some(g=>g.chave===x.id))continue;const s=limpa(x.dados);this.geral.push({s,em:Date.parse(x.criada)||0,chave:x.id,minha:!!x.minha});this.curt.set(x.id,x.curtidas|0);this.jog.set(x.id,x.jogadas|0);if(x.destaque)this.prin.add(x.id);if(x.curti)this.minhaCurt.push(x.id)}catch{}
      this.mais=l.length===POR;this.estado='ok'}catch(e){if(n!==this.vez)return;if(!mais)this.estado='fora';else{this.avisar();throw e}}this.avisar()},
  denuncia(it){return this.pede('denunciar',{qual:it.chave})},
  jogou(it){if(this.web)this.pede('jogou',{qual:it.chave}).catch(()=>{})},
  ehMinha(x){return this.web?x.minha:!!this.uid&&x.de===this.uid},
  /* songs/destaques = {ids:[...]}: músicas principais, que só quem é dono do jogo escolhe */
  lerGeral(q){const r=[],pr=q.docs.find(d=>d.id==='destaques')?.data()?.ids;this.prin=new Set((Array.isArray(pr)?pr:[]).filter(x=>typeof x==='string'));for(const d of q.docs){const l=d.data()?.lista;if(!l||typeof l!=='object')continue;for(const id of Object.keys(l).slice(0,MAXP))try{const s=limpa(JSON.parse(l[id].c));s.id=id;r.push({s,em:+l[id].em||0,de:d.id,chave:d.id+':'+id})}catch{}}
    this.geral=r.sort((a,b)=>this.prin.has(b.chave)-this.prin.has(a.chave)||b.em-a.em)},
  naFila(f){const r=this.fila.then(f);this.fila=r.catch(()=>{});return r},
  async mexe(col,de,f){return this.naFila(async()=>{const ref=this.db.doc(col+'/'+de),sn=await ref.get();if(sn.metadata.fromCache)throw Error('Sem conexão com o catálogo agora. Tente de novo daqui a pouco.');
    const n=f(structuredClone(sn.data()??{}));try{await ref.set(n)}catch(e){throw Error(e?.code==='invalid_argument'?'Você abriu o jogo só pelo link, e por esse caminho dá para jogar e criar, mas não publicar nem curtir. Use Copiar código para mandar a sua música.':e?.code==='quota_exceeded'?'O catálogo está cheio.':'O catálogo não respondeu. Tente de novo daqui a pouco.')}})},
  async publica(s){if(s.tr.reduce((a,x)=>a+x.ev.length,0)<8)throw Error('A música ainda está quase vazia. Ponha pelo menos 8 sons antes de publicar.');
    if(this.web){await this.pede('publicar',{nova:s,fams:[...new Set(naFase(s).map(i=>familia(s.tr[i].i)))],seg:Math.round(dura(s))});this.ped={ordem:'novas',busca:'',fam:''};return this.procura()}
    if(!this.db||!this.uid)throw Error('O catálogo não está ligado aqui. Use Copiar código para mandar a sua música.');
    await this.mexe('songs',this.uid,d=>{const l=d.lista??={};if(!l[s.id]&&Object.keys(l).length>=MAXP)throw Error('Cada pessoa pode ter até '+MAXP+' músicas no catálogo. Tire uma para publicar outra.');l[s.id]={c:JSON.stringify(s),em:Date.now()};if(JSON.stringify(d).length>235000)throw Error('Suas músicas publicadas passaram do espaço permitido. Tire uma para publicar esta.');return d})},
  async retira(it){if(this.web){if(!await this.pede('retirar',{qual:it.chave}))throw Error('Só quem publicou pode tirar esta música.');return this.procura()}return this.mexe('songs',it.de,d=>{if(d.lista)delete d.lista[it.s.id];return d})},
  destaca(ch){return this.mexe('songs','destaques',d=>{const i=new Set(Array.isArray(d.ids)?d.ids:[]);i.has(ch)?i.delete(ch):i.add(ch);const ha=new Set(this.geral.map(g=>g.chave));return{ids:[...i].filter(k=>ha.has(k))}})},
  async curte(ch){if(this.web){const v=await this.pede('curtir',{qual:ch});this.minhaCurt=this.minhaCurt.filter(k=>k!==ch);if(v)this.minhaCurt.push(ch);this.curt.set(ch,Math.max(0,(this.curt.get(ch)||0)+(v?1:-1)));return this.avisar()}if(!this.db||!this.uid)return Promise.reject(Error('Para curtir, abra o jogo no Claude com a sua conta conectada.'));return this.mexe('likes',this.uid,d=>{const i=new Set(Array.isArray(d.ids)?d.ids:[]);i.has(ch)?i.delete(ch):i.add(ch);return{ids:[...i].slice(-500)}})},
  publicada(id){return this.geral.find(x=>this.ehMinha(x)&&x.s.id===id)},
  async salva(s){const em=Date.now();this.minhas[s.id]={s,em};const ok=guarda.set('minhas',this.minhas);let nv=false;
    if(this.db&&this.uid)try{await this.naFila(()=>this.db.doc('data/users/'+this.uid+'/'+s.id).set({c:JSON.stringify(s),em}));nv=true;if(this.minhas[s.id]){this.minhas[s.id].nv=1;guarda.set('minhas',this.minhas)}}catch{}
    this.avisar();if(!ok&&!nv)throw Error('Não consegui salvar aqui. Use Copiar código para guardar a música.');return nv?'Salva na sua conta e neste navegador.':'Salva só neste navegador. Copie o código se quiser uma cópia segura.'},
  async apaga(id){if(this.db&&this.uid)await this.naFila(()=>this.db.doc('data/users/'+this.uid+'/'+id).delete()).catch(()=>{if(this.minhas[id]?.nv)throw Error('Sem conexão agora. Tente de novo daqui a pouco.')});delete this.minhas[id];guarda.set('minhas',this.minhas);this.avisar()}
};
