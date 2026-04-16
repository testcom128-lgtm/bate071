import { areas } from "../data/areaData.js";
import { fishes } from "../data/fishData.js";
import { characters } from "../data/characterData.js";
import { state } from "./state.js";
import { clamp, pickRandom, randomInt, randomNormal } from "./utils.js";
import {
  hideMinigame,
  renderHistory,
  renderMinigame,
  setMessage,
  showMinigame
} from "./ui.js";
import { addFishToInventory } from "./inventory.js";
import { getEquippedItem } from "./shop.js";

const startFishingButton = document.getElementById("startFishingButton");
const hookButton = document.getElementById("hookButton");
const controlButton = document.getElementById("controlButton");

export function bindFishingControlEvents() {
  const holdStart = (e) => {
    if (e.cancelable) e.preventDefault();
    if (!state.minigame.active) return;
    state.minigame.holding = true;
  };

  const holdEnd = (e) => {
    if (e.cancelable) e.preventDefault();
    state.minigame.holding = false;
  };

  controlButton.addEventListener("mousedown", holdStart);
  controlButton.addEventListener("mouseup", holdEnd);
  controlButton.addEventListener("mouseleave", holdEnd);

  controlButton.addEventListener("touchstart", holdStart, { passive: false });
  controlButton.addEventListener("touchend", holdEnd, { passive: false });
  controlButton.addEventListener("touchcancel", holdEnd, { passive: false });
}

export function startFishing() {
  const fishing = state.fishing;
  const minigame = state.minigame;

  if (fishing.isWaitingBite || fishing.biteActive || minigame.active) return;

  fishing.isWaitingBite = true;
  startFishingButton.disabled = true;
  hookButton.disabled = true;

  const area = areas.find(a => a.id === state.currentAreaId);
  setMessage(`${area ? area.name : "현재 수역"}에서 입질을 기다리는 중...`);

  const waitTime = randomInt(1500, 3500);

  fishing.biteTimeoutId = setTimeout(() => {
    fishing.isWaitingBite = false;
    fishing.biteActive = true;
    hookButton.disabled = false;
    setMessage("입질이다! 지금 '챘!' 버튼을 눌러!");

    fishing.failTimeoutId = setTimeout(() => {
      if (!fishing.biteActive) return;

      fishing.biteActive = false;
      hookButton.disabled = true;
      startFishingButton.disabled = false;
      setMessage("타이밍을 놓쳤다... 물고기가 도망갔다.");
    }, fishing.biteWindowMs);
  }, waitTime);
}

export function hookFish() {
  const fishing = state.fishing;
  const minigame = state.minigame;

  if (minigame.active) return;

  if (!fishing.isWaitingBite && !fishing.biteActive) {
    setMessage("먼저 낚시를 시작해.");
    return;
  }

  if (!fishing.biteActive) {
    setMessage("너무 빨리 챘다! 아직 입질이 아니다.");
    return;
  }

  fishing.biteActive = false;
  hookButton.disabled = true;

  if (fishing.failTimeoutId) {
    clearTimeout(fishing.failTimeoutId);
    fishing.failTimeoutId = null;
  }

  setMessage("챔질 성공! 포획을 시작한다.");
  startCaptureMinigame();
}

function startCaptureMinigame() {
  const fish = pickFishWithAreaAndGearBias();
  const mg = state.minigame;
  const currentArea = areas.find(area => area.id === state.currentAreaId);

  const areaDifficulty = currentArea?.difficultyMultiplier || 1;
  const equippedRod = getEquippedItem("rod");
  const rodBonus = equippedRod?.effect?.zoneHeightBonus || 0;

  const char = getEquippedCharacter();

  let charZoneBonus = 0;
  let fishSlowPercent = 0;

  if (char && char.effects.zoneHeight) {
    charZoneBonus = getCharacterEffectValue(char, "zoneHeight");
  }

  if (char && char.effects.fishSlow) {
    fishSlowPercent = getCharacterEffectValue(char, "fishSlow");
  }

  mg.active = true;
  mg.fish = fish;
  mg.progress = 35;
  mg.holding = false;
  mg.lastTime = performance.now();
  mg.areaHeight = 320;
  mg.zoneHeight = 72 + rodBonus + charZoneBonus;
  mg.fishY = 120;
  mg.zoneY = 150;
  mg.zoneVelocity = 0;
  mg.fishVelocity = (70 + fish.moveSpeed * 30) * areaDifficulty;

  if (fishSlowPercent > 0) {
    mg.fishVelocity *= (1 - fishSlowPercent / 100);
  }

  showMinigame();
  controlButton.disabled = false;
  renderMinigame();

  mg.animationId = requestAnimationFrame(updateMinigame);
}

