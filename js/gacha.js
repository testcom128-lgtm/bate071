import { characters } from "../data/characterData.js";
import { state } from "./state.js";
import {
  hideGachaRevealModal,
  renderCharacterUI,
  renderGold,
  setGachaRevealStage,
  setMessage,
  showGachaResultModal,
  showGachaRevealModal
} from "./ui.js";

const GACHA_COST = 300;

export async function drawCharacter() {
  if (state.gold < GACHA_COST) {
    setMessage("골드 부족!");
    return;
  }

  state.gold -= GACHA_COST;
  renderGold();

  const rand = Math.random();
  let rarity = "rare";
  let pool;

  if (rand < 0.05) {
    rarity = "legend";
    pool = characters.filter(c => c.rarity === "legend");
  } else if (rand < 0.3) {
    rarity = "epic";
    pool = characters.filter(c => c.rarity === "epic");
  } else {
    rarity = "rare";
    pool = characters.filter(c => c.rarity === "rare");
  }

  const picked = pool[Math.floor(Math.random() * pool.length)];

  showGachaRevealModal();
  await playRevealSequence(rarity);
  hideGachaRevealModal();

  let descText = "";
  let finalStar = 1;

  if (!state.ownedCharacters[picked.id]) {
    state.ownedCharacters[picked.id] = 1;
    finalStar = 1;
    descText = "새 캐릭터 획득!";
    setMessage(`${picked.name} 획득! (1성)`);
  } else {
    const star = state.ownedCharacters[picked.id];

    if (star < 5) {
      state.ownedCharacters[picked.id]++;
      finalStar = state.ownedCharacters[picked.id];
      descText = `중복 획득! ${finalStar}성으로 상승`;
      setMessage(`${picked.name} 중복! → ${finalStar}성`);
    } else {
      finalStar = 5;
      state.gold += 150;
      descText = "5성 중복! 150G 환급";
      setMessage(`${picked.name} 5성 중복 → 150G 환급`);
      renderGold();
    }
  }

  renderCharacterUI();
  showGachaResultModal(picked, finalStar, descText);
}

async function playRevealSequence(rarity) {
  setGachaRevealStage("rare");
  await wait(550);

  if (rarity === "rare") {
    await wait(450);
    return;
  }

  setGachaRevealStage("epic");
  await wait(650);

  if (rarity === "epic") {
    await wait(450);
    return;
  }

  setGachaRevealStage("legend");
  await wait(800);
}

function wait(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}