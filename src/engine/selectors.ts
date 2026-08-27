import type { EffectCardDef } from "./types";
import {
  findBoardSlotIndex,
  getBaseAttack,
  getDefinition,
  getEffectiveAttack,
  otherPlayer,
} from "./cardHelpers";
import type {
  CardInstance,
  Condition,
  GameState,
  Invalid,
  InvalidReason,
  MonsterLevel,
  PendingAction,
  PlayerId,
  Result,
  TargetRule,
} from "./types";

export function invalid(reason: InvalidReason, message: string): Invalid {
  return { ok: false, reason, message };
}

const GLOBAL_CONDITION_KINDS = new Set<Condition["kind"]>([
  "freeSlotAvailable",
  "guardianDeckNotFull",
  "guardianDeckNotEmpty",
]);

function checkGlobalConditions(state: GameState, forPlayer: PlayerId, conditions: Condition[]): Result {
  const player = state.players[forPlayer];
  for (const cond of conditions) {
    if (cond.kind === "freeSlotAvailable" && !player.board.monsterSlots.some((s) => s === null)) {
      return invalid("no_free_slot", "No tienes espacios de monstruo libres.");
    }
    if (cond.kind === "guardianDeckNotFull" && player.guardianDeck.length >= 4) {
      return invalid("condition_not_met", "Ya tienes tus 4 Guardianes originales.");
    }
    if (cond.kind === "guardianDeckNotEmpty" && player.guardianDeck.length === 0) {
      return invalid("condition_not_met", "No tienes Guardianes disponibles para invocar.");
    }
  }
  return { ok: true };
}

function matchesPerTargetConditions(candidate: CardInstance, conditions: Condition[]): boolean {
  return conditions
    .filter((c) => !GLOBAL_CONDITION_KINDS.has(c.kind))
    .every((cond) => {
      if (cond.kind === "targetAttackAtMost") {
        return getEffectiveAttack(candidate) <= (cond.value ?? Infinity);
      }
      if (cond.kind === "targetLevelAtMost") {
        const def = getDefinition(candidate);
        const level: MonsterLevel = def.type === "monster" ? def.level : 1;
        return level <= (cond.value ?? 3);
      }
      return true;
    });
}

function genericPool(state: GameState, forPlayer: PlayerId, kind: TargetRule["kind"]): CardInstance[] {
  const me = state.players[forPlayer];
  const opp = state.players[otherPlayer(forPlayer)];
  switch (kind) {
    case "ownMonster":
      return me.board.monsterSlots.filter((s): s is CardInstance => s !== null);
    case "opponentMonster":
      return opp.board.monsterSlots.filter((s): s is CardInstance => s !== null);
    case "anyMonster":
      return [...me.board.monsterSlots, ...opp.board.monsterSlots].filter((s): s is CardInstance => s !== null);
    case "ownGraveyardMonster":
      return me.graveyard.filter((c) => getDefinition(c).type === "monster");
    case "ownGraveyardGuardian":
      return me.graveyard.filter((c) => getDefinition(c).type === "guardian");
    case "none":
      return [];
  }
}

/**
 * Objetivos elegibles para un efecto. Cuando `pendingContext` es un ataque, restringe
 * "opponentMonster" al atacante y "ownMonster" al defensor de ese combate específico —
 * una Trampa de respuesta actúa sobre el combate en curso, no sobre cualquier monstruo del tablero.
 */
export function getEligibleTargets(
  state: GameState,
  forPlayer: PlayerId,
  rule: TargetRule,
  conditions: Condition[],
  pendingContext?: PendingAction,
): string[] {
  if (rule.kind === "none") return [];

  let pool: CardInstance[];
  if (pendingContext?.type === "attackDeclared" && pendingContext.payload.kind === "attack") {
    const { attackerInstanceId, targetInstanceId } = pendingContext.payload;
    const attackerOwner = pendingContext.controller;
    const defenderOwner = otherPlayer(attackerOwner);
    if (rule.kind === "opponentMonster") {
      const attacker = state.players[attackerOwner].board.monsterSlots.find(
        (s) => s?.instanceId === attackerInstanceId,
      );
      pool = attacker ? [attacker] : [];
    } else if (rule.kind === "ownMonster") {
      if (targetInstanceId === "direct") {
        pool = [];
      } else {
        const defender = state.players[defenderOwner].board.monsterSlots.find(
          (s) => s?.instanceId === targetInstanceId,
        );
        pool = defender ? [defender] : [];
      }
    } else {
      pool = genericPool(state, forPlayer, rule.kind);
    }
  } else {
    pool = genericPool(state, forPlayer, rule.kind);
  }

  return pool.filter((c) => matchesPerTargetConditions(c, conditions)).map((c) => c.instanceId);
}

