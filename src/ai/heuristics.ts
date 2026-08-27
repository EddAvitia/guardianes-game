import { getCardDefinition } from "../data/cards";
import { getEffectiveAttack, otherPlayer } from "../engine/cardHelpers";
import * as selectors from "../engine/selectors";
import type {
  CardInstance,
  EffectCardDef,
  GameAction,
  GameState,
  MonsterCardDef,
  PlayerId,
} from "../engine/types";

const BUFF_SPELL_IDS = new Set(["spell-fuerza-suprema", "spell-impulso-guerra"]);
const ATTACK_RESPONSE_PRIORITY = ["trap-muro-improvisado", "trap-contragolpe", "trap-refuerzo-emergencia", "trap-vigilancia"];
const SPELL_RESPONSE_PRIORITY = ["trap-intervencion", "trap-vigilancia"];

/** Fase de Invocación: evalúa cada monstruo de la mano con cada combo de sacrificios posible
 * y elige el de mejor puntaje `atkResultante - 0.5 * atkSacrificado` (ver plan de implementación). */
export function decideSummon(state: GameState, playerId: PlayerId): GameAction {
  const player = state.players[playerId];
  if (player.normalSummonUsed) return { type: "ADVANCE_PHASE" };

  const monsterHandCards = player.hand.filter((c) => getCardDefinition(c.definitionId).type === "monster");
  const availableSacrifices = player.board.monsterSlots.filter(
    (s): s is CardInstance => s !== null && s.summonedTurn !== state.turnNumber,
  );
  const freeSlot = player.board.monsterSlots.findIndex((s) => s === null);

  let best: { handInstanceId: string; sacrificeInstanceIds: string[]; slotIndex: number; score: number } | null = null;

  for (const handCard of monsterHandCards) {
    const def = getCardDefinition(handCard.definitionId) as MonsterCardDef;
    const required = def.level - 1;

    if (required === 0) {
      if (freeSlot === -1) continue;
      const score = def.attack;
      if (!best || score > best.score) {
        best = { handInstanceId: handCard.instanceId, sacrificeInstanceIds: [], slotIndex: freeSlot, score };
      }
      continue;
    }

    if (availableSacrifices.length < required) continue;
    const sortedByAtk = [...availableSacrifices].sort((a, b) => getEffectiveAttack(a) - getEffectiveAttack(b));
    const chosen = sortedByAtk.slice(0, required);
    const sacrificedAtk = chosen.reduce((sum, c) => sum + getEffectiveAttack(c), 0);
    const chosenSlot = player.board.monsterSlots.findIndex((s) => chosen.some((c) => c.instanceId === s?.instanceId));
    const targetSlot = chosenSlot !== -1 ? chosenSlot : freeSlot;
    if (targetSlot === -1) continue;

    const score = def.attack - 0.5 * sacrificedAtk;
    if (!best || score > best.score) {
      best = {
        handInstanceId: handCard.instanceId,
        sacrificeInstanceIds: chosen.map((c) => c.instanceId),
        slotIndex: targetSlot,
        score,
      };
    }
  }

  if (!best || best.score <= 0) return { type: "ADVANCE_PHASE" };
  return {
    type: "NORMAL_SUMMON",
    handInstanceId: best.handInstanceId,
    sacrificeInstanceIds: best.sacrificeInstanceIds,
    slotIndex: best.slotIndex,
  };
}

/**
 * Intenta construir una jugada de Magia con estos objetivos candidatos y la valida por completo
 * con `selectors.validatePlaySpell` (objetivos Y condiciones globales, p. ej. espacio libre) antes
 * de proponerla — `getEligibleTargets` por sí solo no basta: solo filtra condiciones por objetivo.
 */
function tryPlaySpell(state: GameState, handInstanceId: string, targets: string[]): GameAction | null {
  const check = selectors.validatePlaySpell(state, handInstanceId, targets);
  return check.ok ? { type: "PLAY_SPELL", handInstanceId, targets } : null;
}

