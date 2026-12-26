# Stellar Colony (titlu provizoriu): design

Joc idle pentru Android și iOS, cu textele în engleză. Aceasta e a cincea versiune a designului: colonia spațială pe un asteroid 3D, cu Antena, meteoriții și portalul la finalul fiecărui sector, misiuni pe capitole și trei moduri de cameră. Versiunile de dinainte sunt în istoricul conversației.

**Jocul** urmează acest design: cu `npm run dev` pornit, la `http://localhost:5173`.

**Unde se schimbă:**

- [`src/data/config.ts`](../src/data/config.ts):
  - camera: unghiul implicit (35°), limitele pentru „Custom angle” și „Free cam”, zoom-ul;
  - asteroidul: raza lui și distanța de la care clădirile trec pe modelul simplificat;
  - plăcile: mărimea parcelelor (preset A, B, C);
  - sectoarele: pragul, prețul Antenei și meteoriții fiecăruia;
  - sezoanele: ce sectoare are fiecare (`SEASONS`);
  - capitolele, cu misiunile și upgrade-urile lor;
  - setul de nume (1–5), cu povestea fiecărei unități;
  - fabricile fiecărui sector (`SECTOR_FACTORIES`) și numele agenților (`AGENT_NAMES`);
  - durata țintă a nivelului 1.
- [`src/data/balance.ts`](../src/data/balance.ts): economia (prețuri, producție, stele, perkuri, nucleu, agenți).
- [`docs/art/prompts-3d.md`](art/prompts-3d.md): prompturi pentru modelele 3D finale, sol și fundal; [`docs/art/prompts.md`](art/prompts.md): ilustrațiile 2D din meniuri.

## Povestea

O colonie umană pornește de pe un asteroid părăsit și construiește, fabrică după fabrică, o rețea care transformă materie brută în Stellar Energy, moneda jocului. Fiecare fabrică e un pas tehnologic peste cea dinainte, de la o forjă de piatră până la o poartă a singularității. La capătul fiecărui sector, Antena găsește meteoriții din jur; când sunt culeși toți, se deschide un portal spre sectorul următor.

Sunt cinci seturi de nume, pe aceeași poveste: industrial-spațial (implicit), alchimie tehnologică, colonie și expansiune, minimalist și modern, mitic-cosmic. Fiecare unitate (fabricile, nucleul și Antena) are un nume unic și o propoziție de poveste. Setul de nume dă fabricile sectorului 1; celelalte sectoare au fabricile lor (vezi „Fabricile fiecărui sector”).

## Circuitul

**fabrici → depozitul nucleului → un lot la fiecare interval → Stellar Energy**

- Toate fabricile produc același lucru și îl trimit pe conducte în nucleu.
- Nucleul e pâlnia: strânge totul în depozit și eliberează un lot la interval fix. Venitul e cel mai mic dintre producția fabricilor și ce eliberează nucleul, înmulțit cu perkurile rețelei.
- Cu Stellar Energy cumperi niveluri, perkuri, fabrici noi, Antena și meteoriții.

## Harta: asteroidul 3D

- Scena e 3D (Three.js), cu interfața ca strat 2D deasupra.
- **Asteroidul** e o sferă cu raza de 22 de unități (o unitate = 100 px din planul hărții). Colonia stă pe calota de sus, iar harta plană e întinsă pe ea fără deformări: distanțele măsurate pe sol de la mijlocul coloniei sunt cele de pe hartă.
- Dincolo de colonie, solul are denivelări, iar orizontul curbat se vede sus, pe cerul sectorului: stele, nebuloasă și planeta lui. Fiecare sector are harta lui (sol, formațiuni, lumină, cer): [`docs/art/levels.md`](art/levels.md).
- **Fundalul e viu.** În fiecare sector se întâmplă altceva la orizont, pe cer și în aer: epave, vulcani, corăbii care trec, balene, baloane-ciupercă. Lista e tot în [`docs/art/levels.md`](art/levels.md).
- **Solul** e rocă rece, cu granulație, praf, cratere cu marginea luminată și pietre (desenate toate dintr-o dată, prin instancing). Culoarea rocii se schimbă la fiecare sector, iar unele au chiciură, rugină, crăpături de lavă sau filoane de aur.
- **Clădirile** sunt modele 3D low-poly (placeholdere cu mărimile finale), în picioare pe parcelele lor, perpendicular pe sol și cu fața spre camera de la pornire. Fiecare are lumina ei și o animație scurtă: inele care plutesc, miez care pulsează, lumini care pâlpâie. Cu fiecare stea, clădirea crește puțin.
- **În fiecare sector fabricile sunt altele:** alt model, alt nume, altă poveste. Nucleul și Antena își păstrează forma, dar iau metalul sectorului. Lumina fiecărei unități rămâne aceeași peste tot, ca să o recunoști.
- **Agenții** sunt roboței care plutesc în fața clădirii lor, cu ochii în lumina ei. Sar când cumpără un nivel; opriți, stau pe loc cu ochii stinși. Echipamentul lor se schimbă la fiecare sector.
- Clădirile blocate apar ca siluete întunecate. Miezul nucleului se umple cu stocul din depozit.
- **Parcelele** sunt plăci de metal care urmează curbura asteroidului, cu lumina clădirii în mijloc.
- **Conductele** de titan, cu o cusătură albastră, leagă fabricile de nucleu pe sol.
- **Producția curge pe conducte:** o scânteie în culoarea fabricii și valoarea ei deasupra. Loturile nucleului urcă din vârful lui, iar nucleul tresare la sosire. După construirea Antenei, o rază o leagă de nucleu.
- **Etichetele** stau deasupra clădirilor: numele, nivelul și bara ciclului; pe nucleu, și stocul. Când două etichete se suprapun, rămâne cea a clădirii mai apropiate de cameră. Departe, etichetele își ascund numele.
- **Performanța:**
  - instancing pentru pietre, meteoriți și scântei;
  - două niveluri de detaliu pentru clădiri (silueta simplă de la 30 de unități);
  - pietricelele dispar când camera e departe;
  - umbre simple, ca discuri moi sub clădiri;
  - randare de cel mult 2× rezoluția ecranului.
