// Twin Conservatory — level definitions.
// Coordinates live in panel space: each panel is 600 x 504 logical units.
// A diff's `key` names a mutation that scene.js applies to the right panel.

export const PANEL_W = 600;
export const PANEL_H = 504;

// The full catalogue of possible differences. Levels pick subsets, so the
// same glasshouse hides a fresh set of changes every round.
export const DIFF_CATALOG = {
  flowerColor:     { x: 168, y: 408, r: 34, label: 'the big bloom changed colour' },
  butterflyGone:   { x: 412, y: 148, r: 32, label: 'a butterfly vanished' },
  potColor:        { x: 92,  y: 288, r: 34, label: 'a shelf pot changed colour' },
  clockHands:      { x: 300, y: 92,  r: 42, label: 'the clock hands moved' },
  lanternDark:     { x: 492, y: 122, r: 36, label: 'a lantern went dark' },
  extraMushroom:   { x: 388, y: 466, r: 34, label: 'an extra mushroom sprouted' },
  wateringCanGone: { x: 488, y: 446, r: 40, label: 'the watering can is gone' },
  birdColor:       { x: 342, y: 302, r: 34, label: 'the fountain bird changed colour' },
  hangingPlantGone:{ x: 72,  y: 158, r: 40, label: 'a hanging plant is missing' },
  signLetter:      { x: 300, y: 176, r: 46, label: 'a letter on the sign changed' },
  fountainSplash:  { x: 300, y: 286, r: 40, label: 'the fountain splash changed' },
  cageBirdGone:    { x: 442, y: 198, r: 38, label: 'the caged bird is missing' },
  teaCupColor:     { x: 152, y: 410, r: 34, label: 'the teacup changed colour' },
  skyOrb:          { x: 524, y: 66,  r: 36, label: 'the sky orb changed' },
  vineFlower:      { x: 204, y: 112, r: 32, label: 'a vine flower changed colour' },
  jarColor:        { x: 512, y: 322, r: 34, label: 'a glass jar changed colour' },
  pathStone:       { x: 300, y: 468, r: 36, label: 'a path stone changed' },
  frogGone:        { x: 252, y: 348, r: 34, label: 'the frog hopped away' },
  monsteraLeaf:    { x: 556, y: 420, r: 42, label: 'a monstera leaf lost a lobe' },
  lanternLeftDark: { x: 110, y: 122, r: 36, label: 'the left lantern went dark' },
};

function pick(keys) {
  return keys.map((key) => ({ key, ...DIFF_CATALOG[key] }));
}

export const LEVELS = [
  {
    name: 'Spring Morning',
    seconds: 180,
    sign: 'FERNS',
    signAlt: 'FERNZ',
    palette: {
      skyTop: '#bfe8ff', skyBottom: '#eaffea', glass: 'rgba(255,255,255,0.16)',
      frame: '#3f6b4f', leafDark: '#2e7d4f', leaf: '#43a866', leafLight: '#7ed491',
      ground: '#8a6b4a', path: '#d9c9a8', accent: '#ff7fa5', wood: '#8a5a36',
      water: '#57c4e5', orb: '#fff3a6', overlay: 'rgba(255,255,220,0.05)',
    },
    diffs: pick([
      'flowerColor', 'butterflyGone', 'clockHands', 'lanternDark',
      'wateringCanGone', 'birdColor', 'signLetter', 'extraMushroom',
    ]),
  },
  {
    name: 'Summer Noon',
    seconds: 170,
    sign: 'PALMS',
    signAlt: 'PALMZ',
    palette: {
      skyTop: '#6ec6ff', skyBottom: '#d8ffd0', glass: 'rgba(255,255,255,0.20)',
      frame: '#2f5d46', leafDark: '#1f6b3c', leaf: '#2f9e57', leafLight: '#63d67e',
      ground: '#7d5f3d', path: '#e6d3a3', accent: '#ffb020', wood: '#7c4f2c',
      water: '#2fb9e8', orb: '#fff176', overlay: 'rgba(255,240,180,0.07)',
    },
    diffs: pick([
      'potColor', 'hangingPlantGone', 'fountainSplash', 'cageBirdGone',
      'teaCupColor', 'skyOrb', 'vineFlower', 'frogGone',
    ]),
  },
  {
    name: 'Autumn Dusk',
    seconds: 160,
    sign: 'ORCHIDS',
    signAlt: 'ORCHIDZ',
    palette: {
      skyTop: '#ff9e64', skyBottom: '#ffe3b3', glass: 'rgba(255,190,120,0.16)',
      frame: '#5d4037', leafDark: '#6b7c2e', leaf: '#9a8f35', leafLight: '#d9a441',
      ground: '#6e4f33', path: '#cdb08a', accent: '#e4572e', wood: '#6d4426',
      water: '#7fb6c9', orb: '#ffcf87', overlay: 'rgba(255,140,60,0.10)',
    },
    diffs: pick([
      'flowerColor', 'clockHands', 'lanternLeftDark', 'birdColor',
      'signLetter', 'jarColor', 'pathStone', 'monsteraLeaf', 'butterflyGone',
    ]),
  },
  {
    name: 'Winter Moonlight',
    seconds: 150,
    sign: 'MOSS',
    signAlt: 'MOSZ',
    palette: {
      skyTop: '#16264d', skyBottom: '#33507e', glass: 'rgba(180,210,255,0.13)',
      frame: '#263238', leafDark: '#1d4a3a', leaf: '#2c6e54', leafLight: '#4f9a76',
      ground: '#4a4238', path: '#9aa5ad', accent: '#b39ddb', wood: '#4e342e',
      water: '#6fb7d6', orb: '#f4f6ff', overlay: 'rgba(30,50,110,0.16)',
    },
    diffs: pick([
      'lanternDark', 'wateringCanGone', 'hangingPlantGone', 'extraMushroom',
      'teaCupColor', 'skyOrb', 'frogGone', 'vineFlower', 'cageBirdGone',
    ]),
  },
];
