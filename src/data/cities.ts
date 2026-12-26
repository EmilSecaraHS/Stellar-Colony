// Orașele: în spatele fiecărei colonii stă un oraș stins, pe un deal. Jucătorul îl aprinde bucată cu bucată, cu
// Stellar Energy. Regulile sunt în src/game/city.ts, valorile în balance.ts, iar modelele 3D în src/scene/city/.

export interface City {
  name: string;
  /**
   * Cartierele, în ordinea locurilor de pe deal: cinci jos, spre colonie, patru la mijloc, două sus.
   * Al doisprezecelea loc, în vârf, e al monumentului.
   */
  districts: readonly string[];
  /** Monumentul se aprinde ultimul, după toate cartierele. */
  landmark: { name: string; lore: string };
}

const city = (name: string, districts: readonly string[], landmark: string, lore: string): City => ({ name, districts, landmark: { name: landmark, lore } });

/** Câte un oraș pentru fiecare sector, în ordinea lor. */
export const CITIES: readonly City[] = [
  // 1 · Abandoned Asteroid
  city(
    'Haven',
    ['Dock Street', 'Hatch Market', 'Pilot Row', 'Crate Yard', 'Water Works', 'Greenhouse Lane', 'Engineers Block', 'Old Crew Quarters', 'School Deck', 'Comms Tower', 'Oxygen Tower'],
    'The Beacon',
    'The first settlers left it dark. Now ships can see from far away that somebody is home.',
  ),
  // 2 · Frost Belt
  city(
    'Frosthold',
    ['Igloo Row', 'Skaters Square', 'Lantern Bridge', 'Seal Market', 'Cocoa Corner', 'Snowglass Works', 'Thaw Baths', 'Sledge Station', 'Fur Hall', 'Icicle Tower', 'North Spire'],
    'Aurora Cathedral',
    'When every window is lit, the aurora comes down to look at its own reflection.',
  ),
  // 3 · Iron Moon
  city(
    'Rivet City',
    ['Hammer Lane', 'Bolt Bazaar', 'Welders Row', 'Scrap Square', 'Tin Terrace', 'Boiler House', 'Gear Works', 'Union Hall', 'Rail Depot', 'Smoke Tower', 'Crane Tower'],
    'The Iron Giant',
    'It was built to hold up the sky. Now that its eyes are on, it waves at the children.',
  ),
  // 4 · Crimson Nebula
  city(
    'Emberfall',
    ['Cinder Gate', 'Ruby Market', 'Torch Alley', 'Glassblowers Row', 'Spark Square', 'Lava Baths', 'Dancers Court', 'Pepper Mill', 'Red Archive', 'Flint Tower', 'Ash Tower'],
    'The Phoenix',
    'It has burned down nine times. Nobody here is worried about the tenth.',
  ),
  // 5 · Galactic Rim
  city(
    'Goldport',
    ['Coin Quay', 'Captains Row', 'Spice Market', 'Mapmakers Lane', 'Lucky Corner', 'Grand Bank', 'Opera Steps', 'Star Exchange', 'Velvet Hotel', 'Sundown Tower', 'Horizon Tower'],
    'The Crown Palace',
    'No king ever lived in it. The door has been open to everyone since the lights came on.',
  ),
  // 6 · Star Nursery
  city(
    'Lullaby',
    ['Pillow Lane', 'Button Shop', 'Crayon Corner', 'Teddy Row', 'Milk Bar', 'Block Yard', 'Kite School', 'Bubble Baths', 'Story House', 'Rocket Tower', 'Balloon Tower'],
    'The Star Carousel',
    'Every newborn star gets one free ride before it goes up into the sky.',
  ),
  // 7 · Time Ruins
  city(
    'Evertime',
    ['Sandal Street', 'Sundial Square', 'Potters Row', 'Palm Court', 'Yesterday Market', 'Scroll House', 'Old Baths', 'Calendar Hall', 'Archway Inn', 'Dawn Obelisk', 'Dusk Obelisk'],
    'The Grand Clock',
    'It stopped when the last person left. It started again when you turned on the light.',
  ),
  // 8 · Song Halls
  city(
    'Chorus',
    ['Flute Alley', 'Drum Square', 'Whistlers Row', 'Tambourine Yard', 'Echo Corner', 'Cello House', 'Dance Hall', 'Record Shop', 'Choir School', 'Bass Tower', 'Treble Tower'],
    'The Opera of Stars',
    'On opening night, even the comets slow down to listen.',
  ),
  // 9 · Prism Heaven
  city(
    'Spectrum',
    ['Ruby Steps', 'Amber Arcade', 'Lemon Lane', 'Mint Court', 'Azure Quay', 'Mirror House', 'Dye Works', 'Kaleido Hall', 'Glass Garden', 'Indigo Tower', 'Violet Tower'],
    'The Rainbow Arch',
    'Walk under it, and for a moment your shadow is in color.',
  ),
  // 10 · The First Light
  city(
    'Halo',
    ['Dove Steps', 'Marble Market', 'Candle Row', 'Olive Court', 'Morning Square', 'Feather House', 'Choir Loft', 'Sun Baths', 'Golden Library', 'East Pillar', 'West Pillar'],
    'The Sun Temple',
    'The very first light in the universe came by once, and forgot its hat here.',
  ),
  // 11 · Violet Abyss
  city(
    'Nocturne',
    ['Midnight Lane', 'Moth Market', 'Velvet Stairs', 'Whisper Row', 'Shadow Court', 'Dream Office', 'Astronomers Inn', 'Silent Cinema', 'Amethyst Hall', 'Owl Spire', 'Raven Spire'],
    'The Eclipse Citadel',
    'It was built at the edge of the black hole, to prove that a small lamp can win.',
  ),
  // 12 · Jungle Moon
  city(
    'Canopy',
    ['Vine Street', 'Mango Market', 'Tree Frog Row', 'Hammock Court', 'Drumming Yard', 'Orchid House', 'Rope Bridge Inn', 'Toucan Post', 'Healers Hut', 'Lookout Tree', 'Monkey Tree'],
    'The Emerald Temple',
    'The jungle swallowed it whole, then decided that it looked better with the lights on.',
  ),
  // 13 · Coral Deep
  city(
    'Pearlhaven',
    ['Seashell Lane', 'Starfish Square', 'Crab Market', 'Bubble Row', 'Driftwood Quay', 'Pearl Works', 'Dolphin School', 'Tide Baths', 'Anemone Garden', 'Red Coral Tower', 'Blue Coral Tower'],
    'The Shell Palace',
    'Hold your ear to the front door. You can hear the whole city.',
  ),
  // 14 · Mushroom Hollow
  city(
    'Capshire',
    ['Button Lane', 'Snail Post', 'Acorn Market', 'Toadstool Row', 'Soup Corner', 'Spore Bakery', 'Beetle Stables', 'Moss Hall', 'Lamplighters Inn', 'Tall Cap', 'Taller Cap'],
    'The Elder Mushroom',
    'It is older than the forest. It says the secret is to stay out of the sun.',
  ),
  // 15 · Firefly Marsh
  city(
    'Lanternford',
    ['Reed Row', 'Eel Market', 'Ferry Landing', 'Stilt Street', 'Croak Corner', 'Paper Works', 'Tea House', 'Net Menders Hall', 'Moonwater Inn', 'Heron Pagoda', 'Willow Pagoda'],
    'The Thousand Lanterns',
    'There is one lantern for each traveler. Yours was hung before you arrived.',
  ),
  // 16 · Pollen Storm
  city(
    'Combton',
    ['Nectar Street', 'Clover Market', 'Waxmakers Row', 'Bumble Square', 'Honey Bar', 'Pollen Mill', 'Dancers Hive', 'Smokers Lodge', 'Larder Hall', 'Drone Tower', 'Worker Tower'],
    "The Queen's Hive",
    'The queen signs every letter with a drop of honey. The mail is very sticky.',
  ),
  // 17 · Butterfly Vale
  city(
    'Silkwing',
    ['Petal Path', 'Ribbon Market', 'Caterpillar Row', 'Dewdrop Square', 'Tulip Court', 'Silk Works', 'Dye Garden', 'Sleepers House', 'Mirror Pond', 'Pink Chrysalis', 'Blue Chrysalis'],
    'The Winged Pavilion',
    'It opens its wings each morning. One day, they say, it will fly.',
  ),
  // 18 · The Great Tree
  city(
    'Rootholm',
    ['Acorn Lane', 'Squirrel Market', 'Bark Street', 'Clover Square', 'Honeydew Bar', 'Leaf Library', 'Woodcarvers Hall', 'Ladybug Post', 'Old Ring House', 'Robin Tower', 'Owl Tower'],
    'The Lantern Oak',
    'The Great Tree dropped one acorn on this hill. The city grew around it, and never let it go dark.',
  ),
];