- Atingerile nimeresc obiectele 3D (raze din cameră spre cutii invizibile pe clădiri, sfere pe meteoriți și portal), în orice mod al camerei. Și etichetele se pot atinge.

## Camera

Setările jocului (butonul cu glisoare, dreapta sus) au **View mode**, salvat în preferințele jucătorului:

| Mod | Ce face |
|---|---|
| **Fixed** (implicit) | Camera la 35° față de sol, rotită cu 45° (colonia pe diagonală). Tragi ca să muți harta și ciupești ca să apropii (pe desktop, rotița). |
| **Custom angle** | Un glisor pentru înclinarea camerei, între 20° și 75°. |
| **Free cam** | Rotire liberă în jurul coloniei, înclinare, zoom și mutare. Cu două degete: ciupit = zoom, răsucit = rotire, trase în sus sau în jos = înclinare. Cu mouse-ul: trage cu click dreapta (sau Shift). |

- **Rotirea asteroidului** merge în orice mod (modurile fixează doar înclinarea):
  - răsucit cu două degete;
  - tras cu un deget pe cer, dincolo de orizont;
  - pe desktop, click dreapta sau Shift + tragere;
  - cu butoanele ⟲ și ⟳ din dreapta jos, câte 45°.
- Planetele de pe cer se rotesc încet în jurul axei lor, iar bolovanii plutesc deasupra orizontului.
- Trecerea dintre moduri durează 450 ms. Rotirea aleasă rămâne când schimbi modul.
- **Reset camera** (în setări și butonul cu busola de pe hartă) readuce privirea de la pornire.
- Limitele:
  - punctul privit rămâne deasupra hărții;
  - zoom-ul merge de la o singură clădire până la tot asteroidul: 2,6–75 de unități, respectiv 2,2–90 în modul liber;
  - de aproape, camera se oprește deasupra clădirilor, iar obiectivul își îngustează unghiul, ca un teleobiectiv (`lens` din `cameraRig.ts`);
  - peste 22 de unități etichetele își ascund numele, iar peste 40 dispar;
  - când jocul aduce o țintă în față, distanța revine între 6 și 26;
  - în modul liber, înclinarea e între 14° și 86°;
  - camera stă mereu mai sus decât cea mai înaltă clădire, ca să nu intre în ea sau în sol.
- Punctul apucat cu degetul rămâne sub deget, fie că e pe sol, fie pe o clădire. La fel și la zoom. Recomandările, Info și misiunile aduc ținta în fața camerei, puțin sub mijloc, cu loc pentru card deasupra.

## Cardul

La atingerea unei clădiri sau a unui meteorit se deschide un card mov închis, de 240 px, cu o săgeată spre țintă. Poziția se calculează la deschidere și nu se schimbă când muți sau rotești camera. Cardul stă deasupra țintei sau, dacă nu încape, dedesubt ori lateral, fără să iasă din hartă.

- **Fabrică sau nucleu:**
  1. nivelul (sau „Locked”);
  2. numele, cu punctul roșu dacă e nouă;
  3. cinci stele;
  4. bara până la steaua următoare, cu recompensa ei;
  5. cât produce la fiecare interval (de exemplu 1.45M / 1.5s) și cât înseamnă pe secundă (= 967K/s); la nucleu, cât eliberează la fiecare interval;
  6. butonul turcoaz de upgrade, cu prețul. Ținut apăsat, cumpără nivel după nivel;
  7. agentul clădirii, după deblocare: portretul, numele și butonul „Hire”, apoi comutatorul lui.
- Fabrica următoare la rând arată valorile de la nivelul 1. Cele de după ea au „???” și butonul „Unlock … first”.
- **Antena:** „Locked” sau „Online”, numele, câți meteoriți găsește și butonul „Build”; după construire, câți meteoriți s-au cules.
- **Meteorit:** câți s-au cules și butonul „Harvest”, cu prețul următorului.
- **Portalul** nu are card: o atingere duce colonia mai departe.

## Glow și punctul roșu

- **Glow:** când balanța ajunge pentru următoarea cumpărare a unei unități (deblocarea sau nivelul următor), parcela ei și butonul din card au un contur luminos care pulsează la 1,3 s. Dispare imediat ce balanța scade sub preț. La fel strălucesc meteoriții și butonul sectorului când Antena se poate construi.
- **Punctul roșu:** fabricile se deblochează în ordine. Când una devine disponibilă (după cea dinaintea ei), primește un punct roșu în dreapta numelui, în card și în meniul Info, plus unul pe butonul Info. Antena primește punctul după ultima fabrică și la începutul fiecărui sector.
- Punctul dispare după prima deschidere a unității: când i se închide cardul. Starea se salvează cu progresul.