function updateMinigame(timestamp) {
  const mg = state.minigame;
  if (!mg.active) return;

  const delta = Math.min((timestamp - mg.lastTime) / 1000, 0.033);
  mg.lastTime = timestamp;

  updateFishMovement(delta);
  updateZoneMovement(delta);
  updateProgress(delta);

  renderMinigame();

  if (mg.progress >= 100) {
    finishCaptureSuccess();
    return;
  }

  if (mg.progress <= 0) {
    finishCaptureFail();
    return;
  }

  mg.animationId = requestAnimationFrame(updateMinigame);
}

function updateFishMovement(delta) {
  const mg = state.minigame;
  const fish = mg.fish;
  const maxY = mg.areaHeight - 32;

  if (fish.movePattern === "normal") {
    mg.fishY += mg.fishVelocity * delta;
    if (mg.fishY <= 0 || mg.fishY >= maxY) {
      mg.fishVelocity *= -1;
    }
  } else if (fish.movePattern === "heavy") {
    mg.fishY += mg.fishVelocity * delta;
    if (Math.random() < 0.01) {
      mg.fishVelocity *= -1;
    }
    if (mg.fishY <= 0 || mg.fishY >= maxY) {
      mg.fishVelocity *= -1;
    }
  } else if (fish.movePattern === "jump") {
    mg.fishY += mg.fishVelocity * delta;
    if (Math.random() < 0.04) {
      mg.fishVelocity = (Math.random() > 0.5 ? 1 : -1) * (120 + fish.moveSpeed * 35);
    }
    if (mg.fishY <= 0 || mg.fishY >= maxY) {
      mg.fishVelocity *= -1;
    }
  } else if (fish.movePattern === "zigzag") {
    mg.fishY += mg.fishVelocity * delta;
    if (Math.random() < 0.025) {
      mg.fishVelocity *= -1;
    }
    if (mg.fishY <= 0 || mg.fishY >= maxY) {
      mg.fishVelocity *= -1;
    }
  }

  mg.fishY = clamp(mg.fishY, 0, maxY);
}

function updateZoneMovement(delta) {
  const mg = state.minigame;
  const equippedRod = getEquippedItem("rod");

  const responseBonus = equippedRod?.effect?.responseBonus || 0;
  const stabilityBonus = equippedRod?.effect?.stabilityBonus || 0;

  const gravity = 900;
  const pull = 1300;
  const maxY = mg.areaHeight - mg.zoneHeight;

  // 기본 반응력 유지 + 로드 특성 반영
  const effectivePull = pull + responseBonus;
  const effectiveGravity = gravity + Math.max(0, responseBonus * 0.15);

  if (mg.holding) {
    mg.zoneVelocity -= effectivePull * delta;
  } else {
    mg.zoneVelocity += effectiveGravity * delta;
  }

  // 감쇠는 "느려짐"이 아니라 "미끄러짐 억제"로만 작동
  const dampingBase = 0.985;
  const dampingBonus = stabilityBonus / 1000; // 120이면 0.12
  const damping = Math.min(0.998, Math.max(0.88, dampingBase - dampingBonus * 0.08));

  mg.zoneVelocity *= Math.pow(damping, delta * 60);

  mg.zoneVelocity = clamp(mg.zoneVelocity, -360, 360);
  mg.zoneY += mg.zoneVelocity * delta;

  if (mg.zoneY <= 0) {
    mg.zoneY = 0;
    mg.zoneVelocity = 0;
  } else if (mg.zoneY >= maxY) {
    mg.zoneY = maxY;
    mg.zoneVelocity = 0;
  }
}

function updateProgress(delta) {
  const mg = state.minigame;
  const currentArea = areas.find(area => area.id === state.currentAreaId);
  const areaDifficulty = currentArea?.difficultyMultiplier || 1;

  const equippedReel = getEquippedItem("reel");
  const reelBonus = equippedReel?.effect?.progressBonus || 0;
  const lossReduction = equippedReel?.effect?.lossReduction || 0;

  const char = getEquippedCharacter();

  let charUp = 0;
  let charDown = 0;

  if (char && char.effects.progressUp) {
    charUp = getCharacterEffectValue(char, "progressUp");
  }

  if (char && char.effects.progressDown) {
    charDown = getCharacterEffectValue(char, "progressDown");
  }

  const fishCenter = mg.fishY + 14;
  const zoneTop = mg.zoneY;
  const zoneBottom = mg.zoneY + mg.zoneHeight;
  const inside = fishCenter >= zoneTop && fishCenter <= zoneBottom;

  const progressUp = 14 + reelBonus + charUp;
  const progressDown = Math.max(4, (12 * areaDifficulty) - charDown - lossReduction);

  if (inside) {
    mg.progress += progressUp * delta;
  } else {
    mg.progress -= progressDown * delta;
  }

  mg.progress = clamp(mg.progress, 0, 100);
}

