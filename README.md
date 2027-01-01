# Guess My Spot

Stadsspel: rijd door een stad en raad de plekken. Gewone statische website, zonder server of geheime sleutels.

## Online zetten

1. Zet alle bestanden uit deze map in de hoofdmap van een GitHub-repo.
2. Netlify of Cloudflare Pages: koppel de repo, laat het build-commando leeg en kies de hoofdmap als publicatiemap.
3. Daarna staat elke push vanzelf online.

Lokaal proberen: `python3 -m http.server` in deze map en open http://localhost:8000. Dubbelklikken op `index.html` werkt niet voor de ingebouwde steden.

## Account

Het account-icoon op het beginscherm opent tegels voor je AI-sleutels, eigen steden, beste scores, weergave en straatnamen. Er is geen inlog: alles staat in de opslag van je browser. Je kunt sleutels van Claude, Gemini, Groq, OpenAI en OpenRouter naast elkaar bewaren; de app herkent de aanbieder aan het begin. Ze staan daar leesbaar en elke sleutel gaat alleen naar zijn eigen aanbieder. Zet nooit een sleutel in de bestanden van deze repo.

## Een stad toevoegen

Met een AI-sleutel: kies **Nieuwe stad toevoegen**, vul de stad in, kies een AI en het aantal plekken (4 tot 10) en klik **Vraag AI**. De AI kiest de plekken, de app haalt per plek gratis de Wikipedia-tekst op en de AI schrijft daaruit de kenmerken. De app controleert keuzes en getallen. Is die tekst kort, dan komt er tekst bij van de Engelse Wikipedia of Wikivoyage. Vink aan welk vervoer mag: taxi, fiets, lopen of OV (metro, tram, bus, trein, boot). Bij meer dan één kiest de app per rit op reistijd: tot 10 minuten lopen, anders wat van deur tot deur het snelst is (met 2 minuten om de fiets te stallen, 6 om op de taxi te wachten en 3 voor het OV). Lees de kenmerken altijd na. Zonder sleutel:

1. Open het spel, kies **Nieuwe stad toevoegen** en daarna **Kopieer AI-vraag**.
2. Stel die vraag aan Gemini of een andere AI en plak de JSON in het spel.
3. Het spel controleert de plekken bij Wikipedia en haalt foto's, routes en kaart op. De stad wordt alleen in jouw browser bewaard.
4. Voor iedereen: klik **Download stad**, zet bijvoorbeeld `utrecht.json` in deze map en voeg toe aan `steden.json`:
   `{"id":"utrecht","naam":"Utrecht","pakket":"utrecht.json"}`

Het spel controleert plekken en foto's, niet of de kenmerken waar zijn. Lees die zelf na.

## Online

- Spel: https://guess-my-spot.web.app (Firebase Hosting)
- Inloggen met Google: eigen steden worden online bewaard en zijn met een link te delen. Regels staan in `firestore.rules`.
- AI-sleutels bewaren in je account is een keuze. Alleen jij kunt ze via het spel lezen; de beheerder van het project kan ze technisch inzien.
- Gratis AI: `worker/` draait op Cloudflare Workers AI en controleert de login. Maximaal 10 vragen per persoon per dag en een dagmaximum voor iedereen samen.
- Testen: `node worker/test.mjs`. Plaatsen: `firebase deploy` en, in `worker/`, `npx wrangler deploy`.

## Licentie

De code valt onder de MIT-licentie (`LICENSE`). Kaartgegevens (ODbL) en foto's houden hun eigen licentie.

Vragen of een probleem? Maak een [issue](https://github.com/pmevertsen/guess-my-spot/issues) aan.

## Bronnen

- Kaart: (c) OpenStreetMap-bijdragers (ODbL), via openbare Overpass-servers
- Openbaar vervoer: [Transitous](https://transitous.org/sources/), alleen voor open-source en niet-commerciële projecten
- Routes: OSRM-demoserver
- Foto's: Wikimedia Commons, maker en licentie staan in het spel

De openbare servers zijn gratis en soms druk. Ze zijn bedoeld voor licht gebruik; bij veel spelers die zelf steden ophalen is een eigen server nodig.
