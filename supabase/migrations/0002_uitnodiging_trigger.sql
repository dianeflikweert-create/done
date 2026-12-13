-- Done, migratie 0002: uitgenodigde collega's komen echt in de lijst.
-- Supabase maakt bij een uitnodiging eerst het account aan en vult pas
-- daarna invited_at in. De trigger uit 0001 keek alleen bij het aanmaken
-- en zag invited_at dan nog leeg. Nu kijkt hij ook bij die latere wijziging.
-- Uitvoeren in de SQL-editor van Supabase. Mag maar één keer.

drop trigger if exists bij_nieuw_account on auth.users;

create trigger bij_nieuw_account
  after insert or update of invited_at on auth.users
  for each row execute function public.nieuwe_collega();

-- Uitgenodigde accounts die door de fout niet in de lijst kwamen.
insert into public.collegas (id, email)
select id, email from auth.users
where invited_at is not null
on conflict (id) do nothing;
