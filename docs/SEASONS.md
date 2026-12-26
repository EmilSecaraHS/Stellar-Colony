# Sezoanele

Sezoanele *The Way Out*, *Heart of Creation* și *Living Worlds* sunt în joc. Celelalte sunt propuneri, de discutat.

| Sezon | Ideea | Hărțile (culoarea principală) | Mecanica nouă | Finalul |
|---|---|---|---|---|
| **1 · The Way Out** (gata) | Colonia fuge de pe asteroidul părăsit până la marginea galaxiei | Abandoned Asteroid (gri), Frost Belt (albastru), Iron Moon (ruginiu), Crimson Nebula (roșu), Galactic Rim (auriu) | Fabrici, Antenă, meteoriți, agenți | Eternity Gate, la marginea galaxiei |
| **2 · Heart of Creation** (gata) | Locul unde se nasc stelele | Star Nursery (pastel), Time Ruins (nisipiu), Song Halls (indigo), Prism Heaven (curcubeu), The First Light (alb și auriu), Violet Abyss (mov) | **Megastructura:** toate hărțile dinainte lucrează împreună la o singură construcție uriașă | Colonia aprinde o stea nouă, lângă gaura neagră |
| **3 · Living Worlds** (gata) | Planete vii: fabricile sunt crescute, nu construite | Jungle Moon (verde), Coral Deep (corai și albastru), Mushroom Hollow (portocaliu), Firefly Marsh (verde-albastru), Pollen Storm (galben), Butterfly Vale (turcoaz și roz), The Great Tree (verde-auriu) | **Specializarea agenților:** fiecare primește un talent (Sap, producție, noroc) și urcă în nivel | Copacul-lume înflorește |
| **Beyond the Horizon** | De partea cealaltă a găurii negre, legile fizicii sunt pe dos | Mirror Sea (argintiu), Neon Rift (roz neon), Glass Desert (turcoaz), Shadow Garden (negru și verde acid), White Silence (alb) | **Collapse:** strângi colonia într-un punct și o iei de la nivelul 1 cu Dark Matter, un bonus permanent | O colonie identică, venită din viitor |
| **The Machine Empire** | O civilizație de roboți, la care agenții tăi se simt acasă | Circuit City (cian), Rust Market (cupru), Laser Foundry (verde laser), Cloud Server (alb-albastru), The Mainframe (roșu și negru) | **Contracte:** livrezi energie la timp unor orașe și primești piese rare pentru fabrici | Împăratul-mașină cere o ultimă livrare |

## De ce are nevoie fiecare sezon de o mecanică nouă

În simulare, din minutul 63 toate clădirile sunt la nivelul 200 și perkurile sunt cumpărate. Sectoarele 4 și 5 înseamnă deja mai ales așteptare pentru meteoriți. Dacă un sezon ar aduce doar hărți noi, jucătorul nu ar mai avea ce îmbunătăți. De aceea sezonul 2 aduce Genesis Engine, sezonul 3 aduce Copacul-lume și talentele agenților, iar fiecare sezon nou vine cu ceva al lui de crescut.

Peste toate sezoanele, **Star Map** e locul unde energia are mereu ce cumpăra: fiecare hartă nouă aduce o zonă cu șase locuri de descoperit. La fel, fiecare hartă are **orașul** ei în spatele coloniei, de deblocat bucată cu bucată. Un sezon nou are nevoie deci și de locurile lui, în `src/data/places.ts`, și de orașele lui, în `src/data/cities.ts` și `src/scene/city/`.

## Minijocuri

Idei legate de ce există deja pe hartă; se aleg după capturile de referință. Fiecare durează 20–40 de secunde și dă un bonus scurt sau piese, ca să nu fie obligatoriu.

| Minijoc | Ce faci | Unde pornește |
|---|---|---|
| Meteor Catch | Prinzi meteoriții care cad, eviți bombele | la un meteorit |
| Geode Crack | Lovești geoda exact când linia e în zona verde | la o fabrică |
| Pipe Rush | Rotești conductele ca energia să ajungă la nucleu | la nucleu |
| Echo Notes | Repeți șirul de lumini și sunete al clădirilor | la Antenă |
| Warp Run | Ferești nava de stânci, în tunelul portalului | la trecerea prin portal |

## Ordinea de lucru propusă

1. Primul minijoc, în sezonul 1, ca să vedem dacă formula e distractivă.
2. *Beyond the Horizon*: Collapse și Dark Matter, cu ritmul verificat în simulare, apoi hărțile.
