import type { Draft } from "immer";
import { getEffectiveAttack, playerLabel } from "./cardHelpers";
import { drawCardsForPlayer } from "./rules/turn";
import type { EffectCardDef, GameState, PlayerId } from "./types";

function findOnAnyBoard(draft: Draft<GameState>, instanceId: string): { playerId: PlayerId; slotIndex: number } | null {
  for (const playerId of ["player", "opponent"] as const) {
    const idx = draft.players[playerId].board.monsterSlots.findIndex((s) => s?.instanceId === instanceId);
    if (idx !== -1) return { playerId, slotIndex: idx };
  }
  return null;
}

function sendBoardSlotToGraveyard(draft: Draft<GameState>, playerId: PlayerId, slotIndex: number): void {
  const card = draft.players[playerId].board.monsterSlots[slotIndex];
  if (!card) return;
  draft.players[playerId].board.monsterSlots[slotIndex] = null;
  draft.players[playerId].graveyard.push(card);
}

/**
 * Aplica el efecto de una Magia o Trampa ya validada (objetivos correctos, condiciones
 * cumplidas). `activator` es quien la activó (para Trampas, el jugador que responde).
 */
export function applyEffect(draft: Draft<GameState>, activator: PlayerId, def: EffectCardDef, targets: string[]): void {
  const label = playerLabel(activator);
  switch (def.effect.kind) {
    case "buffAttack": {
      const loc = findOnAnyBoard(draft, targets[0]);
      if (!loc) return;
      const instance = draft.players[loc.playerId].board.monsterSlots[loc.slotIndex]!;
      const amount = def.effect.amount ?? 0;
      instance.currentAttack = getEffectiveAttack(instance) + amount;
      draft.log.push({
        turn: draft.turnNumber,
        player: activator,
        message: `${label} activó ${def.name}: +${amount} ATK (ahora ${instance.currentAttack}).`,
      });
      break;
    }
    case "destroyMonster": {
      const loc = findOnAnyBoard(draft, targets[0]);
      if (!loc) return;
      sendBoardSlotToGraveyard(draft, loc.playerId, loc.slotIndex);
      draft.log.push({ turn: draft.turnNumber, player: activator, message: `${label} activó ${def.name}: destruyó un monstruo.` });
      break;
    }
    case "reviveMonster": {
      const player = draft.players[activator];
      const gyIdx = player.graveyard.findIndex((c) => c.instanceId === targets[0]);
      const freeSlot = player.board.monsterSlots.findIndex((s) => s === null);
      if (gyIdx === -1 || freeSlot === -1) return;
      const [card] = player.graveyard.splice(gyIdx, 1);
      card.currentAttack = undefined;
      card.summonedTurn = draft.turnNumber;
      card.hasAttackedThisTurn = false;
      player.board.monsterSlots[freeSlot] = card;
      draft.log.push({ turn: draft.turnNumber, player: activator, message: `${label} activó ${def.name}: revivió un monstruo del Cementerio.` });
      break;
    }
    case "summonGuardian": {
      const player = draft.players[activator];
      const freeSlot = player.board.monsterSlots.findIndex((s) => s === null);
      if (player.guardianDeck.length === 0 || freeSlot === -1) return;
      const guardian = player.guardianDeck.pop()!;
      guardian.currentAttack = undefined;
      guardian.summonedTurn = draft.turnNumber;
      guardian.hasAttackedThisTurn = false;
      player.board.monsterSlots[freeSlot] = guardian;
      draft.log.push({ turn: draft.turnNumber, player: activator, message: `${label} activó ${def.name}: invocó un Guardián al campo.` });
      break;
    }
    case "recoverGuardian": {
      const player = draft.players[activator];
      const gyIdx = player.graveyard.findIndex((c) => c.instanceId === targets[0]);
      if (gyIdx === -1 || player.guardianDeck.length >= 4) return;
      const [card] = player.graveyard.splice(gyIdx, 1);
      player.guardianDeck.push(card);
      draft.log.push({ turn: draft.turnNumber, player: activator, message: `${label} activó ${def.name}: recuperó 1 Guardián a su Mazo de Guardianes.` });
      break;
    }
    case "drawCards": {
      const amount = def.effect.amount ?? 1;
      drawCardsForPlayer(draft, activator, amount);
      draft.log.push({ turn: draft.turnNumber, player: activator, message: `${label} activó ${def.name}: robó ${amount} carta(s).` });
      break;
    }
    case "negateActivation": {
      if (draft.pendingAction) draft.pendingAction.cancelled = true;
      draft.log.push({ turn: draft.turnNumber, player: activator, message: `${label} activó ${def.name}: canceló el efecto de la acción rival.` });
      break;
    }
  }
}
