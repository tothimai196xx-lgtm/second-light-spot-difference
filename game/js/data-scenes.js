// SECOND LIGHT — campaign data: 6 chapters, 36 scenes, 360 anchored differences.
// Every scene is a pair of procedural paintings: the PRESENT on the left and the
// REMEMBERED on the right. Memory drifts in exactly seven ways (see DIFF_TYPES),
// and each drift the player anchors releases one line of the keeper's journal.

'use strict';

const SL = window.SL = window.SL || {};

// The seven ways a remembered painting can drift from the present one.
SL.DIFF_TYPES = [
  { id: 'vanished', label: 'Vanished',  verb: 'something the memory dropped' },
  { id: 'appeared', label: 'Appeared',  verb: 'something the memory invented' },
  { id: 'recolored', label: 'Recolored', verb: 'a colour remembered wrong' },
  { id: 'moved',    label: 'Moved',     verb: 'a thing standing in the wrong place' },
  { id: 'resized',  label: 'Resized',   verb: 'a thing grown or shrunk by longing' },
  { id: 'swapped',  label: 'Swapped',   verb: 'two neighbours trading places' },
  { id: 'mirrored', label: 'Mirrored',  verb: 'a thing facing the wrong way' },
];

// Vivid object colours; a "recolored" drift jumps three steps around this wheel
// so the change is unmistakable once spotted, never a shade apart.
SL.OBJECT_COLORS = [
  { main: '#e4572e', dark: '#a83a1a', light: '#ff9a66' }, // ember orange
  { main: '#2e9e6b', dark: '#1c6b46', light: '#6fd3a1' }, // glasshouse green
  { main: '#2f6fd0', dark: '#1d4c94', light: '#7fb0ef' }, // observatory blue
  { main: '#e9b44c', dark: '#b07f22', light: '#ffd98a' }, // lantern gold
  { main: '#9b4dca', dark: '#6c2f96', light: '#c98fe8' }, // dusk violet
  { main: '#d64570', dark: '#9c2a4e', light: '#f28bab' }, // coral rose
  { main: '#1fa8a0', dark: '#11736d', light: '#63d6cd' }, // lagoon teal
  { main: '#f2ead8', dark: '#c9b896', light: '#fffaf0' }, // bone white
];

