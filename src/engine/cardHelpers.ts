import { getCardDefinition } from "../data/cards";
import type { BoardState, CardDefinition, CardInstance, PlayerId } from "./types";

export function otherPlayer(id: PlayerId): PlayerId {
  return id === "player" ? "opponent" : "player";
}

export function playerLabel(id: PlayerId): string {
  return id === "player" ? "Jugador" : "Oponente";
}

export function getDefinition(instance: CardInstance): CardDefinition {
  return getCardDefinition(instance.definitionId);
}

/** ATK base según los datos de la carta (solo válido para monstruos/guardianes). */
export function getBaseAttack(def: CardDefinition): number {
  if (def.type === "monster" || def.type === "guardian") return def.attack;
  throw new Error(`La carta ${def.id} no tiene ATK (tipo ${def.type}).`);
}

/** ATK vigente de una instancia en campo, incluyendo buffs temporales. */
export function getEffectiveAttack(instance: CardInstance): number {
  if (instance.currentAttack !== undefined) return instance.currentAttack;
  return getBaseAttack(getDefinition(instance));
}

export function findBoardSlotIndex(board: BoardState, instanceId: string): number {
  return board.monsterSlots.findIndex((slot) => slot?.instanceId === instanceId);
}

export function isMonsterCardInstance(instance: CardInstance): boolean {
  const def = getDefinition(instance);
  return def.type === "monster" || def.type === "guardian";
}
