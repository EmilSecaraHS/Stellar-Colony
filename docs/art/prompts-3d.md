# Scena 3D: prompturi pentru modele, sol și fundal

Jocul are acum o scenă 3D (Three.js). Clădirile, meteoriții și portalul sunt **placeholdere low-poly** construite în cod, în [`src/scene/models.ts`](../../src/scene/models.ts) și [`src/scene/effects.ts`](../../src/scene/effects.ts). Au deja mărimile și pozițiile finale. Solul, parcelele și cerul sunt texturi desenate în cod, în [`src/scene/textures.ts`](../../src/scene/textures.ts).

Prompturile de mai jos sunt pentru grafica finală, făcută cu un generator de modele 3D (text-to-3D) sau de imagini. Sunt în engleză, pentru că generatoarele răspund mai bine așa. Ilustrațiile 2D ale clădirilor (iconițele din meniuri) au prompturile lor în [`prompts.md`](prompts.md).

## Cum se pun în joc

- **Format:** glTF binar (`.glb`), cu texturile incluse. Se pun în `src/assets/models/` și se încarcă cu `GLTFLoader` în locul funcției din `models.ts`.
- **Unități:** 1 unitate de scenă = 100 px de pe harta plană. O parcelă pătrată are 1,28 × 1,28, una verticală 1,28 × 1,76. Clădirea stă în mijlocul parcelei.
- **Orientare:** axa Y în sus, fața clădirii spre +Z, baza pe Y = 0, centrată în origine.
- **Buget pe telefon:** cel mult 3.000 de triunghiuri pe clădire și o textură de 1024 × 1024 (512 pentru varianta de departe). Fără lumini proprii: părțile luminoase sunt emisive.
- **Două niveluri de detaliu (LOD):** modelul întreg și o variantă simplă de cel mult 300 de triunghiuri, pentru când camera e departe.

## Stilul comun (se adaugă la fiecare prompt de model)

> Stylized low-poly sci-fi game asset, clean hard-surface shapes, flat-shaded facets, readable silhouette from a high three-quarter view, dark brushed titanium and basalt materials, one strong emissive accent color, subtle wear, game-ready topology, centered on the origin, base flat on the ground, no ground plane, no text, no logos, no characters.

## Clădirile

Numele sunt din setul 1. Fiecare are lumina ei, aceeași ca în joc.

| # | Clădire | Mărime (L × Î × A) | Lumina |
|---|---|---|---|
| 1 | Rock Forge | 1,0 × 0,9 × 1,0 | portocaliu jar `#FF7A3D` |
| 2 | Solar Smelter | 1,0 × 1,0 × 1,0 | auriu `#FFC53D` |
| 3 | Ion Refinery | 1,0 × 1,1 × 1,0 | cyan `#2FE0FF` |
| 4 | Plasma Reactor | 1,0 × 0,7 × 1,0 | magenta `#FF5CC0` |
| 5 | Graviton Tower | 1,0 × 2,0 × 1,0 | violet `#A984FF` |
| 6 | Quantum Matrix | 1,0 × 1,3 × 1,0 | verde `#33F29A` |
| 7 | Stellar Heart | 1,0 × 1,45 × 1,0 | alb-auriu `#FFE08A` |
| 8 | Singularity Gate | 1,0 × 1,45 × 0,5 | albastru `#8FBAFF` |
| — | Colony Core | 1,1 × 2,1 × 1,1 | chihlimbar `#FFB547` |
| — | Deep-Space Antenna | 1,0 × 1,75 × 1,0 | alb-argintiu `#DFE9FF`, lumină roșie de semnal |

**1. Rock Forge**
> A crude domed furnace built from rough asteroid stone, bound with two riveted iron bands, an arched furnace mouth on the front glowing white-hot orange, a short iron chimney at the back, a few broken rocks at its base, heavy and primitive.

**2. Solar Smelter**
> A square steel base with a small crucible in the middle filled with glowing molten gold, three angled blue-glass mirror panels on thin struts around it, all tilted toward the crucible, a faint cone of golden light above the crucible.

