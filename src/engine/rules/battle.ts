import type { Draft } from "immer";
import { getDefinition, getEffectiveAttack, otherPlayer, playerLabel } from "../cardHelpers";
import type { GameState, PlayerId } from "../types";

/**
 * Quita 1 Guardián disponible de `playerId` (primero del Mazo de Guardianes; si está vacío,
 * de uno que esté en el campo — solo alcanzable si una Trampa lo invocó en respuesta a este
 * mismo ataque directo). Si no tiene ninguno en ningún lado, pierde la partida.
 */
export function destroyOneGuardian(draft: Draft<GameState>, playerId: PlayerId): void {
  const player = draft.players[playerId];

  if (player.guardianDeck.length > 0) {
    const guardian = player.guardianDeck.pop()!;
    player.graveyard.push(guardian);
    draft.log.push({
      turn: draft.turnNumber,
      player: "system",
      message: `Ataque directo: 1 Guardián de ${playerLabel(playerId)} fue destruido (le quedan ${player.guardianDeck.length}).`,
    });
    return;
  }

  const fieldGuardianSlot = player.board.monsterSlots.findIndex((s) => s !== null && getDefinition(s).type === "guardian");
  if (fieldGuardianSlot !== -1) {
    const guardian = player.board.monsterSlots[fieldGuardianSlot]!;
    player.board.monsterSlots[fieldGuardianSlot] = null;
    player.graveyard.push(guardian);
    draft.log.push({
      turn: draft.turnNumber,
      player: "system",
      message: `Ataque directo: el único Guardián de ${playerLabel(playerId)} estaba en el campo y fue destruido.`,
    });
    return;
  }

  draft.winner = otherPlayer(playerId);
  draft.winReason = "no_guardians";
  draft.log.push({
    turn: draft.turnNumber,
    player: "system",
    message: `${playerLabel(playerId)} no tiene Guardianes disponibles. ${playerLabel(otherPlayer(playerId))} gana la partida.`,
  });
}

/**
 * Resuelve el ataque activo en `draft.pendingAction` (debe ser de tipo "attackDeclared").
 * No lo limpia: el llamador (reducer) es responsable de poner `draft.pendingAction = null`.
 */
export function resolveAttack(draft: Draft<GameState>): void {
  const pending = draft.pendingAction;
  if (!pending || pending.payload.kind !== "attack") return;
  const { attackerInstanceId, targetInstanceId } = pending.payload;
  const attackerOwner = pending.controller;
  const defenderOwner = otherPlayer(attackerOwner);

  const attackerSlotIdx = draft.players[attackerOwner].board.monsterSlots.findIndex(
    (s) => s?.instanceId === attackerInstanceId,
  );
  if (attackerSlotIdx === -1) {
    draft.log.push({
      turn: draft.turnNumber,
      player: "system",
      message: "El monstruo atacante ya no está en el campo; el ataque no se resuelve.",
    });
    return;
  }
  const attacker = draft.players[attackerOwner].board.monsterSlots[attackerSlotIdx]!;
  attacker.hasAttackedThisTurn = true;

  if (targetInstanceId === "direct") {
    draft.log.push({
      turn: draft.turnNumber,
      player: attackerOwner,
      message: `${playerLabel(attackerOwner)} realiza un ataque directo.`,
    });
    destroyOneGuardian(draft, defenderOwner);
    return;
  }

  const defenderSlotIdx = draft.players[defenderOwner].board.monsterSlots.findIndex(
    (s) => s?.instanceId === targetInstanceId,
  );
  if (defenderSlotIdx === -1) {
    draft.log.push({
      turn: draft.turnNumber,
      player: "system",
      message: "El objetivo ya no está en el campo; el ataque no se resuelve.",
    });
    return;
  }
  const defender = draft.players[defenderOwner].board.monsterSlots[defenderSlotIdx]!;
  const attackerName = getDefinition(attacker).name;
  const defenderName = getDefinition(defender).name;
  const atk = getEffectiveAttack(attacker);
  const def = getEffectiveAttack(defender);

  if (atk > def) {
    draft.players[defenderOwner].board.monsterSlots[defenderSlotIdx] = null;
    draft.players[defenderOwner].graveyard.push(defender);
    draft.log.push({
      turn: draft.turnNumber,
      player: "system",
      message: `${attackerName} (ATK ${atk}) destruyó a ${defenderName} (ATK ${def}).`,
    });
  } else if (atk < def) {
    draft.players[attackerOwner].board.monsterSlots[attackerSlotIdx] = null;
    draft.players[attackerOwner].graveyard.push(attacker);
    draft.log.push({
      turn: draft.turnNumber,
      player: "system",
      message: `${defenderName} (ATK ${def}) destruyó a ${attackerName} (ATK ${atk}).`,
    });
  } else {
    draft.players[defenderOwner].board.monsterSlots[defenderSlotIdx] = null;
    draft.players[defenderOwner].graveyard.push(defender);
    draft.players[attackerOwner].board.monsterSlots[attackerSlotIdx] = null;
    draft.players[attackerOwner].graveyard.push(attacker);
    draft.log.push({
      turn: draft.turnNumber,
      player: "system",
      message: `${attackerName} y ${defenderName} tienen el mismo ATK (${atk}): ambos destruidos.`,
    });
  }
}
