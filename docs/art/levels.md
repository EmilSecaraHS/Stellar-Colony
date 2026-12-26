# Nivelurile: planete, hărți, fundaluri și fabrici

Fiecare sector (nivel) are harta lui: solul, formațiunile de pe sol, lumina, cerul, planeta și fabricile. Așezarea clădirilor e aceeași peste tot, ca jucătorul să nu o ia de la capăt.

Hărțile și modelele sunt desenate din cod. Culorile și mărimile se schimbă în [`src/scene/sectors.ts`](../../src/scene/sectors.ts), modelele fabricilor în [`src/scene/factories/`](../../src/scene/factories/), iar fundalul viu în [`src/scene/scenery/`](../../src/scene/scenery/).

| | Sector | Planeta | Solul | Pe sol | Cerul | Lumina |
|---|---|---|---|---|---|---|
| ![1](levels/sector-1.jpg) | **1 · Abandoned Asteroid** | **Azura**, gigantă albastră cu nori învolburați, și o lună gri | Rocă rece, gri-violet, cu praf | Epave: grinzi rupte ale vechii colonii | Nebuloasă violet și albastră, mulți bolovani în derivă | Caldă, pe umbre violet |
| ![2](levels/sector-2.jpg) | **2 · Frost Belt** | **Glacia**, gigantă de gheață cu inele și calote albe | Rocă albastră cu chiciură; gheață pe fundul craterelor | Cristale de gheață care luminează slab | Aurore turcoaz și o centură de gheață sclipitoare | Rece, aproape albă |
| ![3](levels/sector-3.jpg) | **3 · Iron Moon** | **Ferrum**, gigantă ruginie care umple orizontul: colonia stă pe luna ei | Oțel gri, cu pete de rugină | Plăci de fier, unele ruginite | Negru, cu praf cafeniu | Puternică, portocalie |
| ![4](levels/sector-4.jpg) | **4 · Crimson Nebula** | **Ignis**, lume neagră cu crăpături de lavă; în spate, un soare portocaliu | Rocă purpurie, cu crăpături aprinse | Cristale purpurii | Nebuloasă roșie, de jur împrejur | Roșiatică |
| ![5](levels/sector-5.jpg) | **5 · Galactic Rim** | **Aurelia**, gigantă aurie cu inele late, și o lună mică | Ocru, cu filoane de aur | Cristale de aur | Galaxia în spirală, văzută din afară, și o bandă deasă de stele | Aurie |
| ![6](levels/sector-6.jpg) | **6 · Star Nursery** | **Lulla**, gigantă pastel cu inele late | Praf roz, cu pete de mentă și cratere deschise la culoare | Norișori pufoși, în patru culori | Nori roz, albaștri și lila | Moale, crem |
| ![7](levels/sector-7.jpg) | **7 · Time Ruins** | **Chronos**, gigantă ocru cu multe inele subțiri | Nisip, cu crăpături turcoaz | Coloane rupte | Cer verde-petrol, cu praf auriu | Aurie, de după-amiază |
| ![8](levels/sector-8.jpg) | **8 · Song Halls** | **Harmonia**, gigantă indigo cu inele argintii | Rocă indigo, cu fire de lumină | Tuburi de orgă | Unde albastre și violete | Rece, argintie |
| ![9](levels/sector-9.jpg) | **9 · Prism Heaven** | **Iris**, gigantă în culorile curcubeului | Praf alb-liliachiu, cu fire roz și albastre | Prisme de toate culorile | Aurore în culorile curcubeului, de jur împrejur | Albă |
| ![10](levels/sector-10.jpg) | **10 · The First Light** | **Aurea**, gigantă albă și aurie | Nisip deschis, cu filoane de aur aprins | Obeliscuri albe și aurii | Lumină aurie, de jur împrejur | Caldă, de răsărit |
| ![11](levels/sector-11.jpg) | **11 · Violet Abyss** | **Amethys**, gigantă violetă cu o furtună roz; lângă ea, o gaură neagră cu un disc aprins | Rocă mov, cu crăpături de lumină violetă | Coloane de ametist | Nebuloasă mov și magenta, de jur împrejur | Violet, cu soare roz-pal |
| ![12](levels/sector-12.jpg) | **12 · Jungle Moon** | **Viridia**, gigantă verde cu benzi de nori | Mușchi verde, cu pete de lumină | Ferigi mari | Aurore verzi, de jur împrejur | Caldă, printre frunze |
| ![13](levels/sector-13.jpg) | **13 · Coral Deep** | **Nerida**, lume de ocean cu calote albe | Fund de mare albastru, cu nisip în cratere | Corali în patru culori | Valuri albastre, cu urme de corai | Rece, ca sub apă |
| ![14](levels/sector-14.jpg) | **14 · Mushroom Hollow** | **Fungara**, gigantă portocalie cu inele | Pământ cafeniu, cu fire aprinse de miceliu | Ciuperci portocalii | Nori ruginii, cu urme turcoaz | Caldă, de toamnă |
| ![15](levels/sector-15.jpg) | **15 · Firefly Marsh** | **Lampyra**, gigantă verde-turcoaz cu inele | Mâl închis, cu fire verzi de lumină | Papură | Ceață verde-albastră și licurici | Slabă, de seară |
| ![16](levels/sector-16.jpg) | **16 · Pollen Storm** | **Mellifera**, gigantă în dungi, ca o albină | Praf auriu, cu pete de polen | Flori galbene | Furtună de polen, de jur împrejur | Aurie, puternică |
| ![17](levels/sector-17.jpg) | **17 · Butterfly Vale** | **Papilia**, gigantă turcoaz și roz cu inele | Iarbă turcoaz, cu pete roz | Lalele | Aurore cian și violete | Moale, ușor roz |
| ![18](levels/sector-18.jpg) | **18 · The Great Tree** | **Arborea**, gigantă verde-aurie cu inele late | Scoarță cafenie, cu sevă aurie | Copăcei verzi-aurii | Lumină aurie în jurul Copacului-lume | Caldă, de dimineață |

