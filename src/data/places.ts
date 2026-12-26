// Star Map: locurile ascunse în ceață, câte șase în jurul fiecărei lumi. Le găsește Antena, cu Stellar Energy.
// Regulile sunt în src/game/starMap.ts, iar valorile în balance.ts.

/** Ce lasă un loc descoperit coloniei, pentru totdeauna; `cache` aduce pe loc producția câtorva minute. */
export type PlaceReward = 'output' | 'meteorites' | 'storage' | 'cache' | 'scan' | 'starlight' | 'sap';

/** Desenul locului pe hartă (src/ui/placeArt.tsx). */
export type PlaceArt =
  | 'wreck'
  | 'station'
  | 'beacon'
  | 'moon'
  | 'ringed'
  | 'comet'
  | 'rocks'
  | 'nebula'
  | 'crystal'
  | 'hole'
  | 'pulsar'
  | 'gate'
  | 'ruin'
  | 'garden'
  | 'whale'
  | 'satellite'
  | 'capsule'
  | 'twins';

export interface Place {
  name: string;
  art: PlaceArt;
  reward: PlaceReward;
  lore: string;
}

const place = (name: string, art: PlaceArt, reward: PlaceReward, lore: string): Place => ({ name, art, reward, lore });

/**
 * Locurile fiecărei zone, în ordinea sectoarelor, de la cel din dreapta-sus, în sensul acelor de ceasornic.
 * Fiecare zonă are două locuri cu producție și câte unul pentru meteoriți, depozit și o rezervă; al șaselea ține
 * de sezon: căutări mai ieftine în sezonul 1, Starlight în sezonul 2, Sap în sezonul 3.
 */
