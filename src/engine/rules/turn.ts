import type { Draft } from "immer";
import { otherPlayer, playerLabel } from "../cardHelpers";
import type { GameState, PlayerId } from "../types";

/**
 * Roba `count` cartas para `playerId`. Si el mazo se vacía en el proceso, termina la partida
 * de inmediato (REGLAS.md §2.2) y no roba el resto.
 *
 * Si quien roba es el jugador activo y su mano queda por encima de 7, activa el gate de
 * descarte (`mustDiscardToLimit`) para bloquear el resto de acciones de ese turno hasta que
 * descarte — red de seguridad para efectos como Estudio Arcano (ver plan de implementación).
 */
export function drawCardsForPlayer(draft: Draft<GameState>, playerId: PlayerId, count: number): void {
  const player = draft.players[playerId];
  for (let i = 0; i < count; i++) {
    if (draft.winner) return;
    if (player.deck.length === 0) {
      draft.winner = otherPlayer(playerId);
      draft.winReason = "empty_deck";
      draft.log.push({
        turn: draft.turnNumber,
        player: "system",
        message: `${playerLabel(playerId)} debe robar pero su Mazo Principal está vacío. ${playerLabel(otherPlayer(playerId))} gana la partida.`,
      });
      return;
    }
    const card = player.deck.shift()!;
    player.hand.push(card);
  }

  if (playerId === draft.currentPlayer && player.hand.length > 7) {
    draft.mustDiscardToLimit = true;
    draft.log.push({
      turn: draft.turnNumber,
      player: playerId,
      message: `${playerLabel(playerId)} superó el límite de mano y debe descartar hasta 7.`,
    });
  }
}

/** Inicia la fase de robo del turno activo. Punto de entrada único tras START_GAME/END_TURN. */
export function beginTurn(draft: Draft<GameState>): void {
  draft.phase = "draw";
  const player = draft.players[draft.currentPlayer];

  // Si la mano ya tiene 7+ cartas antes de robar, se descarta hasta 6 y luego se roba 1 (neto 7).
  if (player.hand.length > 6) {
    draft.mustDiscardToLimit = true;
    draft.log.push({
      turn: draft.turnNumber,
      player: draft.currentPlayer,
      message: `${playerLabel(draft.currentPlayer)} tiene la mano llena y debe descartar antes de robar.`,
    });
    return;
  }
  performDraw(draft);
}

export function performDraw(draft: Draft<GameState>): void {
  drawCardsForPlayer(draft, draft.currentPlayer, 1);
  if (draft.winner) return;
  draft.log.push({
    turn: draft.turnNumber,
    player: draft.currentPlayer,
    message: `${playerLabel(draft.currentPlayer)} robó 1 carta.`,
  });
  draft.phase = "summon";
}

/** Resuelve un DISCARD_TO_LIMIT ya validado por selectors.validateDiscardToLimit. */
export function resolveDiscardToLimit(draft: Draft<GameState>, instanceId: string): void {
  const player = draft.players[draft.currentPlayer];
  const idx = player.hand.findIndex((c) => c.instanceId === instanceId);
  if (idx === -1) return;
  const [card] = player.hand.splice(idx, 1);
  player.graveyard.push(card);
  draft.log.push({
    turn: draft.turnNumber,
    player: draft.currentPlayer,
    message: `${playerLabel(draft.currentPlayer)} descartó 1 carta.`,
  });

  if (draft.phase === "draw") {
    if (player.hand.length > 6) return; // sigue por encima del límite, debe seguir descartando
    draft.mustDiscardToLimit = false;
    performDraw(draft);
    return;
  }

  if (player.hand.length > 7) return; // sigue por encima del límite, debe seguir descartando
  draft.mustDiscardToLimit = false;
}

/** Restaura ATK a su valor base al final de cada turno ("hasta el final del turno"). */
function resetAttackBuffs(draft: Draft<GameState>): void {
  for (const playerId of ["player", "opponent"] as const) {
    for (const slot of draft.players[playerId].board.monsterSlots) {
      if (slot) slot.currentAttack = undefined;
    }
  }
}

export function endTurn(draft: Draft<GameState>): void {
  const player = draft.players[draft.currentPlayer];
  player.normalSummonUsed = false;
  player.spellPlayedThisTurn = false;
  player.trapActivatedThisTurn = false;
  for (const slot of player.board.monsterSlots) {
    if (slot) slot.hasAttackedThisTurn = false;
  }
  resetAttackBuffs(draft);

  draft.log.push({
    turn: draft.turnNumber,
    player: draft.currentPlayer,
    message: `${playerLabel(draft.currentPlayer)} terminó su turno.`,
  });

  draft.currentPlayer = otherPlayer(draft.currentPlayer);
  draft.turnNumber += 1;
  beginTurn(draft);
}
