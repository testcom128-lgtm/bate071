export const state = {
  gold: 0,
  inventory: [],
  history: [],

  level: 1,
  exp: 0,
  currentAreaId: "pond",

  ownedGearIds: [
    "rod_basic",
    "reel_basic",
    "bait_basic",
    "hook_basic"
  ],

  equippedGear: {
    rod: "rod_basic",
    reel: "reel_basic",
    bait: "bait_basic",
    hook: "hook_basic"
  },

  ownedCharacters: {},
  equippedCharacterId: null,

  fishing: {
    isWaitingBite: false,
    biteActive: false,
    biteTimeoutId: null,
    failTimeoutId: null,
    biteWindowMs: 1200
  },

  minigame: {
    active: false,
    fish: null,
    progress: 0,
    holding: false,
    animationId: null,
    lastTime: 0,
    fishY: 120,
    fishVelocity: 70,
    zoneY: 150,
    zoneVelocity: 0,
    zoneHeight: 72,
    areaHeight: 320
  }
};