function validateEffectActivation(
  state: GameState,
  playerId: PlayerId,
  handInstanceId: string,
  targets: string[],
  expectedType: "spell" | "trap",
  pendingContext?: PendingAction,
): Result<{ card: EffectCardDef; handCard: CardInstance }> {
  const player = state.players[playerId];
  const handCard = player.hand.find((c) => c.instanceId === handInstanceId);
  if (!handCard) return invalid("card_not_in_hand", "Esa carta no está en tu mano.");
  const def = getDefinition(handCard);
  if (def.type !== expectedType) {
    return invalid("wrong_card_type", `Esa carta no es una ${expectedType === "spell" ? "Magia" : "Trampa"}.`);
  }

  const globalCheck = checkGlobalConditions(state, playerId, def.conditions);
  if (!globalCheck.ok) return globalCheck;

  const rule = def.validTargets[0] ?? { kind: "none", count: 0 };
  if (targets.length !== rule.count) {
    return invalid("invalid_target", `${def.name} requiere ${rule.count} objetivo(s).`);
  }
  if (rule.count > 0) {
    const eligible = new Set(getEligibleTargets(state, playerId, rule, def.conditions, pendingContext));
    if (eligible.size === 0) return invalid("no_valid_targets", `${def.name} no tiene objetivos válidos ahora.`);
    for (const t of targets) {
      if (!eligible.has(t)) return invalid("invalid_target", "Objetivo inválido para esta carta.");
    }
  }

  return { ok: true, card: def, handCard };
}

// --- Robo / límite de mano ---

export function validateDiscardToLimit(state: GameState, instanceId: string): Result {
  if (state.winner) return invalid("game_over", "La partida ya terminó.");
  if (!state.mustDiscardToLimit) {
    return invalid("hand_limit_discard_required", "No necesitas descartar ahora mismo.");
  }
  const player = state.players[state.currentPlayer];
  if (!player.hand.some((c) => c.instanceId === instanceId)) {
    return invalid("card_not_in_hand", "Esa carta no está en tu mano.");
  }
  return { ok: true };
}

// --- Invocación Normal ---

export function requiredSacrificesForLevel(level: MonsterLevel): number {
  return level - 1;
}

/** Monstruos/Guardianes propios en campo que pueden usarse como sacrificio ahora mismo. */
export function getValidSacrifices(state: GameState, playerId: PlayerId): string[] {
  return state.players[playerId].board.monsterSlots
    .filter((s): s is CardInstance => s !== null && s.summonedTurn !== state.turnNumber)
    .map((s) => s.instanceId);
}

/** Previsualización para la UI: ¿se puede empezar a invocar esta carta de mano ahora mismo? */
export function getMonsterSummonPreview(
  state: GameState,
  playerId: PlayerId,
  handInstanceId: string,
): Result<{ level: MonsterLevel; required: number }> {
  if (state.winner) return invalid("game_over", "La partida ya terminó.");
  if (state.pendingAction) return invalid("not_awaiting_response", "Hay una acción pendiente de resolución.");
  if (state.mustDiscardToLimit) return invalid("hand_limit_discard_required", "Debes descartar hasta el límite de mano primero.");
  if (state.phase !== "summon") return invalid("wrong_phase", "Solo puedes invocar durante la fase de Invocación.");

  const player = state.players[playerId];
  if (player.normalSummonUsed) return invalid("normal_summon_already_used", "Ya usaste tu Invocación Normal este turno.");

  const handCard = player.hand.find((c) => c.instanceId === handInstanceId);
  if (!handCard) return invalid("card_not_in_hand", "Esa carta no está en tu mano.");
  const def = getDefinition(handCard);
  if (def.type !== "monster") return invalid("wrong_card_type", "Solo los monstruos se Invocan Normalmente.");

  const required = requiredSacrificesForLevel(def.level);
  const available = getValidSacrifices(state, playerId).length;
  if (available < required) {
    return invalid("insufficient_sacrifices", `Requiere ${required} sacrificio(s); tienes ${available} disponible(s).`);
  }
  if (required === 0 && !player.board.monsterSlots.some((s) => s === null)) {
    return invalid("no_free_slot", "No tienes espacios de monstruo libres.");
  }
  return { ok: true, level: def.level, required };
}

