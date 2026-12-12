-- Done, migratie 0001: de tabel Collega's en de toegangsregels.
-- Uitvoeren in de SQL-editor van Supabase. Mag maar één keer.

-- Eén rij per collega, gekoppeld aan het Supabase-account.
create table public.collegas (
  id uuid primary key references auth.users (id) on delete cascade,
  naam text not null default '',
  email text not null,
  is_beheerder boolean not null default false,
  aangemaakt_op timestamptz not null default now()
);

-- Toegangsregels aan. Zonder regel mag niemand iets.
alter table public.collegas enable row level security;

-- Hulpvraag: staat de ingelogde gebruiker in de lijst met collega's?
create function public.is_collega()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.collegas where id = auth.uid());
$$;

revoke execute on function public.is_collega() from public, anon;
grant execute on function public.is_collega() to authenticated;

-- Collega's zien elkaar. Wijzigen kan via de app niet:
-- Diane beheert de lijst in het beheerscherm van Supabase.
create policy "Collega's zien elkaar"
  on public.collegas
  for select
  to authenticated
  using (public.is_collega());

-- Wie Diane uitnodigt, komt vanzelf in de lijst.
-- Alleen uitgenodigde accounts: een account dat op een andere manier
-- ontstaat, krijgt geen toegang.
create function public.nieuwe_collega()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.invited_at is not null then
    insert into public.collegas (id, email) values (new.id, new.email)
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;

create trigger bij_nieuw_account
  after insert on auth.users
  for each row execute function public.nieuwe_collega();

-- Uitgenodigde accounts die er al waren voordat deze migratie liep.
insert into public.collegas (id, email)
select id, email from auth.users
where invited_at is not null
on conflict (id) do nothing;
