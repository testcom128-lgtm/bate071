import { areas } from "../data/areaData.js";
import { gearItems } from "../data/gearData.js";
import { characters } from "../data/characterData.js";
import { state } from "./state.js";
import { buyGear, equipGear } from "./shop.js";
import { getRequiredExp } from "./inventory.js";

const goldEl = document.getElementById("gold");
const goldEquipmentEl = document.getElementById("goldEquipment");
const goldShopEl = document.getElementById("goldShop");
const goldGachaEl = document.getElementById("goldGacha");

const messageEl = document.getElementById("message");
const inventoryBoxEl = document.getElementById("inventoryBox");
const historyBoxEl = document.getElementById("historyBox");
const levelAreaBoxEl = document.getElementById("levelAreaBox");

const minigameWrapEl = document.getElementById("minigameWrap");
const minigameHintEl = document.getElementById("minigameHint");
const progressFillEl = document.getElementById("progressFill");
const capturePercentEl = document.getElementById("capturePercent");
const fishMarkerEl = document.getElementById("fishMarker");
const captureZoneEl = document.getElementById("captureZone");

const equipmentBoxEl = document.getElementById("equipmentBox");
const shopBoxEl = document.getElementById("shopBox");
const characterBoxEl = document.getElementById("characterBox");

const patchNotesModalEl = document.getElementById("patchNotesModal");
const closePatchNotesButtonEl = document.getElementById("closePatchNotesButton");

const areaModalEl = document.getElementById("areaModal");
const areaListBoxEl = document.getElementById("areaListBox");
const closeAreaModalButtonEl = document.getElementById("closeAreaModalButton");

const gachaRevealModalEl = document.getElementById("gachaRevealModal");
const gachaRevealOrbEl = document.getElementById("gachaRevealOrb");
const gachaRevealTextEl = document.getElementById("gachaRevealText");

const gachaModalEl = document.getElementById("gachaModal");
const gachaModalImageEl = document.getElementById("gachaModalImage");
const gachaModalRarityEl = document.getElementById("gachaModalRarity");
const gachaModalNameEl = document.getElementById("gachaModalName");
const gachaModalTypeEl = document.getElementById("gachaModalType");
const gachaModalStarEl = document.getElementById("gachaModalStar");
const gachaModalDescEl = document.getElementById("gachaModalDesc");
const closeGachaModalButtonEl = document.getElementById("closeGachaModalButton");

const characterDetailModalEl = document.getElementById("characterDetailModal");
const characterDetailImageEl = document.getElementById("characterDetailImage");
const characterDetailRarityEl = document.getElementById("characterDetailRarity");
const characterDetailNameEl = document.getElementById("characterDetailName");
const characterDetailTypeEl = document.getElementById("characterDetailType");
const characterDetailStarEl = document.getElementById("characterDetailStar");
const characterDetailSkillEl = document.getElementById("characterDetailSkill");
const characterEquipButtonEl = document.getElementById("characterEquipButton");
const closeCharacterDetailModalButtonEl = document.getElementById("closeCharacterDetailModalButton");

const screenEls = {
  fishing: document.getElementById("screen-fishing"),
  equipment: document.getElementById("screen-equipment"),
  shop: document.getElementById("screen-shop"),
  gacha: document.getElementById("screen-gacha")
};

const navButtons = document.querySelectorAll(".nav-button");
let currentDetailCharacterId = null;

export function setMessage(text) {
  if (messageEl) messageEl.textContent = text;
}

export function renderGold() {
  if (goldEl) goldEl.textContent = state.gold;
  if (goldEquipmentEl) goldEquipmentEl.textContent = state.gold;
  if (goldShopEl) goldShopEl.textContent = state.gold;
  if (goldGachaEl) goldGachaEl.textContent = state.gold;
}

