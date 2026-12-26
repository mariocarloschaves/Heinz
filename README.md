# Heinz Plum — Opel GT 1972

Een persoonlijke, Nederlandstalige kerstsite met de originele vijf minuten durende film (V2), filmstills en een automatisch foto- en videoarchief.

**Website:** [Heinz Plum — Opel GT](https://heinz-opel-gt-preview.vercel.app)

**Publicatiestatus:** de website is live via Vercel. De GitHub-repository is gekoppeld aan Vercel. Een nieuwe commit op `main` start automatisch een productiedeployment; dit is getest met een tijdelijke foto op 24 december 2026.

## Starten

Vereist Node.js 20 of hoger. Geen externe runtime-dependencies.

```sh
npm run build
python3 -m http.server 8000 --directory dist # open http://localhost:8000
```

De website staat in `dist`. De Vercel-configuratie bouwt `dist` automatisch bij elke nieuwe commit.

## Publiceren via GitHub en Vercel

**Heinz:** open het [Nederlandstalige beheerdashboard](https://heinz-opel-gt-preview.vercel.app/upload.html) op je telefoon of computer. Je kunt vanuit daar foto's en video's bij de juiste categorie uploaden, een volgorde kiezen, bijschriften bewerken, startpaginafoto's instellen, teksten veranderen en onderdelen verbergen.

- De zeven chronologische restauratiehoofdstukken zijn `bezichtiging` (2025), `aankoop-transport` (2025), `het-begin` (2026), `motorherstel`, `laswerk`, `kabelboom` en `diverse-werkzaamheden`. Elk heeft een eigen map onder `photos/`, `videos/` en `homepage/`. Oudere mapnamen blijven ondersteund via een compatibiliteitsmapping; bestaande bestanden worden niet verplaatst of verwijderd.
- De startpagina gebruikt Heinz' eigen gekozen frontfoto in `homepage/hero/`. De zeven omslagfoto's zijn de eerste genummerde foto's in hun eigen restauratiealbums. Via het dashboard kun je een andere omslagfoto kiezen of uploaden. Ook de portret-, detail- en filmfoto blijven bewerkbaar (11 fotoplekken).
- JPG/JPEG, PNG, WebP en AVIF worden ondersteund; geen HEIC. Voor video is MP4 (H.264/AAC) aanbevolen; WebM, M4V en MOV worden ook geaccepteerd. Maximaal 24 MiB per bestand. Upload uitsluitend materiaal dat openbaar mag zijn.
- Voor naamvolgorde kun je bestanden vooraf nummeren, bijvoorbeeld `010 - Voorkant.jpg` en `020 - Motor.jpg`. De handmatig opgeslagen volgorde heeft voorrang. Ongeordende nieuwe bestanden sluiten aan op de opgeslagen lijst.
- Foto's en video's rechtstreeks uploaden of verwijderen werkt automatisch na Commit changes op main. Instellingen wijzigen: download in het dashboard `website.json`, upload het bestand naar [content](https://github.com/mariocarloschaves/Heinz/upload/main/content) en bevestig met **Commit changes**. Vercel publiceert de nieuwe versie. Geen API-sleutel of extra abonnement nodig.
- Het dashboard is niet gelinkt vanaf de openbare website en is noindex, geen authenticatie. Alleen bevoegde GitHub-gebruikers kunnen wijzigingen publiceren. Verwijderde of verborgen bestanden kunnen in openbare GitHub-geschiedenis en oudere deployments nog bestaan.

## Media

De 25 bestanden in `media/parts/` vormen samen de volledige film. De build voegt ze byte voor byte samen tot één afspeelbare MP4; wijzig deze onderdelen niet. Zo kan de film ook met de GitHub-webinterface worden geüpload.

De documentaire is de originele V2-film van 10 oktober 2026 met behoud van Nederlandse vertelling en ondertiteling, herverpakt in een webvriendelijke H.264/AAC MP4 (720p). De beelden in het gedeelte De details zijn expliciet als filmbeelden beschreven; Heinz' eigen foto's worden getoond in een afzonderlijk archief.

## Vormgeving en beelddocumentatie

De interactieve, responsieve site gebruikt CSS-perspectief, een stil filmfragment uit de oorspronkelijke documentaire en handmatig bedienbare beeldweergaven. De actieve hero-foto is Heinz’ oorspronkelijke, door hem gekozen frontfoto met zijn eigen Opel GT 1972-opschrift; de eerdere visuele impressie blijft als terugvaloptie beschikbaar. De zeven hoofdstukomslagen zijn de originele foto’s die de familie op 26 december 2026 aanleverde, geoptimaliseerd zonder retouchering. Heinz' persoonlijke portret en de foto's in de map `photos/` zijn originele, door de familie goedgekeurde foto's; de eerste collectie is aangevuld met tien originele opnamen van zijn Opel GT en de restauratie. De foto's zijn alleen verkleind en geoptimaliseerd, zonder wijzigingen aan zijn gezicht of lichaam. De 15 filmstills (waaronder twaalf nieuwe frames uit de bestaande Higgsfield-film) staan in een aparte, duidelijk gemarkeerde verzameling. Geen nieuwe beelden van Heinz zijn gegenereerd. Er zijn geen externe runtime-afhankelijkheden; de film en foto's worden lokaal gehost door Vercel.

De afzonderlijke productiecollectie bevat 65 genummerde AI-reconstructies uit het teruggevonden reviewarchief van de documentaire (oktober 2026). Het oorspronkelijke reviewbestand bevat preproductiebeelden; welke afzonderlijke beelden in de uiteindelijke montage zijn gebruikt kon niet onafhankelijk worden bevestigd. Ze zijn uitsluitend als reconstructies aangeduid, niet als authentieke foto's. De WebP-versies staan in `assets/production/`.

## Testen

`npm test` controleert de build, automatische foto- en video-inventaris, veilige bestandsnamen en het vervangen van startpaginafoto’s zonder het oorspronkelijke archief te wijzigen. Tijdelijke testbestanden worden daarna verwijderd.