function finishCaptureSuccess() {
  const mg = state.minigame;
  const fish = mg.fish;
  const currentArea = areas.find(area => area.id === state.currentAreaId);
  const sizeMultiplier = currentArea?.sizeMultiplier || 1;

  const size = generateFishSize(fish, sizeMultiplier);
  const rank = getSizeRank(fish, size);
  const price = calculatePrice(fish, size);

  const caughtFish = {
    name: fish.name,
    size,
    rank,
    price
  };

  addFishToInventory(caughtFish);
  renderHistory();

  setMessage(`${fish.name}를 낚았다! (${size}cm / ${rank})`);
  stopMinigame();
}

function finishCaptureFail() {
  setMessage("아쉽다! 포획에 실패했다.");
  stopMinigame();
}

function stopMinigame() {
  const mg = state.minigame;

  mg.active = false;
  mg.holding = false;
  mg.fish = null;
  controlButton.disabled = true;
  startFishingButton.disabled = false;
  hookButton.disabled = true;

  if (mg.animationId) {
    cancelAnimationFrame(mg.animationId);
    mg.animationId = null;
  }

  hideMinigame();
}

function generateFishSize(fish, sizeMultiplier = 1) {
  const adjustedMean = fish.meanSize * sizeMultiplier;
  const rawSize = randomNormal(adjustedMean, fish.stdDev);
  const size = clamp(rawSize, fish.minSize, fish.maxSize);
  return Math.round(size * 10) / 10;
}

function getSizeRank(fish, size) {
  const ratio = size / fish.meanSize;

  if (ratio >= 1.5) return "기록급";
  if (ratio >= 1.3) return "특대";
  if (ratio >= 1.15) return "대형";
  if (ratio <= 0.75) return "소형";
  return "보통";
}

function calculatePrice(fish, size) {
  let price = fish.basePrice + size * fish.pricePerCm;
  const ratio = size / fish.meanSize;

  if (ratio >= 1.5) {
    price *= 1.5;
  } else if (ratio >= 1.3) {
    price *= 1.25;
  } else if (ratio >= 1.15) {
    price *= 1.1;
  }

  return Math.round(price);
}

function pickFishWithAreaAndGearBias() {
  const currentArea = areas.find(area => area.id === state.currentAreaId);
  const allowedNames = currentArea?.fishNames || [];

  const equippedBait = getEquippedItem("bait");
  const equippedHook = getEquippedItem("hook");
  const char = getEquippedCharacter();

  const baitBias = equippedBait?.effect?.fishBias || [];
  const hookBias = equippedHook?.effect?.fishBias || [];

  let rareChanceBonus = 0;
  if (char && char.effects.rareChance) {
    rareChanceBonus = getCharacterEffectValue(char, "rareChance");
  }

  const weightedList = [];
  const availableFish = fishes.filter(fish => allowedNames.includes(fish.name));

  for (const fish of availableFish) {
    weightedList.push(fish);

    if (baitBias.includes(fish.name)) {
      weightedList.push(fish, fish);
    }

    if (hookBias.includes(fish.name)) {
      weightedList.push(fish, fish);
    }

    if (rareChanceBonus > 0 && (fish.name === "배스" || fish.name === "송어" || fish.name === "메기")) {
      const bonusCount = Math.floor(rareChanceBonus / 3);
      for (let i = 0; i < bonusCount; i++) {
        weightedList.push(fish);
      }
    }
  }

  return pickRandom(weightedList.length > 0 ? weightedList : fishes);
}

function getEquippedCharacter() {
  if (!state.equippedCharacterId) return null;
  return characters.find(c => c.id === state.equippedCharacterId) || null;
}

function getCharacterEffectValue(character, effectKey) {
  const star = state.ownedCharacters[character.id] || 1;
  const values = character.effects?.[effectKey];

  if (!values || !Array.isArray(values)) return 0;

  const index = Math.max(0, Math.min(star - 1, values.length - 1));
  return values[index];
}