export function renderLevelArea() {
  if (!levelAreaBoxEl) return;

  const currentArea = areas.find(area => area.id === state.currentAreaId);
  const requiredExp = getRequiredExp(state.level);
  const percent = Math.min(100, Math.floor((state.exp / requiredExp) * 100));

  levelAreaBoxEl.innerHTML = `
    <div><strong>레벨:</strong> Lv.${state.level}</div>
    <div><strong>현재 수역:</strong> ${currentArea ? currentArea.name : "알 수 없음"}</div>
    <div style="margin-top:8px;"><strong>EXP:</strong> ${state.exp} / ${requiredExp}</div>
    <div style="width:100%; height:14px; background:#dbe8f4; border-radius:999px; overflow:hidden; margin-top:8px;">
      <div style="width:${percent}%; height:100%; background:#4da6ff;"></div>
    </div>
  `;
}

export function renderAreaList() {
  if (!areaListBoxEl) return;

  areaListBoxEl.innerHTML = areas.map(area => {
    const unlocked = state.level >= area.unlockLevel;
    const selected = state.currentAreaId === area.id;

    return `
      <div class="equipment-line">
        <strong>${area.name}</strong><br>
        필요 레벨: Lv.${area.unlockLevel}<br>
        ${
          selected
            ? `<span>현재 선택 중</span>`
            : unlocked
              ? `<button class="small-button shop-equip" data-area-select="${area.id}">이동</button>`
              : `<span style="color:#888;">잠금 상태</span>`
        }
      </div>
    `;
  }).join("");

  areaListBoxEl.querySelectorAll("[data-area-select]").forEach(button => {
    button.addEventListener("click", () => {
      state.currentAreaId = button.dataset.areaSelect;
      renderLevelArea();
      renderAreaList();
      hideAreaModal();

      const area = areas.find(a => a.id === state.currentAreaId);
      setMessage(`${area ? area.name : "새 수역"}으로 이동했습니다.`);
    });
  });
}

export function showPatchNotesModal() {
  if (!patchNotesModalEl) return;
  patchNotesModalEl.classList.remove("hidden");
}

export function hidePatchNotesModal() {
  if (!patchNotesModalEl) return;
  patchNotesModalEl.classList.add("hidden");
}

export function bindPatchNotesModal() {
  if (closePatchNotesButtonEl) {
    closePatchNotesButtonEl.addEventListener("click", hidePatchNotesModal);
  }
}

export function showAreaModal() {
  if (!areaModalEl) return;
  renderAreaList();
  areaModalEl.classList.remove("hidden");
}

export function hideAreaModal() {
  if (!areaModalEl) return;
  areaModalEl.classList.add("hidden");
}

export function bindAreaModal() {
  if (closeAreaModalButtonEl) {
    closeAreaModalButtonEl.addEventListener("click", hideAreaModal);
  }
}

export function renderInventory() {
  if (!inventoryBoxEl) return;

  if (state.inventory.length === 0) {
    inventoryBoxEl.textContent = "보관 중인 물고기가 없습니다.";
    return;
  }

  inventoryBoxEl.textContent = state.inventory
    .map((fish, index) => `${index + 1}. ${fish.name} / ${fish.size}cm / ${fish.rank} / ${fish.price}G`)
    .join("\n");
}

export function renderHistory() {
  if (!historyBoxEl) return;

  if (state.history.length === 0) {
    historyBoxEl.textContent = "아직 기록이 없습니다.";
    return;
  }

  historyBoxEl.textContent = state.history
    .map((fish, index) => `${index + 1}. ${fish.name} / ${fish.size}cm / ${fish.rank} / ${fish.price}G`)
    .join("\n");
}

export function showMinigame() {
  if (!minigameWrapEl || !minigameHintEl) return;
  minigameWrapEl.classList.remove("hidden");
  minigameHintEl.classList.add("hidden");
}

export function hideMinigame() {
  if (!minigameWrapEl || !minigameHintEl) return;
  minigameWrapEl.classList.add("hidden");
  minigameHintEl.classList.remove("hidden");
}

export function renderMinigame() {
  const mg = state.minigame;

  if (progressFillEl) progressFillEl.style.width = `${mg.progress}%`;
  if (capturePercentEl) capturePercentEl.textContent = `${Math.round(mg.progress)}%`;
  if (fishMarkerEl) fishMarkerEl.style.top = `${mg.fishY}px`;

  if (captureZoneEl) {
    captureZoneEl.style.top = `${mg.zoneY}px`;
    captureZoneEl.style.height = `${mg.zoneHeight}px`;
  }
}