**3. Ion Refinery**
> Two short polished steel tanks with domed tops flanking a tall white fractionation column, the column wrapped by three floating cyan ion rings, thin connecting pipes, small cyan indicator lights, cleaner and more engineered than a forge.

**4. Plasma Reactor**
> A smooth white ceramic dome on a dark circular base, a bright magenta plasma core sphere visible on top of the dome, a thin glowing pink plasma torus ring orbiting the dome at a slight tilt, sleek and powerful.

**5. Graviton Tower**
> A tall tapered tower of dark violet-tinted metal on a square plinth, three glowing violet rings floating around it at different heights without touching it, a glowing octahedral crystal at the tip, elegant and slightly unreal.

**6. Quantum Matrix**
> A hexagonal pedestal holding a tilted wireframe cube lattice made of thin steel beams, a glowing green solid cube suspended inside the lattice, faint green light along the beams, abstract and mathematical.

**7. Stellar Heart**
> A small captive star, a glowing white-gold faceted sphere, held above a tapered pedestal inside a cage of three gold rings set at different angles, thin struts from the pedestal to the rings, radiant and precious.

**8. Singularity Gate**
> A standing circular gate ring of white metal held between two steel pylons on a low rectangular base, the inside of the ring filled with a swirling blue event-horizon disk, ethereal and ominous, the most advanced structure of the colony.

**Colony Core**
> A tall cylindrical energy silo on a wide stepped base, a vertical glass section in the middle showing a column of glowing amber energy, four collector fins around the hull, a conical cap with a small amber beacon on top, the heart of the colony.

**Deep-Space Antenna**
> A slim lattice mast on a concrete block, a white parabolic dish at the top tilted toward the sky with a feed horn on an arm, a small blinking red beacon at the mast head, functional and precise.

## Meteoriții și portalul

**Meteorit** (diametru aproximativ 1,0; câte unul pe fiecare loc de pe hartă)
> A jagged dark asteroid rock fragment, half embedded in the ground, glowing orange-hot cracks and veins of stellar ore across its surface, small debris around it, heavy and valuable.

**Portalul spre sectorul următor** (inel cu diametrul de 2,2 pe o bază de 2,4)
> A large standing ring portal on a circular base with two side pylons, the ring made of polished white metal with violet emissive seams, the inside filled with a swirling white-blue-violet vortex, a soft beam of violet light rising from the base, awe-inspiring.

## Solul asteroidului

Textura se întinde peste harta plană din jurul coloniei (32 × 32 unități), deci trebuie să fie fără cusături vizibile și văzută de sus.

**Prompt de textură** (2048 × 2048, fără umbre aruncate, lumină uniformă)
> Seamless top-down texture of cold asteroid ground, dark violet-grey basalt rock with fine grain and dust, scattered small impact craters with slightly raised rims, loose pebbles and gravel, subtle lighter dust patches, no plants, no water, no man-made objects, even flat lighting, physically based albedo.

**Hărți suplimentare:** o hartă normală din aceeași imagine (pentru relieful craterelor) și o variantă de culoare pentru fiecare sector:

| Sector | Nume | Tonuri |
|---|---|---|
| 1 | Abandoned Asteroid | violet-gri rece |
| 2 | Frost Belt | albastru-gheață, cu brumă în cratere |
| 3 | Iron Moon | oțel gri, cu pete de rugină |
| 4 | Crimson Nebula | roșu-vișiniu închis |
| 5 | Galactic Rim | ocru-auriu stins |

## Fundalul

**Cerul înstelat** (panoramă echirectangulară 4096 × 2048, pentru o sferă de cer)
> Deep space panorama, near-black navy background, dense field of small stars with a few brighter blue-white and warm stars, a faint violet and blue nebula band across one side, no planets, no galaxies in front, seamless equirectangular projection.

**Planeta îndepărtată** (textură 2048 × 1024 pentru o sferă)
> Equirectangular texture of a distant blue gas giant, soft horizontal cloud bands in pale blue and deep navy, a faint storm vortex, no rings, seamless.

**Nebuloasa** (imagine 1024 × 1024 cu transparență, pentru un sprite)
> Soft translucent nebula cloud in violet, blue and magenta, wispy edges fading to full transparency, glowing core, no stars, PNG with alpha.
