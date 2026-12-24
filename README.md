# Heinz Plum — Opel GT 1972

Een persoonlijke, Nederlandstalige kerstsite met de originele vijf minuten durende film (V2), filmstills en een automatisch fotoarchief.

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

1. Voeg Heinz met zijn eigen GitHub-account als collaborator toe aan uitsluitend deze repository, als dat nog niet gebeurd is.
2. Open de [fotomap](https://github.com/mariocarloschaves/Heinz/tree/main/photos) en klik op **Add file → Upload files**.
3. Kies de foto's, controleer de bestandsnamen en klik op **Commit changes** (op de branch `main`).
4. Vercel bouwt en publiceert de website automatisch. Nieuwe bestanden verschijnen na een geslaagde deployment in het fotoarchief. De bestandsnaam wordt automatisch de fotobeschrijving. Alleen JPG/JPEG, PNG, WebP en AVIF tot 24 MiB worden gepubliceerd. Alle uploads naar de openbare repository zijn openbaar; deel alleen bestanden waarvoor toestemming bestaat.

## Media

De 25 bestanden in `media/parts/` vormen samen de volledige film. De build voegt ze byte voor byte samen tot één afspeelbare MP4; wijzig deze onderdelen niet. Zo kan de film ook met de GitHub-webinterface worden geüpload.

De documentaire is de originele V2-film van 10 oktober 2026 met behoud van Nederlandse vertelling en ondertiteling, herverpakt in een webvriendelijke H.264/AAC MP4 (720p). De beelden in het gedeelte De details zijn expliciet als filmbeelden beschreven; Heinz' eigen foto's worden getoond in een afzonderlijk archief.

## Vormgeving en beelddocumentatie

De interactieve, responsieve site gebruikt CSS-perspectief, een stil filmfragment uit de oorspronkelijke documentaire en handmatig bedienbare beeldweergaven. De hero-auto is een met OpenAI gegenereerde visuele impressie, niet een originele foto. Heinz' persoonlijke portret en drie foto's in het archief zijn originele, door de familie goedgekeurde foto's; alleen verkleind en geoptimaliseerd, zonder wijzigingen aan zijn gezicht of lichaam. Filmstills zijn als zodanig gemarkeerd. Er zijn geen externe runtime-afhankelijkheden; de film en foto's worden lokaal gehost door Vercel.

## Testen

`npm test` controleert de build, automatische foto-inventaris en veilige verwerking van bestandsnamen. De test gebruikt een tijdelijke testfoto en verwijdert die daarna.
