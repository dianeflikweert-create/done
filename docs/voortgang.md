# Done: voortgang

## Stand
- Projectdocument en ontwerp: akkoord.
- CLAUDE.md: akkoord.
- Bouwplan V1: akkoord op 12 december 2026 (https://claude.ai/artifact/VStESNFuDUoM2ff9vavbjg).
- Stap 1 werkt: app online, Diane logt in met de link en ziet Mijn acties. Sinds 13 dec 2026 ook vanaf het beginscherm van de iPhone, met de code uit de Nederlandse inlogmail via de Gmail-route.
- Stap 2 werkt (13 dec 2026): Diane heeft op de telefoon in Safari een project en een thema aangemaakt, een naam gewijzigd, gearchiveerd en teruggezet.
- Gmail-route werkt (13 dec 2026): Supabase mailt via Gmail met de Nederlandse sjablonen voor inloggen en uitnodigen. Getest met Dianes account.
- Serdar uitgenodigd (13 dec 2026), uitnodiging ontvangen.
- Mislukte bouw bij Cloudflare opgelost (16 dec 2026): op 13 dec een toevallige storing in de buffer van Cloudflare; de rode kruisen bij werkversies kwamen van de voorbeeldversies.
- Bezig: stap 3 (voorstel akkoord 16 dec 2026). Code klaar, migratie 0004 en testdata uitgevoerd op 16 dec 2026 (8 testacties voor Diane, 3 voor Serdar). Test op de telefoon volgt na het samenvoegen in main.

## Bouwstappen V1
| Stap | Inhoud | Status |
| --- | --- | --- |
| 1 | Basis en inloggen: app online, inloggen met link per mail, alleen uitgenodigde collega's | Werkt (13 dec 2026) |
| 2 | Projecten en thema's: scherm Projecten, toevoegen, naam wijzigen, archiveren | Werkt (13 dec 2026) |
| 3 | Acties in lijsten: Mijn acties, projectscherm, invoerbalk, status met één tik, afvinken met ongedaan maken | Gebouwd, wacht op migratie 0004 en test |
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
- 16 dec 2026: voorbeeldversies (previews) van werkversies staan uit in Cloudflare. Alleen main komt online; Diane test na het samenvoegen.
- 13 dec 2026: projecten kunnen een andere naam krijgen. Iedereen kan projecten toevoegen, hernoemen en archiveren; verwijderen kan niemand. Doorlopende thema's zijn niet te archiveren. Lopende projecten hebben elk een eigen naam. De lijst staat op alfabet.
- 16 dec 2026: iedereen mag de status van elke actie wijzigen, ook op klaar zetten. Wijkt af van het projectdocument (alleen trekker en uitzetter), omdat het weekoverzicht anders vastloopt. De geschiedenis legt vast wie het deed.
- 16 dec 2026: de geschiedenis loopt vanaf stap 3 mee (migratie 0004). Op het scherm komt ze in stap 4.
- 16 dec 2026: de tabel Acties heeft vanaf migratie 0004 alle velden uit het bouwplan. Betrokkenen en reacties volgen in stap 4.
- 16 dec 2026: oranje betekent een deadline in deze week, tot en met zondag. Het ontwerp telde zeven dagen vooruit.
- 16 dec 2026: in de invoerbalk kun je op de projectnaam tikken om een ander project te kiezen. Afwijking van het ontwerp, omdat er tot stap 4 geen andere plek is om het project te kiezen.
- 16 dec 2026: de lijst met afgeronde acties onder Mijn acties blijft kort (wat, klaar op, project, knop Terugzetten), zoals in het ontwerp. Bewuste uitzondering op ontwerpregel 4.
- 16 dec 2026: de SQL-editor van Supabase leest een blok met do $$ en select ... into verkeerd en zet er eigen regels in. Scripts voor Diane daarom zonder zo'n blok. Google Translate vertaalt in de editor ook de code op het scherm; dat verandert niet wat er wordt uitgevoerd.
- 16 dec 2026: wacht op iemand anders kies je uit de collega's. Een nieuwe actie staat standaard op eigen; daarna onthoudt de telefoon je laatste keuze.

## Uitgevoerde databasewijzigingen
| Migratie | Uitgevoerd in Supabase |
| --- | --- |
| 0001_collegas.sql | Ja, 12 dec 2026 (project Done, eu-west-1) |
| 0002_uitnodiging_trigger.sql | Ja, 13 dec 2026 |
| 0003_projecten.sql | Ja, 13 dec 2026 |
| 0004_acties.sql | Ja, 16 dec 2026 |

## Open punten uit het projectdocument
- Namen van de twee andere collega's.
- Echte lijst met doorlopende thema's.
- Wie bij een overleg de acties vastlegt als Serdar er niet bij is.

## Open punten bouw
- Zodra de Medlabs-adressen werken: Gmail-route vervangen door Brevo met DNS-regels op het eigen domein. Daarna het app-wachtwoord "Supabase Done" in Dianes Google-account verwijderen.
- Testdata stap 3 (supabase/testdata/stap3_testacties.sql): de projecten met "stap 3" in de naam en hun acties gaan er in stap 6 weer uit. Serdar ziet ze ook zolang ze er staan. Eerst hun geschiedenis wissen, dan de acties.
- Stap 4: de geschiedenis legt ook naamswijzigingen en archiveren van projecten vast (besluit Diane 13 dec 2026). Tot dan zijn naamswijzigingen niet terug te zien.
