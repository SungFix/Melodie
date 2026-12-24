-- Catálogo público do Compasso (Supabase)
-- Ninguém mexe direto nas tabelas: tudo passa pelas funções do fim, que conferem limites e autoria.
-- Cada navegador tem uma chave secreta própria; o banco guarda só o resumo (hash) dela.
create schema if not exists privado;
create extension if not exists pgcrypto with schema extensions;

create table public.musicas(
  id uuid primary key default gen_random_uuid(),
  dono text not null, musica text not null, titulo text not null, autor text not null,
  dados jsonb not null, familias text[] not null default '{}', segundos int not null default 0, bpm int not null default 0,
  curtidas int not null default 0, jogadas int not null default 0, destaque boolean not null default false, oculta boolean not null default false,
  criada timestamptz not null default now(), mudada timestamptz not null default now(), unique(dono,musica));
create index musicas_nova on public.musicas(criada desc) where not oculta;
create index musicas_curt on public.musicas(curtidas desc,criada desc) where not oculta;
create index musicas_jog on public.musicas(jogadas desc,criada desc) where not oculta;
create table public.curtidas(musica uuid references public.musicas on delete cascade, quem text, primary key(musica,quem));
create table public.denuncias(musica uuid references public.musicas on delete cascade, quem text, origem text, em timestamptz not null default now(), primary key(musica,quem));
create table public.uso(quem text not null, acao text not null, em timestamptz not null default now());
create index uso_i on public.uso(quem,acao,em);
alter table public.musicas enable row level security;alter table public.curtidas enable row level security;
alter table public.denuncias enable row level security;alter table public.uso enable row level security;
revoke all on public.musicas,public.curtidas,public.denuncias,public.uso from anon,authenticated;

create function privado.resumo(t text) returns text language sql immutable set search_path='' as $$
  select encode(extensions.digest('compasso:'||t,'sha256'),'hex') $$;
create function privado.quem(chave text) returns text language plpgsql set search_path='' as $$
begin if chave is null or length(chave) not between 24 and 80 then raise exception 'Chave inválida.' using errcode='P0001'; end if;
  return privado.resumo(chave); end $$;
create function privado.origem() returns text language sql stable set search_path='' as $$
  select privado.resumo('ip:'||coalesce(split_part(nullif(current_setting('request.headers',true),'')::json->>'x-forwarded-for',',',1),'?')) $$;
create function privado.limite(q text,a text,maximo int,espaco interval) returns void language plpgsql set search_path='' as $$
begin perform pg_advisory_xact_lock(hashtext(q||a)); delete from public.uso where em<now()-interval '2 days';
  if (select count(*) from public.uso where quem=q and acao=a and em>now()-espaco)>=maximo then
    raise exception 'Muita coisa de uma vez. Espere um pouco e tente de novo.' using errcode='P0001'; end if;
  insert into public.uso(quem,acao) values(q,a); end $$;

