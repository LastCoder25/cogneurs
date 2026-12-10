-- Historique partagé des duels entre amis (à coller dans Supabase > SQL Editor > Run)
create table if not exists public.duels (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  from_user uuid not null default auth.uid(),
  from_pseudo text not null,
  to_pseudo text not null,
  mode text not null check (mode in ('solo','relais','melee')),
  win boolean not null,          -- true = l'attaquant (from) a gagné
  sd bigint not null,            -- graine du combat (permet de le rejouer à l'identique)
  sa jsonb not null,             -- équipe de l'attaquant (instantanés)
  sb jsonb not null              -- équipe du défenseur
);
create index if not exists duels_pair_idx on public.duels (from_pseudo, to_pseudo, created_at desc);
alter table public.duels enable row level security;
create policy "duels lecture" on public.duels for select to anon, authenticated using (true);
create policy "duels ecriture" on public.duels for insert to anon, authenticated with check (from_user = auth.uid());
