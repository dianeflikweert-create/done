-- Done, testdata voor stap 3: verzonnen acties om volgorde en kleuren te testen.
-- Uitvoeren in de SQL-editor van Supabase, na migratie 0004. Mag maar één keer.
-- Maakt een testproject en een testthema met elf verzonnen acties.
-- De deadlines rekenen vanaf de dag waarop je dit uitvoert, in Nederlandse tijd.
-- De eerst uitgenodigde collega (Diane) en de tweede (Serdar) krijgen acties.
-- Zijn er minder dan twee collega's, dan gebeurt er niets.
-- Onder Results staat welke naam hoeveel testacties kreeg.
-- In stap 6 gaat alles met "stap 3" in de projectnaam er weer uit.
-- Eén opdracht zonder blok met $$, omdat de SQL-editor van Supabase zo'n blok
-- verkeerd leest en er eigen regels in zet.

with
  dag as (
    select (now() at time zone 'Europe/Amsterdam')::date as vandaag,
           date_trunc('week', (now() at time zone 'Europe/Amsterdam')::date)::date + 6 as zondag
  ),
  rij as (
    select id, row_number() over (order by aangemaakt_op, email) as nr
    from public.collegas
    where actief
  ),
  diane as (select id from rij where nr = 1),
  serdar as (select id from rij where nr = 2),
  proj as (
    insert into public.projecten (naam, soort, aangemaakt_door)
    select 'Testproject stap 3', 'tijdelijk', diane.id from diane, serdar
    returning id
  ),
  thema as (
    insert into public.projecten (naam, soort, aangemaakt_door)
    select 'Testthema stap 3', 'doorlopend', diane.id from diane, serdar
    returning id
  ),
  -- trekker en uitgezet door: d = Diane, s = Serdar; plek: p = project, t = thema;
  -- deadline: aantal dagen vanaf vandaag, z = zondag van deze week, leeg = geen.
  lijst (wat, trekker, uitgezet, plek, status, wacht, dagen, zon, soort, urgent) as (
    values
      ('Test: urgent en te laat',         'd', 'd', 'p', 'bezig', null, -2,   false, 'gezamenlijk', true),
      ('Test: urgent zonder deadline',    'd', 's', 'p', 'open',  null, null, false, 'gezamenlijk', true),
      ('Test: te laat sinds vorige week', 'd', 'd', 't', 'open',  null, -6,   false, 'eigen',       false),
      ('Test: deadline deze week',        'd', 'd', 'p', 'open',  null, null, true,  'gezamenlijk', false),
      ('Test: deadline over twee weken',  'd', 's', 't', 'bezig', null, 14,   false, 'eigen',       false),
      ('Test: wacht op Serdar',           'd', 'd', 'p', 'wacht', 's',  10,   false, 'gezamenlijk', false),
      ('Test: geen deadline',             'd', 'd', 't', 'open',  null, null, false, 'eigen',       false),
      ('Test: al klaar',                  'd', 'd', 'p', 'klaar', null, -3,   false, 'gezamenlijk', false),
      ('Test: Serdar, te laat',           's', 'd', 'p', 'open',  null, -1,   false, 'gezamenlijk', false),
      ('Test: Serdar, deze week',         's', 's', 't', 'bezig', null, null, true,  'eigen',       false),
      ('Test: Serdar, wacht op Diane',    's', 's', 'p', 'wacht', 'd',  null, false, 'gezamenlijk', false)
  ),
  nieuw as (
    insert into public.acties (wat, trekker, uitgezet_door, project_id, status, wacht_op, deadline, soort, urgent)
    select
      l.wat,
      case l.trekker when 'd' then diane.id else serdar.id end,
      case l.uitgezet when 'd' then diane.id else serdar.id end,
      case l.plek when 'p' then proj.id else thema.id end,
      l.status,
      case l.wacht when 'd' then diane.id when 's' then serdar.id end,
      case when l.zon then dag.zondag when l.dagen is not null then dag.vandaag + l.dagen end,
      l.soort,
      l.urgent
    from lijst l, dag, diane, serdar, proj, thema
    returning trekker
  )
select c.naam, c.email, count(*) as testacties
from nieuw n join public.collegas c on c.id = n.trekker
group by c.naam, c.email;
