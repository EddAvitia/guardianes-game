import type { Draft } from "immer";
import { getCardDefinition } from "../../data/cards";
import { playerLabel } from "../cardHelpers";
import { applyEffect } from "../effects";
import type { EffectCardDef, GameState, PlayerId } from "../types";

/** Mueve una carta de la mano de `playerId` al Cementerio. Devuelve su definición, o null si no estaba en mano. */
export function moveHandCardToGraveyard(draft: Draft<GameState>, playerId: PlayerId, instanceId: string): EffectCardDef | null {
  const player = draft.players[playerId];
  const idx = player.hand.findIndex((c) => c.instanceId === instanceId);
  if (idx === -1) return null;
  const [card] = player.hand.splice(idx, 1);
  player.graveyard.push(card);
  const def = getCardDefinition(card.definitionId);
  return def.type === "spell" || def.type === "trap" ? def : null;
}

/**
 * Resuelve la Magia activa en `draft.pendingAction` (debe ser de tipo "spellActivated").
 * Si fue cancelada por una Trampa (p.ej. Intervención), no aplica el efecto.
 */
export function resolveSpellEffect(draft: Draft<GameState>): void {
  const pending = draft.pendingAction;
  if (!pending || pending.payload.kind !== "spell") return;
  if (pending.cancelled) {
    draft.log.push({
      turn: draft.turnNumber,
      player: "system",
      message: `${playerLabel(pending.controller)} activó una Magia, pero fue cancelada.`,
    });
    return;
  }
  const def = getCardDefinition(pending.payload.definitionId);
  if (def.type !== "spell") return;
  applyEffect(draft, pending.controller, def, pending.payload.targets);
}