## Meniul Info

Butonul „i” din stânga sus deschide lista tuturor unităților nivelului. Fiecare rând are iconița, numele, nivelul și trei coloane:

| Coloană | Ce arată |
|---|---|
| Time / task | durata unui ciclu, de exemplu 0.51s |
| Prod. / task | cât produce un ciclu, cu K, M, B, T, aa, ab… |
| Prod. / s | producția pe secundă (primele două împărțite) |

- Valorile se schimbă după fiecare upgrade.
- Unitățile blocate au lacăt și „???”. Antena nu produce, deci are „—” după construire.
- O atingere pe rând aduce unitatea în față și îi deschide cardul.
- Lista are scroll și se închide cu × sau la o atingere în afara ei.

## Fabricile

Valorile sunt cele de bază; toată producția se înmulțește cu `PACE` (vezi Ritmul).

| # | Nume (setul 1) | Deblocare | Amortizare la nivelul 1 | Ciclu |
|---|---|---:|---:|---:|
| 1 | Rock Forge | de la început | 4 s | 1 s |
| 2 | Solar Smelter | 300 | 4 s | 2 s |
| 3 | Ion Refinery | 15.0K | 6 s | 3 s |
| 4 | Plasma Reactor | 1.00M | 8 s | 4 s |
| 5 | Graviton Tower | 500M | 11 s | 6 s |
| 6 | Quantum Matrix | 300B | 14 s | 8 s |
| 7 | Stellar Heart | 200T | 18 s | 11 s |
| 8 | Singularity Gate | 10.0ab | 23 s | 15 s |

### Fabricile fiecărui sector

La trecerea prin portal, fabricile se reconstruiesc după lumea nouă, cu aceleași niveluri, prețuri și locuri. Se schimbă modelul, numele, povestea și ilustrația din meniuri. Un capitol de misiuni trecut arată fabricile sectorului lui.

| # | 1 · Abandoned Asteroid | 2 · Frost Belt | 3 · Iron Moon | 4 · Crimson Nebula | 5 · Galactic Rim |
|---|---|---|---|---|---|
| 1 | Rock Forge | Ice Drill | Scrap Crusher | Magma Well | Golden Quarry |
| 2 | Solar Smelter | Thermal Melter | Arc Furnace | Ember Kiln | Sun Mirror |
| 3 | Ion Refinery | Cryo Distillery | Rolling Mill | Crimson Alembic | Stardust Loom |
| 4 | Plasma Reactor | Frostfire Reactor | Turbine Hall | Nebula Burner | Comet Forge |
| 5 | Graviton Tower | Aurora Spire | Magnet Tower | Obsidian Spire | Celestial Obelisk |
| 6 | Quantum Matrix | Crystal Lattice | Gyro Engine | Ruby Prism | Astral Archive |
| 7 | Stellar Heart | Winter Star | Fusion Anvil | Phoenix Nest | Pulsar Throne |
| 8 | Singularity Gate | Glacier Gate | Titan Railgate | Inferno Gate | Eternity Gate |

| # | 6 · Star Nursery | 7 · Time Ruins | 8 · Song Halls | 9 · Prism Heaven | 10 · The First Light | 11 · Violet Abyss |
|---|---|---|---|---|---|---|
| 1 | Dust Cradle | Sand Dredger | Drum Quarry | Color Mill | Dawn Anvil | Geode Cracker |
| 2 | Nebula Churn | Sundial Furnace | Bell Foundry | Rainbow Press | Halo Kiln | Prism Crucible |
| 3 | Dew Collector | Clepsydra Works | Flute Distillery | Bubble Refinery | Well of Light | Aether Fountain |
| 4 | Spark Incubator | Pendulum Reactor | Bass Reactor | Kaleidoscope Reactor | Seraph Engine | Plasma Orchid |
| 5 | Lullaby Tower | Clock Tower | Organ Spire | Spectrum Lighthouse | Dawn Spire | Resonance Fork |
| 6 | Cloud Carousel | Astrolabe Vault | Harp Matrix | Chroma Cube | Lotus Archive | Echo Hourglass |
| 7 | Newborn Star | Frozen Moment | Choir Star | Diamond Sun | Genesis Heart | Eclipse Crown |
| 8 | Moonlit Gate | Yesterday Gate | Silence Gate | Rainbow Gate | Creation Gate | Void Gate |

