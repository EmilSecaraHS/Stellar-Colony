# Stellar Colony (React Native + Expo)

Jocul idle **Stellar Colony**, refăcut în React Native cu Expo, ca să poată fi construit pentru **App Store** și **Google Play** cu EAS Build. Copia web (React + Vite, pentru Capacitor) rămâne în `D:\Games\padure-idle`. Designul jocului e același: [`docs/DESIGN.md`](docs/DESIGN.md) (scris pentru versiunea web, dar valabil și aici).

- Expo SDK 58, React Native 0.88 (New Architecture), React 19.3, TypeScript 6.
- Scena 3D: `expo-gl` + Three.js r187.
- Gesturi: `react-native-gesture-handler` 3; animații: `react-native-reanimated` 4.
- Iconițe și ilustrații: `react-native-svg` (+ `react-native-svg-transformer` pentru fișierele `.svg`).
- Fontul: Chakra Petch, din `@expo-google-fonts/chakra-petch`.
- Salvarea: `@react-native-async-storage/async-storage`.

## Pornire

Ai nevoie de Node.js 20 sau mai nou (testat cu Node 24) și de dependențe:

```powershell
npm install
```

```powershell
npx expo start --go
```

Apoi:

- **Pe telefon, cu Expo Go** (cel mai simplu): instalează *Expo Go* din App Store sau Google Play și scanează codul QR din terminal (pe iPhone, cu aplicația Cameră; pe Android, din Expo Go). Telefonul și calculatorul trebuie să fie în aceeași rețea; dacă nu merge, pornește cu `npx expo start --go --tunnel`. Toate modulele native folosite de joc sunt incluse în Expo Go pentru SDK 58.
  - **Atenție la `--go`**: proiectul are `expo-dev-client` (pentru profilul `development`), așa că un simplu `npx expo start` pornește în modul *development build*. Atunci codul QR are adresa `exp+stellar-colony://…`, pe care telefonul nu o recunoaște până nu instalezi build-ul tău. Dacă ai pornit deja fără `--go`, apasă `s` în terminal: rândul „Using development build” devine „Using Expo Go”, iar codul QR se schimbă într-o adresă `exp://…`.
- **În browser**: apasă `w` în terminal (sau `npx expo start --web`). Scena 3D merge și aici (WebGL), util pentru verificări rapide; jocul e gândit însă pentru telefon, în portret.
- **Cu un development build** (aplicația ta, cu meniul de dezvoltare): vezi mai jos, profilul `development`; după ce îl instalezi pe telefon, pornești cu `npx expo start` (sau `npx expo start --dev-client`). E nevoie de el dacă adaugi module native care nu sunt în Expo Go.

### Verificări

```powershell
npm run typecheck
```

```powershell
npm test
```

```powershell
npm run simulate
```

```powershell
npx expo-doctor
```

`npm test` rulează testele logicii (motor, salvare, sesiune, misiuni, formatarea numerelor, harta, așezarea cardului, preferințe, geometria asteroidului, mărimea suprafeței, înfățișarea și fundalurile sectoarelor, agenții, Star Map, orașele), iar `npm run simulate` joacă sectoarele de două ori, cu un jucător care cumpără optim și cu unul relaxat, ajutat de agenți, și verifică ritmul (vezi „Ritmul” în `docs/DESIGN.md`).

## Unde e codul

| Folder | Ce conține |
|---|---|
| `src/game/` | Logica jocului, aceeași ca în versiunea web: motorul, agenții (`agents.ts`), construcția uriașă din Heart of Creation (`genesis.ts`), Copacul-lume și talentele din Living Worlds (`worldTree.ts`), harta spațiului (`starMap.ts`), numerele mari (break_infinity.js), salvarea (v4, citește și v3), sesiunea, misiunile, recomandările. |
| `src/data/` | `config.ts` (camera, asteroidul, plăcile, sectoarele, capitolele, seturile de nume, fabricile fiecărui sector, numele agenților), `places.ts` (locurile de pe Star Map), `cities.ts` (orașele și cartierele lor) și `balance.ts` (economia). Tot ce se reglează e aici, ca în versiunea web. |
| `src/platform/` | Ce ține de telefon: `storage.ts` (AsyncStorage), `lifecycle.ts` (fundal/revenire prin `AppState`), `back.ts` (Înapoi pe Android) și `localTools.ts` (loc pentru unelte de lucru din `src/local/`, folder ignorat de git). |
| `src/scene/` | Scena 3D. `asteroid.ts`, `cameraRig.ts`, `world.ts`, `models.ts`, `effects.ts` sunt cele din versiunea web; `ColonyScene.ts` e adaptată la expo-gl; `textures.ts` + `raster.ts` + `jobs.ts` înlocuiesc texturile desenate pe canvas (vezi mai jos). Cum arată fiecare sector e în `sectors.ts`; cerul e în `sky.ts` + `skyTextures.ts`, construcția uriașă în `genesisEngine.ts`, iar formațiunile de pe sol în `props.ts`. Fundalul viu al fiecărui sector (scenele de la orizont, ce trece pe cer și ce plutește în aer) e în `scenery/`, câte un fișier pe sezon, iar orașul care se deblochează în spatele coloniei e în `city/`. Clădirile se fac din piesele din `parts.ts`: sectorul 1, nucleul și Antena în `models.ts`, celelalte sectoare câte un fișier în `factories/`. Roboțeii agenților sunt în `crew.ts`. |
| `src/ui/` | Interfața în React Native. `format.ts`, `mapLayout.ts`, `placement.ts`, `targets.ts`, `prefs.ts` sunt copiate din web (cu testele lor); restul e refăcut cu componente React Native. |
| `src/assets/factories/` | Ilustrațiile unităților pentru meniuri: SVG pentru sectorul 1, nucleu și Antenă (aceleași ca pe web), poze ale modelelor 3D pentru celelalte sectoare (`sector-N/fM.png`). `src/ui/art.tsx` alege ilustrația după sector. |
| `scripts/` | `simulate.test.ts` (simularea ritmului), `make-icons.mjs` (iconițele provizorii) și `portraits.mjs` (pozele fabricilor). |
| `assets/` | Iconița, iconițele Android și imaginea de pornire (provizorii, vezi mai jos). |