export function validateNormalSummon(
  state: GameState,
  handInstanceId: string,
  sacrificeInstanceIds: string[],
  slotIndex: number,
): Result<{ level: MonsterLevel }> {
  if (state.winner) return invalid("game_over", "La partida ya terminó.");
  if (state.pendingAction) return invalid("not_awaiting_response", "Hay una acción pendiente de resolución.");
  if (state.mustDiscardToLimit) return invalid("hand_limit_discard_required", "Debes descartar hasta el límite de mano primero.");
  if (state.phase !== "summon") return invalid("wrong_phase", "Solo puedes invocar durante la fase de Invocación.");

  const player = state.players[state.currentPlayer];
  if (player.normalSummonUsed) {
    return invalid("normal_summon_already_used", "Ya usaste tu Invocación Normal este turno.");
  }

  const handCard = player.hand.find((c) => c.instanceId === handInstanceId);
  if (!handCard) return invalid("card_not_in_hand", "Esa carta no está en tu mano.");
  const def = getDefinition(handCard);
  if (def.type !== "monster") return invalid("wrong_card_type", "Solo los monstruos se Invocan Normalmente.");

  const required = requiredSacrificesForLevel(def.level);
  if (sacrificeInstanceIds.length !== required) {
    return invalid(
      "insufficient_sacrifices",
      `${def.name} (Nivel ${def.level}) requiere exactamente ${required} sacrificio(s).`,
    );
  }

  const uniqueSacrifices = new Set(sacrificeInstanceIds);
  if (uniqueSacrifices.size !== sacrificeInstanceIds.length) {
    return invalid("invalid_sacrifice_source", "No puedes sacrificar la misma carta dos veces.");
  }

  for (const sacId of sacrificeInstanceIds) {
    const slotIdx = findBoardSlotIndex(player.board, sacId);
    if (slotIdx === -1) {
      return invalid("invalid_sacrifice_source", "Solo puedes sacrificar monstruos o Guardianes en tu campo.");
    }
    const sacInstance = player.board.monsterSlots[slotIdx]!;
    if (sacInstance.summonedTurn === state.turnNumber) {
      return invalid(
        "invalid_sacrifice_source",
        "Un monstruo invocado este turno no puede usarse como sacrificio este mismo turno.",
      );
    }
  }

  if (slotIndex < 0 || slotIndex > 2) {
    return invalid("no_free_slot", "Selecciona un espacio de monstruo válido.");
  }
  const willBeFreedBySacrifice = sacrificeInstanceIds.includes(player.board.monsterSlots[slotIndex]?.instanceId ?? "");
  if (player.board.monsterSlots[slotIndex] !== null && !willBeFreedBySacrifice) {
    return invalid("no_free_slot", "Ese espacio de monstruo ya está ocupado.");
  }

  return { ok: true, level: def.level };
}

// --- Combate ---

/**
 * Ningún jugador puede atacar durante su propio primer turno (turno 1 para quien empieza,
 * turno 2 para el otro jugador — cada jugador tiene su "primer turno sin ataque" una sola vez).
 * Un monstruo recién invocado SÍ puede atacar ese mismo turno (ver REGLAS.md §9/§11).
 */
export function canPlayerAttackAtAll(state: GameState, playerId: PlayerId): boolean {
  const ownFirstTurnNumber = playerId === state.startingPlayer ? 1 : 2;
  return state.turnNumber !== ownFirstTurnNumber;
}

