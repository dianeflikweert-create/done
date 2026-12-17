-- Done, migratie 0005: opdrachtgevers, uitvoerder, prioriteit en navraagdatum.
-- Hoort bij het ontwerpvoorstel van 16 dec 2026: Done wordt Dianes eigen
-- actie-app voor al haar opdrachtgevers.
-- Uitvoeren in de SQL-editor van Supabase. Mag maar één keer.
-- Er wordt niets gewist: bestaande projecten en acties blijven staan.

-- 1. Opdrachtgevers: een praktijk of Medlabs. Boven de projecten.
create table public.opdrachtgevers (
  id uuid primary key default gen_random_uuid(),
  naam text not null check (char_length(btrim(naam)) between 1 and 80),
  gearchiveerd boolean not null default false,
  gearchiveerd_op timestamptz,
  gearchiveerd_door uuid references public.collegas (id),
  -- Leeg bij Medlabs, omdat die door deze migratie wordt aangemaakt.
  aangemaakt_door uuid default auth.uid() references public.collegas (id),
  aangemaakt_op timestamptz not null default now()
);

-- Twee lopende opdrachtgevers met dezelfde naam zou verwarrend zijn.
create unique index opdrachtgevers_naam_uniek
  on public.opdrachtgevers (lower(btrim(naam)))
  where not gearchiveerd;

alter table public.opdrachtgevers enable row level security;

-- Lezen, toevoegen met een naam, daarna alleen naam en archiveren wijzigen.
-- Verwijderen kan niemand.
revoke all on public.opdrachtgevers from anon, authenticated;
grant select on public.opdrachtgevers to authenticated;
grant insert (naam) on public.opdrachtgevers to authenticated;
grant update (naam, gearchiveerd) on public.opdrachtgevers to authenticated;

create policy "Collega's zien opdrachtgevers"
  on public.opdrachtgevers
  for select
  to authenticated
  using (public.is_collega());

create policy "Collega's voegen opdrachtgevers toe"
  on public.opdrachtgevers
  for insert
  to authenticated
  with check (public.is_collega() and aangemaakt_door = auth.uid());

create policy "Collega's wijzigen opdrachtgevers"
  on public.opdrachtgevers
  for update
  to authenticated
  using (public.is_collega())
  with check (public.is_collega());

-- Naam netjes maken en bijhouden wie wanneer archiveerde: dezelfde regels
-- als bij projecten, dus dezelfde functie uit migratie 0003.
create trigger bij_opdrachtgever_wijziging
  before insert or update on public.opdrachtgevers
  for each row execute function public.project_archief_bijhouden();

-- 2. Medlabs wordt de eerste opdrachtgever. Alle bestaande projecten en
-- thema's komen eronder.
insert into public.opdrachtgevers (naam) values ('Medlabs');

alter table public.projecten
  add column opdrachtgever_id uuid references public.opdrachtgevers (id);

update public.projecten
  set opdrachtgever_id = (select id from public.opdrachtgevers where naam = 'Medlabs');

alter table public.projecten
  alter column opdrachtgever_id set not null;

create index projecten_opdrachtgever on public.projecten (opdrachtgever_id);

-- Een naam hoeft nu alleen binnen één opdrachtgever uniek te zijn:
-- twee praktijken mogen allebei een project Jaarplan hebben.
drop index public.projecten_naam_uniek;
create unique index projecten_naam_uniek
  on public.projecten (opdrachtgever_id, lower(btrim(naam)))
  where not gearchiveerd;

-- Een nieuw project hoort bij een lopende opdrachtgever.
grant insert (naam, soort, opdrachtgever_id) on public.projecten to authenticated;

drop policy "Collega's voegen projecten toe" on public.projecten;
create policy "Collega's voegen projecten toe"
  on public.projecten
  for insert
  to authenticated
  with check (
    public.is_collega()
    and aangemaakt_door = auth.uid()
    and exists (select 1 from public.opdrachtgevers o where o.id = opdrachtgever_id and not o.gearchiveerd)
  );

-- 3. Acties krijgen een uitvoerder, een prioriteit en een navraagdatum.
-- Uitvoerder is gewone tekst: de mensen in de praktijken hebben geen account.
-- Leeg betekent: Diane doet het zelf.
alter table public.acties
  add column uitvoerder text check (uitvoerder is null or char_length(uitvoerder) between 1 and 80),
  add column prioriteit text not null default 'midden' check (prioriteit in ('hoog', 'midden', 'laag')),
  add column navraagdatum date;

-- Het vinkje urgent vervalt. Wat urgent was, wordt prioriteit hoog.
-- De kolom urgent blijft staan, zodat er niets verloren gaat.
update public.acties set prioriteit = 'hoog' where urgent;

-- Wat de app mag invullen en wijzigen. Deadline staat erbij, omdat je in
-- stap B bij het uitzetten ook de datum kiest.
grant insert (wat, project_id, soort, uitvoerder, prioriteit, deadline, navraagdatum)
  on public.acties to authenticated;
grant update (status, wacht_op, uitvoerder, prioriteit, deadline, navraagdatum)
  on public.acties to authenticated;

-- Een nieuwe actie hoort bij een lopend project van een lopende opdrachtgever.
drop policy "Collega's voegen acties toe" on public.acties;
create policy "Collega's voegen acties toe"
  on public.acties
  for insert
  to authenticated
  with check (
    public.is_collega()
    and trekker = auth.uid()
    and uitgezet_door = auth.uid()
    and exists (
      select 1
      from public.projecten p
      join public.opdrachtgevers o on o.id = p.opdrachtgever_id
      where p.id = project_id and not p.gearchiveerd and not o.gearchiveerd
    )
  );

-- De database houdt zelf bij: zoals in migratie 0004, plus de uitvoerder
-- netjes maken (lege tekst wordt leeg) en de navraagdatum weghalen als er
-- geen uitvoerder meer is.
create or replace function public.actie_bijhouden()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.wat := btrim(new.wat);
  new.uitvoerder := nullif(btrim(coalesce(new.uitvoerder, '')), '');
  if new.uitvoerder is null then
    new.navraagdatum := null;
  end if;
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

-- De geschiedenis (migratie 0004) legt de nieuwe velden vanzelf vast.
