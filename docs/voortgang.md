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
- 16 dec 2026: nieuwe richting. Done wordt eerst Dianes eigen actie-app voor al haar opdrachtgevers (praktijken en Medlabs), met Diane als enige gebruiker. Ontwerpvoorstel: https://claude.ai/artifact/1rRjdoVJjLV3aAx1gt82vK (akkoord 17 dec 2026). Projectdocument en CLAUDE.md daarop aangepast.
- Stap 3 (oud plan) staat online sinds 16 dec 2026 (pull request 9). Migratie 0004 en testdata uitgevoerd (8 testacties voor Diane, 3 voor Serdar).
- Bezig: stap A (17 dec 2026). Code en migratie 0005 klaar en lokaal getest; wacht op akkoord om te committen, daarna migratie 0005 uitvoeren en Serdar op niet actief zetten.

## Bouwstappen (ontwerpvoorstel 16 dec 2026)
| Stap | Inhoud | Status |
| --- | --- | --- |
| A | Opdrachtgevers: migratie 0005, beginscherm Opdrachtgevers, scherm per opdrachtgever, tabs | Gebouwd, wacht op akkoord en migratie |
| B | Uitvoerder (met voorgestelde namen), prioriteit en navraagdatum op de kaart en in de invoerbalk, filter zelf doen of uitgezet | Nog niet begonnen |
| C | Overzichten Alles en Uitgezet, knop Kopieer lijst | Nog niet begonnen |
| D | Actiescherm: alle velden, notitie, geschiedenis, verwijderen en terugzetten | Nog niet begonnen |
| E | Plakken uit verslag | Nog niet begonnen |
| F | Echt gebruik: testdata eruit, eigen opdrachtgevers invullen, een week werken | Nog niet begonnen |

## Bouwstappen V1 (oud plan, tot en met stap 3 uitgevoerd)
| Stap | Inhoud | Status |
| --- | --- | --- |
| 1 | Basis en inloggen: app online, inloggen met link per mail, alleen uitgenodigde collega's | Werkt (13 dec 2026) |
| 2 | Projecten en thema's: scherm Projecten, toevoegen, naam wijzigen, archiveren | Werkt (13 dec 2026) |
| 3 | Acties in lijsten: Mijn acties, projectscherm, invoerbalk, status met één tik, afvinken met ongedaan maken | Online (16 dec 2026) |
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
- 16 dec 2026: één app, geen tweede versie (Diane, optie a). Medlabs wordt een opdrachtgever. Een tweede, losse app kan later alsnog. Uitvoerders in de praktijken krijgen geen account; hun naam staat als tekst bij de actie. Acties uit verslagen: actielijst plakken, elke regel een actie; Claude die zelf acties uit een verslag haalt blijft V3.
- 16 dec 2026: prioriteit wordt hoog, midden of laag (standaard midden), en de datum telt mee: een deadline deze week of te laat komt vanzelf bij Eerst doen. Volgorde: te laat, deze week, hoog, de rest; binnen een groep hoog voor midden voor laag, dan op deadline.
- 16 dec 2026: volgorde voor acties van buiten (akkoord Diane). Eerst een regel in Dianes Claude-instellingen, het plakscherm (stap E) en verslag-skills die eindigen met een lijst in Done-vorm. Na een week echt gebruik een bak Binnengekomen voor doorgestuurde mails uit Outlook. Een rechtstreekse koppeling met PLAUD of Outlook alleen als dat niet genoeg is. Wat van buiten komt is eerst een voorstel dat Diane goedkeurt. Claude krijgt geen eigen sleutel tot de database. Diane werkt zelf niet met patiënten; de regel dat acties geen patiëntgegevens bevatten blijft staan.
- 16 dec 2026: namen van uitvoerders (Diane, optie 2). Done onthoudt per opdrachtgever de namen die Diane eerder gebruikte en stelt ze voor tijdens het typen; een nieuwe naam typt ze er gewoon bij. Geen vaste lijst. Komt in stap B.
- 16 dec 2026: navraagdatum (Diane, optie 1). Een uitgezette actie kan naast de deadline een navraagdatum krijgen. Vanaf die dag staat hij bij Eerst doen, zonder rode of oranje kleur. Kolom gaat mee in migratie 0005; bouwen in stap B.
- 16 dec 2026: knop Kopieer lijst (Diane, optie 1). In Uitgezet per persoon en op het scherm van een opdrachtgever; kopieert de open acties als tekst (wat en deadline) om in WhatsApp of mail te plakken. Geen databasewijziging; stap C.
- 16 dec 2026: het woord blijft opdrachtgever (Diane, optie 1), omdat het past op Medlabs en op de praktijken.
- 17 dec 2026: akkoord op het hele ontwerpvoorstel; bouw stap A begonnen.
- 17 dec 2026: de invoerbalk op het scherm van een opdrachtgever kiest het laatst gebruikte project van die opdrachtgever, anders het eerste op alfabet (Diane, optie 1). Zo kun je altijd meteen typen en versturen (ontwerpregel 2).
- 17 dec 2026: in Done heten de twee soorten nu project (tijdelijk) en onderwerp (doorlopend). Een projectnaam hoeft alleen binnen één opdrachtgever uniek te zijn. Open acties in een gearchiveerd project blijven zichtbaar bij Alles en Eerst doen.
- 17 dec 2026: de kolom urgent blijft in de database staan maar wordt niet meer gebruikt; wat urgent was, is prioriteit hoog geworden (migratie 0005).
- 16 dec 2026: wacht op iemand anders kies je uit de collega's. Een nieuwe actie staat standaard op eigen; daarna onthoudt de telefoon je laatste keuze.

## Uitgevoerde databasewijzigingen
| Migratie | Uitgevoerd in Supabase |
| --- | --- |
| 0001_collegas.sql | Ja, 12 dec 2026 (project Done, eu-west-1) |
| 0002_uitnodiging_trigger.sql | Ja, 13 dec 2026 |
| 0003_projecten.sql | Ja, 13 dec 2026 |
| 0004_acties.sql | Ja, 16 dec 2026 |
| 0005_opdrachtgevers.sql | Nee, nog niet |

## Open punten
- Uit het oude projectdocument, pas weer aan de orde als collega's meedoen: namen van de twee andere collega's, wie bij een overleg de acties vastlegt.

## Open punten bouw
- Zodra de Medlabs-adressen werken: Gmail-route vervangen door Brevo met DNS-regels op het eigen domein. Daarna het app-wachtwoord "Supabase Done" in Dianes Google-account verwijderen.
- Testdata stap 3 (supabase/testdata/stap3_testacties.sql): de projecten met "stap 3" in de naam en hun acties gaan er in stap F weer uit. Eerst hun geschiedenis wissen, dan de acties.
- De veegbeweging terug op de telefoon sluit de app in plaats van één scherm terug te gaan. Oplossen bij een volgende stap.
- Stap D: de geschiedenis legt ook naamswijzigingen en archiveren van projecten vast (besluit Diane 13 dec 2026). Tot dan zijn naamswijzigingen niet terug te zien.
