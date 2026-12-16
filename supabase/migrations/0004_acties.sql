-- Done, migratie 0004: de tabel Acties, de geschiedenis en de toegangsregels.
-- Uitvoeren in de SQL-editor van Supabase. Mag maar één keer.

-- Eén rij per actie. De tabel heeft alle velden uit het bouwplan; een deel
-- ervan komt pas in stap 4 op het scherm.
create table public.acties (
  id uuid primary key default gen_random_uuid(),
  wat text not null check (char_length(btrim(wat)) between 1 and 300),
  trekker uuid not null default auth.uid() references public.collegas (id),
  project_id uuid not null references public.projecten (id),
  status text not null default 'open' check (status in ('open', 'bezig', 'wacht', 'klaar')),
  wacht_op uuid references public.collegas (id),
  deadline date,
  soort text not null default 'eigen' check (soort in ('gezamenlijk', 'eigen')),
  urgent boolean not null default false,
  notitie text not null default '',
  uitgezet_door uuid not null default auth.uid() references public.collegas (id),
  doorgegeven_door uuid references public.collegas (id),
  gezien_op timestamptz,
  afgerond_op timestamptz,
  verwijderd boolean not null default false,
  verwijderd_op timestamptz,
  verwijderd_door uuid references public.collegas (id),
  aangemaakt_op timestamptz not null default now(),
  gewijzigd_op timestamptz not null default now(),
  check (status = 'wacht' or wacht_op is null)
);

create index acties_project on public.acties (project_id);
create index acties_trekker on public.acties (trekker);

-- Toegangsregels aan. Zonder regel mag niemand iets.
alter table public.acties enable row level security;

-- Wat de app in stap 3 mag: lezen, een actie toevoegen met wat, project en
-- soort, en daarna de status en op wie je wacht wijzigen. Iedereen mag de
-- status van elke actie wijzigen (besluit Diane 16 dec 2026); de geschiedenis
-- legt vast wie het deed. Verwijderen kan niemand: dat wordt in stap 4 een
-- kenmerk, geen echte verwijdering.
revoke all on public.acties from anon, authenticated;
grant select on public.acties to authenticated;
grant insert (wat, project_id, soort) on public.acties to authenticated;
grant update (status, wacht_op) on public.acties to authenticated;

create policy "Collega's zien acties"
  on public.acties
  for select
  to authenticated
  using (public.is_collega());

-- Een nieuwe actie hoort bij een lopend project. In stap 3 is de trekker
-- altijd degene die de actie toevoegt.
create policy "Collega's voegen acties toe"
  on public.acties
  for insert
  to authenticated
  with check (
    public.is_collega()
    and trekker = auth.uid()
    and uitgezet_door = auth.uid()
    and exists (select 1 from public.projecten p where p.id = project_id and not p.gearchiveerd)
  );

create policy "Collega's wijzigen acties"
  on public.acties
  for update
  to authenticated
  using (public.is_collega())
  with check (public.is_collega());

-- De database vult zelf in wie de actie uitzette en wanneer, wanneer hij
-- klaar was, en maakt "wacht op" leeg zodra de status iets anders wordt.
create function public.actie_bijhouden()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.wat := btrim(new.wat);
  if tg_op = 'INSERT' then
    new.uitgezet_door := coalesce(auth.uid(), new.uitgezet_door);
    new.aangemaakt_op := now();
    if new.trekker = new.uitgezet_door then
      new.gezien_op := now();
    end if;
    if new.status = 'klaar' then
      new.afgerond_op := now();
    end if;
  else
    if new.status is distinct from old.status then
      if new.status = 'klaar' then
        new.afgerond_op := now();
      elsif old.status = 'klaar' then
        new.afgerond_op := null;
      end if;
    end if;
  end if;
  if new.status <> 'wacht' then
    new.wacht_op := null;
  end if;
  new.gewijzigd_op := now();
  return new;
end;
$$;

create trigger bij_actie_wijziging
  before insert or update on public.acties
  for each row execute function public.actie_bijhouden();

-- De geschiedenis: één rij per gewijzigd veld. De app kan hier alleen lezen.
-- De database schrijft de rijen zelf, zodat er geen wijziging tussendoor glipt.
-- Een actie met geschiedenis is ook in het beheerscherm niet te wissen.
-- Een collega met acties evenmin: zet dan het vinkje actief uit.
create table public.geschiedenis (
  id bigint generated always as identity primary key,
  actie_id uuid not null references public.acties (id) on delete restrict,
  wie uuid references public.collegas (id),
  wanneer timestamptz not null default now(),
  veld text not null,
  oud text,
  nieuw text
);

create index geschiedenis_actie on public.geschiedenis (actie_id, wanneer);

alter table public.geschiedenis enable row level security;
revoke all on public.geschiedenis from anon, authenticated;
grant select on public.geschiedenis to authenticated;

create policy "Collega's zien de geschiedenis"
  on public.geschiedenis
  for select
  to authenticated
  using (public.is_collega());

create function public.geschiedenis_vastleggen()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  oud jsonb;
  nieuw jsonb;
  veld text;
begin
  if tg_op = 'INSERT' then
    insert into public.geschiedenis (actie_id, wie, veld, nieuw)
    values (new.id, auth.uid(), 'aangemaakt', new.wat);
    return null;
  end if;
  oud := to_jsonb(old);
  nieuw := to_jsonb(new);
  for veld in select jsonb_object_keys(nieuw) loop
    if veld not in ('id', 'gewijzigd_op', 'aangemaakt_op', 'afgerond_op', 'verwijderd_op', 'verwijderd_door')
       and oud -> veld is distinct from nieuw -> veld then
      insert into public.geschiedenis (actie_id, wie, veld, oud, nieuw)
      values (new.id, auth.uid(), veld, oud ->> veld, nieuw ->> veld);
    end if;
  end loop;
  return null;
end;
$$;

revoke execute on function public.geschiedenis_vastleggen() from public, anon, authenticated;

create trigger bij_actie_geschiedenis
  after insert or update on public.acties
  for each row execute function public.geschiedenis_vastleggen();
