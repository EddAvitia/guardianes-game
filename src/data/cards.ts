import type { CardDefinition, EffectCardDef, MonsterCardDef } from "../engine/types";
import { guardianCards } from "./guardians";

// --- Monstruos: 18 cartas, curva 8×Nivel1 / 6×Nivel2 / 4×Nivel3 ---
// `copies` indica cuántas copias físicas de esta definición entran al mazo de 30.

interface MonsterEntry extends MonsterCardDef {
  copies: number;
}

export const monsterCards: MonsterEntry[] = [
  // Nivel 1 — 0 sacrificios (8 copias en total)
  { id: "mon-lobo-salvaje", name: "Lobo Salvaje", type: "monster", level: 1, attack: 3, image: "wolf", copies: 2 },
  { id: "mon-mago-aprendiz", name: "Mago Aprendiz", type: "monster", level: 1, attack: 2, image: "mage", copies: 2 },
  { id: "mon-caballero-joven", name: "Caballero Joven", type: "monster", level: 1, attack: 4, image: "knight", copies: 1 },
  { id: "mon-arquero-veloz", name: "Arquero Veloz", type: "monster", level: 1, attack: 3, image: "archer", copies: 1 },
  { id: "mon-duende-travieso", name: "Duende Travieso", type: "monster", level: 1, attack: 2, image: "goblin", copies: 1 },
  { id: "mon-explorador-novato", name: "Explorador Novato", type: "monster", level: 1, attack: 1, image: "scout", copies: 1 },

  // Nivel 2 — 1 sacrificio (6 copias en total)
  { id: "mon-bestia-guerra", name: "Bestia de Guerra", type: "monster", level: 2, attack: 7, image: "warbeast", copies: 2 },
  { id: "mon-caballero-hierro", name: "Caballero de Hierro", type: "monster", level: 2, attack: 6, image: "ironknight", copies: 1 },
  { id: "mon-jinete-fantasma", name: "Jinete Fantasma", type: "monster", level: 2, attack: 6, image: "ghostrider", copies: 1 },
  { id: "mon-chaman-tribu", name: "Chamán de la Tribu", type: "monster", level: 2, attack: 5, image: "shaman", copies: 1 },
  { id: "mon-golem-piedra", name: "Golem de Piedra", type: "monster", level: 2, attack: 4, image: "golem", copies: 1 },

  // Nivel 3 — 2 sacrificios (4 copias en total)
  { id: "mon-titan-ancestral", name: "Titán Ancestral", type: "monster", level: 3, attack: 10, image: "titan", copies: 1 },
  { id: "mon-fenix-carmesi", name: "Fénix Carmesí", type: "monster", level: 3, attack: 9, image: "phoenix", copies: 1 },
  { id: "mon-dragon-rojo", name: "Dragón Rojo", type: "monster", level: 3, attack: 8, image: "dragon", copies: 1 },
  { id: "mon-senor-sombras", name: "Señor de las Sombras", type: "monster", level: 3, attack: 7, image: "shadowlord", copies: 1 },
];

// --- Magias: 7 cartas, 1 copia c/u ---

export const spellCards: EffectCardDef[] = [
  {
    id: "spell-fuerza-suprema",
    name: "Fuerza Suprema",
    type: "spell",
    image: "spell-buff",
    description: "Un monstruo propio gana +5 ATK hasta el final del turno.",
    effect: { kind: "buffAttack", amount: 5 },
    validTargets: [{ kind: "ownMonster", count: 1 }],
    conditions: [],
  },
  {
    id: "spell-impulso-guerra",
    name: "Impulso de Guerra",
    type: "spell",
    image: "spell-buff",
    description: "Un monstruo propio gana +3 ATK hasta el final del turno.",
    effect: { kind: "buffAttack", amount: 3 },
    validTargets: [{ kind: "ownMonster", count: 1 }],
    conditions: [],
  },
  {
    id: "spell-golpe-certero",
    name: "Golpe Certero",
    type: "spell",
    image: "spell-destroy",
    description: "Destruye 1 monstruo rival con ATK 4 o menos.",
    effect: { kind: "destroyMonster" },
    validTargets: [{ kind: "opponentMonster", count: 1 }],
    conditions: [{ kind: "targetAttackAtMost", value: 4 }],
  },
  {
    id: "spell-resurreccion-menor",
    name: "Resurrección Menor",
    type: "spell",
    image: "spell-revive",
    description: "Devuelve al campo 1 monstruo propio de Nivel 2 o menor desde tu Cementerio.",
    effect: { kind: "reviveMonster" },
    validTargets: [{ kind: "ownGraveyardMonster", count: 1 }],
    conditions: [{ kind: "targetLevelAtMost", value: 2 }, { kind: "freeSlotAvailable" }],
  },
  {
    id: "spell-llamado-guardianes",
    name: "Llamado de los Guardianes",
    type: "spell",
    image: "spell-guardian",
    description: "Invoca 1 Guardián de tu Mazo de Guardianes al campo.",
    effect: { kind: "summonGuardian" },
    validTargets: [{ kind: "none", count: 0 }],
    conditions: [{ kind: "freeSlotAvailable" }, { kind: "guardianDeckNotEmpty" }],
  },
  {
    id: "spell-reencuentro-rebano",
    name: "Reencuentro con el Rebaño",
    type: "spell",
    image: "spell-guardian",
    description: "Devuelve 1 Guardián de tu Cementerio a tu Mazo de Guardianes.",
    effect: { kind: "recoverGuardian" },
    validTargets: [{ kind: "ownGraveyardGuardian", count: 1 }],
    conditions: [{ kind: "guardianDeckNotFull" }],
  },
  {
    id: "spell-estudio-arcano",
    name: "Estudio Arcano",
    type: "spell",
    image: "spell-draw",
    description: "Roba 2 cartas.",
    effect: { kind: "drawCards", amount: 2 },
    validTargets: [{ kind: "none", count: 0 }],
    conditions: [],
  },
];