export function renderEquipment() {
  if (!equipmentBoxEl) return;

  const rodItem = gearItems.find(g => g.id === state.equippedGear.rod);
  const reelItem = gearItems.find(g => g.id === state.equippedGear.reel);
  const baitItem = gearItems.find(g => g.id === state.equippedGear.bait);
  const hookItem = gearItems.find(g => g.id === state.equippedGear.hook);

  equipmentBoxEl.innerHTML = `
    <div class="equipment-line">
      <strong>낚싯대</strong><br>
      <span style="color:#667; font-size:13px;">포획존 크기 / 포획존 관성 제어</span><br>
      현재 장착: ${rodItem ? rodItem.name : "없음"}
    </div>
    <div class="equipment-line">
      <strong>릴</strong><br>
      <span style="color:#667; font-size:13px;">포획 게이지 상승량 / 놓침 게이지 하락량</span><br>
      현재 장착: ${reelItem ? reelItem.name : "없음"}
    </div>
    <div class="equipment-line">
      <strong>미끼</strong><br>
      <span style="color:#667; font-size:13px;">특정 어종 등장 확률</span><br>
      현재 장착: ${baitItem ? baitItem.name : "없음"}
    </div>
    <div class="equipment-line">
      <strong>바늘</strong><br>
      <span style="color:#667; font-size:13px;">특정 어종 등장 확률 / 특수 훅</span><br>
      현재 장착: ${hookItem ? hookItem.name : "없음"}
    </div>
  `;
}

export function renderShop() {
  if (!shopBoxEl) return;

  const categories = [
    { key: "rod", title: "낚싯대", desc: "포획존 크기와 관성 제어를 조절합니다." },
    { key: "reel", title: "릴", desc: "포획 게이지 상승량과 놓침 시 하락량을 조절합니다." },
    { key: "bait", title: "미끼", desc: "특정 물고기가 더 잘 나오도록 확률에 영향을 줍니다." },
    { key: "hook", title: "바늘", desc: "특정 어종의 등장 확률에 영향을 줍니다." }
  ];

  shopBoxEl.innerHTML = categories
    .map(category => {
      const items = gearItems.filter(item => item.category === category.key);
      return `
        <div class="shop-category">
          <div class="shop-category-title">${category.title}</div>
          <div class="shop-category-desc">${category.desc}</div>
          ${items.map(renderShopItem).join("")}
        </div>
      `;
    })
    .join("");

  shopBoxEl.querySelectorAll("[data-buy-id]").forEach(button => {
    button.addEventListener("click", () => buyGear(button.dataset.buyId));
  });

  shopBoxEl.querySelectorAll("[data-equip-id]").forEach(button => {
    button.addEventListener("click", () => equipGear(button.dataset.equipId));
  });
}

function renderShopItem(item) {
  const owned = state.ownedGearIds.includes(item.id);
  const equipped = state.equippedGear[item.category] === item.id;

  return `
    <div class="shop-item">
      <strong>${item.name}</strong><br>
      가격: ${item.price}G<br>
      ${getEffectText(item)}<br>
      ${
        equipped
          ? `<span>현재 장착 중</span>`
          : owned
            ? `<button class="small-button shop-equip" data-equip-id="${item.id}">장착</button>`
            : `<button class="small-button shop-buy" data-buy-id="${item.id}">구매</button>`
      }
    </div>
  `;
}

