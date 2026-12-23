# Heinz Plum — Opel GT 1972

Een persoonlijke, Nederlandstalige kerstsite met de originele vijf minuten durende film (V2), filmstills en een automatisch fotoarchief.

**Website:** [Heinz Plum — Opel GT](https://heinz-opel-gt-preview.vercel.app)

**Publicatiestatus:** de website is live via Vercel. De automatische Git-koppeling wacht nog op toegang voor de Vercel GitHub-app tot deze repository. Zodra die koppeling actief is, worden nieuwe foto's automatisch gepubliceerd.

## Starten

Vereist Node.js 20 of hoger. Geen externe runtime-dependencies.

```sh
npm run build
python3 -m http.server 8000 --directory dist # open http://localhost:8000
```

De website staat in `dist`. De Vercel-configuratie bouwt `dist` automatisch bij elke nieuwe commit.

## Publiceren via GitHub en Vercel

1. Maak een afzonderlijke openbare GitHub-repository voor dit project; plaats alle bronbestanden inclusief `assets`, `media` en `photos` erin. Zet `main` als productiebranch.
2. Importeer deze repository in Vercel. De instellingen uit `vercel.json` worden gebruikt, zodat de build na iedere commit opnieuw draait.
3. Voeg Heinz toe als collaborator van uitsluitend deze website-repository. Hij kan in de GitHub-webinterface in `photos/` op **Add file → Upload files** klikken, de foto's kiezen en een commit maken.
4. Het buildscript scant de fotomap automatisch. Nieuwe bestanden verschijnen na een geslaagde deployment in het fotoarchief. Alleen JPG/JPEG, PNG, WebP en AVIF tot 24 MiB worden gepubliceerd. Alle uploads naar de openbare repository zijn openbaar; deel alleen bestanden waarvoor toestemming bestaat.

## Media

De 25 bestanden in `media/parts/` vormen samen de volledige film. De build voegt ze byte voor byte samen tot één afspeelbare MP4; wijzig deze onderdelen niet. Zo kan de film ook met de GitHub-webinterface worden geüpload.

De documentaire is de originele V2-film van 10 oktober 2026 met behoud van Nederlandse vertelling en ondertiteling, herverpakt in een webvriendelijke H.264/AAC MP4 (720p). De beelden in het gedeelte De details zijn expliciet als filmbeelden beschreven; Heinz' eigen foto's worden getoond in een afzonderlijk archief.

## Testen

`npm test` controleert de build, automatische foto-inventaris en veilige verwerking van bestandsnamen. De test gebruikt een tijdelijke testfoto en verwijdert die daarna.
