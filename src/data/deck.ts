import { shuffle } from "../engine/shuffle";
import type { CardInstance, EffectCardDef, MonsterCardDef } from "../engine/types";
import { monsterCards, spellCards, trapCards } from "./cards";
import { DECK_POOL } from "./cardPool";
import { GUARDIANS_PER_PLAYER, guardianCards } from "./guardians";

let instanceCounter = 0;

/** IDs deterministas y únicos por instancia física de carta (no dependen de Math.random). */
function nextInstanceId(definitionId: string): string {
  instanceCounter += 1;
  return `${definitionId}#${instanceCounter}`;
}

function createInstance(definitionId: string): CardInstance {
  return { instanceId: nextInstanceId(definitionId), definitionId };
}

/** Construye las 30 cartas del Mazo Principal (18 monstruos + 7 magias + 5 trampas), sin barajar. */
export function buildStandardDeck(): CardInstance[] {
  const cards: CardInstance[] = [];
  for (const monster of monsterCards) {
    for (let i = 0; i < monster.copies; i++) {
      cards.push(createInstance(monster.id));
    }
  }
  for (const spell of spellCards) {
    cards.push(createInstance(spell.id));
  }
  for (const trap of trapCards) {
    cards.push(createInstance(trap.id));
  }
  return cards;
}

/** Construye un Mazo Principal a partir de una lista explícita de definitionIds (usado por el
 * selector de mazo de mobile — ver DeckBuilderScreen). A diferencia de `buildStandardDeck()`,
 * cada id aparece una sola vez (el mazo elegido son 30 cartas *distintas* del pool de 100). */
export function buildDeckFromIds(definitionIds: string[]): CardInstance[] {
  return definitionIds.map((id) => createInstance(id));
}

const RECOMMENDED_COUNTS = { level1: 8, level2: 6, level3: 4, spells: 7, traps: 5 } as const;

/** Arma un mazo de 30 cartas distintas del pool de 100 respetando la curva recomendada (misma
 * proporción que el Mazo Principal original: 8 Nivel1 + 6 Nivel2 + 4 Nivel3 + 7 Magias + 5
 * Trampas — ver REGLAS.md). Usado tanto por el botón "Mazo recomendado" del jugador como para
 * el mazo del rival en mobile (cada partida recibe su propia selección al azar). */
export function recommendedRandomDeckIds(rng: () => number = Math.random): string[] {
  const monsters = DECK_POOL.filter((c): c is MonsterCardDef => c.type === "monster");
  const spells = DECK_POOL.filter((c): c is EffectCardDef => c.type === "spell");
  const traps = DECK_POOL.filter((c): c is EffectCardDef => c.type === "trap");

  function pick(pool: { id: string }[], count: number): string[] {
    return shuffle(
      pool.map((c) => c.id),
      rng,
    ).slice(0, count);
  }

  return [
    ...pick(
      monsters.filter((m) => m.level === 1),
      RECOMMENDED_COUNTS.level1,
    ),
    ...pick(
      monsters.filter((m) => m.level === 2),
      RECOMMENDED_COUNTS.level2,
    ),
    ...pick(
      monsters.filter((m) => m.level === 3),
      RECOMMENDED_COUNTS.level3,
    ),
    ...pick(spells, RECOMMENDED_COUNTS.spells),
    ...pick(traps, RECOMMENDED_COUNTS.traps),
  ];
}

/** Construye el Mazo de Guardianes de un jugador a partir de las 4 definiciones elegidas
 * (normalmente las 4 son la misma: cada jugador elige 1 tipo de Guardián, ver GuardianSelectScreen). */
export function buildGuardianDeck(definitionIds: string[]): CardInstance[] {
  return definitionIds.map((id) => createInstance(id));
}

/** 4 copias de un único tipo de Guardián. */
export function guardianIdsFor(definitionId: string): string[] {
  return Array.from({ length: GUARDIANS_PER_PLAYER }, () => definitionId);
}

/** Selección por defecto (el primero del roster) para cuando no se eligió explícitamente. */
export function defaultGuardianIds(): string[] {
  return guardianIdsFor(guardianCards[0].id);
}

/** Elige 1 tipo de Guardián al azar del roster y devuelve sus 4 copias (usado por el oponente). */
export function randomGuardianIds(rng: () => number = Math.random): string[] {
  const [chosen] = shuffle(
    guardianCards.map((g) => g.id),
    rng,
  );
  return guardianIdsFor(chosen);
}