### Ce s-a schimbat față de versiunea web

- **Texturile** nu mai sunt desenate pe `<canvas>` (nu există în React Native). Aceleași desene se calculează în JS, pixel cu pixel (`raster.ts`), și ajung în Three.js ca `DataTexture`. Pe telefon, JS rulează pe Hermes (fără JIT), așa că texturile mari (solul, parcelele, conturul luminos) se calculează **pe bucăți, câteva milisecunde pe cadru** (`jobs.ts`): la pornire se văd variante mici, care se înlocuiesc singure în câteva secunde. Solul sectorului următor se pregătește în fundal după construirea Antenei, ca trecerea prin portal să nu aștepte. Pe telefon, solul are 1024 px (pe web 2048), iar nebuloasele și planetele au rezoluții mai mici (sunt departe).
- **Etichetele** clădirilor și valorile de pe conducte sunt view-uri React Native peste scenă, mutate la fiecare cadru prin valori Reanimated (fără randări React pe cadru). Se pot atinge ca și clădirile: scena verifică întâi etichetele, apoi trimite o rază spre clădiri, meteoriți și portal.
- **Gesturile**: un gest manual (`useManualGesture`) primește degetele brute și le dă scenei, care le tratează ca pe web: tragerea ține punctul apucat sub deget, tragerea pornită pe cer învârte asteroidul, ciupitul face zoom, răsucirea cu două degete rotește (în orice mod; în Free cam, degetele trase în sus sau în jos și înclină camera), atingerea scurtă alege ținta. Butoanele rotunde din dreapta jos rotesc asteroidul cu 45° și readuc camera la pornire. În browser, rotița mouse-ului face zoom. Rotirea cu mouse-ul (click dreapta sau Shift + tragere) din versiunea web nu există aici: gesturile de pe telefon nu au butoane de mouse. Limitele camerei și instancing-ul (pietre, meteoriți, scântei) sunt aceleași.
- **Contextul WebGL în Expo Go**: Expo Go pentru SDK 58 are încă un `expo-gl` nativ mai vechi decât cel din proiect (58.0.4), în care contextul WebGL 2 pare WebGL 1, iar Three.js refuză să pornească („WebGL 1 is not supported since r163”). `src/scene/glCompat.ts` repară asta în JS înainte de crearea renderer-ului. Într-un development build sau pe web nu are ce schimba.
- **Rezoluția**: GLView desenează la densitatea ecranului; limita `RENDER_MAX_PIXEL_RATIO` din config se aplică doar pe web. Pe telefon, expo-gl nu anunță schimbarea mărimii, așa că scena o calculează din așezarea hărții (`surface.ts`).
- **În fundal**, scena nu mai desenează (`setActive`): pe iOS, cadrele cerute atunci s-ar aduna și s-ar executa toate la revenire.
- **Cheile de salvare** au rămas cele din web (`padure.save`, `padure.prefs`), ca logica să rămână identică.
- În dezvoltare (`__DEV__`), consola are `colonyGame` (`act`, `getState`) și `colonyScene`, ca în versiunea web.

### Pozele fabricilor din meniuri

După ce schimbi un model din `src/scene/factories/`, refă pozele. Cu jocul pornit pe web (`npm run web`), pornește în alt terminal:

```powershell
node scripts/portraits.mjs
```

apoi scrie în consola browserului `await colonyPortraits()`. Pentru un singur sector, de exemplu al 6-lea: `node scripts/portraits.mjs 6` și `await colonyPortraits(6)`. Scriptul primește pozele, le scrie în `src/assets/factories/` și se oprește singur. Unealta există doar în dezvoltare, pe web.

## Identitatea aplicației

În [`app.json`](app.json): numele „Stellar Colony”, orientarea portret, fundalul `#06070D`, iconița și imaginea de pornire.

