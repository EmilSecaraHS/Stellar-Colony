# Nivelurile: planete, hărți, fundaluri și fabrici

Fiecare sector (nivel) are harta lui: solul, formațiunile de pe sol, lumina, cerul, planeta și fabricile. Așezarea clădirilor e aceeași peste tot, ca jucătorul să nu o ia de la capăt.

Hărțile și modelele sunt desenate din cod. Culorile și mărimile se schimbă în [`src/scene/sectors.ts`](../../src/scene/sectors.ts), iar modelele fabricilor în [`src/scene/factories/`](../../src/scene/factories/).

| | Sector | Planeta | Solul | Pe sol | Cerul | Lumina |
|---|---|---|---|---|---|---|
| ![1](levels/sector-1.jpg) | **1 · Abandoned Asteroid** | **Azura**, gigantă albastră cu nori învolburați, și o lună gri | Rocă rece, gri-violet, cu praf | Epave: grinzi rupte ale vechii colonii | Nebuloasă violet și albastră, mulți bolovani în derivă | Caldă, pe umbre violet |
| ![2](levels/sector-2.jpg) | **2 · Frost Belt** | **Glacia**, gigantă de gheață cu inele și calote albe | Rocă albastră cu chiciură; gheață pe fundul craterelor | Cristale de gheață care luminează slab | Aurore turcoaz și o centură de gheață sclipitoare | Rece, aproape albă |
| ![3](levels/sector-3.jpg) | **3 · Iron Moon** | **Ferrum**, gigantă ruginie care umple orizontul: colonia stă pe luna ei | Oțel gri, cu pete de rugină | Plăci de fier, unele ruginite | Negru, cu praf cafeniu | Puternică, portocalie |
| ![4](levels/sector-4.jpg) | **4 · Crimson Nebula** | **Ignis**, lume neagră cu crăpături de lavă; în spate, un soare portocaliu | Rocă purpurie, cu crăpături aprinse | Cristale purpurii | Nebuloasă roșie, de jur împrejur | Roșiatică |
| ![5](levels/sector-5.jpg) | **5 · Galactic Rim** | **Aurelia**, gigantă aurie cu inele late, și o lună mică | Ocru, cu filoane de aur | Cristale de aur | Galaxia în spirală, văzută din afară, și o bandă deasă de stele | Aurie |

## Fabricile și agenții

| Sector | Materiale | Agenții poartă |
|---|---|---|
| 1 · Abandoned Asteroid | oțel gri, piatră | cască de șantier |
| 2 · Frost Belt | carcase albe, oțel albăstrui, gheață | căciulă portocalie cu urechi |
| 3 · Iron Moon | tablă groasă, rugină, alamă | roată dințată și cheie |
| 4 · Crimson Nebula | obsidian, cupru, sticlă rubinie, foc | coarne |
| 5 · Galactic Rim | fildeș, aur, albastru de noapte | coroană și aripioare |

Numele fabricilor sunt în [`docs/DESIGN.md`](../DESIGN.md) („Fabricile fiecărui sector”).

## Reguli

- Nicio clădire nu e mai înaltă decât nucleul (2,08 unități), ca să rămână sub cameră. Etichetele și zonele de atingere urmează înălțimea fiecăreia.
- Fiecare fabrică își păstrează lumina în toate sectoarele: a treia, de exemplu, e mereu turcoaz.

- Planeta mare se vede întreagă în privirea de la pornire, pe un ecran de telefon, deasupra orizontului (testat în `sectors.test.ts`). Excepția e Ferrum, care răsare intenționat de după orizont.
- La rotirea hărții, cerul are nori de jur împrejur, iar în partea opusă planetei mari stă una mică.
- Formațiunile nu acoperă clădirile, culoarul conductelor, portalul sau locurile meteoriților.
- Crăpăturile și filoanele ocolesc colonia, ca parcelele și conductele să rămână ușor de citit.
- Portocaliul cu inel și rază de lumină înseamnă mereu meteorit: cristalele din sectorul 4 sunt purpurii, nu portocalii.

## Pe telefon

Texturile cerului se calculează în fundal, câteva milisecunde pe cadru (`src/scene/jobs.ts`). Până sunt gata, planeta are o singură culoare, iar norii lipsesc. Planetele, solul și clădirile sectorului următor se pregătesc după construirea Antenei, ca trecerea prin portal să nu aștepte.
