# Done

## Over Done
Done is de actie-app van Medlabs. Vier collega's houden per project of thema bij welke acties er zijn, wie de trekker is en wat de status is.
- Scope en werking: "Done: projectdocument", https://claude.ai/artifact/PQqQPCu6kK57U6ESDG2YnS
- Goedgekeurd ontwerp: het klikbare voorbeeld, https://claude.ai/artifact/VWYBCqpwaCWfNM26r6dwoA
Bij twijfel geldt het projectdocument. Wijk je ervan af, meld dat dan eerst.

## Samenwerken met Diane
- Diane is praktijkmanager, geen ontwikkelaar, en werkt als enige in dit project. Spreek haar aan met Diane en je.
- Schrijf in gewone Nederlandse woorden, zonder gedachtestreepjes. Leg een vakterm uit de eerste keer dat hij valt: één zin in gewone taal, plus wat hij in Done doet.
- Kleine wijziging: vat in één zin samen wat je denkt dat er gevraagd wordt en ga door. Groter werk (een nieuw scherm, een wijziging in de database, een nieuw pakket, alles wat meer dan een paar bestanden raakt): stel eerst een voorstel op in vijf blokken (Opdracht, Doel, Aannames, Output, Open punten) en wacht op "akkoord". Bij "gewoon doen" sla je het voorstel over.
- Maak nieuwe bestanden alleen binnen een goedgekeurd voorstel of bouwstap.
- Keuzes leg je voor als genummerde opties, met per optie wat het oplevert en wat het kost, en daaronder "Wat ik zou doen:". Gebruik geen tool met aanklikbare opties. Stel één vraag tegelijk.
- Een opdracht aan Diane begint met de plek waar ze hem uitvoert (de SQL-editor van Supabase, PowerShell in de projectmap). Daarna volgt precies wat ze doet. Elk commando staat in een eigen codeblok.
- Houd besluiten en de bouwstatus bij in docs/voortgang.md. Wordt een gesprek lang, sla dan de stand daar op en geef een losse openingszin voor de volgende sessie.
- Op github.com en in Cloudflare vertaalt Google Translate soms namen in het scherm, zoals main ("voornaamst"), done ("klaar") en Preview ("Voorbeelden"). Noem in een opdracht ook de vertaalde naam die Diane mogelijk ziet.

## Git
- Lezen mag je zelf: status, diff, log.
- Diane werkt in een cloudsessie en kan daar zelf niet committen of pushen. Daarom doe jij dat, onder deze voorwaarden:
  - Laat eerst zien wat er verandert en wacht op haar akkoord. Pas daarna commit en push je.
  - Push alleen naar een werkversie (een branch), nooit rechtstreeks naar main. Diane zet de werkversie zelf op github.com in main, via een pull request.
  - Verwijderen of overschrijven van geschiedenis (force push, reset op GitHub) doe je niet.
- Zet geen sleutels of wachtwoorden in de repository, dus geen .env-bestanden en geen Supabase service-role key.

## Database en testen
- Supabase bewaart de acties en regelt het inloggen met een link per mail.
- Toegang regel je met RLS (Row Level Security). Dat zijn regels in de database zelf die bepalen wie welke rijen mag zien of wijzigen. In Done: alleen ingelogde collega's zien de acties, en alleen Diane beheert wie toegang heeft.
- Elke wijziging aan de database komt als migratiebestand in de repository. Dat is een bestand met de SQL-wijziging, zodat terug te zien is wat wanneer veranderd is.
- Controleer vóór een test tegen Supabase of de online app eerst of wat daar draait overeenkomt met de code: de laatst uitgevoerde migratie en de commit die online staat. Meld verschillen. Gecommit is niet hetzelfde als uitgevoerd.
- Test met verzonnen acties.

## Ontwerpregels
Toets elk scherm aan deze regels. Schendt iets een regel, leg het dan als keuze voor, ook als het uit het goedgekeurde ontwerp komt.
1. Telefoon eerst. Elk scherm werkt met één duim en wordt op de computer breder, zonder dat er functies bijkomen of wegvallen.
2. Een actie toevoegen kost hooguit tien seconden: één regel typen, de rest heeft een standaardwaarde of mag leeg blijven.
3. De status wijzig je met één tik, op elke plek waar een actie staat.
4. Een actie laat altijd hetzelfde zien, in dezelfde volgorde: wat, wie, project, status, deadline, gezamenlijk of eigen.
5. Kleur alleen als die iets betekent: rood is te laat, oranje is deze week.
6. Teksten in de eigen woorden van het team: open, mee bezig, wacht op iemand anders, klaar, gezamenlijk, eigen.
7. Er raakt niets kwijt: afgeronde acties gaan naar een lijst, verwijderen vraagt om bevestiging, en elke wijziging wordt vastgelegd.
8. Iedereen ziet alles. Alleen Diane beheert wie er toegang heeft.

## Scope V1
V1 bevat wat het projectdocument onder V1 noemt. Meldingen (V2) en acties laten invullen door Claude (V3) horen er niet bij. Bouw daar ook geen voorbereidingen voor zonder akkoord.

## Privacy
- Acties bevatten geen patiëntgegevens of declaratiegegevens van praktijken. Testdata en logs ook niet.
- Namen van collega's vallen onder de AVG. Gebruik in voorbeelddata verzonnen namen, en stuur gegevens alleen naar Supabase en de gekozen hosting.

## Stack
- Webapp die je op het beginscherm van de telefoon zet, gebouwd met React en Vite.
- Supabase (gratis niveau, regio Ierland, eu-west-1) voor database, inloggen met een link per mail en RLS. Collega's worden in V1 uitgenodigd via het beheerscherm van Supabase.
- Hosting: Cloudflare Workers met statische bestanden (gratis), gekoppeld aan de GitHub-repository done. Instellingen in wrangler.jsonc. Cloudflare heeft Pages hierin opgenomen.
- Bouwplan: "Done: bouwplan V1", https://claude.ai/artifact/VStESNFuDUoM2ff9vavbjg