/** Fase de Magia: prioriza destruir > reforzar un monstruo propio > robar con mano corta > Guardianes > revivir. */
export function decideSpell(state: GameState, playerId: PlayerId): GameAction {
  const player = state.players[playerId];
  if (player.spellPlayedThisTurn) return { type: "ADVANCE_PHASE" };

  const spellHandCards = player.hand.filter((c) => getCardDefinition(c.definitionId).type === "spell");

  const destroySpell = spellHandCards.find((c) => c.definitionId === "spell-golpe-certero");
  if (destroySpell) {
    const def = getCardDefinition(destroySpell.definitionId) as EffectCardDef;
    const targets = selectors.getEligibleTargets(state, playerId, def.validTargets[0], def.conditions);
    for (const target of targets) {
      const action = tryPlaySpell(state, destroySpell.instanceId, [target]);
      if (action) return action;
    }
  }

  const buffSpell = spellHandCards.find((c) => BUFF_SPELL_IDS.has(c.definitionId));
  if (buffSpell) {
    const own = [...player.board.monsterSlots.filter((s): s is CardInstance => s !== null)].sort(
      (a, b) => getEffectiveAttack(b) - getEffectiveAttack(a),
    );
    for (const candidate of own) {
      const action = tryPlaySpell(state, buffSpell.instanceId, [candidate.instanceId]);
      if (action) return action;
    }
  }

  const drawSpell = spellHandCards.find((c) => c.definitionId === "spell-estudio-arcano");
  if (drawSpell && player.hand.length <= 3) {
    const action = tryPlaySpell(state, drawSpell.instanceId, []);
    if (action) return action;
  }

  const summonGuardianSpell = spellHandCards.find((c) => c.definitionId === "spell-llamado-guardianes");
  if (summonGuardianSpell) {
    const action = tryPlaySpell(state, summonGuardianSpell.instanceId, []);
    if (action) return action;
  }

  const reviveSpell = spellHandCards.find((c) => c.definitionId === "spell-resurreccion-menor");
  if (reviveSpell) {
    const def = getCardDefinition(reviveSpell.definitionId) as EffectCardDef;
    const targets = selectors.getEligibleTargets(state, playerId, def.validTargets[0], def.conditions);
    for (const target of targets) {
      const action = tryPlaySpell(state, reviveSpell.instanceId, [target]);
      if (action) return action;
    }
  }

  const recoverGuardianSpell = spellHandCards.find((c) => c.definitionId === "spell-reencuentro-rebano");
  if (recoverGuardianSpell) {
    const def = getCardDefinition(recoverGuardianSpell.definitionId) as EffectCardDef;
    const targets = selectors.getEligibleTargets(state, playerId, def.validTargets[0], def.conditions);
    for (const target of targets) {
      const action = tryPlaySpell(state, recoverGuardianSpell.instanceId, [target]);
      if (action) return action;
    }
  }

  return { type: "ADVANCE_PHASE" };
}

/** Fase de Batalla: ataca directo si puede; si no, busca el primer atacante con un objetivo favorable. */
export function decideBattle(state: GameState, playerId: PlayerId): GameAction {
  const attackable = selectors.getAttackableMonsters(state, playerId);
  if (attackable.length === 0) return { type: "ADVANCE_PHASE" };

  const opponent = state.players[otherPlayer(playerId)];
  const { canAttackDirectly, monsterTargets } = selectors.getAttackTargets(state, playerId);

  if (canAttackDirectly) {
    return { type: "DECLARE_ATTACK", attackerInstanceId: attackable[0], targetInstanceId: "direct" };
  }

  const targets = monsterTargets
    .map((id) => opponent.board.monsterSlots.find((s) => s?.instanceId === id))
    .filter((c): c is CardInstance => c !== undefined);

  for (const attackerId of attackable) {
    const attacker = state.players[playerId].board.monsterSlots.find((s) => s?.instanceId === attackerId);
    if (!attacker) continue;
    const atk = getEffectiveAttack(attacker);
    const favorable = [...targets].sort((a, b) => getEffectiveAttack(a) - getEffectiveAttack(b)).find((t) => atk >= getEffectiveAttack(t));
    if (favorable) {
      return { type: "DECLARE_ATTACK", attackerInstanceId: attackerId, targetInstanceId: favorable.instanceId };
    }
  }

  return { type: "ADVANCE_PHASE" };
}

/** Ventana de respuesta: elige la Trampa más útil según el tipo de acción pendiente, o pasa. */
export function decideResponse(state: GameState, playerId: PlayerId): GameAction {
  const validInstanceIds = new Set(selectors.getValidTrapResponses(state, playerId));
  if (validInstanceIds.size === 0) return { type: "PASS_RESPONSE" };

  const pending = state.pendingAction!;
  const priority = pending.type === "attackDeclared" ? ATTACK_RESPONSE_PRIORITY : SPELL_RESPONSE_PRIORITY;
  const player = state.players[playerId];

  let chosen: CardInstance | undefined;
  for (const defId of priority) {
    chosen = player.hand.find((c) => c.definitionId === defId && validInstanceIds.has(c.instanceId));
    if (chosen) break;
  }
  if (!chosen) {
    chosen = player.hand.find((c) => validInstanceIds.has(c.instanceId));
  }
  if (!chosen) return { type: "PASS_RESPONSE" };

  const def = getCardDefinition(chosen.definitionId) as EffectCardDef;
  const targets = selectors.defaultTargetsFor(state, playerId, def, pending);
  return { type: "ACTIVATE_TRAP", handInstanceId: chosen.instanceId, targets };
}

/** Límite de mano: descarta el monstruo de menor ATK en mano, o la primera carta si no hay monstruos. */
export function decideDiscard(state: GameState, playerId: PlayerId): GameAction {
  const hand = state.players[playerId].hand;
  const monsters = hand.filter((c) => getCardDefinition(c.definitionId).type === "monster");
  if (monsters.length > 0) {
    const weakest = [...monsters].sort((a, b) => {
      const defA = getCardDefinition(a.definitionId) as MonsterCardDef;
      const defB = getCardDefinition(b.definitionId) as MonsterCardDef;
      return defA.attack - defB.attack;
    })[0];
    return { type: "DISCARD_TO_LIMIT", instanceId: weakest.instanceId };
  }
  return { type: "DISCARD_TO_LIMIT", instanceId: hand[0].instanceId };
}
