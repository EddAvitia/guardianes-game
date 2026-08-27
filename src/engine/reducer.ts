import { produce, type Draft } from "immer";
import { otherPlayer, playerLabel } from "./cardHelpers";
import { applyEffect } from "./effects";
import { resolveAttack } from "./rules/battle";
import { moveHandCardToGraveyard, resolveSpellEffect } from "./rules/spellsTraps";
import { applyNormalSummon } from "./rules/summon";
import { endTurn, resolveDiscardToLimit } from "./rules/turn";
import * as selectors from "./selectors";
import { createNewGame } from "./state";
import type { EffectCardDef, GameAction, GameState, Invalid, PendingAction, PlayerId } from "./types";

let pendingIdCounter = 0;
function nextPendingId(): string {
  pendingIdCounter += 1;
  return `pending#${pendingIdCounter}`;
}

function logInvalid(state: GameState, check: Invalid): GameState {
  return produce(state, (draft) => {
    draft.log.push({
      turn: draft.turnNumber,
      player: "system",
      message: `Acción inválida (${check.reason}): ${check.message}`,
    });
  });
}

function resolvePendingAction(draft: Draft<GameState>): void {
  const pending = draft.pendingAction;
  if (!pending) return;
  if (pending.type === "attackDeclared") resolveAttack(draft);
  else if (pending.type === "spellActivated") resolveSpellEffect(draft);
  // "trapActivated" nunca se instancia como PendingAction en v1 (ver engine/types.ts).
}

function handleAdvancePhase(state: GameState): GameState {
  if (state.winner) return logInvalid(state, selectors.invalid("game_over", "La partida ya terminó."));
  if (state.pendingAction) {
    return logInvalid(state, selectors.invalid("not_awaiting_response", "Hay una acción pendiente de resolución."));
  }
  if (state.mustDiscardToLimit) {
    return logInvalid(state, selectors.invalid("hand_limit_discard_required", "Debes descartar hasta el límite de mano primero."));
  }
  if (state.phase === "summon") return produce(state, (draft) => { draft.phase = "spell"; });
  if (state.phase === "spell") return produce(state, (draft) => { draft.phase = "battle"; });
  if (state.phase === "battle") return produce(state, (draft) => { endTurn(draft); });
  return logInvalid(state, selectors.invalid("wrong_phase", "No puedes avanzar de fase ahora."));
}

function handleEndTurn(state: GameState): GameState {
  if (state.winner) return logInvalid(state, selectors.invalid("game_over", "La partida ya terminó."));
  if (state.pendingAction) {
    return logInvalid(state, selectors.invalid("not_awaiting_response", "Hay una acción pendiente de resolución."));
  }
  if (state.mustDiscardToLimit) {
    return logInvalid(state, selectors.invalid("hand_limit_discard_required", "Debes descartar hasta el límite de mano primero."));
  }
  if (state.phase !== "summon" && state.phase !== "spell" && state.phase !== "battle") {
    return logInvalid(state, selectors.invalid("wrong_phase", "No puedes terminar el turno ahora."));
  }
  return produce(state, (draft) => { endTurn(draft); });
}

function handleDeclareAttack(state: GameState, attackerInstanceId: string, targetInstanceId: string | "direct"): GameState {
  const pendingAction: PendingAction = {
    id: nextPendingId(),
    type: "attackDeclared",
    controller: state.currentPlayer,
    sourceInstanceId: attackerInstanceId,
    payload: { kind: "attack", attackerInstanceId, targetInstanceId },
    status: "awaiting_response",
  };
  const responder = otherPlayer(state.currentPlayer);
  const hasResponse = selectors.getValidTrapResponses({ ...state, pendingAction }, responder).length > 0;

  return produce(state, (draft) => {
    draft.pendingAction = pendingAction;
    if (hasResponse) {
      draft.log.push({
        turn: draft.turnNumber,
        player: "system",
        message: `${playerLabel(responder)} puede responder con una Trampa.`,
      });
      return;
    }
    resolveAttack(draft);
    draft.pendingAction = null;
  });
}