## Orașele

În mijloc, la orizont, stă orașul fiecărei lumi, pe un deal cu trei terase. Pozele de mai sus îl arată întreg; în joc pornește ca o umbră cu margini luminoase și se deblochează bucată cu bucată (vezi [`docs/DESIGN.md`](../DESIGN.md#orașul-din-spatele-coloniei)). Modelele sunt în [`src/scene/city/`](../../src/scene/city/).

![Cele 18 orașe](cities.jpg)

## Fundalul viu

În fiecare sector se întâmplă altceva în jurul coloniei. Scenele de pe sol și cele de pe cer se văd de la pornire, în stânga și în dreapta planetei; celelalte apar când rotești harta.

| Sector | La orizont, pe sol | Pe cer | Trec din când în când | În aer |
|---|---|---|---|---|
| 1 · Abandoned Asteroid | un cargou prăbușit, cu farul de avarie aprins; colonia veche, cu sera spartă | stația orbitală ruptă, cu motoare care încă o împing | convoaie de marfă; stele căzătoare | praf |
| 2 · Frost Belt | o navă prinsă în gheață; gheizere | aurore de jur împrejur; aisberguri | o cometă; convoaie | ninsoare |
| 3 · Iron Moon | un excavator cu roată; o topitorie care toarnă metal | șantiere orbitale, cu o navă în construcție | trenuri de minereu; convoaie | praf ruginiu, dus de vânt |
| 4 · Crimson Nebula | un vulcan care erupe; un arc de lavă | fulgere în nebuloasă | pasărea de foc; stele căzătoare roșii | jar |
| 5 · Galactic Rim | un far care mătură cerul; observatorul de aur | o poartă stelară | flota regală; stele căzătoare | praf de aur |
| 6 · Star Nursery | leagănul-lună cu o stea nou-născută; cuburi și jucării | carusele de pătuț cât un oraș | oi din nori; stele căzătoare | praf de stele, pastel |
| 7 · Time Ruins | un ceas îngropat, care merge; o clepsidră | insule cu ruine | barca soarelui; stele căzătoare | nisip în vânt |
| 8 · Song Halls | o orgă; un gramofon; un egalizator de cristal | stele care cântă, cu unde de sunet | note în zbor; o corabie cu pânze | scântei albastre |
| 9 · Prism Heaven | prisma care desface lumina; podul-curcubeu | curcubeie peste tot cerul | păsări de hârtie; o stea-prismă | sclipiri colorate |
| 10 · The First Light | un templu cu o coloană de lumină; clopotul de aur | raze de răsărit; scara din cer | porumbei; o corabie cu aripi | pene |
| 11 · Violet Abyss | tentacule dintr-o ruptură; un monolit care plutește | materia trasă în gaura neagră; o lună spartă | corabia-fantomă; stele căzătoare roz | scântei violete, trase în sus |
| 12 · Jungle Moon | un templu în trepte, năpădit de liane; o cascadă | insule de junglă, cu cascade care se pierd în gol | papagali; o reptilă zburătoare | frunze |
| 13 · Coral Deep | o corabie scufundată; o scoică uriașă cu perla ei; alge înalte | meduze care pulsează | o balenă cu puiul ei; un banc de pești | bule |
| 14 · Mushroom Hollow | casa-ciupercă, cu fum pe horn; ciuperci care saltă în cerc | insule cu ciuperci | baloane-ciupercă; stele căzătoare | spori |
| 15 · Firefly Marsh | o colibă pe piloni; o broască uriașă care își umflă gușa | lampioane care urcă | bâtlani; libelule | licurici |
| 16 · Pollen Storm | un stup de paie, cu miere și albine; floarea-soarelui; un vârtej de polen | faguri uriași | roiuri de albine | polen, dus repede de vânt |
| 17 · Butterfly Vale | un cocon care tresare; o floare cu un fluture pe ea | fluturi uriași de lumină | nori de fluturi; stele căzătoare | petale |
| 18 · The Great Tree | o poartă de rădăcini, cu sevă și felinare; un sat într-un ciot | semințe cu puf, ca niște parașute | o corabie-frunză; păsări aurii | frunze |

- **Scenele de pe sol** stau în șase locuri, de jur împrejurul coloniei (`scenery/spots.ts`), dincolo de meteoriți. Fiecare încape într-un cerc de 1,9 unități și e înaltă de cel mult 3, ca să nu acopere planeta.
- **Trecerile** pornesc la câteva secunde după intrarea în sector și se repetă: stelele căzătoare la aproximativ 10 secunde, celelalte la 30–60. Trec mereu prin dreptul locului spre care te uiți.
- **Aerul** (ninsoare, frunze, bule, licurici) urmează camera și se stinge când te depărtezi.
- Când camera ajunge lângă o scenă de pe sol, scena se ascunde, ca să nu intri în ea.
- Nimic din fundal nu se poate atinge și nimic nu folosește inelul și raza portocalie: acelea înseamnă mereu meteorit.

## Fabricile și agenții

| Sector | Materiale | Agenții poartă |
|---|---|---|
| 1 · Abandoned Asteroid | oțel gri, piatră | cască de șantier |
| 2 · Frost Belt | carcase albe, oțel albăstrui, gheață | căciulă portocalie cu urechi |
| 3 · Iron Moon | tablă groasă, rugină, alamă | roată dințată și cheie |
| 4 · Crimson Nebula | obsidian, cupru, sticlă rubinie, foc | coarne |
| 5 · Galactic Rim | fildeș, aur, albastru de noapte | coroană și aripioare |
| 6 · Star Nursery | jucării pastel, nori | scufie de noapte |
| 7 · Time Ruins | gresie, bronz, turcoaz, cadrane | nemes de faraon |
| 8 · Song Halls | lac indigo, argint, alamă | căști |
| 9 · Prism Heaven | porțelan alb, toate culorile | corn de unicorn |
| 10 · The First Light | marmură albă, aur | aureolă și aripi |
| 11 · Violet Abyss | ametist, perlă, metal de culoarea prunei | pălărie roz de vrăjitor |
| 12 · Jungle Moon | liane, frunze uriașe, orhidee, plante carnivore | pălărie de frunze |
| 13 · Coral Deep | corali, scoici, perle, nisip alb | ochelari și tub de scufundare |
| 14 · Mushroom Hollow | ciuperci portocalii și roșii, picioare crem, turcoaz | pălărie de ciupercă |
| 15 · Firefly Marsh | papură, nuferi, lemn ud, lumini de licurici | căciulă de broască |
| 16 · Pollen Storm | miere, ceară, faguri, lemn închis | antene și aripi de albină |
| 17 · Butterfly Vale | mătase, coconi, flori, aripi | aripi de fluture |
| 18 · The Great Tree | lemn, scoarță, chihlimbar, sevă | lăstar pe cap |

Numele fabricilor sunt în [`docs/DESIGN.md`](../DESIGN.md) („Fabricile fiecărui sector”).

## Reguli

- Nicio clădire nu e mai înaltă decât nucleul (2,08 unități), ca să rămână sub cameră. Etichetele și zonele de atingere urmează înălțimea fiecăreia.
- Fiecare fabrică își păstrează lumina în toate sectoarele: a treia, de exemplu, e mereu turcoaz.

- Planeta mare se vede întreagă în privirea de la pornire, pe un ecran de telefon, deasupra orizontului (testat în `sectors.test.ts`). Excepția e Ferrum, care răsare intenționat de după orizont.
- La rotirea hărții, cerul are nori de jur împrejur, iar în partea opusă planetei mari stă una mică.
- Formațiunile nu acoperă clădirile, culoarul conductelor, portalul sau locurile meteoriților.
- Genesis Engine stă în stânga planetei mari, în toate hărțile din *Heart of Creation*, ca inelele să se vadă în privirea de la pornire. În *Living Worlds*, locul ei îl ia Copacul-lume, iar steaua aprinsă rămâne mică, mai sus.
- Dincolo de marginea texturii, solul se repetă în oglindă: de foarte departe se vede tot asteroidul, fără dungi.
- Crăpăturile și filoanele ocolesc colonia, ca parcelele și conductele să rămână ușor de citit.
- Portocaliul cu inel și rază de lumină înseamnă mereu meteorit: cristalele din sectorul 4 sunt purpurii, nu portocalii.

## Pe telefon

Texturile cerului se calculează în fundal, câteva milisecunde pe cadru (`src/scene/jobs.ts`). Până sunt gata, planeta are o singură culoare, iar norii lipsesc. Planetele, solul și clădirile sectorului următor se pregătesc după construirea Antenei, ca trecerea prin portal să nu aștepte.

Fundalul viu se construiește câte o scenă pe cadru, după restul sectorului. Piesele care nu se mișcă sunt lipite într-un singur model, deci tot fundalul adaugă cel mult câteva zeci de desenări pe cadru, iar la schimbarea sectorului se eliberează din memorie (testat în `scenery.test.ts`).
