export const gearItems = [
  // 낚싯대
  {
    id: "rod_basic",
    category: "rod",
    name: "기본 낚싯대",
    price: 0,
    ownedByDefault: true,
    effect: {
      zoneHeightBonus: -10,
      responseBonus: -60,
      stabilityBonus: -50
    }
  },
  {
    id: "rod_stable",
    category: "rod",
    name: "안정 로드",
    price: 350,
    effect: {
      zoneHeightBonus: -6,
      responseBonus: 180,
      stabilityBonus: 120
    }
  },
  {
    id: "rod_wide",
    category: "rod",
    name: "와이드 로드",
    price: 520,
    effect: {
      zoneHeightBonus: 18,
      responseBonus: -60,
      stabilityBonus: -40
    }
  },
  {
    id: "rod_precision",
    category: "rod",
    name: "정밀 로드",
    price: 900,
    effect: {
      zoneHeightBonus: 6,
      responseBonus: 240,
      stabilityBonus: 160
    }
  },

  // 릴
  {
    id: "reel_basic",
    category: "reel",
    name: "기본 릴",
    price: 0,
    ownedByDefault: true,
    effect: {
      progressBonus: 0,
      lossReduction: 0
    }
  },
  {
    id: "reel_fast",
    category: "reel",
    name: "하이스피드 릴",
    price: 400,
    effect: {
      progressBonus: 8,
      lossReduction: -2
    }
  },
  {
    id: "reel_stable",
    category: "reel",
    name: "안정 릴",
    price: 420,
    effect: {
      progressBonus: 3,
      lossReduction: 5
    }
  },
  {
    id: "reel_master",
    category: "reel",
    name: "마스터 릴",
    price: 980,
    effect: {
      progressBonus: 6,
      lossReduction: 4
    }
  },

  // 미끼
  {
    id: "bait_basic",
    category: "bait",
    name: "기본 떡밥",
    price: 0,
    ownedByDefault: true,
    effect: { fishBias: ["붕어", "잉어"] }
  },
  {
    id: "bait_worm",
    category: "bait",
    name: "웜",
    price: 250,
    effect: { fishBias: ["배스"] }
  },
  {
    id: "bait_shrimp",
    category: "bait",
    name: "새우 미끼",
    price: 400,
    effect: { fishBias: ["메기"] }
  },

  // 바늘/지그
  {
    id: "hook_basic",
    category: "hook",
    name: "기본 바늘",
    price: 0,
    ownedByDefault: true,
    effect: { fishBias: [] }
  },
  {
    id: "hook_lure",
    category: "hook",
    name: "루어 훅",
    price: 300,
    effect: { fishBias: ["송어", "배스"] }
  },
  {
    id: "hook_metaljig",
    category: "hook",
    name: "메탈지그",
    price: 700,
    effect: { fishBias: ["배스", "송어", "메기"] }
  }
];