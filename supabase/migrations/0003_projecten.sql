-- Done, migratie 0003: de tabel Projecten en de toegangsregels.
-- Uitvoeren in de SQL-editor van Supabase. Mag maar één keer.

-- Toegang afnemen zonder iemand te verwijderen. Haalt Diane in het
-- beheerscherm het vinkje actief weg, dan ziet die persoon niets meer.
-- Zo blijft bij projecten en acties zichtbaar wie wat deed.
alter table public.collegas
  add column actief boolean not null default true;

create or replace function public.is_collega()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.collegas where id = auth.uid() and actief);
$$;

-- Eén rij per tijdelijk project of doorlopend thema.
-- Een doorlopend thema kan niet gearchiveerd worden.
create table public.projecten (
  id uuid primary key default gen_random_uuid(),
  naam text not null check (char_length(btrim(naam)) between 1 and 80),
  soort text not null check (soort in ('tijdelijk', 'doorlopend')),
  gearchiveerd boolean not null default false,
  gearchiveerd_op timestamptz,
  gearchiveerd_door uuid references public.collegas (id),
  aangemaakt_door uuid not null default auth.uid() references public.collegas (id),
  aangemaakt_op timestamptz not null default now(),
  check (soort = 'tijdelijk' or not gearchiveerd)
);

-- Twee lopende projecten met dezelfde naam zou verwarrend zijn.
create unique index projecten_naam_uniek
  on public.projecten (lower(btrim(naam)))
  where not gearchiveerd;

-- Toegangsregels aan. Zonder regel mag niemand iets.
alter table public.projecten enable row level security;

-- Wat de app mag: lezen, toevoegen met naam en soort, en daarna alleen
-- de naam en het archiveren wijzigen. Verwijderen kan niemand.
revoke all on public.projecten from anon, authenticated;
grant select on public.projecten to authenticated;
grant insert (naam, soort) on public.projecten to authenticated;
grant update (naam, gearchiveerd) on public.projecten to authenticated;

create policy "Collega's zien projecten"
  on public.projecten
  for select
  to authenticated
  using (public.is_collega());

create policy "Collega's voegen projecten toe"
  on public.projecten
  for insert
  to authenticated
  with check (public.is_collega() and aangemaakt_door = auth.uid());

create policy "Collega's wijzigen projecten"
  on public.projecten
  for update
  to authenticated
  using (public.is_collega())
  with check (public.is_collega());

-- De database legt zelf vast wie wanneer archiveerde.
-- Bij terugzetten worden die gegevens weer leeg.
create function public.project_archief_bijhouden()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.naam := btrim(new.naam);
  if tg_op = 'UPDATE' and new.gearchiveerd is distinct from old.gearchiveerd then
    if new.gearchiveerd then
      new.gearchiveerd_op := now();
      new.gearchiveerd_door := auth.uid();
    else
      new.gearchiveerd_op := null;
      new.gearchiveerd_door := null;
    end if;
  end if;
  return new;
end;
$$;

create trigger bij_project_wijziging
  before insert or update on public.projecten
  for each row execute function public.project_archief_bijhouden();
