import type { Draft } from "immer";
import { getDefinition, playerLabel } from "../cardHelpers";
import type { GameState } from "../types";

/** Aplica una Invocación Normal ya validada por selectors.validateNormalSummon. */
export function applyNormalSummon(
  draft: Draft<GameState>,
  handInstanceId: string,
  sacrificeInstanceIds: string[],
  slotIndex: number,
): void {
  const player = draft.players[draft.currentPlayer];

  const handIdx = player.hand.findIndex((c) => c.instanceId === handInstanceId);
  if (handIdx === -1) return;
  const [handCard] = player.hand.splice(handIdx, 1);
  const def = getDefinition(handCard);
  if (def.type !== "monster") return;

  for (const sacId of sacrificeInstanceIds) {
    const slotIdx = player.board.monsterSlots.findIndex((s) => s?.instanceId === sacId);
    if (slotIdx === -1) continue;
    const sacCard = player.board.monsterSlots[slotIdx]!;
    player.board.monsterSlots[slotIdx] = null;
    player.graveyard.push(sacCard);
  }

  handCard.summonedTurn = draft.turnNumber;
  handCard.hasAttackedThisTurn = false;
  handCard.currentAttack = undefined;
  player.board.monsterSlots[slotIndex] = handCard;
  player.normalSummonUsed = true;

  const sacrificeNote = sacrificeInstanceIds.length > 0 ? ` (sacrificó ${sacrificeInstanceIds.length} carta[s])` : "";
  draft.log.push({
    turn: draft.turnNumber,
    player: draft.currentPlayer,
    message: `${playerLabel(draft.currentPlayer)} invocó ${def.name} — Nivel ${def.level}, ATK ${def.attack}${sacrificeNote}.`,
  });
}