export function getAttackableMonsters(state: GameState, playerId: PlayerId): string[] {
  if (!canPlayerAttackAtAll(state, playerId)) return [];
  const player = state.players[playerId];
  return player.board.monsterSlots
    .filter((s): s is CardInstance => s !== null)
    .filter((s) => !s.hasAttackedThisTurn)
    .map((s) => s.instanceId);
}

export function getAttackTargets(
  state: GameState,
  playerId: PlayerId,
): { canAttackDirectly: boolean; monsterTargets: string[] } {
  const opponent = state.players[otherPlayer(playerId)];
  const opponentMonsters = opponent.board.monsterSlots.filter((s): s is CardInstance => s !== null);
  return {
    canAttackDirectly: opponentMonsters.length === 0,
    monsterTargets: opponentMonsters.map((s) => s.instanceId),
  };
}

export function validateDeclareAttack(
  state: GameState,
  attackerInstanceId: string,
  targetInstanceId: string | "direct",
): Result {
  if (state.winner) return invalid("game_over", "La partida ya terminó.");
  if (state.pendingAction) return invalid("not_awaiting_response", "Hay una acción pendiente de resolución.");
  if (state.mustDiscardToLimit) return invalid("hand_limit_discard_required", "Debes descartar hasta el límite de mano primero.");
  if (state.phase !== "battle") return invalid("wrong_phase", "Solo puedes atacar durante la fase de Batalla.");
  if (!canPlayerAttackAtAll(state, state.currentPlayer)) {
    return invalid("own_first_turn", "No puedes atacar durante tu primer turno.");
  }

  const player = state.players[state.currentPlayer];
  const attackerSlot = findBoardSlotIndex(player.board, attackerInstanceId);
  if (attackerSlot === -1) return invalid("invalid_target", "Ese monstruo no está en tu campo.");
  const attacker = player.board.monsterSlots[attackerSlot]!;
  if (attacker.hasAttackedThisTurn) {
    return invalid("monster_already_attacked", "Ese monstruo ya atacó este turno.");
  }

  const { canAttackDirectly, monsterTargets } = getAttackTargets(state, state.currentPlayer);
  if (targetInstanceId === "direct") {
    if (!canAttackDirectly) {
      return invalid("direct_attack_blocked_by_monsters", "El oponente tiene monstruos: no puedes atacar directamente.");
    }
    return { ok: true };
  }
  if (!monsterTargets.includes(targetInstanceId)) {
    return invalid("invalid_target", "Ese no es un objetivo válido.");
  }
  return { ok: true };
}

// --- Magias ---

export function validatePlaySpell(
  state: GameState,
  handInstanceId: string,
  targets: string[],
): Result<{ card: EffectCardDef }> {
  if (state.winner) return invalid("game_over", "La partida ya terminó.");
  if (state.pendingAction) return invalid("not_awaiting_response", "Hay una acción pendiente de resolución.");
  if (state.mustDiscardToLimit) return invalid("hand_limit_discard_required", "Debes descartar hasta el límite de mano primero.");
  if (state.phase !== "spell") return invalid("wrong_phase", "Solo puedes jugar Magias durante la fase de Magia.");

  const player = state.players[state.currentPlayer];
  if (player.spellPlayedThisTurn) return invalid("spell_already_played", "Ya jugaste una Magia este turno.");

  return validateEffectActivation(state, state.currentPlayer, handInstanceId, targets, "spell");
}

/**
 * Previsualización para la UI: ¿se puede empezar a jugar esta Magia ahora (sin importar
 * todavía qué objetivo concreto se elija)? Ignora `validTargets`/objetivos a propósito —
 * `validatePlaySpell` exige el conteo exacto de objetivos y por eso no sirve para esto.
 */
