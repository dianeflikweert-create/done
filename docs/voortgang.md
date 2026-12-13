# Done: voortgang

## Stand
- Projectdocument en ontwerp: akkoord.
- CLAUDE.md: akkoord.
- Bouwplan V1: akkoord op 12 december 2026 (https://claude.ai/artifact/VStESNFuDUoM2ff9vavbjg).
- Stap 1 werkt: app online, Diane logt in met de link en ziet Mijn acties. Inloggen vanaf het beginscherm van de iPhone wacht op de eigen mailserver.
- Stap 2 werkt (13 dec 2026): Diane heeft op de telefoon in Safari een project en een thema aangemaakt, een naam gewijzigd, gearchiveerd en teruggezet.
- Bezig: Gmail-route instellen (voorstel akkoord 13 dec 2026), testen met Dianes account, dan Serdar uitnodigen. Daarna stap 3.

## Bouwstappen V1
| Stap | Inhoud | Status |
| --- | --- | --- |
| 1 | Basis en inloggen: app online, inloggen met link per mail, alleen uitgenodigde collega's | Werkt (13 dec 2026), behalve inloggen vanaf beginscherm |
| 2 | Projecten en thema's: scherm Projecten, toevoegen, naam wijzigen, archiveren | Werkt (13 dec 2026) |
| 3 | Acties in lijsten: Mijn acties, projectscherm, invoerbalk, status met één tik, afvinken met ongedaan maken | Nog niet begonnen |
| 4 | Actiescherm: alle velden, trekker en betrokkenen, reacties, doorgeven, gezien, geschiedenis, verwijderen en terugzetten | Nog niet begonnen |
| 5 | Weekoverzicht per persoon | Nog niet begonnen |
| 6 | Team erbij: toets aan de ontwerpregels, collega's uitnodigen, echte thema's | Nog niet begonnen |

## Besluiten
- 12 dec 2026: hosting op Cloudflare, gratis. Cloudflare biedt dit nu aan als Workers met statische bestanden in plaats van Pages; zelfde dienst en voorwaarden voor Done. Zakelijk gebruik nalezen in de voorwaarden bij het aanmelden.
- 12 dec 2026: Supabase op het gratis niveau, regio Ierland (eu-west-1), binnen de EU. Frankfurt was gepland; Ierland is net zo goed voor de AVG. Een gepauzeerd project moet binnen 90 dagen hersteld worden. Er zijn geen automatische back-ups.
- 12 dec 2026: collega's uitnodigen in V1 via het beheerscherm van Supabase, niet in de app.
- 13 dec 2026: toegang afnemen doet Diane door in de tabel Collega's het vinkje actief weg te halen, niet door het account te verwijderen. Zo blijft zichtbaar wie wat deed (migratie 0003).
- 12 dec 2026: een verwijderde actie wordt gemarkeerd, niet gewist.
- 12 dec 2026: de database legt de geschiedenis zelf vast bij elke wijziging; niemand kan die aanpassen.
- 12 dec 2026: Diane werkt in een cloudsessie. Claude commit en pusht na haar akkoord naar een werkversie; Diane zet die via een pull request in main.
- 12 dec 2026: weekoverzicht telt weken van maandag tot en met zondag, gewone weeknummers.

- 12 dec 2026: inloggen kan met de link of met de code uit dezelfde mail. De code is nodig in de app op het beginscherm van een iPhone, omdat die los staat van Safari.
- 12 dec 2026: lettertype Inter staat in de app zelf, niet bij Google Fonts, zodat er geen gegevens naar Google gaan.
- 12 dec 2026: alleen uitgenodigde accounts komen in de tabel Collega's. Aanmelden staat in Supabase uit.
- 13 dec 2026: Supabase vult invited_at pas na het aanmaken van een account in. De trigger kijkt daarom ook naar die wijziging (migratie 0002).
- 13 dec 2026: app online op https://done.dianeflikweert.workers.dev (Cloudflare). De Supabase-sleutels staan als bouwvariabelen in Cloudflare.
- 13 dec 2026: mailserver wacht tot de Medlabs-adressen werken. Eerst stap 2, daarna krijgt Serdar toegang via een tijdelijke mailroute over Gmail.
- 13 dec 2026: tijdelijke mailroute via Dianes eigen Gmail-account, met een app-wachtwoord dat alleen in Supabase staat. Dat wachtwoord geeft toegang tot haar hele mailbox; intrekken zodra Brevo werkt. Uitzondering op de regel dat gegevens alleen naar Supabase en de hosting gaan: mailadressen en inlogcodes gaan zo langs Google. Vervalt zodra Brevo met het eigen domein werkt.
- 13 dec 2026: projecten kunnen een andere naam krijgen. Iedereen kan projecten toevoegen, hernoemen en archiveren; verwijderen kan niemand. Doorlopende thema's zijn niet te archiveren. Lopende projecten hebben elk een eigen naam. De lijst staat op alfabet.

## Uitgevoerde databasewijzigingen
| Migratie | Uitgevoerd in Supabase |
| --- | --- |
| 0001_collegas.sql | Ja, 12 dec 2026 (project Done, eu-west-1) |
| 0002_uitnodiging_trigger.sql | Ja, 13 dec 2026 |
| 0003_projecten.sql | Ja, 13 dec 2026 |

## Open punten uit het projectdocument
- Namen van de twee andere collega's.
- Echte lijst met doorlopende thema's.
- Wie bij een overleg de acties vastlegt als Serdar er niet bij is.

## Open punten bouw
- Zodra de Medlabs-adressen werken: eigen mailserver (SMTP) voor inlogmails, via Brevo met DNS-regels op het eigen domein. Zonder eigen server stuurt Supabase alleen naar teamleden, maar een paar per uur, en kunnen de mailteksten niet aangepast worden. Tot die tijd is de inlogmail Engels en zonder code, dus inloggen vanaf het beginscherm van een iPhone werkt nog niet.
- Stap 4: de geschiedenis legt ook naamswijzigingen en archiveren van projecten vast (besluit Diane 13 dec 2026). Tot dan zijn naamswijzigingen niet terug te zien.