// Six chapters. Each owns a palette, a backdrop painter (art-scenes.js), a pool
// of motifs it draws from, and twelve journal fragments the drifts release.
SL.CHAPTERS = [
  {
    id: 'glasshouse', name: 'The Glasshouse', keeper: 'Mira the gardener',
    blurb: 'A mountain glasshouse where the keeper waters plants that only bloom in memory.',
    sky: ['#bfe8d8', '#eaf7e9', '#fdf6d8'], far: '#7fbfa5', mid: '#4e9678',
    ground: ['#5da87c', '#3c7a55'], ink: '#173d2a', accent: '#e4572e',
    motifs: ['pine', 'oak', 'flowers', 'mushroom', 'jar', 'bench', 'fence', 'lantern',
             'teapot', 'arch', 'crystal', 'kite', 'house', 'signpost'],
    fragments: [
      'Mira counts the panes each dawn; the mountain keeps stealing one.',
      'The fern by the door was planted the year the comet came.',
      'She talks to the orchids in the language of her grandmother.',
      'Rain on glass sounds like applause from a very small theatre.',
      'The oldest pine leans toward the window, listening.',
      'Somewhere under the moss is a key she buried on purpose.',
      'Tea tastes better where the light has travelled through leaves.',
      'The glasshouse hums when the wind finds the loose pane.',
      'She prunes memories the way she prunes roses: without mercy.',
      'A ladder of sunlight climbs the wall every afternoon.',
      'The watering can is older than the house and twice as loyal.',
      'At dusk the plants turn their faces to the first star.',
    ],
  },
  {
    id: 'night-market', name: 'The Night Market', keeper: 'Old Fen the lamplighter',
    blurb: 'Lanterns, carts and teapots in a market that only opens between one bell and the next.',
    sky: ['#1c2450', '#3a2f6b', '#8a4a7a'], far: '#2c2a5e', mid: '#453a7d',
    ground: ['#4a3a6e', '#322654'], ink: '#f5e6c8', accent: '#e9b44c',
    motifs: ['lantern', 'lamppost', 'cart', 'teapot', 'jar', 'umbrella', 'house', 'bench',
             'signpost', 'balloon', 'books', 'candle', 'arch', 'kite'],
    fragments: [
      'Fen lights the first lantern with a match struck on his boot.',
      'The market sells yesterday at half price, no refunds.',
      'Every stall keeper owes Fen a story; he collects slowly.',
      'The moon over the market is a coin someone forgot to spend.',
      'Steam from the teapots writes brief, unreadable letters.',
      'A child once traded a shadow for a paper kite here.',
      'The bells ring backwards on the last night of the year.',
      'Fen knows which lanterns are lying about being lit.',
      'Carts arrive empty and leave full of other people\u2019s evenings.',
      'The goldfish seller swears the fish remember their buyers.',
      'When the fog comes, the market folds itself into one street.',
      'He keeps the last lantern unlit, for whoever is still coming.',
    ],
  },
  {
    id: 'alpine', name: 'The Alpine Observatory', keeper: 'Dr. Ilse Vane',
    blurb: 'Telescopes and snowmen above the clouds, charting stars that refuse to stay charted.',
    sky: ['#274b7a', '#5d8fc4', '#cfe6f7'], far: '#8fb4d9', mid: '#5d84ad',
    ground: ['#e8f2fa', '#bcd6ec'], ink: '#16324f', accent: '#d64570',
    motifs: ['telescope', 'pine', 'snowman', 'house', 'lantern', 'crystal', 'signpost',
             'fence', 'bench', 'globe', 'books', 'candle', 'kite', 'arch'],
    fragments: [
      'Ilse names each new star after a soup she once cooked.',
      'The telescope sighs when it turns; she pretends not to hear.',
      'Snow keeps the observatory\u2019s secrets in a white ledger.',
      'She charts constellations that only exist on Tuesdays.',
      'The snowman by the steps wears last year\u2019s scarf of office.',
      'Altitude makes the tea boil too fast and the thoughts too slow.',
      'A comet once asked her for directions. She gave them.',
      'The logbook\u2019s margins are full of very small mountains.',
      'Wind polishes the dome until it mirrors the whole sky.',
      'She sleeps in the chair facing the eyepiece, just in case.',
      'Every chart she finishes, the sky politely rearranges itself.',
      'The second light in the east is hers. She lit it. Somehow.',
    ],
  },
  {
    id: 'clocktower', name: 'The Clocktower Library', keeper: 'Brother Anselm',
    blurb: 'A library inside a clock, where the books are shelved by the hour they were dreamed.',
    sky: ['#5a4632', '#8a6d4a', '#d9bc8a'], far: '#6e5638', mid: '#85683f',
    ground: ['#7a5c38', '#573f24'], ink: '#2e2013', accent: '#2f6fd0',
    motifs: ['clock', 'books', 'candle', 'globe', 'jar', 'bench', 'arch', 'lantern',
             'teapot', 'signpost', 'house', 'crystal', 'umbrella', 'fence'],
    fragments: [
      'Anselm shelves by dream-hour; Tuesdays are the tall shelves.',
      'The clock ticks in Latin when nobody is listening.',
      'A book here once read him back. He still blushes.',
      'Dust in the tower falls upward on feast days.',
      'He winds the great clock with a key shaped like a question.',
      'The pendulum swings through three centuries each way.',
      'Marginalia in the atlases argues with the maps.',
      'Tea is served at the hour that does not exist.',
      'He catalogues silence under S, between storms and sparrows.',
      'The bell rope is braided from retired bookmarks.',
      'Some books here are only blank because they are holding breath.',
      'When the tower strikes thirteen, he makes a wish and shelves it.',
    ],
  },
  {
    id: 'caravan', name: 'The Desert Caravan', keeper: 'Sef the route-keeper',
    blurb: 'Tents, wells and windmills on a road the dunes redraw every single night.',
    sky: ['#f7c873', '#f9a65a', '#e4572e'], far: '#e08a4e', mid: '#c96f38',
    ground: ['#eab676', '#cf8f4c'], ink: '#4a2a12', accent: '#1fa8a0',
    motifs: ['tent', 'cactus', 'well', 'windmill', 'cart', 'jar', 'signpost', 'umbrella',
             'lantern', 'fence', 'bench', 'balloon', 'arch', 'flowers'],
    fragments: [
      'Sef reads the dunes like a letter the wind keeps rewriting.',
      'The well remembers every bucket ever lowered into it.',
      'Caravan bells are tuned so the desert can hum along.',
      'He buries a jar of dates at each camp for his future self.',
      'The windmill turns even on windless days, out of habit.',
      'Stars here are close enough to warm your hands on.',
      'A cactus by the road has been waving for forty years.',
      'Sef trades maps for stories and considers it theft, his favour.',
      'The tents glow at night like a second, smaller sunset.',
      'Sand gets into the ledger; he records it as income.',
      'Every route ends at the same well. He pretends otherwise.',
      'The second light on the horizon is the caravan, remembered.',
    ],
  },
  {
    id: 'coral', name: 'The Coral Workshop', keeper: 'Nami the tide-smith',
    blurb: 'A workshop under the tide line, mending boats, shells and other people\u2019s voyages.',
    sky: ['#0f4c5c', '#17708a', '#5fc2b8'], far: '#14657c', mid: '#1d8296',
    ground: ['#2a9d8f', '#1c6f66'], ink: '#eafaf6', accent: '#f2ead8',
    motifs: ['boat', 'coral', 'shell', 'starfish', 'jar', 'lantern', 'arch', 'crystal',
             'flowers', 'bench', 'signpost', 'teapot', 'umbrella', 'fence'],
    fragments: [
      'Nami mends hulls with songs pitched below hearing.',
      'The tide delivers lost things and invoices for them.',
      'Every shell in the workshop is a retired telephone.',
      'She keeps a boat that sails only in remembered weather.',
      'Coral grows toward the sound of her hammering.',
      'The workshop clock is a starfish; it is never wrong, only slow.',
      'Bottles arrive with messages already answered.',
      'She polishes anchors until they reflect the surface.',
      'Gulls leave reviews. She reads none of them.',
      'The second light under the water is her forge, remembering fire.',
      'A whale once commissioned a door. It is still being fitted.',
      'When the tide goes out, the workshop holds its breath.',
    ],
  },
];