export function getSpellActivationPreview(
  state: GameState,
  handInstanceId: string,
): Result<{ card: EffectCardDef; requiredTargets: number }> {
  if (state.winner) return invalid("game_over", "La partida ya terminó.");
  if (state.pendingAction) return invalid("not_awaiting_response", "Hay una acción pendiente de resolución.");
  if (state.mustDiscardToLimit) return invalid("hand_limit_discard_required", "Debes descartar hasta el límite de mano primero.");
  if (state.phase !== "spell") return invalid("wrong_phase", "Solo puedes jugar Magias durante la fase de Magia.");

  const player = state.players[state.currentPlayer];
  if (player.spellPlayedThisTurn) return invalid("spell_already_played", "Ya jugaste una Magia este turno.");

  const handCard = player.hand.find((c) => c.instanceId === handInstanceId);
  if (!handCard) return invalid("card_not_in_hand", "Esa carta no está en tu mano.");
  const def = getDefinition(handCard);
  if (def.type !== "spell") return invalid("wrong_card_type", "Esa carta no es una Magia.");

  const globalCheck = checkGlobalConditions(state, state.currentPlayer, def.conditions);
  if (!globalCheck.ok) return globalCheck;

  const requiredTargets = def.validTargets[0]?.count ?? 0;
  if (requiredTargets > 0) {
    const eligible = getEligibleTargets(state, state.currentPlayer, def.validTargets[0], def.conditions);
    if (eligible.length === 0) return invalid("no_valid_targets", `${def.name} no tiene objetivos válidos ahora.`);
  }

  return { ok: true, card: def, requiredTargets };
}

// --- Trampas / respuestas ---

export function getValidTrapResponses(state: GameState, respondingPlayer: PlayerId): string[] {
  const pending = state.pendingAction;
  if (!pending || pending.status !== "awaiting_response") return [];
  if (pending.controller === respondingPlayer) return [];
  if (pending.respondedBy) return [];
  const player = state.players[respondingPlayer];
  if (player.trapActivatedThisTurn) return [];

  return player.hand
    .filter((c) => {
      const def = getDefinition(c);
      if (def.type !== "trap") return false;
      if (!def.respondsTo?.includes(pending.type)) return false;
      const check = validateActivateTrap(state, respondingPlayer, c.instanceId, defaultTargetsFor(state, respondingPlayer, def, pending));
      return check.ok;
    })
    .map((c) => c.instanceId);
}

/** Para IA/preview: calcula automáticamente los objetivos por defecto (únicos posibles) de una Trampa dada. */
export function defaultTargetsFor(
  state: GameState,
  respondingPlayer: PlayerId,
  def: EffectCardDef,
  pending: PendingAction,
): string[] {
  const rule = def.validTargets[0] ?? { kind: "none", count: 0 };
  if (rule.count === 0) return [];
  return getEligibleTargets(state, respondingPlayer, rule, def.conditions, pending).slice(0, rule.count);
}

export function validateActivateTrap(
  state: GameState,
  respondingPlayer: PlayerId,
  handInstanceId: string,
  targets: string[],
): Result<{ card: EffectCardDef }> {
  if (state.winner) return invalid("game_over", "La partida ya terminó.");
  const pending = state.pendingAction;
  if (!pending || pending.status !== "awaiting_response") {
    return invalid("not_awaiting_response", "No hay ninguna acción esperando respuesta.");
  }
  if (pending.controller === respondingPlayer) {
    return invalid("not_your_turn", "No puedes responder a tu propia acción.");
  }
  if (pending.respondedBy) {
    return invalid("trap_already_activated", "Esta acción ya recibió una respuesta.");
  }
  const player = state.players[respondingPlayer];
  if (player.trapActivatedThisTurn) {
    return invalid("trap_already_activated", "Ya activaste una Trampa este turno.");
  }

  const handCard = player.hand.find((c) => c.instanceId === handInstanceId);
  if (!handCard) return invalid("card_not_in_hand", "Esa carta no está en tu mano.");
  const def = getDefinition(handCard);
  if (def.type !== "trap") return invalid("wrong_card_type", "Esa carta no es una Trampa.");
  if (!def.respondsTo?.includes(pending.type)) {
    return invalid("invalid_target", "Esta Trampa no puede responder a esta acción.");
  }

  return validateEffectActivation(state, respondingPlayer, handInstanceId, targets, "trap", pending);
}

export { getBaseAttack, getDefinition, getEffectiveAttack, otherPlayer };
