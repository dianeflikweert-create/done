-- Done, testdata voor stap 3: verzonnen acties om volgorde en kleuren te testen.
-- Uitvoeren in de SQL-editor van Supabase, na migratie 0004. Mag maar één keer.
-- Maakt een testproject en een testthema met elf verzonnen acties.
-- De deadlines rekenen vanaf de dag waarop je dit uitvoert, in Nederlandse tijd.
-- De eerst uitgenodigde collega (Diane) en de tweede (Serdar) krijgen acties.
-- Onder Results staat welke naam welke rol kreeg.
-- In stap 6 gaat alles met "stap 3" in de projectnaam er weer uit.

do $$
declare
  diane uuid;
  serdar uuid;
  proj uuid;
  thema uuid;
  vandaag date := (now() at time zone 'Europe/Amsterdam')::date;
  zondag date := date_trunc('week', (now() at time zone 'Europe/Amsterdam')::date)::date + 6;
begin
  select id into diane from public.collegas where actief order by aangemaakt_op, email limit 1;
  select id into serdar from public.collegas where actief order by aangemaakt_op, email offset 1 limit 1;
  if serdar is null then
    raise exception 'Er zijn minder dan twee collega''s. Nodig eerst iemand uit.';
  end if;

  insert into public.projecten (naam, soort, aangemaakt_door)
  values ('Testproject stap 3', 'tijdelijk', diane) returning id into proj;
  insert into public.projecten (naam, soort, aangemaakt_door)
  values ('Testthema stap 3', 'doorlopend', diane) returning id into thema;

  insert into public.acties (wat, trekker, uitgezet_door, project_id, status, wacht_op, deadline, soort, urgent) values
    ('Test: urgent en te laat',                  diane,  diane,  proj,  'bezig', null,   vandaag - 2,  'gezamenlijk', true),
    ('Test: urgent zonder deadline',             diane,  serdar, proj,  'open',  null,   null,              'gezamenlijk', true),
    ('Test: te laat sinds vorige week',          diane,  diane,  thema, 'open',  null,   vandaag - 6,  'eigen',       false),
    ('Test: deadline deze week',                 diane,  diane,  proj,  'open',  null,   zondag,            'gezamenlijk', false),
    ('Test: deadline over twee weken',           diane,  serdar, thema, 'bezig', null,   vandaag + 14, 'eigen',       false),
    ('Test: wacht op Serdar',                    diane,  diane,  proj,  'wacht', serdar, vandaag + 10, 'gezamenlijk', false),
    ('Test: geen deadline',                      diane,  diane,  thema, 'open',  null,   null,              'eigen',       false),
    ('Test: al klaar',                           diane,  diane,  proj,  'klaar', null,   vandaag - 3,  'gezamenlijk', false),
    ('Test: Serdar, te laat',                    serdar, diane,  proj,  'open',  null,   vandaag - 1,  'gezamenlijk', false),
    ('Test: Serdar, deze week',                  serdar, serdar, thema, 'bezig', null,   zondag,            'eigen',       false),
    ('Test: Serdar, wacht op Diane',             serdar, serdar, proj,  'wacht', diane,  null,              'gezamenlijk', false);
end;
$$;

-- Wie kreeg welke acties.
select c.naam, c.email, count(*) as testacties
from public.acties a join public.collegas c on c.id = a.trekker
join public.projecten p on p.id = a.project_id
where p.naam like '%stap 3'
group by c.naam, c.email;