function handlePlaySpell(state: GameState, handInstanceId: string, targets: string[], card: EffectCardDef): GameState {
  const pendingAction: PendingAction = {
    id: nextPendingId(),
    type: "spellActivated",
    controller: state.currentPlayer,
    sourceInstanceId: handInstanceId,
    payload: { kind: "spell", definitionId: card.id, targets },
    status: "awaiting_response",
  };
  const responder = otherPlayer(state.currentPlayer);
  const hasResponse = selectors.getValidTrapResponses({ ...state, pendingAction }, responder).length > 0;

  return produce(state, (draft) => {
    moveHandCardToGraveyard(draft, draft.currentPlayer, handInstanceId);
    draft.players[draft.currentPlayer].spellPlayedThisTurn = true;
    draft.pendingAction = pendingAction;
    draft.log.push({
      turn: draft.turnNumber,
      player: draft.currentPlayer,
      message: `${playerLabel(draft.currentPlayer)} activó ${card.name}.`,
    });
    if (hasResponse) {
      draft.log.push({
        turn: draft.turnNumber,
        player: "system",
        message: `${playerLabel(responder)} puede responder con una Trampa.`,
      });
      return;
    }
    resolveSpellEffect(draft);
    draft.pendingAction = null;
  });
}

function handleActivateTrap(state: GameState, respondingPlayer: PlayerId, handInstanceId: string, targets: string[]): GameState {
  return produce(state, (draft) => {
    const def = moveHandCardToGraveyard(draft, respondingPlayer, handInstanceId);
    if (!def) return;
    draft.players[respondingPlayer].trapActivatedThisTurn = true;
    draft.log.push({
      turn: draft.turnNumber,
      player: respondingPlayer,
      message: `${playerLabel(respondingPlayer)} activó ${def.name}.`,
    });
    applyEffect(draft, respondingPlayer, def, targets);
    if (draft.pendingAction) draft.pendingAction.respondedBy = respondingPlayer;
    resolvePendingAction(draft);
    draft.pendingAction = null;
  });
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "START_GAME":
      return createNewGame(action.seed, action.playerGuardianIds);

    case "ADVANCE_PHASE":
      return handleAdvancePhase(state);

    case "END_TURN":
      return handleEndTurn(state);

    case "DISCARD_TO_LIMIT": {
      const check = selectors.validateDiscardToLimit(state, action.instanceId);
      if (!check.ok) return logInvalid(state, check);
      return produce(state, (draft) => { resolveDiscardToLimit(draft, action.instanceId); });
    }

    case "NORMAL_SUMMON": {
      const check = selectors.validateNormalSummon(
        state,
        action.handInstanceId,
        action.sacrificeInstanceIds,
        action.slotIndex,
      );
      if (!check.ok) return logInvalid(state, check);
      return produce(state, (draft) => {
        applyNormalSummon(draft, action.handInstanceId, action.sacrificeInstanceIds, action.slotIndex);
      });
    }

    case "DECLARE_ATTACK": {
      const check = selectors.validateDeclareAttack(state, action.attackerInstanceId, action.targetInstanceId);
      if (!check.ok) return logInvalid(state, check);
      return handleDeclareAttack(state, action.attackerInstanceId, action.targetInstanceId);
    }

    case "PLAY_SPELL": {
      const check = selectors.validatePlaySpell(state, action.handInstanceId, action.targets);
      if (!check.ok) return logInvalid(state, check);
      return handlePlaySpell(state, action.handInstanceId, action.targets, check.card);
    }

    case "ACTIVATE_TRAP": {
      const respondingPlayer = otherPlayer(state.pendingAction?.controller ?? state.currentPlayer);
      const check = selectors.validateActivateTrap(state, respondingPlayer, action.handInstanceId, action.targets);
      if (!check.ok) return logInvalid(state, check);
      return handleActivateTrap(state, respondingPlayer, action.handInstanceId, action.targets);
    }

    case "PASS_RESPONSE": {
      if (!state.pendingAction || state.pendingAction.status !== "awaiting_response") {
        return logInvalid(state, selectors.invalid("not_awaiting_response", "No hay ninguna acción esperando respuesta."));
      }
      return produce(state, (draft) => {
        resolvePendingAction(draft);
        draft.pendingAction = null;
      });
    }

    default:
      return state;
  }
}