| # | 12 · Jungle Moon | 13 · Coral Deep | 14 · Mushroom Hollow | 15 · Firefly Marsh | 16 · Pollen Storm | 17 · Butterfly Vale | 18 · The Great Tree |
|---|---|---|---|---|---|---|---|
| 1 | Vine Digger | Clam Quarry | Truffle Digger | Frog Dredger | Bee Quarry | Caterpillar Drill | Root Well |
| 2 | Sunleaf Kiln | Coral Kiln | Puffball Kiln | Reed Furnace | Honey Press | Silk Furnace | Amber Forge |
| 3 | Pitcher Distillery | Tide Pump | Dewcap Still | Lily Refinery | Honey Fountain | Dewdrop Refinery | Sap Fountain |
| 4 | Snapjaw Reactor | Eel Reactor | Spore Reactor | Firefly Reactor | Hive Reactor | Cocoon Reactor | Acorn Reactor |
| 5 | Canopy Tower | Kelp Tower | Toadstool Tower | Willow Tower | Sunflower Tower | Butterfly Mill | Owl Tower |
| 6 | Orchid Archive | Nautilus Vault | Mycelium Matrix | Dragonfly Loom | Honeycomb Matrix | Chrysalis Vault | Ring Archive |
| 7 | Jungle Heart | Pearl Moon | Glowcap Heart | Marsh Moon | Queen's Star | Monarch Star | Golden Fruit |
| 8 | Liana Gate | Whirlpool Gate | Fairy Ring Gate | Mist Gate | Dandelion Gate | Wing Gate | Spring Gate |

## Nivelurile și stelele

- **Nivel maxim:** 200. **Prețul nivelului următor:** `prețul de deblocare × 1,15^nivel`.
- **Stelele:** cinci pe fiecare clădire, cu efect cumulat, ×120 pe secundă la nivelul 200.

| Steaua | Nivel | Recompensă |
|---|---:|---|
| 1 | 25 | producție ×2 |
| 2 | 50 | viteză ×2 (ciclul la jumătate) |
| 3 | 100 | producție ×3 |
| 4 | 150 | viteză ×2 |
| 5 | 200 | producție ×5 |

## Nucleul

- La nivelul 1 eliberează 120 pe secundă, într-un lot la 5 s. Fiecare nivel îl înmulțește cu 1,245, iar stelele lui scurtează intervalul sau măresc lotul. Primul nivel nou costă 100; prețul crește cu 1,27 pe nivel.
- **Depozitul** ține cât eliberează nucleul într-o oră. Când e plin, ce mai sosește se pierde.

## Perkurile

În panoul Perks, disponibile tot jocul. Se cumulează și se cumpără în ordine.

| Pentru | Perk | Trepte |
|---|---|---|
| fiecare fabrică și nucleul | producție | ×2, ×3, ×5, ×10, ×100, ×200 |
| fiecare fabrică | viteză | ×2, ×2, ×2 |
| nucleu | depozit | ×2, ×2, ×2 |
| rețea | toată energia | ×2 (1.00M), ×3 (10.0aa) |

Un perk costă de 20 de ori prețul unui nivel de referință. Pentru producție, nivelurile de referință sunt 25, 50, 75, 100, 140 și 175.

## Agenții

Câte unul pentru fiecare clădire care produce sau eliberează energie: cele opt fabrici și nucleul. Odată angajat, agentul cumpără singur nivelurile clădirii lui.

| Clădirea | Agentul |
|---|---|
| Fabricile 1–8 | Bolt, Flare, Drip, Fuse, Orbit, Qubit, Nova, Echo |
| Nucleul | Atlas |

- **Angajarea** se plătește o singură dată, în Stellar Energy, din cardul clădirii sau din panoul Agents. Prețul e de zece ori prețul nivelului 11 al clădirii (`AGENT_FACTOR`, `AGENT_LEVEL`). Clădirea trebuie să fie deblocată și să mai aibă niveluri de cumpărat.
- **Ce cumpără:** cel mult un nivel la fiecare jumătate de secundă, dacă e îndeplinită una din condiții:
  - costă cel mult 1% din balanță;
  - se amortizează în cel mult 60 de secunde (singur sau împreună cu nivelurile până la steaua următoare) și nu întârzie deblocarea fabricii următoare.
- **Ce rămâne al jucătorului:** deblocările, perkurile, Antena, meteoriții și portalul.
- Agentul se poate opri și reporni oricând, gratuit. Trece prin portal odată cu colonia.
- Lucrează doar cât jocul e deschis. În absență, nucleul doar strânge, ca înainte.

## Sectoarele (nivelurile jocului)

Sectoarele sunt grupate în **sezoane**. Sezonul 1, *The Way Out*, are 5 sectoare și se termină la marginea galaxiei. Sezonul 2, *Heart of Creation*, are 6 sectoare și construcția uriașă descrisă mai jos; se termină în Violet Abyss, în fața unei găuri negre. Sezonul 3, *Living Worlds*, are 7 sectoare, unde fabricile sunt crescute, nu construite, și Copacul-lume. Panoul Sectors le arată pe sezoane și se deschide la sectorul curent. Propunerile pentru sezoanele următoare sunt în [`docs/SEASONS.md`](SEASONS.md).

Un sector are patru etape:

1. **Fabricile.** Le deblochezi în ordine. Bara din HUD arată drumul spre pragul de Stellar Energy al sectorului (toată energia strânsă de la început), în ordine de mărime.
2. **Antena.** Ultima unitate, deasupra nucleului. Deschide și zona sectorului de pe [Star Map](#star-map-harta-spațiului). Se poate construi după ultima fabrică. Cât timp e disponibilă, butonul sectorului duce la ea și strălucește când îți permiți prețul.
3. **Meteoriții.** După construirea Antenei, meteoriții cad din cer pe solul din jurul coloniei. Se văd de departe, cu un inel pe sol și o rază de lumină, și strălucesc când îți permiți următorul. Fiecare costă mai mult decât cel dinainte. HUD-ul arată „Meteorites: 7/10”, iar butonul duce la cel mai apropiat de nucleu.
4. **Portalul.** După ultimul meteorit, sub colonie apare un portal: un inel cu un vârtej, o rază de lumină și o undă pe sol. Camera se duce la el.
   - La atingerea lui, progresul se salvează, camera intră în portal, lumina acoperă ecranul și colonia trece în sectorul următor, cu pragul lui.
   - Clădirile își păstrează nivelurile și primesc ×2, dar fabricile iau înfățișarea lumii noi. Agenții vin și ei. Antena și meteoriții o iau de la capăt.

| Sector | Nume | Prag (HUD) | Antena | Meteoriți | Primul meteorit | Creștere |
|---|---|---:|---:|---:|---:|---:|
| 1 | Abandoned Asteroid | 100ac | 3.00ac | 10 | 5.00ac | ×1,35 |
| 2 | Frost Belt | 9.50ae | 950ad | 12 | 1.90ae | ×1,3 |
| 3 | Iron Moon | 410af | 63.0af | 14 | 130af | ×1,25 |
| 4 | Crimson Nebula | 3.20ag | 2.00ag | 16 | 1.30ag | ×1,2 |
| 5 | Galactic Rim | 180ag | 6.00ag | 18 | 3.30ag | ×1,2 |
| 6 | Star Nursery | 1.20ah | 19.0ag | 20 | 3.80ag | ×1,2 |
| 7 | Time Ruins | 16.0ah | 890ag | 22 | 170ag | ×1,2 |
| 8 | Song Halls | 240ah | 14.0ah | 24 | 2.90ah | ×1,2 |
| 9 | Prism Heaven | 3.60ai | 200ah | 26 | 40.0ah | ×1,2 |
| 10 | The First Light | 71.0ai | 2.60ai | 28 | 540ah | ×1,2 |
| 11 | Violet Abyss | 1.60aj | 35.0ai | 30 | 6.90ai | ×1,2 |
| 12 | Jungle Moon | 68.0aj | 3.40aj | 20 | 1.20aj | ×1,2 |
| 13 | Coral Deep | 980aj | 70.0aj | 22 | 23.0aj | ×1,2 |
| 14 | Mushroom Hollow | 17.0ak | 920aj | 24 | 300aj | ×1,2 |
| 15 | Firefly Marsh | 260ak | 10.0ak | 26 | 3.50ak | ×1,2 |
| 16 | Pollen Storm | 4.40al | 130ak | 28 | 44.0ak | ×1,2 |
| 17 | Butterfly Vale | 88.0al | 1.40al | 30 | 490ak | ×1,2 |
| 18 | The Great Tree | 2.30am | 16.0al | 32 | 5.30al | ×1,2 |

După ultimul sector nu mai apare portal: HUD-ul arată „All sectors complete”.

## Star Map (harta spațiului)

Locul unde energia strânsă are mereu ce cumpăra. În jurul fiecărei lumi sunt șase locuri ascunse în ceață, iar Antena le descoperă cu Stellar Energy.

- **Zonele.** Fiecare Antenă deschide zona sectorului ei. Zonele lumilor terminate rămân deschise, deci te poți întoarce oricând la ele. Sunt 18 zone, cu 108 locuri: epave, luni, comete, ruine, porți, balene cosmice.
- **Ceața.** Un loc nedescoperit e doar un petic de ceață pe hartă, cu bonusul lui la vedere. Le alegi în ce ordine vrei. La descoperire, ceața se ridică și apar desenul, numele și povestea locului.
- **Prețul.** Toată zona costă cam un sfert din Antena și meteoriții sectorului ei. Fiecare loc e de 1,6 ori mai scump decât cel dinainte din aceeași zonă.
- **Bonusurile** rămân pentru totdeauna:

| Loc | Ce aduce | Câte într-o zonă |
|---|---|---:|
| Producție | toate clădirile +3% | 2 |
| Meteoriți | meteoriții costă cu 2% mai puțin | 1 |
| Depozit | depozitul nucleului +10% | 1 |
| Rezervă | pe loc, producția a 60 de secunde | 1 |
| Al șaselea, după sezon | locurile de pe hartă costă cu 5% mai puțin (sezonul 1), Starlight +10% (sezonul 2) sau Sap +10% (sezonul 3) | 1 |

- **Zona completă.** Toate cele șase locuri găsite aduc încă 6% la producție. Cu toată harta descoperită, producția e de peste 8 ori mai mare.
- Harta nu ține portalul pe loc: poți pleca mai departe și o poți termina mai târziu.

Regulile sunt în `src/game/starMap.ts`, locurile în `src/data/places.ts`, valorile în `balance.ts`, iar desenele în `src/ui/placeArt.tsx`.

## Orașul din spatele coloniei

În spatele coloniei, pe un deal în trepte, stă orașul lumii în care ești. La început e doar o umbră cu margini care luminează. Îl deblochezi bucată cu bucată, cu Stellar Energy, chiar de la începutul sectorului. Fiecare lume are orașul ei, de la Haven, făcut din containere, până la satul din copaci de sub Copacul-lume.

![Cele 18 orașe](art/cities.jpg)

- **Bucățile.** Un oraș are 11 cartiere, în ce ordine vrei, și un monument în vârf, care se deblochează ultimul.
- **Cum se deschide.** Atingi orașul, eticheta lui sau butonul rotund cu blocuri. Camera zboară la el, iar jos apare panoul cu bucata aleasă, prețul și „Unlock”. O atingere pe o bucată o alege. Cu săgețile te întorci la orașele vechi; îl închizi cu X sau cu butonul Înapoi al telefonului.
- **Deblocarea.** Bucata sare la loc, prinde culoare și i se aprind ferestrele, sub o coloană de lumină. Când orașul e întreg, apar traficul, luminile de pe margini și scânteile.
- **Bonusurile** rămân pentru totdeauna: fiecare bucată aduce 2% la toată producția, iar un oraș întreg încă 8%. Cu toate cele 18 orașe, producția e de peste 280 de ori mai mare.
- **Prețul.** Fiecare bucată costă mai mult decât cea dinainte. Primul oraș pornește de la 2.00K și crește cu fabricile, de 38 de ori la fiecare pas. Din sectorul 2, tot orașul costă cam o cincime din Antena și meteoriții sectorului, iar bucățile cresc de 1,35 ori.
- Orașul nu ține portalul pe loc: poți pleca mai departe și îl poți termina mai târziu.

Regulile sunt în `src/game/city.ts`, numele în `src/data/cities.ts`, valorile în `balance.ts`, iar modelele în `src/scene/city/`.

## Genesis Engine (construcția uriașă)

Mecanica sezonului *Heart of Creation*. Toate hărțile terminate lucrează împreună la o singură construcție, care se vede crescând pe cer.

- **Avanposturile.** Fiecare hartă terminată trimite Starlight. O îmbunătățești cu Stellar Energy: producția crește cu nivelul și se dublează la fiecare 10 niveluri. Hărțile mai noi trimit mai mult, dar costă mai mult. Eticheta „Best” arată unde merită banii acum.
- **Segmentele.** Cu Starlight forjezi segmente. Fiecare înmulțește toată producția cu 1,25, pentru totdeauna.
- **Inelele.** Fiecare hartă a sezonului își are inelul ei, din 8 segmente: Cradle, Hour, Choir, Prism, Dawn și Abyss. Portalul se deschide doar cu toți meteoriții culeși și inelul întreg.
- **Finalul.** La al 48-lea segment, în Violet Abyss, se aprinde o stea nouă lângă gaura neagră. Producția e atunci de peste 44.000 de ori mai mare decât fără construcție.
- Fiecare meteorit cules aduce Starlight cât 30 de secunde de producție.
- Avanposturile trimit Starlight și cât jocul e închis.
- Când se termină un inel, panoul se închide și cerul rămâne liber 2 secunde, ca aprinderea să se vadă. Abia apoi vine mesajul.

Regulile sunt în `src/game/genesis.ts`, valorile în `balance.ts`, iar desenul în `src/scene/genesisEngine.ts`.

## Copacul-lume și talentele agenților

Mecanica sezonului *Living Worlds*. Aici cresc agenții: ei strâng Sap, iar Sap crește un copac care ține toate lumile.

- **Sap.** Fiecare agent angajat strânge Sap, și cât jocul e închis. Agenții se pot angaja și la clădirile de nivel maxim.
- **Antrenamentul.** Un agent urcă în nivel cu Stellar Energy, până la 100. Strânge de două ori mai mult la fiecare 10 niveluri. Eticheta „Best” arată unde merită banii acum.
- **Talentele.** Fiecare agent are unul, iar bonusul lui (25% la nivelul 1, plus câte 1% pe nivel) se adună la toată echipa:
  - *Swift*: mai mult Sap;
  - *Strong*: mai multă producție;
  - *Lucky*: Golden Blooms mai bogate (de 1,5 ori mai puternic decât celelalte două).
  - Prima alegere e gratuită. O schimbare costă cât un antrenament.
- **Lăstarii.** Cu Sap crești lăstari. Fiecare înmulțește toată producția cu 1,2, pentru totdeauna.
- **Părțile.** Fiecare hartă are partea ei, din 8 lăstari: Roots, Trunk, Boughs, Leaves, Buds, Blossoms și Crown. Portalul se deschide doar cu toți meteoriții culeși și partea întreagă.
- **Golden Bloom.** O floare de aur se deschide pe hartă la 2 minute și jumătate. Atinsă, aduce energie și Sap cât 30 de secunde de producție, plus norocul echipei. Dacă nu o atinge nimeni în 30 de secunde, agenții o culeg singuri și aduc jumătate.
- **Finalul.** La al 56-lea lăstar, în The Great Tree, copacul înflorește. Producția e atunci de peste 27.000 de ori mai mare decât fără el.
- Fiecare meteorit cules aduce Sap cât 30 de secunde de producție.
- Steaua aprinsă în sezonul 2 rămâne pe cer, mică, iar bonusul Genesis Engine se păstrează. Copacul îi ia locul din privirea de la pornire.

Regulile sunt în `src/game/worldTree.ts`, valorile în `balance.ts`, iar desenul în `src/scene/worldTree.ts`.

## Misiunile, pe capitole

Butonul cu steag din dreapta sus arată câte misiuni și upgrade-uri sunt gata în capitolul curent (de exemplu 4/21). Panoul de misiuni:

- arată implicit capitolul curent: capitolul 1 = sectorul 1 și așa mai departe;
- capitolele trecute se deschid din tab-uri, iar cele viitoare au lacăt;
- fiecare rând are o bară de progres și starea: „Locked”, „In progress” sau „Done”;
- **misiunile** sunt deblocări, niveluri, Stellar Energy strânsă sau pe secundă, Antena, meteoriții, zona de pe Star Map și orașul sectorului, iar în *Heart of Creation* și inelul sau nivelul unui avanpost; în *Living Worlds*, partea din copac și antrenamentul unui agent;
- **upgrade-urile** sunt trepte din Perks;
- o atingere pe o misiune duce la unitatea ei, cea cu harta deschide Star Map, cea cu orașul duce camera la el, iar una pe un upgrade deschide Perks.

| Capitol | Sector | Misiuni | Upgrade-uri |
|---|---|---:|---:|
| 1 · First Light | 1 | 15 | 8 |
| 2 · Into the Cold | 2 | 10 | 6 |
| 3 · Iron and Fire | 3 | 10 | 3 |
| 4 · The Red Veil | 4 | 7 | 0 |
| 5 · Edge of the Galaxy | 5 | 6 | 0 |
| 6 · Where Stars Are Born | 6 | 7 | 0 |
| 7 · The Oldest Clock | 7 | 7 | 0 |
| 8 · A Song for the Dark | 8 | 7 | 0 |
| 9 · Every Color at Once | 9 | 7 | 0 |
| 10 · Let There Be Light | 10 | 7 | 0 |
| 11 · Song of the Void | 11 | 7 | 0 |
| 12 · Grown, Not Built | 12 | 7 | 0 |
| 13 · Under Two Tides | 13 | 7 | 0 |
| 14 · The Quiet Underground | 14 | 7 | 0 |
| 15 · Lights in the Reeds | 15 | 7 | 0 |
| 16 · A Storm of Gold | 16 | 7 | 0 |
| 17 · A Thousand Wings | 17 | 7 | 0 |
| 18 · The Tree That Holds the Sky | 18 | 7 | 0 |

Progresul misiunilor se calculează din starea jocului, deci nu ocupă loc în salvare.

## Ce vede jucătorul

- **Sus:**
  - butoanele Info (stânga), misiuni și setări (dreapta), cu energia și venitul între ele;
  - butonul sectorului, cu bara etapei curente;
  - trei upgrade-uri recomandate. Atingerea uneia aduce clădirea în față și îi deschide cardul.
- **Pe hartă:** butoanele din dreapta, cu orașul deasupra celor de cameră. Butonul lui are un punct când îți permiți o bucată.
- **Jos:** Sectors (harta sectoarelor, cu „Go to the portal” când portalul e deschis), Agents (cu numărul de agenți pe care ți-i permiți), Map (Star Map, de la prima Antenă, cu numărul de zone în care îți permiți locul următor), Genesis (doar în *Heart of Creation*, cu numărul de segmente și avanposturi pe care ți le permiți), Tree (doar în *Living Worlds*, cu numărul de agenți pe care îi poți antrena) și Perks (cu numărul de perkuri pe care ți le permiți).

## Absența

- O pauză de peste un minut e absență. Cât ești plecat, nucleul doar strânge: producția intră în depozit până se umple, iar restul se pierde.
- La revenire, nucleul eliberează pe loc cât ar fi fost în stare să elibereze în acel timp. Restul rămâne în depozit.

## Salvarea

Versiunea 4 adaugă:

- unitățile nedeschise (punctul roșu);
- Antena;
- meteoriții culeși;
- agenții angajați, cu starea lor (pornit sau oprit). O salvare fără ei înseamnă că nu e angajat niciunul;
- Starlight, segmentele forjate și nivelurile avanposturilor. O salvare fără ele începe construcția de la zero;
- Sap, lăstarii, nivelurile și talentele agenților. O salvare fără ele începe copacul de la zero;
- locurile descoperite pe Star Map. O salvare fără ele începe harta de la zero;
- bucățile de oraș deblocate. O salvare fără ele începe cu toate orașele stinse.

O salvare din versiunea 3 se citește mai departe, cu progresul păstrat. Preferințele (modul camerei) se salvează separat.

## Numerele mari

Sub 1.000, numerele apar întregi. Peste, apar cu cel mult trei cifre semnificative și punct zecimal, urmate de K, M, B, T, apoi aa, ab, ac, ad… (fiecare treaptă ×1000). De exemplu: 1.23K, 45.6M, 12.4ac. Toată formatarea trece prin `formatAmount`, din [`src/ui/format.ts`](../src/ui/format.ts).

## Ritmul

`npm run simulate` joacă nivelurile cu un jucător care cumpără optim, fără pauză, pe motorul jocului. Antena și meteoriții nu aduc venit, așa că jucătorul simulat mai cumpără un upgrade doar dacă se amortizează mai repede decât ar strânge banii pentru tot ce a rămas din sector. Testul verifică ritmul și propune valoarea pentru `CALIBRATED_LEVEL1_MINUTES`. Toată producția se înmulțește cu `PACE = CALIBRATED_LEVEL1_MINUTES / LEVEL1_TARGET_MINUTES`.

| | Minutul |
|---|---:|
| Solar Smelter | 0:45 |
| Ion Refinery | 1:55 |
| Plasma Reactor | 3:45 |
| Graviton Tower | 6:15 |
| Quantum Matrix | 9:40 |
| Stellar Heart | 13:33 |
| Singularity Gate | 20:38 |
| Antena | 26:09 |
| **Nivelul 1 complet** (orașul, harta zonei și ultimul meteorit, 8.75ac/s) | **27:28** |
| Nivelul 2 | +14:19 |
| Nivelul 3 | +13:33 |
| Nivelul 4 | +21:44 |
| Nivelul 5 | +25:39 |
| Nivelul 6 | +28:00 |
| Nivelul 7 | +29:15 |
| Nivelul 8 | +30:49 |
| Nivelul 9 | +32:57 |
| Nivelul 10 | +33:35 |
| Nivelul 11 | +34:12 |
| Nivelul 12 | +32:19 |
| Nivelul 13 | +29:53 |
| Nivelul 14 | +30:18 |
| Nivelul 15 | +30:00 |
| Nivelul 16 | +32:51 |
| Nivelul 17 | +34:39 |
| Nivelul 18 | +35:00 |
| **Total** | **516:31** |

- În primele 5 minute, între două cumpărări sunt cel mult 30 de secunde.
- Jucătorul optim lasă Antena și meteoriții la final, când upgrade-urile nu mai merită. Un jucător obișnuit îi cumpără pe parcurs, deci termină ceva mai târziu.
- După aproximativ o oră, toate clădirile ajung la maxim. Sectoarele 4 și 5 înseamnă mai ales meteoriți, cu ×2 la fiecare sector.
- Star Map cere cam un sfert din cât costă Antena și meteoriții unui sector, iar orașul cam o cincime. Bonusurile lor întorc banii: prețurile sectoarelor 2–18 sunt gândite pentru un jucător care le cumpără pe parcurs. Fără oraș, sectorul 10 s-ar termina abia după 1.330 de minute, în loc de 257. Orașele vechi rămân însă ieftine față de venitul de mai târziu, deci cine le-a sărit recuperează repede.
- Din sectorul 6, creșterea vine din Genesis Engine: segmentele înmulțesc producția, iar avanposturile sunt locul nou în care merg banii.
- Din sectorul 12, creșterea vine din Copacul-lume, iar banii merg în antrenamentul agenților.

### Cu agenți

A doua simulare joacă relaxat: jucătorul se uită la joc din când în când, angajează agenți, deblochează fabricile, cumpără perkurile care merită, Antena și meteoriții. Nivelurile le cumpără agenții.

| | Jucător optim | Relaxat, cu agenți |
|---|---:|---:|
| Nivelul 1 complet | 27:28 | 30:50 |
| Nivelul 2 | 41:47 | 43:10 |
| Nivelul 3 | 55:20 | 57:00 |
| Nivelul 4 | 77:04 | 78:50 |
| Nivelul 5 | 102:43 | 104:30 |
| Nivelul 6 | 130:43 | 132:40 |
| Nivelul 11 | 291:31 | 295:00 |
| Nivelul 18 | 516:31 | 583:00 |

Agenții nu fac jocul mai scurt: îl fac mai puțin obositor. Nivelul 1 cere aproximativ 180 de atingeri.

## Stil vizual

Partea de noapte a unui asteroid, pe ecran vertical. Fiecare unitate are o lumină a ei.

| Rol | Culoare |
|---|---|
| Spațiu (fundal) | `#06070D` |
| Panouri (coca) | `#0C1222`, `#131B31`, `#1C2642` |
| Contururi (oțel) | `#283453`, `#3B4A73` |
| Text | `#E9EEFB`, secundar `#A8B3D0` |
| Stellar Energy (chihlimbar) | `#FFB547`, `#FFD27A` |
| Acțiunea principală (albastru ionic) | `#2A5FF5` |
| Cardul (mov închis) | `#271B47`, text `#F2EDFF` |
| Butonul de cumpărare din card (turcoaz închis) | `#0F5F59` |
| Stele | `#F5B400` |
| Punctul roșu | `#FF3B4E` |
| Meteoriții | `#FF9A3C` |
| Portalul | `#8F7BFF` |

- **Litere:** Chakra Petch (găzduit local) pentru cifre, titluri și butoane; fontul sistemului pentru restul.
- **Iconițe:** desenate în SVG, cu același contur (fără emoji).
- **Clădirile:**
  - în scenă, modele 3D low-poly din `src/scene/models.ts` (sectorul 1, nucleul și Antena) și `src/scene/factories/` (celelalte sectoare);
  - în meniuri, ilustrațiile din `src/assets/factories/`: SVG pentru sectorul 1, poze ale modelelor pentru celelalte;
  - fiecare sector are materialele lui: metal vechi, gheață, fier ruginit, obsidian cu rubin, aur cu fildeș, jucării pastel, ceasuri de nisip, instrumente muzicale, curcubeu, marmură cu aur, ametist cu perlă, liane, corali, ciuperci, papură, miere, mătase, lemn cu sevă;
  - primele sunt metalice și rudimentare, ultimele eterice și luminoase.

## Mai târziu

- Modelele 3D și texturile finale (prompturile sunt în [`docs/art/prompts-3d.md`](art/prompts-3d.md)).
- Celelalte sezoane: hărți, o mecanică nouă în fiecare și minijocuri (propunerea e în [`docs/SEASONS.md`](SEASONS.md)).
- Sunete și boost-uri temporare.
