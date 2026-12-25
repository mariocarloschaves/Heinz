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

**Heinz:** open de [Nederlandstalige uploadhandleiding](https://heinz-opel-gt-preview.vercel.app/upload.html) op je telefoon of computer. De handleiding bevat directe knoppen naar GitHub, ook voor video’s en het vervangen van startpaginafoto’s.

1. Voeg Heinz met zijn eigen GitHub-account als collaborator toe aan uitsluitend deze repository, als dat nog niet gebeurd is.
2. Open [Foto’s uploaden](https://github.com/mariocarloschaves/Heinz/upload/main/photos) in Safari of Chrome, of open de fotomap en kies **Add file → Upload files**.
3. Kies de foto's, controleer de bestandsnamen en klik op **Commit changes** (op de branch `main`).
4. Vercel bouwt en publiceert de website automatisch. Nieuwe bestanden verschijnen na een geslaagde deployment in het fotoarchief. De bestandsnaam wordt automatisch de fotobeschrijving. Begin de bestandsnaam met `Opel GT - ` om de foto onder de filter Opel GT te plaatsen; overige foto's blijven onder Alle foto's zichtbaar. Foto’s: JPG/JPEG, PNG, WebP en AVIF tot 24 MiB. Alle uploads naar de openbare repository zijn openbaar; deel alleen bestanden waarvoor toestemming bestaat en verwijder zo nodig locatiegegevens. HEIC/HEIF wordt niet gepubliceerd: converteer eerst naar JPG.

### Video’s en startpaginafoto’s

- [Upload video’s](https://github.com/mariocarloschaves/Heinz/upload/main/videos) naar `videos/`. MP4 (H.264/AAC) is aanbevolen; ook WebM, M4V en MOV worden getoond. Browserondersteuning varieert voor MOV en HEVC. Maximaal 24 MiB per bestand; voorkom onnodig grote videobestanden. De videospeler laadt niet vooraf en heeft een downloadmogelijkheid. Het oorspronkelijke filmfragment wordt niet gewijzigd.
- [Startpaginafoto’s wijzigen](https://github.com/mariocarloschaves/Heinz/upload/main/homepage): upload een foto met de naam `hero`, `heinz`, `detail`, `exterieur`, `interieur`, `techniek` of `filmcover` en de juiste afbeeldingsextensie. Eén bestand per plek (max. 24 MiB). Een ontbrekende of dubbele naam gebruikt de oorspronkelijke foto. Verwijder het eigen bestand om terug te keren naar de standaard. De hoofdfoto van de Opel GT dient geen zichtbaar kenteken te hebben. Zie de [beheerhandleiding](https://heinz-opel-gt-preview.vercel.app/upload.html#homepage) voor de namen en stap-voor-stapuitleg.
- Het optionele beheeradres staat niet in de publieke navigatie. GitHub-toegang bepaalt wie wijzigingen kan vastleggen; openbare GitHub-geschiedenis en oudere deployments kunnen eerdere bestanden behouden.

## Media

De 25 bestanden in `media/parts/` vormen samen de volledige film. De build voegt ze byte voor byte samen tot één afspeelbare MP4; wijzig deze onderdelen niet. Zo kan de film ook met de GitHub-webinterface worden geüpload.

De documentaire is de originele V2-film van 10 oktober 2026 met behoud van Nederlandse vertelling en ondertiteling, herverpakt in een webvriendelijke H.264/AAC MP4 (720p). De beelden in het gedeelte De details zijn expliciet als filmbeelden beschreven; Heinz' eigen foto's worden getoond in een afzonderlijk archief.

## Vormgeving en beelddocumentatie

De interactieve, responsieve site gebruikt CSS-perspectief, een stil filmfragment uit de oorspronkelijke documentaire en handmatig bedienbare beeldweergaven. De hero-auto is een met OpenAI gegenereerde visuele impressie, niet een originele foto. Heinz' persoonlijke portret en de foto's in de map `photos/` zijn originele, door de familie goedgekeurde foto's; de eerste collectie is aangevuld met tien originele opnamen van zijn Opel GT en de restauratie. De foto's zijn alleen verkleind en geoptimaliseerd, zonder wijzigingen aan zijn gezicht of lichaam. De 15 filmstills (waaronder twaalf nieuwe frames uit de bestaande Higgsfield-film) staan in een aparte, duidelijk gemarkeerde verzameling. Geen nieuwe beelden van Heinz zijn gegenereerd. Er zijn geen externe runtime-afhankelijkheden; de film en foto's worden lokaal gehost door Vercel.

De afzonderlijke productiecollectie bevat 65 genummerde AI-reconstructies uit het teruggevonden reviewarchief van de documentaire (oktober 2026). Het oorspronkelijke reviewbestand bevat preproductiebeelden; welke afzonderlijke beelden in de uiteindelijke montage zijn gebruikt kon niet onafhankelijk worden bevestigd. Ze zijn uitsluitend als reconstructies aangeduid, niet als authentieke foto's. De WebP-versies staan in `assets/production/`.

## Testen

`npm test` controleert de build, automatische foto- en video-inventaris, veilige bestandsnamen en het vervangen van startpaginafoto’s zonder het oorspronkelijke archief te wijzigen. Tijdelijke testbestanden worden daarna verwijderd.