create function public.catalogo(chave text,ordem text default 'novas',busca text default '',fam text default '',pula int default 0,quantas int default 24)
returns table(id uuid,dados jsonb,curtidas int,jogadas int,destaque boolean,criada timestamptz,minha boolean,curti boolean)
language plpgsql security definer set search_path='' as $$
declare q text:=privado.quem(chave); b text:=replace(replace(replace(left(coalesce(busca,''),60),'\','\\'),'%','\%'),'_','\_');
begin return query select m.id,m.dados,m.curtidas,m.jogadas,m.destaque,m.criada,m.dono=q,exists(select 1 from public.curtidas c where c.musica=m.id and c.quem=q)
  from public.musicas m where not m.oculta and (b='' or m.titulo ilike '%'||b||'%' or m.autor ilike '%'||b||'%') and (coalesce(fam,'')='' or fam=any(m.familias))
  order by m.destaque desc,case when ordem='curtidas' then m.curtidas when ordem='jogadas' then m.jogadas end desc nulls last,m.criada desc,m.id
  limit least(greatest(quantas,1),48) offset greatest(pula,0); end $$;

create function public.publicar(chave text,nova jsonb,fams text[],seg int) returns uuid language plpgsql security definer set search_path='' as $$
declare q text:=privado.quem(chave); mid text:=nova->>'id'; r uuid; existe boolean;
begin
  if jsonb_typeof(nova) is distinct from 'object' or jsonb_typeof(nova->'tr') is distinct from 'array' or mid is null or mid!~'^[a-z0-9]{4,20}$'
    or length(trim(coalesce(nova->>'t',''))) not between 1 and 60 or length(trim(coalesce(nova->>'a',''))) not between 1 and 40
    or jsonb_array_length(nova->'tr') not between 1 and 32 then raise exception 'Isto não é uma música deste jogo.' using errcode='P0001'; end if;
  if octet_length(nova::text)>400000 then raise exception 'A música é grande demais para o catálogo.' using errcode='P0001'; end if;
  perform privado.limite(q,'publicar',20,interval '1 hour'); perform privado.limite(privado.origem(),'publicar',30,interval '1 hour');
  select exists(select 1 from public.musicas where dono=q and musica=mid) into existe;
  if not existe then
    if (select count(*) from public.musicas where dono=q)>=30 then raise exception 'Cada pessoa pode ter até 30 músicas no catálogo. Tire uma para publicar outra.' using errcode='P0001'; end if;
    perform privado.limite(privado.origem(),'nova',12,interval '1 day');
  end if;
  insert into public.musicas(dono,musica,titulo,autor,dados,familias,segundos,bpm)
    values(q,mid,trim(nova->>'t'),trim(nova->>'a'),nova,coalesce(fams[1:12],'{}'),least(greatest(coalesce(seg,0),0),7200),case when jsonb_typeof(nova->'bpm')='number' then least(greatest((nova->>'bpm')::numeric,0),400)::int else 0 end)
    on conflict(dono,musica) do update set titulo=excluded.titulo,autor=excluded.autor,dados=excluded.dados,familias=excluded.familias,segundos=excluded.segundos,bpm=excluded.bpm,mudada=now()
    returning musicas.id into r; return r; end $$;

create function public.retirar(chave text,qual uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin delete from public.musicas where id=qual and dono=privado.quem(chave); return found; end $$;

create function public.curtir(chave text,qual uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare q text:=privado.quem(chave); agora boolean;
begin perform privado.limite(privado.origem(),'curtir',120,interval '1 hour'); perform 1 from public.musicas where id=qual and not oculta for update;
  if not found then raise exception 'Esta música saiu do catálogo.' using errcode='P0001'; end if;
  delete from public.curtidas where musica=qual and quem=q; agora:=not found; if agora then insert into public.curtidas values(qual,q); end if;
  update public.musicas set curtidas=(select count(*) from public.curtidas c where c.musica=qual) where id=qual; return agora; end $$;

create function public.jogou(chave text,qual uuid) returns void language plpgsql security definer set search_path='' as $$
declare q text:=privado.quem(chave);
begin if exists(select 1 from public.uso where quem=q and acao='jogou:'||qual and em>now()-interval '10 minutes') then return; end if;
  perform privado.limite(privado.origem(),'jogou',200,interval '1 hour'); insert into public.uso(quem,acao) values(q,'jogou:'||qual);
  update public.musicas set jogadas=jogadas+1 where id=qual and not oculta; end $$;

-- três denúncias de lugares diferentes escondem a música até o dono do jogo olhar
create function public.denunciar(chave text,qual uuid) returns void language plpgsql security definer set search_path='' as $$
declare q text:=privado.quem(chave); o text:=privado.origem();
begin perform privado.limite(o,'denunciar',10,interval '1 day'); insert into public.denuncias(musica,quem,origem) values(qual,q,o) on conflict do nothing;
  if (select count(distinct origem) from public.denuncias where musica=qual)>=3 then update public.musicas set oculta=true where id=qual and not destaque; end if; end $$;

revoke all on schema privado from public,anon,authenticated;
revoke all on all functions in schema privado from public,anon,authenticated;
revoke all on function public.catalogo(text,text,text,text,int,int),public.publicar(text,jsonb,text[],int),public.retirar(text,uuid),public.curtir(text,uuid),public.jogou(text,uuid),public.denunciar(text,uuid) from public;
grant execute on function public.catalogo(text,text,text,text,int,int),public.publicar(text,jsonb,text[],int),public.retirar(text,uuid),public.curtir(text,uuid),public.jogou(text,uuid),public.denunciar(text,uuid) to anon;