- **Identificatorii sunt provizorii**: `ios.bundleIdentifier` și `android.package` sunt acum `com.example.stellarcolony`. Înainte de primul build pentru magazine, pune identificatorul tău (de exemplu `com.numele-tau.stellarcolony`). După prima publicare nu se mai pot schimba.
- **Iconițele** din `assets/` sunt provizorii: steaua Stellar Energy pe fundalul spațiului, desenată de `node scripts/make-icons.mjs`. Când ai grafica finală, înlocuiește fișierele (iconița iOS: 1024×1024, fără transparență; Android: prim-plan, fundal și varianta monocromă, 1024×1024; `splash-icon.png`: imaginea de pornire, pe fundal transparent).

## Build cu EAS

[`eas.json`](eas.json) are trei profiluri:

| Profil | Ce face |
|---|---|
| `development` | Aplicația cu meniul de dezvoltare (`expo-dev-client`), pentru telefoanele tale; se conectează la `npx expo start`. Android: APK. |
| `preview` | Versiunea de test, fără meniul de dezvoltare, instalată direct pe telefoanele tale (Android: APK; iOS: ad hoc). |
| `production` | Pentru magazine: Android App Bundle (`.aab`), iOS pentru App Store. Numărul build-ului crește singur (`autoIncrement`, păstrat de EAS). |

Pregătire (o singură dată):

1. Fă-ți un cont gratuit pe [expo.dev](https://expo.dev).
2. Autentifică-te și leagă proiectul de contul tău (comanda adaugă `extra.eas.projectId` și `owner` în configurație):

```powershell
npx eas-cli@latest login
```

```powershell
npx eas-cli@latest init
```

3. Pune identificatorii finali în `app.json` (vezi mai sus).

### iOS, din Windows

Nu ai nevoie de Mac: EAS construiește aplicația pe serverele lui.

1. **Cont Apple Developer** (Apple Developer Program, 99 USD pe an), pe [developer.apple.com](https://developer.apple.com/programs/). Fără el nu se poate instala pe iPhone în afara Expo Go și nu se poate publica.
2. Build-ul pentru App Store:

```powershell
npx eas-cli@latest build --platform ios --profile production
```

   La prima rulare, EAS îți cere contul Apple și face singur certificatul de distribuție și profilul de provizionare (le păstrează în contul Expo). Acceptă variantele propuse.
3. Trimiterea în App Store Connect (EAS poate crea și înregistrarea aplicației acolo, dacă nu există):

```powershell
npx eas-cli@latest submit --platform ios --latest
```

4. În [App Store Connect](https://appstoreconnect.apple.com): build-ul apare în **TestFlight** după procesare (de obicei 10–30 de minute). Îl poți instala pe iPhone-ul tău din aplicația TestFlight. Pentru publicare completezi fișa aplicației (descriere, capturi de ecran, clasificare de vârstă, politica de confidențialitate) și o trimiți la **App Review**.

Pentru un build de test direct pe iPhone-ul tău, fără TestFlight, înregistrează întâi telefonul (îți dă un link de deschis pe iPhone), apoi construiește profilul `preview` sau `development`:

```powershell
npx eas-cli@latest device:create
```

```powershell
npx eas-cli@latest build --platform ios --profile preview
```

### Android

1. APK de test, de instalat direct pe telefon (linkul apare la final):

```powershell
npx eas-cli@latest build --platform android --profile preview
```

2. Pentru Google Play (cont Google Play Console, taxă unică de 25 USD):

```powershell
npx eas-cli@latest build --platform android --profile production
```

   Prima versiune (`.aab`) se încarcă de mână în Play Console. Pentru următoarele poți folosi `npx eas-cli@latest submit --platform android --latest`, cu o cheie de cont de serviciu Google (vezi documentația Expo despre „submit to Google Play”).

### Ce verifici înainte de magazine

- Identificatorii finali în `app.json` și iconițele finale.
- `"version"` din `app.json` (versiunea arătată în magazine); numărul build-ului crește singur.
- `ios.config.usesNonExemptEncryption: false` e deja pus (jocul nu folosește criptare proprie), ca Apple să nu mai întrebe la fiecare build.

## Ce s-a verificat și ce nu

Verificat pe Windows:

- Tipurile (`npm run typecheck`), cele 22 de fișiere de teste (381 de teste) și simularea ritmului.
- `npx expo-doctor`: 20 din 20 de verificări trecute.
- Pachetele pentru Android și iOS se compilează în bytecode Hermes (`npx expo export --platform android --platform ios`).
- În browser (Expo web, la mărime de telefon): scena 3D, HUD-ul, recomandările, cardurile (cu cumpărarea ținută apăsat), Info, Misiuni, Setările (cu glisorul), Perks, Sectors, toast-urile, Antena, meteoriții, portalul și trecerea în sectorul următor, salvarea și dialogul „Welcome back”. Ciupitul și răsucirea au fost verificate prin funcțiile scenei (browserul nu are două degete).

Neverificat (pe acest calculator nu există emulator Android sau Mac):

- Rularea pe un telefon adevărat, în Expo Go sau într-un build: viteza pe Hermes (texturile se calculează la pornire, pe bucăți), gesturile cu două degete pe ecran tactil, aspectul fonturilor și al umbrelor pe iOS și Android.
- Build-urile EAS (cer contul Expo și, pentru iOS, contul Apple).
