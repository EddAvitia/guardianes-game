import type { PlayerState } from "../../../engine/types";
import type { BuffPop } from "../../hooks/useAnimationEvents";
import { DeckPile } from "./DeckPile";
import { GraveyardPile } from "./GraveyardPile";
import { GuardianDeckPile } from "./GuardianDeckPile";
import { MonsterSlot } from "./MonsterSlot";

interface PlayerBoardRowProps {
  label: string;
  playerState: PlayerState;
  size?: "sm" | "md" | "lg";
  slotSelectable?: (index: number) => boolean;
  slotSelected?: (index: number) => boolean;
  slotDisabledReason?: (index: number) => string | undefined;
  onSlotClick?: (index: number) => void;
  onGraveyardClick: () => void;
  accent?: "player" | "opponent";
  attackingInstanceId?: string | null;
  defendingInstanceId?: string | null;
  buffPops?: Record<string, BuffPop>;
}

export function PlayerBoardRow({
  label,
  playerState,
  size = "md",
  slotSelectable,
  slotSelected,
  slotDisabledReason,
  onSlotClick,
  onGraveyardClick,
  accent = "player",
  attackingInstanceId,
  defendingInstanceId,
  buffPops,
}: PlayerBoardRowProps) {
  return (
    <div
      className={`flex flex-col gap-2 rounded-lg border p-2 ${accent === "opponent" ? "border-red-900/50 bg-red-950/10" : "border-sky-900/50 bg-sky-950/10"}`}
    >
      <div className="flex items-center justify-between text-sm font-bold text-slate-200">
        <span>{label}</span>
        <span className="text-xs font-normal text-slate-400">Mano: {playerState.hand.length}/7</span>
      </div>
      <div className="flex flex-wrap items-start justify-center gap-2 sm:justify-between">
        <DeckPile count={playerState.deck.length} size={size} />
        <div className="flex gap-2">
          {playerState.board.monsterSlots.map((card, index) => (
            <MonsterSlot
              key={card?.instanceId ?? `empty-${index}`}
              card={card}
              size={size}
              selectable={slotSelectable?.(index)}
              selected={slotSelected?.(index)}
              disabledReason={slotDisabledReason?.(index)}
              onClick={onSlotClick ? () => onSlotClick(index) : undefined}
              isAttacking={card?.instanceId !== undefined && card.instanceId === attackingInstanceId}
              isBeingAttacked={card?.instanceId !== undefined && card.instanceId === defendingInstanceId}
              buffPop={card ? buffPops?.[card.instanceId] : undefined}
            />
          ))}
        </div>
        <GraveyardPile count={playerState.graveyard.length} size={size} onClick={onGraveyardClick} />
        <GuardianDeckPile guardians={playerState.guardianDeck} />
      </div>
    </div>
  );
}