// 36 scenes: six per chapter. Difference counts per chapter run 8,9,10,11,12,10
// so the campaign holds exactly 360 drifts to anchor.
const SCENE_NAMES = [
  ['First Light on the Panes', 'The Fern Corner', 'Rain Applause', 'The Leaning Pine', 'Orchid Hour', 'Dusk Faces'],
  ['Fen Strikes a Match', 'Half-Price Yesterday', 'Steam Letters', 'The Paper Kite', 'Fog Folds the Street', 'The Unlit Lantern'],
  ['Soup Stars', 'The Sighing Telescope', 'White Ledger', 'Tuesday Constellations', 'Scarf of Office', 'The Second Light'],
  ['Dream-Hour Shelves', 'Latin Ticking', 'Upward Dust', 'The Nonexistent Hour', 'Thirteen Strikes', 'Holding Breath'],
  ['The Rewritten Letter', 'Jar of Dates', 'Habit of the Windmill', 'Warm Stars', 'Smaller Sunset', 'Horizon, Remembered'],
  ['Songs Below Hearing', 'Retired Telephones', 'Remembered Weather', 'The Starfish Clock', 'Forge Under Water', 'Holding Breath'],
];
const DIFF_PATTERN = [8, 9, 10, 11, 12, 10];

SL.SCENES = [];
SL.CHAPTERS.forEach((chapter, ci) => {
  SCENE_NAMES[ci].forEach((name, si) => {
    SL.SCENES.push({
      index: SL.SCENES.length,
      chapter: ci,
      slot: si,
      name,
      diffs: DIFF_PATTERN[si],
      seed: 7919 * (ci + 1) + 104729 * (si + 1) + 13,
    });
  });
});

SL.TOTAL_DIFFS = SL.SCENES.reduce((sum, s) => sum + s.diffs, 0); // 360

SL.DIFFICULTIES = [
  { id: 'gentle',    name: 'Gentle',    seconds: 300, hints: 5, note: '5 Echo Pulses · 5:00 on the clock' },
  { id: 'standard',  name: 'Standard',  seconds: 210, hints: 3, note: '3 Echo Pulses · 3:30 on the clock' },
  { id: 'archivist', name: 'Archivist', seconds: 150, hints: 2, note: '2 Echo Pulses · 2:30 on the clock' },
];
