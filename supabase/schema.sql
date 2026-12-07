-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table if not exists public.items (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind    text not null check (kind in ('note', 'rem', 'persona', 'kb')),
  id      text not null,
  data    jsonb not null,
  upd     bigint not null,
  primary key (user_id, kind, id)
);

create index if not exists items_user_upd on public.items (user_id, upd);

alter table public.items enable row level security;

drop policy if exists "items select own" on public.items;
drop policy if exists "items insert own" on public.items;
drop policy if exists "items update own" on public.items;
drop policy if exists "items delete own" on public.items;

create policy "items select own" on public.items for select to authenticated using (auth.uid() = user_id);
create policy "items insert own" on public.items for insert to authenticated with check (auth.uid() = user_id);
create policy "items update own" on public.items for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "items delete own" on public.items for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.items to authenticated;
