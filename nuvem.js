/* Biblioteca geral (compartilhada) e minhas músicas (neste navegador e, quando dá, na conta)
   songs/<pessoa> = {lista:{<id>:{c:música em JSON, em:data}}}   ·   likes/<pessoa> = {ids:[...]}   ·   data/users/<pessoa>/<id> = {c, em} */
const MAXP=12;
const Nuvem={db:null,uid:null,dono:false,geral:[],prin:new Set(),curt:new Map(),minhaCurt:[],estado:'espera',avisar(){},fila:Promise.resolve(),
  minhas:guarda.get('minhas',{}),
  async liga(){
    const falha=()=>{if(this.estado==='espera'){this.estado='fora';this.avisar()}};const tm=setTimeout(falha,10000);
    try{const c=window.claude;if(!c?.use){clearTimeout(tm);return falha()}
      const[db,us]=await Promise.all([c.use('db'),c.use('user')]);if(!db){clearTimeout(tm);return falha()}
      this.db=db;this.uid=await us?.id()??null;this.dono=(await us?.isOwner())??false;
      db.collection('songs').onSnapshot(q=>{this.lerGeral(q);if(!q.metadata.fromCache){clearTimeout(tm);this.estado='ok'}this.avisar()},()=>{clearTimeout(tm);this.estado='fora';this.avisar()});
      db.collection('likes').onSnapshot(q=>{this.curt.clear();this.minhaCurt=[];for(const d of q.docs){const ids=d.data()?.ids;if(!Array.isArray(ids))continue;const l=[...new Set(ids.filter(x=>typeof x==='string'))];if(d.id===this.uid)this.minhaCurt=l;for(const x of l)this.curt.set(x,(this.curt.get(x)||0)+1)}this.avisar()},()=>{});
      if(this.uid)db.collection('data/users/'+this.uid).get().then(q=>{if(q.metadata.fromCache)return;const la=new Map(q.docs.map(d=>[d.id,d.data()]));
        for(const[id,d]of la)try{const l=this.minhas[id];if(!l||(+d.em||0)>l.em)this.minhas[id]={s:{...limpa(JSON.parse(d.c)),id},em:+d.em||0,nv:1}}catch{}
        for(const id in this.minhas)if(this.minhas[id].nv&&!la.has(id))delete this.minhas[id];guarda.set('minhas',this.minhas);this.avisar()}).catch(()=>{});
    }catch{clearTimeout(tm);falha()}},
  /* songs/destaques = {ids:[...]}: músicas principais, que só quem é dono do jogo escolhe */
  lerGeral(q){const r=[],pr=q.docs.find(d=>d.id==='destaques')?.data()?.ids;this.prin=new Set((Array.isArray(pr)?pr:[]).filter(x=>typeof x==='string'));for(const d of q.docs){const l=d.data()?.lista;if(!l||typeof l!=='object')continue;for(const id of Object.keys(l).slice(0,MAXP))try{const s=limpa(JSON.parse(l[id].c));s.id=id;r.push({s,em:+l[id].em||0,de:d.id,chave:d.id+':'+id})}catch{}}
    this.geral=r.sort((a,b)=>this.prin.has(b.chave)-this.prin.has(a.chave)||b.em-a.em)},
  naFila(f){const r=this.fila.then(f);this.fila=r.catch(()=>{});return r},
  async mexe(col,de,f){return this.naFila(async()=>{const ref=this.db.doc(col+'/'+de),sn=await ref.get();if(sn.metadata.fromCache)throw Error('Sem conexão com a biblioteca agora. Tente de novo daqui a pouco.');
    const n=f(structuredClone(sn.data()??{}));try{await ref.set(n)}catch(e){throw Error(e?.code==='invalid_argument'?'Você abriu o jogo só pelo link, e por esse caminho dá para jogar e criar, mas não publicar nem curtir. Use Copiar código para mandar a sua música.':e?.code==='quota_exceeded'?'A biblioteca geral está cheia.':'A biblioteca não respondeu. Tente de novo daqui a pouco.')}})},
  async publica(s){if(!this.db||!this.uid)throw Error('A biblioteca geral só funciona com o jogo aberto no Claude e a sua conta conectada. Use Copiar código para mandar a sua música.');
    if(s.tr.reduce((a,x)=>a+x.ev.length,0)<8)throw Error('A música ainda está quase vazia. Ponha pelo menos 8 sons antes de publicar.');
    await this.mexe('songs',this.uid,d=>{const l=d.lista??={};if(!l[s.id]&&Object.keys(l).length>=MAXP)throw Error('Cada pessoa pode ter até '+MAXP+' músicas na biblioteca. Tire uma para publicar outra.');l[s.id]={c:JSON.stringify(s),em:Date.now()};if(JSON.stringify(d).length>235000)throw Error('Suas músicas publicadas passaram do espaço permitido. Tire uma para publicar esta.');return d})},
  retira(it){return this.mexe('songs',it.de,d=>{if(d.lista)delete d.lista[it.s.id];return d})},
  destaca(ch){return this.mexe('songs','destaques',d=>{const i=new Set(Array.isArray(d.ids)?d.ids:[]);i.has(ch)?i.delete(ch):i.add(ch);const ha=new Set(this.geral.map(g=>g.chave));return{ids:[...i].filter(k=>ha.has(k))}})},
  curte(ch){if(!this.db||!this.uid)return Promise.reject(Error('Para curtir, abra o jogo no Claude com a sua conta conectada.'));return this.mexe('likes',this.uid,d=>{const i=new Set(Array.isArray(d.ids)?d.ids:[]);i.has(ch)?i.delete(ch):i.add(ch);return{ids:[...i].slice(-500)}})},
  publicada(id){return this.geral.find(x=>x.de===this.uid&&x.s.id===id)},
  async salva(s){const em=Date.now();this.minhas[s.id]={s,em};const ok=guarda.set('minhas',this.minhas);let nv=false;
    if(this.db&&this.uid)try{await this.naFila(()=>this.db.doc('data/users/'+this.uid+'/'+s.id).set({c:JSON.stringify(s),em}));nv=true;if(this.minhas[s.id]){this.minhas[s.id].nv=1;guarda.set('minhas',this.minhas)}}catch{}
    this.avisar();if(!ok&&!nv)throw Error('Não consegui salvar aqui. Use Copiar código para guardar a música.');return nv?'Salva na sua conta e neste navegador.':'Salva só neste navegador. Copie o código se quiser uma cópia segura.'},
  async apaga(id){if(this.db&&this.uid)await this.naFila(()=>this.db.doc('data/users/'+this.uid+'/'+id).delete()).catch(()=>{if(this.minhas[id]?.nv)throw Error('Sem conexão agora. Tente de novo daqui a pouco.')});delete this.minhas[id];guarda.set('minhas',this.minhas);this.avisar()}
};
