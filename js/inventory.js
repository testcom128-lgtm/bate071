import { areas } from "../data/areaData.js";
import { state } from "./state.js";
import { renderGold, renderInventory, renderLevelArea, setMessage } from "./ui.js";

// ===== 물고기 추가 =====
export function addFishToInventory(fish) {
  state.inventory.unshift(fish);
  state.history.unshift(fish);

  if (state.history.length > 10) {
    state.history.pop();
  }

  renderInventory();
}

// ===== 전체 판매 =====
export function sellAllFish() {
  if (state.inventory.length === 0) {
    setMessage("판매할 물고기가 없습니다.");
    return;
  }

  const totalPrice = state.inventory.reduce((sum, fish) => sum + fish.price, 0);
  const count = state.inventory.length;

  const currentArea = areas.find(area => area.id === state.currentAreaId);
  const expMultiplier = currentArea?.expMultiplier || 1;

  const earnedExp = Math.round(totalPrice * 0.3 * expMultiplier);

  state.gold += totalPrice;
  state.inventory = [];

  giveExp(earnedExp);

  renderGold();
  renderInventory();
  renderLevelArea();

  setMessage(`${count}마리를 판매해 ${totalPrice}G + ${earnedExp}EXP 획득`);
}

// ===== 경험치 지급 =====
export function giveExp(amount) {
  state.exp += amount;

  let leveledUp = false;

  while (state.exp >= getRequiredExp(state.level)) {
    state.exp -= getRequiredExp(state.level);
    state.level += 1;
    leveledUp = true;
  }

  if (leveledUp) {
    setMessage(`레벨업! 현재 Lv.${state.level}`);
  }
}

// ===== ★ 이게 핵심 (export 꼭 있어야 함) =====
export function getRequiredExp(level) {
  const table = {
    1: 100,
    2: 150,
    3: 200,
    4: 260,
    5: 320,
    6: 400,
    7: 500,
    8: 620,
    9: 760
  };

  return table[level] || (900 + (level - 10) * 180);
}