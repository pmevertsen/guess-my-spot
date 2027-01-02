# Guess My Spot

Stadsspel: rijd door een stad en raad de plekken. Gewone statische website, zonder server of geheime sleutels.

## Online zetten

1. Zet alle bestanden uit deze map in de hoofdmap van een GitHub-repo.
2. Netlify of Cloudflare Pages: koppel de repo, laat het build-commando leeg en kies de hoofdmap als publicatiemap.
3. Daarna staat elke push vanzelf online.

De intro met Spot, de wegwijzer, staat in `spot.js`. Hij speelt één keer per bezoek, is met een tik over te slaan en slaat zichzelf over bij gedeelde links en als je toestel op minder beweging staat. De app-iconen (`icoon-*.png`) staan in `app.webmanifest`.

Alle keuzes hangen als borden aan dezelfde paal. Veeg over de borden en ze draaien om de paal. Passen niet alle steden erop, dan hangen de volgende aan de andere kant; er zijn dan ook pijltjes, en bij meer dan zes steden een zoekveld. Op het beginscherm is Spot ook het menu: tik hem aan voor uitleg, Mijn steden, scores, nacht, afstanden en je account.

Spot helpt op het beginscherm en bij de vragen. Zijn vaste antwoorden staan in `TIPS` in `index.html` en werken altijd. Andere vragen gaan naar de gratis AI in `worker/`: daarvoor moet je inloggen, met maximaal 20 vragen per persoon per dag. Spot stopt als iedereen samen 5.000 van de 9.000 eenheden heeft gebruikt, zodat er genoeg over is om steden te maken. Zolang je nog moet raden, gaat er niets naar de AI.

Lokaal proberen: `python3 -m http.server` in deze map en open http://localhost:8000. Dubbelklikken op `index.html` werkt niet voor de ingebouwde steden.

## Account

Achter **Account** in het menu van Spot zitten tegels voor je AI-sleutels, eigen steden, beste scores, weergave en straatnamen. Er is geen inlog: alles staat in de opslag van je browser. Je kunt sleutels van Claude, Gemini, Groq, OpenAI en OpenRouter naast elkaar bewaren; de app herkent de aanbieder aan het begin. Ze staan daar leesbaar en elke sleutel gaat alleen naar zijn eigen aanbieder. Zet nooit een sleutel in de bestanden van deze repo.

## Een stad toevoegen

Tik op **Nieuwe stad**, vul een stad in, kies het aantal plekken (4 tot 10) en hoe je reist, en tik op **Maak deze stad**. Elke stap verschijnt als bord aan de paal: geel is bezig, groen is klaar, rood lukte niet. Inloggen met Google of een eigen AI-sleutel is nodig; zonder kun je gegevens plakken bij **Zelf gegevens plakken**. De AI kiest de plekken, de app haalt per plek gratis de Wikipedia-tekst op en de AI schrijft daaruit de kenmerken. De app controleert keuzes en getallen. Is die tekst kort, dan komt er tekst bij van de Engelse Wikipedia of Wikivoyage. Vink aan welk vervoer mag: taxi, fiets, lopen of OV (metro, tram, bus, trein, boot). Bij meer dan één kiest de app per rit op reistijd: tot 10 minuten lopen, anders wat van deur tot deur het snelst is (met 2 minuten om de fiets te stallen, 6 om op de taxi te wachten en 3 voor het OV). Lees de kenmerken altijd na. Zonder sleutel:

1. Open het spel, kies **Nieuwe stad toevoegen** en daarna **Kopieer AI-vraag**.
2. Stel die vraag aan Gemini of een andere AI en plak de JSON in het spel.
3. Het spel controleert de plekken bij Wikipedia en haalt foto's, routes en kaart op. De stad wordt alleen in jouw browser bewaard.
4. Voor iedereen: klik **Download stad**, zet bijvoorbeeld `utrecht.json` in deze map en voeg toe aan `steden.json`:
   `{"id":"utrecht","naam":"Utrecht","pakket":"utrecht.json"}`

Het spel controleert plekken en foto's, niet of de kenmerken waar zijn. Lees die zelf na.

## De reis

Kies je een stad, dan reis je er eerst heen vanaf je eigen plaats: over de snelweg naar het dichtstbijzijnde grote vliegveld, vliegen, landen en de stad in. Ligt de stad dichterbij dan zo'n 330 km, dan rijd je. **Overslaan** springt steeds een stuk vooruit: vliegveld, vliegen, landen, stad. Je kunt de reis ook uitzetten bij **Account**, **De reis**. Teksten op de verkeersborden komen van de echte route (OSRM); de vlucht is nagespeeld. De code staat in `reis.js`, de gegevens in `reis.json`.

## Verrassingsreis

Je vertrekt zonder te weten waarheen. Je mag steeds opnieuw raden: een foute gok kost punten, maar toont hoeveel kilometer je ernaast zit en welke kant je op moet. Weet je het bij aankomst nog niet, dan rijd je de rit door de geheime stad en geven de kenmerken en foto's van elke stop nieuwe aanwijzingen.

Hoogste score: 50 (makkelijk, helder zicht, zes keuzes), 100 (normaal, mist, zelf typen) of 150 (moeilijk, dichte mist, zonder landen, straatnamen en richting). Elke stad met een rit doet mee, ook zelfgemaakte. Plaatselijke namen die verborgen moeten blijven staan in `reis.js` (`OOK`).

## Kijk hier rond

Na je antwoord kun je rondkijken in Google Street View. Zonder sleutel opent Google Maps in een nieuw tabblad; dat kost niets. Wil je het in het spel zelf, maak dan een sleutel voor de **Maps Embed API** (gratis, zonder limiet) en zet hem bij GitHub als secret `GOOGLE_MAPS_SLEUTEL`. Beperk de sleutel in Google Cloud tot `https://guess-my-spot.web.app/*` en tot alleen de Maps Embed API, want hij is zichtbaar in de website. Er worden geen beelden van Google opgeslagen.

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
- Reis: landen en meren van Natural Earth en vliegvelden van OurAirports (publiek domein), plaatsen van [GeoNames](https://www.geonames.org/) (CC BY 4.0)
- Foto's: Wikimedia Commons, maker en licentie staan in het spel

De openbare servers zijn gratis en soms druk. Ze zijn bedoeld voor licht gebruik; bij veel spelers die zelf steden ophalen is een eigen server nodig.
