import type { CardType } from "../engine/types";

// Arte placeholder: un emoji por clave `image` de datos/cards.ts y datos/guardians.ts.
// Sin ilustraciones — decisión del usuario para este prototipo (ver plan de implementación).
const EMOJI_BY_IMAGE_KEY: Record<string, string> = {
  wolf: "🐺",
  mage: "🧙",
  knight: "⚔️",
  archer: "🏹",
  goblin: "👺",
  scout: "🧭",
  warbeast: "🐗",
  ironknight: "🛡️",
  ghostrider: "💀",
  shaman: "🔮",
  golem: "🗿",
  titan: "🗻",
  phoenix: "🔥",
  dragon: "🐉",
  shadowlord: "🌑",
  "spell-buff": "⬆️",
  "spell-destroy": "💥",
  "spell-revive": "✨",
  "spell-guardian": "🔔",
  "spell-draw": "🎴",
  "trap-negate": "🚫",
  "trap-wall": "🧱",
  "trap-counter": "🔁",
  "trap-draw": "🃏",
  "trap-guardian": "🐾",
  "guardian-goat": "🐐",
  "guardian-cat": "🐈",
  "guardian-frog": "🐸",
  "guardian-pup": "🐶",
  "guardian-owl": "🦉",
  "guardian-turtle": "🐢",
  "guardian-fox": "🦊",
  "guardian-bear": "🐻",
};

export function emojiForImageKey(imageKey: string): string {
  return EMOJI_BY_IMAGE_KEY[imageKey] ?? "🎴";
}

// --- Arte real placeholder (referencias/cards/, ver plan de implementación mobile) ---
// No hay 1:1 con las 18/7/5/8 definiciones de cartas — se reparte cíclicamente dentro de
// cada tipo mediante un hash estable del id, así cada carta conserva siempre la misma imagen
// entre renders sin necesitar mantener una tabla manual. El usuario reemplazará estas imágenes
// más adelante (algunas son escaneos reales de cartas Yu-Gi-Oh!, solo para desarrollo local).
import monster1 from "../ui-mobile/assets/cards/monster1.png";
import monster2 from "../ui-mobile/assets/cards/monster2.webp";
import monster3 from "../ui-mobile/assets/cards/monster3.webp";
import monster4 from "../ui-mobile/assets/cards/monster4.webp";
import monster5 from "../ui-mobile/assets/cards/monster5.webp";
import monster6 from "../ui-mobile/assets/cards/monster6.webp";
import magic1 from "../ui-mobile/assets/cards/magic1.png";
import magic2 from "../ui-mobile/assets/cards/magic2.webp";
import magic3 from "../ui-mobile/assets/cards/magic3.jpeg";
import trap1 from "../ui-mobile/assets/cards/trap1.png";
import guardian1 from "../ui-mobile/assets/cards/guardian1.jpeg";
import guardian2 from "../ui-mobile/assets/cards/guardian2.png";
import cardBackImg from "../ui-mobile/assets/cards/card-back.webp";

const TYPE_IMAGE_POOL: Record<CardType, string[]> = {
  monster: [monster1, monster2, monster3, monster4, monster5, monster6],
  spell: [magic1, magic2, magic3],
  trap: [trap1],
  guardian: [guardian1, guardian2],
};

function stableIndex(id: string, mod: number): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return hash % mod;
}

/** Imagen real (placeholder) para una definición de carta, o undefined si el tipo no tiene pool. */
export function realArtForCard(definitionId: string, type: CardType): string | undefined {
  const pool = TYPE_IMAGE_POOL[type];
  if (!pool || pool.length === 0) return undefined;
  return pool[stableIndex(definitionId, pool.length)];
}

export const cardBackArt = cardBackImg;
