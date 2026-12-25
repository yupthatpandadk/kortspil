# Kortspil

Kortspil til Android og iOS. Spil: **Gæt** (sange, dyr, havdyr, legetøj, eventyr, tegneserier og superhelte), **Krypteret**, **Sig det samme**, **Hvem er spionen?**, **Forbudte ord**, **Mimeleg**, **Hvem er mest…?**, **Tegn og gæt** og **Sandt eller falsk**. Bygget med Capacitor 8.

- `www/` – selve appen. Nye spil lægges i `www/js/games/`, bruger byggeklodserne i `www/js/faelles.js` (og temaet `farvespil` i `www/style.css`) og indlæses i `www/index.html`. Opsætningen tegnes af `F.opsaetning`, og nye emner får en lille tegning i `www/js/ikoner.js`.
- `server/` – serveren til spil på flere telefoner. `server.json` fortæller appen, hvor den er.
- `android/`, `ios/` – de to app-projekter.
- `assets/` – ikon og startbillede. Android-ikonets lag i `mipmap-anydpi-v26` er rettet i hånden.

Kør `npm install` først, og `npm run sync` efter hver ændring i `www/`.

## Spil på flere telefoner
Alle ni spil kan også spilles med en telefon til hver. Det kræver en server. På Ubuntu:

```
curl -fsSL https://raw.githubusercontent.com/yupthatpandadk/kortspil/main/server/install.sh | sudo bash
```

Scriptet finder selv en sikker adresse og viser den til sidst. Lav adressen om med `printf %s https://spil.eksempel.dk | base64 -w0 | rev`, og sæt den ind som `a` i `server.json`, så finder alle apps serveren uden at skulle opdateres. Kør samme kommando igen for at opdatere, og se øverst i `server/install.sh`, hvordan man bruger sit eget domæne eller fjerner det igen.
Serveren gemmer intet på disken. Navne, svar og tegninger ligger i hukommelsen, til spillet er slut.

Prøv den lokalt med `cd server && npm install && npm start`, og åbn http://localhost:3137.

## Android
Kræver JDK 21 og Android SDK 36. `npm run apk` laver `android/app/build/outputs/apk/debug/app-debug.apk`, som kan installeres direkte på en telefon.

## iPhone og iPad
Kræver en Mac med Xcode 26 eller nyere.
1. `npm install && npm run sync && npm run ios`
2. Vælg **App** → **Signing & Capabilities** → dit Apple-id under **Team**.
3. Tilslut telefonen, og tryk på Kør.

## Uden en Mac
GitHub bygger begge apps, hver gang der bliver lagt ny kode op. Åbn **Actions** → **Byg apps** → den nyeste kørsel, og hent filerne under **Artifacts**.
`kortspil-ios-usigneret` skal signeres med et Apple-id, før den kan installeres på en iPhone.

## Før udgivelse
App-id'et er `dk.kortspil.app` (i `capacitor.config.json`, `android/app/build.gradle` og Xcode-projektet). Det kan ikke ændres efter første udgivelse.