function getEffectText(item) {
  if (item.category === "rod") {
    const zone = item.effect?.zoneHeightBonus || 0;
    const inertia = item.effect?.inertiaControl || 1;
    return `효과: 포획존 ${zone >= 0 ? "+" : ""}${zone}, 관성계수 x${inertia}`;
  }

  if (item.category === "reel") {
    const up = item.effect?.progressBonus || 0;
    const loss = item.effect?.lossReduction || 0;
    return `효과: 상승량 +${up}, 하락량 ${loss >= 0 ? "-" : "+"}${Math.abs(loss)}`;
  }

  if (item.category === "bait") {
    const fishBias = item.effect?.fishBias || [];
    return fishBias.length > 0 ? `효과: ${fishBias.join(", ")} 등장 확률 증가` : "효과: 기본";
  }

  if (item.category === "hook") {
    const fishBias = item.effect?.fishBias || [];
    return fishBias.length > 0 ? `효과: ${fishBias.join(", ")} 등장 확률 증가` : "효과: 기본";
  }

  return "효과: 없음";
}

export function renderCharacterUI() {
  if (!characterBoxEl) return;

  const ownedIds = Object.keys(state.ownedCharacters);

  if (ownedIds.length === 0) {
    characterBoxEl.innerHTML = "보유 캐릭터 없음";
    return;
  }

  characterBoxEl.innerHTML = ownedIds
    .map(id => {
      const char = characters.find(c => c.id === id);
      if (!char) return "";

      const star = state.ownedCharacters[id];
      const equipped = state.equippedCharacterId === id;

      return `
        <div class="equipment-line">
          <button class="character-card-button" data-character-detail="${id}" style="background:none; border:none; padding:0; margin:0 0 8px 0; width:100%; text-align:left;">
            <img src="${char.image}" alt="${char.name}" class="character-thumb rarity-${char.rarity}">
            <strong>${char.name}</strong> (${char.type})<br>
            현재 등급: ⭐${star}
          </button>
          ${
            equipped
              ? `<span>장착 중</span>`
              : `<button class="small-button shop-equip" data-character-equip="${id}">장착</button>`
          }
        </div>
      `;
    })
    .join("");

  characterBoxEl.querySelectorAll("[data-character-equip]").forEach(button => {
    button.addEventListener("click", () => {
      state.equippedCharacterId = button.dataset.characterEquip;
      renderCharacterUI();
      setMessage("캐릭터를 장착했습니다.");
    });
  });

  characterBoxEl.querySelectorAll("[data-character-detail]").forEach(button => {
    button.addEventListener("click", () => {
      showCharacterDetailModal(button.dataset.characterDetail);
    });
  });
}

export function bindNavigation() {
  navButtons.forEach(button => {
    button.addEventListener("click", () => {
      changeScreen(button.dataset.screen);
    });
  });
}

export function changeScreen(screenName) {
  Object.entries(screenEls).forEach(([key, el]) => {
    if (!el) return;
    el.classList.toggle("active", key === screenName);
  });

  navButtons.forEach(button => {
    button.classList.toggle("active", button.dataset.screen === screenName);
  });
}

export function showGachaRevealModal() {
  if (!gachaRevealModalEl) return;
  if (gachaRevealOrbEl) gachaRevealOrbEl.className = "gacha-orb orb-rare";
  if (gachaRevealTextEl) gachaRevealTextEl.textContent = "기운이 모이고 있습니다...";
  gachaRevealModalEl.classList.remove("hidden");
}

export function setGachaRevealStage(stage) {
  if (!gachaRevealOrbEl || !gachaRevealTextEl) return;

  if (stage === "rare") {
    gachaRevealOrbEl.className = "gacha-orb orb-rare";
    gachaRevealTextEl.textContent = "푸른 기운이 떨리고 있습니다...";
  } else if (stage === "epic") {
    gachaRevealOrbEl.className = "gacha-orb orb-epic";
    gachaRevealTextEl.textContent = "붉은 기운이 강해집니다...";
  } else if (stage === "legend") {
    gachaRevealOrbEl.className = "gacha-orb orb-legend";
    gachaRevealTextEl.textContent = "황금빛 기운이 폭발합니다!";
  }
}

export function hideGachaRevealModal() {
  if (!gachaRevealModalEl) return;
  gachaRevealModalEl.classList.add("hidden");
}

