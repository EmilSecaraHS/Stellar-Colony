# Ilustrațiile fabricilor: prompturi pentru un generator de imagini

Jocul are deja câte o ilustrație SVG, desenată în cod, pentru fiecare clădire, în `src/assets/factories/` (`f1.svg` … `f8.svg`, `core.svg`). Prompturile de mai jos sunt pentru grafica finală, dacă vrei imagini generate. Promptul e în engleză, pentru că generatoarele răspund mai bine așa.

## Format

| Placă | Fabrici | Raport | Mărime recomandată |
|---|---|---|---|
| pătrată | 1–4 | 1:1 | 1024 × 1024 |
| verticală | 5–8 și nucleul | 8:11 | 1024 × 1408 |

Plăcile au trei mărimi (preset A, B și C din `src/data/config.ts`), dar același raport, deci o singură imagine pe clădire ajunge. Pune subiectul în centru, cu sol vizibil jos și aer deasupra. Colțurile se rotunjesc în joc, așa că nu pune nimic important în colțuri.

Imaginile generate se pun în `src/assets/factories/`, cu numele de acum (de exemplu `f3.png` în loc de `f3.svg`). Importurile se schimbă în `src/ui/factories.ts`.

## Stilul comun (se adaugă la fiecare prompt)

> Clean sci-fi game art, a single building on a small dark rock platform, three-quarter view from slightly above, deep navy night sky with a few faint stars, saturated colors on a dark background, one strong characteristic light color, soft glow, crisp readable silhouette at small size, no text, no logos, no people, no UI, no frame.

## Evoluția

Primele fabrici sunt rudimentare și metalice: fier, piatră, nituri, lumină de foc. Ultimele sunt eterice și luminoase: forme plutitoare, sticlă, lumină pură. Fiecare imagine trebuie să pară un pas mai avansat decât cea dinainte.

## Prompturile

Numele sunt din setul 1. Imaginile se potrivesc și celorlalte seturi, fiindcă urmează aceeași poveste, de la rocă la stele.

**1. Rock Forge** (pătrată, lumină portocalie de jar)
> A crude domed furnace built from rough asteroid stone and riveted iron bands, an open arched furnace mouth glowing white-hot orange, a short iron chimney with a puff of dark smoke, a small pile of broken rock beside it, ember sparks in the air, heavy and primitive.

**2. Solar Smelter** (pătrată, lumină aurie)
> A small metal smelter with three angled blue-glass solar mirror panels on thin struts, focusing converging golden sunbeams down into a crucible of molten gold alloy, sturdy industrial base, warm gold light.

**3. Ion Refinery** (pătrată, lumină cyan)
> An industrial refinery with two polished steel tanks and a tall central fractionation column wrapped in glowing cyan ion coil rings, connecting pipes, small cyan indicator lights, cleaner and more engineered than a forge.

**4. Plasma Reactor** (pătrată, lumină magenta)
> A smooth white-and-steel reactor dome with a bright magenta plasma core visible through a round top window, a glowing pink plasma torus ring circling the dome, thin plasma arcs rising above it, sleek and powerful.

**5. Graviton Tower** (verticală, lumină violet)
> A tall slender tapered spire rising from a small platform, three glowing violet rings floating around it at different heights, small rock fragments levitating nearby, a bright light at the tip, quiet and futuristic.

**6. Quantum Matrix** (verticală, lumină verde)
> A large translucent wireframe cube hovering above a pedestal, glowing green edges and faint glass faces, a smaller solid cube spinning inside, tiny cubes floating around like qubits, a soft green beam from the pedestal, almost weightless.

**7. Stellar Heart** (verticală, lumină alb-aurie)
> A miniature captive star, a radiant white-gold sphere with a soft amber corona and light rays, held inside a thin gyroscope cage of two crossed rings on a slender pylon, the whole image bathed in warm light, ethereal.

**8. Singularity Gate** (verticală, lumină albastru eteric)
> A tall luminous ring gate standing on two thin supports, its rim glowing blue-white, a dark swirling event horizon inside with spiral light arcs being pulled in, a thin bright accretion band crossing it, particles drifting toward the center, the most otherworldly building of all.

**Nucleul (Colony Core)** (verticală, lumină chihlimbarie, accente turcoaz)
> A sturdy central colony tower of steel plates with a tall vertical window showing a glowing amber energy core, four collector fins at its base with small teal lights, a dish antenna and a beacon light on top, it gathers energy from the whole colony.