// --- Trampas: 5 cartas, 1 copia c/u ---

export const trapCards: EffectCardDef[] = [
  {
    id: "trap-intervencion",
    name: "Intervención",
    type: "trap",
    image: "trap-negate",
    description: "Cancela el efecto de una Magia o Trampa que tu oponente está activando.",
    effect: { kind: "negateActivation" },
    validTargets: [{ kind: "none", count: 0 }],
    conditions: [],
    respondsTo: ["spellActivated", "trapActivated"],
  },
  {
    id: "trap-muro-improvisado",
    name: "Muro Improvisado",
    type: "trap",
    image: "trap-wall",
    description: "Destruye al monstruo que está atacando.",
    effect: { kind: "destroyMonster" },
    validTargets: [{ kind: "opponentMonster", count: 1 }],
    conditions: [],
    respondsTo: ["attackDeclared"],
  },
  {
    id: "trap-contragolpe",
    name: "Contragolpe",
    type: "trap",
    image: "trap-counter",
    description: "El monstruo propio atacado gana +4 ATK hasta el final del turno.",
    effect: { kind: "buffAttack", amount: 4 },
    validTargets: [{ kind: "ownMonster", count: 1 }],
    conditions: [],
    respondsTo: ["attackDeclared"],
  },
  {
    id: "trap-vigilancia",
    name: "Vigilancia",
    type: "trap",
    image: "trap-draw",
    description: "Roba 1 carta.",
    effect: { kind: "drawCards", amount: 1 },
    validTargets: [{ kind: "none", count: 0 }],
    conditions: [],
    respondsTo: ["attackDeclared", "spellActivated", "trapActivated"],
  },
  {
    id: "trap-refuerzo-emergencia",
    name: "Refuerzo de Emergencia",
    type: "trap",
    image: "trap-guardian",
    description: "Invoca 1 Guardián de tu Mazo de Guardianes al campo.",
    effect: { kind: "summonGuardian" },
    validTargets: [{ kind: "none", count: 0 }],
    conditions: [{ kind: "freeSlotAvailable" }, { kind: "guardianDeckNotEmpty" }],
    respondsTo: ["attackDeclared", "spellActivated"],
  },
];

export const allCardDefinitions: CardDefinition[] = [
  ...monsterCards.map(({ copies: _copies, ...def }) => def),
  ...spellCards,
  ...trapCards,
  ...guardianCards,
];

// Punto de extensión para pools de cartas adicionales (ver data/cardPool.ts, usado por el
// selector de mazo de mobile): se registran aquí en vez de que este archivo importe cardPool.ts
// directamente, para evitar un import circular (cardPool.ts sí importa de aquí). No afecta a
// `allCardDefinitions` ni a `buildStandardDeck()` — solo amplía lo que `getCardDefinition` sabe
// resolver, así que el desktop y los mazos originales quedan exactamente igual.
const additionalDefinitions: CardDefinition[] = [];

export function registerCardDefinitions(defs: CardDefinition[]): void {
  additionalDefinitions.push(...defs);
}

export function getCardDefinition(definitionId: string): CardDefinition {
  const def = allCardDefinitions.find((c) => c.id === definitionId) ?? additionalDefinitions.find((c) => c.id === definitionId);
  if (!def) throw new Error(`Definición de carta desconocida: ${definitionId}`);
  return def;
}
