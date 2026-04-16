import { gearItems } from "../data/gearData.js";
import { state } from "./state.js";
import { renderGold, renderEquipment, renderShop, setMessage } from "./ui.js";

export function getOwnedGearItems() {
  return gearItems.filter(item => state.ownedGearIds.includes(item.id));
}

export function getEquippedItem(category) {
  return gearItems.find(item => item.id === state.equippedGear[category]);
}

export function buyGear(itemId) {
  const item = gearItems.find(g => g.id === itemId);
  if (!item) return;

  if (state.ownedGearIds.includes(item.id)) {
    setMessage("이미 보유 중인 장비입니다.");
    return;
  }

  if (state.gold < item.price) {
    setMessage("골드가 부족합니다.");
    return;
  }

  state.gold -= item.price;
  state.ownedGearIds.push(item.id);

  renderGold();
  renderShop();
  renderEquipment();
  setMessage(`${item.name} 구매 완료!`);
}

export function equipGear(itemId) {
  const item = gearItems.find(g => g.id === itemId);
  if (!item) return;

  if (!state.ownedGearIds.includes(item.id)) {
    setMessage("먼저 구매해야 합니다.");
    return;
  }

  state.equippedGear[item.category] = item.id;
  renderEquipment();
  renderShop();
  setMessage(`${item.name} 장착 완료!`);
}