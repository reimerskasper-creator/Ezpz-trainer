-- All edits for a device save commit together. Owner always comes from the signed request.
create schema if not exists ezpz_private;
revoke all on schema ezpz_private from public, anon;
grant usage on schema ezpz_private to authenticated;
create table ezpz_private.sync_heads (
 owner uuid primary key references auth.users(id) on delete cascade default auth.uid(),
 revision bigint not null default 0, updated_at timestamptz not null default now()
);
create table ezpz_private.sync_parts (
 owner uuid references ezpz_private.sync_heads(owner) on delete cascade default auth.uid(),
 part text check(length(part) between 1 and 120), value jsonb not null,
 primary key(owner,part)
);
create table ezpz_private.sync_photos (
 owner uuid references ezpz_private.sync_heads(owner) on delete cascade default auth.uid(),
 photo text check(length(photo) between 1 and 140), value text not null check(length(value)<=1200000),
 primary key(owner,photo)
);
do $$
declare t text;
begin
 foreach t in array array['sync_heads','sync_parts','sync_photos'] loop
  execute format('alter table ezpz_private.%I enable row level security',t);
  execute format('create policy own on ezpz_private.%I for all to authenticated using (owner=(select auth.uid())) with check (owner=(select auth.uid()))',t);
  execute format('grant select,insert,update,delete on ezpz_private.%I to authenticated',t);
 end loop;
end $$;
create function public.ezpz_pull(expected_owner uuid, known bigint)
returns jsonb language sql stable security invoker set search_path='' as $$
 select case when auth.uid()=expected_owner then
 coalesce((select jsonb_build_object('revision',revision,'updated',updated_at) ||
 case when revision=known then '{}'::jsonb else jsonb_build_object(
 'parts',coalesce((select jsonb_object_agg(part,value) from ezpz_private.sync_parts where owner=auth.uid()),'{}'),
 'photos',coalesce((select jsonb_object_agg(photo,value) from ezpz_private.sync_photos where owner=auth.uid()),'{}')) end
 from ezpz_private.sync_heads where owner=auth.uid()),'{"revision":0}'::jsonb) end
$$;
create function public.ezpz_push(expected_owner uuid, known bigint, edits jsonb, removed text[], images jsonb, discarded text[])
returns bigint language plpgsql security invoker set search_path='' as $$
declare rev bigint;
begin
 if auth.uid() is null or auth.uid() is distinct from expected_owner then raise exception 'Account changed'; end if;
 insert into ezpz_private.sync_heads(owner) values (auth.uid()) on conflict do nothing;
 update ezpz_private.sync_heads set revision=revision+1,updated_at=now()
 where owner=auth.uid() and revision=known returning revision into rev;
 if not found then raise exception 'Revision conflict' using errcode='40001'; end if;
 delete from ezpz_private.sync_parts where owner=auth.uid() and part=any(removed);
 delete from ezpz_private.sync_photos where owner=auth.uid() and photo=any(discarded);
 insert into ezpz_private.sync_parts(part,value) select key,value from jsonb_each(edits)
 on conflict(owner,part) do update set value=excluded.value;
 insert into ezpz_private.sync_photos(photo,value) select key,value from jsonb_each_text(images)
 on conflict(owner,photo) do update set value=excluded.value;
 if (select coalesce(sum(octet_length(value::text)),0) from ezpz_private.sync_parts where owner=auth.uid()) +
 (select coalesce(sum(length(value)),0) from ezpz_private.sync_photos where owner=auth.uid()) > 8000000 then raise exception 'Account storage limit'; end if;
 return rev;
end $$;
revoke all on function public.ezpz_push(uuid,bigint,jsonb,text[],jsonb,text[]), public.ezpz_pull(uuid,bigint) from public,anon;
grant execute on function public.ezpz_push(uuid,bigint,jsonb,text[],jsonb,text[]), public.ezpz_pull(uuid,bigint) to authenticated;