export function showGachaResultModal(character, star, descText) {
  if (!gachaModalEl) return;

  if (gachaModalImageEl) {
    gachaModalImageEl.src = character.image;
    gachaModalImageEl.className = `modal-character-image rarity-${character.rarity}`;
  }
  if (gachaModalRarityEl) gachaModalRarityEl.textContent = getRarityLabel(character.rarity);
  if (gachaModalNameEl) gachaModalNameEl.textContent = character.name;
  if (gachaModalTypeEl) gachaModalTypeEl.textContent = character.type;
  if (gachaModalStarEl) gachaModalStarEl.textContent = `⭐${star}`;
  if (gachaModalDescEl) gachaModalDescEl.textContent = descText;

  gachaModalEl.classList.remove("hidden");
}

export function hideGachaResultModal() {
  if (!gachaModalEl) return;
  gachaModalEl.classList.add("hidden");
}

export function bindGachaModal() {
  if (closeGachaModalButtonEl) {
    closeGachaModalButtonEl.addEventListener("click", hideGachaResultModal);
  }
}

export function showCharacterDetailModal(characterId) {
  const character = characters.find(c => c.id === characterId);
  if (!character || !characterDetailModalEl) return;

  currentDetailCharacterId = characterId;
  const star = state.ownedCharacters[characterId] || 1;

  if (characterDetailImageEl) {
    characterDetailImageEl.src = character.image;
    characterDetailImageEl.className = `modal-character-image rarity-${character.rarity}`;
  }
  if (characterDetailRarityEl) characterDetailRarityEl.textContent = getRarityLabel(character.rarity);
  if (characterDetailNameEl) characterDetailNameEl.textContent = character.name;
  if (characterDetailTypeEl) characterDetailTypeEl.textContent = character.type;
  if (characterDetailStarEl) characterDetailStarEl.textContent = `⭐${star}`;
  if (characterDetailSkillEl) characterDetailSkillEl.textContent = getCharacterSkillText(character, star);

  if (characterEquipButtonEl) {
    if (state.equippedCharacterId === characterId) {
      characterEquipButtonEl.textContent = "장착 중";
      characterEquipButtonEl.disabled = true;
    } else {
      characterEquipButtonEl.textContent = "장착";
      characterEquipButtonEl.disabled = false;
    }
  }

  characterDetailModalEl.classList.remove("hidden");
}

export function hideCharacterDetailModal() {
  if (!characterDetailModalEl) return;
  characterDetailModalEl.classList.add("hidden");
  currentDetailCharacterId = null;
}

export function bindCharacterDetailModal() {
  if (closeCharacterDetailModalButtonEl) {
    closeCharacterDetailModalButtonEl.addEventListener("click", hideCharacterDetailModal);
  }

  if (characterEquipButtonEl) {
    characterEquipButtonEl.addEventListener("click", () => {
      if (!currentDetailCharacterId) return;
      state.equippedCharacterId = currentDetailCharacterId;
      renderCharacterUI();
      setMessage("캐릭터를 장착했습니다.");
      hideCharacterDetailModal();
    });
  }
}

function getRarityLabel(rarity) {
  if (rarity === "legend") return "Legend";
  if (rarity === "epic") return "Epic";
  return "Rare";
}

function getCharacterSkillText(character, star) {
  if (character.effects.zoneHeight) {
    return `집중형 스킬\n포획존 높이 +${getEffectValue(character.effects.zoneHeight, star)}`;
  }
  if (character.effects.fishSlow) {
    return `제압형 스킬\n물고기 이동 속도 ${getEffectValue(character.effects.fishSlow, star)}% 감소`;
  }
  if (character.effects.progressUp) {
    return `숙련형 스킬\n포획 게이지 상승량 +${getEffectValue(character.effects.progressUp, star)}`;
  }
  if (character.effects.progressDown) {
    return `숙련형 스킬\n포획 게이지 하락량 -${getEffectValue(character.effects.progressDown, star)}`;
  }
  if (character.effects.rareChance) {
    return `주사위형 스킬\n희귀 물고기 등장 확률 +${getEffectValue(character.effects.rareChance, star)}%`;
  }
  return "스킬 정보 없음";
}

function getEffectValue(values, star) {
  const index = Math.max(0, Math.min(star - 1, values.length - 1));
  return values[index];
}