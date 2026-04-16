import { sellAllFish } from "./inventory.js";
import { bindFishingControlEvents, hookFish, startFishing } from "./fishing.js";
import { drawCharacter } from "./gacha.js";
import {
  bindAreaModal,
  bindCharacterDetailModal,
  bindGachaModal,
  bindNavigation,
  bindPatchNotesModal,
  renderAreaList,
  renderCharacterUI,
  renderEquipment,
  renderGold,
  renderHistory,
  renderInventory,
  renderLevelArea,
  renderShop,
  setMessage,
  showAreaModal,
  showPatchNotesModal
} from "./ui.js";

const startFishingButton = document.getElementById("startFishingButton");
const hookButton = document.getElementById("hookButton");
const sellAllButton = document.getElementById("sellAllButton");
const gachaButton = document.getElementById("gachaButton");
const openAreaModalButton = document.getElementById("openAreaModalButton");
const openPatchNotesButton = document.getElementById("openPatchNotesButton");

function init() {
  renderGold();
  renderLevelArea();
  renderAreaList();
  renderInventory();
  renderHistory();
  renderEquipment();
  renderShop();
  renderCharacterUI();
  setMessage("낚시를 시작해 보세요.");

  if (startFishingButton) startFishingButton.addEventListener("click", startFishing);
  if (hookButton) hookButton.addEventListener("click", hookFish);
  if (sellAllButton) sellAllButton.addEventListener("click", sellAllFish);
  if (gachaButton) gachaButton.addEventListener("click", drawCharacter);
  if (openAreaModalButton) openAreaModalButton.addEventListener("click", showAreaModal);
  if (openPatchNotesButton) openPatchNotesButton.addEventListener("click", showPatchNotesModal);

  bindFishingControlEvents();
  bindNavigation();
  bindGachaModal();
  bindCharacterDetailModal();
  bindAreaModal();
  bindPatchNotesModal();
}

init();