export const PLACES: readonly (readonly Place[])[] = [
  // 1 · Abandoned Asteroid
  [
    place('Drifting Freighter', 'wreck', 'cache', 'Its crew left in a hurry. The cargo hold is still full.'),
    place('Cradle Moon', 'moon', 'output', 'The first moon the children of the colony learn to name.'),
    place('Old Relay', 'satellite', 'storage', 'One new battery, and it remembers how to talk.'),
    place('Gravel Belt', 'rocks', 'meteorites', 'Slow rocks on a steady path. Easy to catch.'),
    place('Lonely Buoy', 'beacon', 'scan', 'It called for help for ninety years. Now it calls for us.'),
    place('Dawn Comet', 'comet', 'output', 'It passes once in a lifetime, and this time someone was awake.'),
  ],
  // 2 · Frost Belt
  [
    place('Singing Icicles', 'crystal', 'output', 'Sunlight taps them, one by one, like the keys of a piano.'),
    place('Aurora Outpost', 'station', 'scan', 'The heaters failed long ago. The telescope never did.'),
    place('Icebound Cruiser', 'wreck', 'cache', 'Frozen mid-turn, with every light still switched on.'),
    place('Snowball Moon', 'moon', 'storage', 'Nothing melts here, so nothing is ever lost.'),
    place('White Runner', 'comet', 'output', 'It drags a tail of snow longer than the whole belt.'),
    place('Hail Lane', 'rocks', 'meteorites', 'A storm of ice that always falls in the same direction.'),
  ],
  // 3 · Iron Moon
  [
    place('Rusted Shipyard', 'station', 'output', 'Nine hulls on the slipway, and not one name painted.'),
    place('Magnet Shoal', 'rocks', 'meteorites', 'Loose iron gathers here on its own. We only bring nets.'),
    place('Red Signal', 'beacon', 'scan', 'Three short, three long. The rest of the code is ours to find.'),
    place('Anvil Moon', 'moon', 'output', 'Struck so often that it rings when you land on it.'),
    place('Bolt Vault', 'capsule', 'cache', 'A million spare parts, sorted by someone very patient.'),
    place('Idle Dreadnought', 'wreck', 'storage', 'No war left to fight, and so much room inside.'),
  ],
  // 4 · Crimson Nebula
  [
    place('Ember Twins', 'twins', 'output', 'Two stars that keep each other warm.'),
    place('Lost Pilgrim', 'wreck', 'cache', 'It flew into the red cloud to see what was behind it.'),
    place('Scarlet Veil', 'nebula', 'storage', 'Fold it once, and a whole harvest fits inside.'),
    place('Cinder Track', 'rocks', 'meteorites', 'Every rock here is still warm to the touch.'),
    place('Heartbeat', 'pulsar', 'output', 'One flash each second, for longer than there have been clocks.'),
    place('Smoke Lantern', 'beacon', 'scan', 'Someone lit it so that others would not turn back.'),
  ],
  // 5 · Galactic Rim
  [
    place('Last Lighthouse', 'beacon', 'scan', 'Beyond it, the old maps are only blue paint.'),
    place('Golden Ferry', 'wreck', 'cache', 'It carried coins across the rim. The river ran dry first.'),
    place('Crown Planet', 'ringed', 'output', 'Kings fought over its rings. The rings never noticed.'),
    place('Edge Station', 'station', 'storage', 'A thousand empty rooms, waiting for people like us.'),
    place('Falling Gold', 'comet', 'meteorites', 'It crumbles as it flies, and every crumb shines.'),
    place('Spiral Arch', 'gate', 'output', 'From here, the whole galaxy looks close enough to hold.'),
  ],
  // 6 · Star Nursery
  [
    place('Pillow Cloud', 'nebula', 'storage', 'Young stars sleep in it. Please speak softly.'),
    place('First Spark', 'pulsar', 'output', 'Born last week, and already very proud of it.'),
    place('Toy Box', 'capsule', 'cache', 'Whoever packed it knew exactly what a colony needs.'),
    place('Milk Moon', 'moon', 'starlight', 'It glows a little brighter whenever somebody hums.'),
    place('Rattle Rocks', 'rocks', 'meteorites', 'Shake them, and something valuable falls out.'),
    place('Baby Whale', 'whale', 'output', 'It follows our ships home and has to be sent back.'),
  ],
  // 7 · Time Ruins
  [
    place('Broken Sundial', 'ruin', 'output', 'It still shows an hour. Nobody knows of which day.'),
    place('Sand Comet', 'comet', 'meteorites', 'It arrives a minute before we see it.'),
    place('Hourglass Pair', 'twins', 'starlight', 'One star fills while the other one empties.'),
    place('Archive of Mondays', 'station', 'storage', 'Every lost Monday is kept here, neatly folded.'),
    place('Late Messenger', 'wreck', 'cache', 'The letter is a thousand years old, and it is for you.'),
    place('Yesterday Door', 'gate', 'output', 'Push it, and this morning smells of coffee again.'),
  ],
  // 8 · Song Halls
  [
    place('Bass Moon', 'moon', 'output', 'You do not hear it. Your boots do.'),
    place('Tuning Star', 'pulsar', 'starlight', 'Every choir in the sector takes its first note from it.'),
    place('Quiet Station', 'station', 'storage', 'The best acoustics in space, and strictly no singing.'),
    place('Whale Song', 'whale', 'output', 'It has one verse, and it takes four hundred years.'),
    place('Drumfire', 'rocks', 'meteorites', 'They land in rhythm. You can dance between them.'),
    place('Music Box', 'capsule', 'cache', 'Open the lid, and it pays you to keep listening.'),
  ],
  // 9 · Prism Heaven
  [
    place('Glass Orchard', 'garden', 'output', 'Each fruit has a color that does not have a name yet.'),
    place('Split Sun', 'twins', 'starlight', 'One white star, taken apart by the light around it.'),
    place('Paint Barge', 'wreck', 'cache', 'It sank in the sky and colored half of it.'),
    place('Mirror Moon', 'moon', 'storage', 'Everything you leave here, you find twice.'),
    place('Rainbow Bridge', 'gate', 'output', 'It holds the weight of anyone who believes it does.'),
    place('Confetti Belt', 'rocks', 'meteorites', 'The leftovers of a very long party.'),
  ],
  // 10 · The First Light
  [
    place('Halo World', 'ringed', 'output', 'Its ring was once a word, spoken very slowly.'),
    place('White Feather', 'comet', 'meteorites', 'It falls so softly that we catch it by hand.'),
    place('Marble Steps', 'ruin', 'output', 'They lead up, and they were here before there was an up.'),
    place('Lamp Keeper', 'beacon', 'starlight', 'It hands every new star its very first light.'),
    place('Sleeping Library', 'station', 'storage', 'The first story ever told is on the lowest shelf.'),
    place('Unopened Gift', 'capsule', 'cache', 'The ribbon is older than the box, and the box is older than time.'),
  ],
  // 11 · Violet Abyss
  [
    place('Little Sister', 'hole', 'storage', 'A small black hole, and surprisingly tidy.'),
    place('Violet Reef', 'nebula', 'output', 'Light comes here to grow slowly, like coral.'),
    place('Bent Star', 'pulsar', 'starlight', 'Its light takes the long way around and arrives brighter.'),
    place('Horizon Diver', 'wreck', 'cache', 'It went to look over the edge, and sent back everything it saw.'),
    place('Amethyst Rain', 'crystal', 'meteorites', 'It falls upward if you stand close enough to the dark.'),
    place('Old Leviathan', 'whale', 'output', 'It has seen the bottom, and says that it is beautiful.'),
  ],
  // 12 · Jungle Moon
  [
    place('Hanging Garden', 'garden', 'output', 'It grew around a station until there was no station.'),
    place('Seed Pod', 'capsule', 'cache', 'As big as a ship, and in a hurry to share.'),
    place('Green Comet', 'comet', 'meteorites', 'Moss on ice. Nobody can explain it, and it is thriving.'),
    place('Vine Relay', 'satellite', 'sap', 'The vines learned its code and improved it.'),
    place('Temple of Leaves', 'ruin', 'output', 'The builders are gone. The trees kept the roof up.'),
    place('Hollow Moon', 'moon', 'storage', 'Roots emptied it, and left the space for us.'),
  ],
  // 13 · Coral Deep
  [
    place('Sunken Liner', 'wreck', 'cache', 'The orchestra pit is full of pearls.'),
    place('Tide Planet', 'ringed', 'output', 'Its rings are water. They never spill.'),
    place('Pearl Cluster', 'crystal', 'storage', 'Each one is hollow, dry and perfectly locked.'),
    place('Blue Matriarch', 'whale', 'sap', 'Where she swims, everything living grows faster.'),
    place('Salt Shower', 'rocks', 'meteorites', 'It falls on every shore at the same moment.'),
    place('Anemone Cloud', 'nebula', 'output', 'It closes at night and opens for friends.'),
  ],
  // 14 · Mushroom Hollow
  [
    place('Spore Cloud', 'nebula', 'sap', 'Breathe in, and you will dream of forests.'),
    place('Lantern Cap', 'beacon', 'output', 'One mushroom, forty kilometers tall, and always on.'),
    place('Truffle Moon', 'moon', 'cache', 'The good part is buried. We brought a pig.'),
    place('Root Station', 'station', 'storage', 'Its corridors were grown, and they are still growing.'),
    place('Puffball Drift', 'rocks', 'meteorites', 'Light as bread, with a stone of ore in the middle.'),
    place('Fairy Ring', 'gate', 'output', 'Step inside, and you step out somewhere kinder.'),
  ],
  // 15 · Firefly Marsh
  [
    place('Glow Swarm', 'pulsar', 'output', 'A billion fireflies that agreed to blink together.'),
    place('Reed Boat', 'wreck', 'cache', 'Tied to nothing, and still exactly where it was left.'),
    place('Misty Pair', 'twins', 'sap', 'Two dim suns that keep the whole marsh warm.'),
    place('Lily World', 'garden', 'output', 'Continents that float, and flower twice a year.'),
    place('Frog Moon', 'moon', 'storage', 'It swallowed a lake and will hold it for you.'),
    place('Skipping Stones', 'rocks', 'meteorites', 'They bounce three times on the fog before they land.'),
  ],
  // 16 · Pollen Storm
  [
    place('Honey Star', 'pulsar', 'output', 'Its light pours slowly, and it tastes of summer.'),
    place('Great Hive', 'station', 'storage', 'Eight million small rooms, each one spotless.'),
    place('Amber Drop', 'capsule', 'cache', 'Something golden has waited inside for a very long time.'),
    place('Sunflower World', 'garden', 'output', 'The whole planet turns to look at you.'),
    place('Pollen Trail', 'comet', 'sap', 'Whatever it crosses is in bloom by morning.'),
    place('Bumble Belt', 'rocks', 'meteorites', 'Round, heavy and always a little off course.'),
  ],
  // 17 · Butterfly Vale
  [
    place('Silk Nebula', 'nebula', 'output', 'Every thread was spun by something smaller than your hand.'),
    place('Cocoon Vault', 'capsule', 'cache', 'It opens by itself, when it is ready. It is ready.'),
    place('Wing Dust', 'comet', 'meteorites', 'A single flap, a million years ago, and it still glitters.'),
    place('Painted Twins', 'twins', 'output', 'They swap their colors at every sunrise.'),
    place('Nectar Well', 'crystal', 'sap', 'Drink once, and you remember how to fly.'),
    place('Paper Station', 'station', 'storage', 'Folded from one sheet. Do not bring candles.'),
  ],
  // 18 · The Great Tree
  [
    place('First Acorn', 'capsule', 'cache', 'It kept one of everything, in case we ever asked.'),
    place('Ring Library', 'ringed', 'storage', 'One ring for each year of the universe. You are in the last one.'),
    place('Songbird Star', 'pulsar', 'output', 'It rises early and wakes all the others.'),
    place('Amber Sea', 'nebula', 'sap', 'The tree wept with joy only once. This is where.'),
    place('Falling Leaf', 'comet', 'meteorites', 'It takes its time. It has seen where it is going.'),
    place('Gardener', 'whale', 'output', 'It was here before the seed. It smiles when you wave.'),
  ],
];
