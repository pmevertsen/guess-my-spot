# Guess My Spot

Stadsspel: rijd door een stad en raad de plekken. Gewone statische website, zonder server of geheime sleutels.

## Online zetten

1. Zet alle bestanden uit deze map in de hoofdmap van een GitHub-repo.
2. Netlify of Cloudflare Pages: koppel de repo, laat het build-commando leeg en kies de hoofdmap als publicatiemap.
3. Daarna staat elke push vanzelf online.

Lokaal proberen: `python3 -m http.server` in deze map en open http://localhost:8000. Dubbelklikken op `index.html` werkt niet voor de ingebouwde steden.

## Een stad toevoegen

1. Open het spel, kies **Nieuwe stad toevoegen** en daarna **Kopieer AI-vraag**.
2. Stel die vraag aan Gemini of een andere AI en plak de JSON in het spel.
3. Het spel controleert de plekken bij Wikipedia en haalt foto's, routes en kaart op. De stad wordt alleen in jouw browser bewaard.
4. Voor iedereen: klik **Download stad**, zet bijvoorbeeld `utrecht.json` in deze map en voeg toe aan `steden.json`:
   `{"id":"utrecht","naam":"Utrecht","pakket":"utrecht.json"}`

Het spel controleert plekken en foto's, niet of de kenmerken waar zijn. Lees die zelf na.

## Bronnen

- Kaart: (c) OpenStreetMap-bijdragers (ODbL), via openbare Overpass-servers
- Routes: OSRM-demoserver
- Foto's: Wikimedia Commons, maker en licentie staan in het spel

De openbare servers zijn gratis en soms druk. Ze zijn bedoeld voor licht gebruik; bij veel spelers die zelf steden ophalen is een eigen server nodig.
