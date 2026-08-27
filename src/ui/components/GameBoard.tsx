import { useEffect, useState } from "react";
import { getCardDefinition } from "../../data/cards";
import * as selectors from "../../engine/selectors";
import type { CardInstance, EffectCardDef, MonsterLevel, PlayerId } from "../../engine/types";
import { AI_PLAYER, HUMAN_PLAYER, useGame } from "../context/GameContext";
import { useAnimationEvents } from "../hooks/useAnimationEvents";
import { useSelection } from "../hooks/useSelection";
import { SelectionBar } from "./SelectionBar";
import { CardBack } from "./card/CardBack";
import { DebugPanel } from "./debug/DebugPanel";
import { CardRevealOverlay } from "./effects/CardRevealOverlay";
import { TurnBanner } from "./effects/TurnBanner";
import { Hand } from "./hand/Hand";
import { GameLog } from "./log/GameLog";
import { GameOverModal } from "./modals/GameOverModal";
import { GraveyardModal } from "./modals/GraveyardModal";
import { PhaseTracker } from "./board/PhaseTracker";
import { PlayerBoardRow } from "./board/PlayerBoardRow";

type UiMode =
  | { kind: "idle" }
  | { kind: "summon"; handInstanceId: string; level: MonsterLevel; required: number }
  | { kind: "spell"; handInstanceId: string; card: EffectCardDef }
  | { kind: "attack"; attackerInstanceId: string };

const GRAVEYARD_TARGET_KINDS = new Set(["ownGraveyardMonster", "ownGraveyardGuardian"]);

export function GameBoard({ onRequestNewGame }: { onRequestNewGame: () => void }) {
  const { state, dispatch } = useGame();
  const [uiMode, setUiMode] = useState<UiMode>({ kind: "idle" });
  const [graveyardView, setGraveyardView] = useState<PlayerId | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const anim = useAnimationEvents(state);

  // Cambios de turno/fase/pendingAction invalidan cualquier selección en curso.
  useEffect(() => {
    setUiMode({ kind: "idle" });
  }, [state.currentPlayer, state.phase, state.pendingAction, state.winner]);

  const human = state.players[HUMAN_PLAYER];
  const rival = state.players[AI_PLAYER];
  const isHumanTurn = state.currentPlayer === HUMAN_PLAYER;

  const pending = state.pendingAction;
  const respondingToPending = Boolean(
    pending && pending.status === "awaiting_response" && !pending.respondedBy && pending.controller !== HUMAN_PLAYER,
  );
  const validTrapResponseIds = new Set(respondingToPending ? selectors.getValidTrapResponses(state, HUMAN_PLAYER) : []);

  const attackableIds = new Set(selectors.getAttackableMonsters(state, HUMAN_PLAYER));

  // Ataque en curso (declarado por cualquiera de los dos jugadores) — impulsa el lunge del
  // atacante y el brillo de alerta del defensor, ver useAnimationEvents/MonsterSlot.
  const attackPayload = pending?.type === "attackDeclared" && pending.payload.kind === "attack" ? pending.payload : null;
  const attackerOwner = attackPayload ? pending!.controller : null;
  const liveDefenderId = attackPayload && attackPayload.targetInstanceId !== "direct" ? attackPayload.targetInstanceId : null;
  function attackingIdFor(ownerId: PlayerId): string | null {
    return attackerOwner === ownerId ? attackPayload!.attackerInstanceId : null;
  }
  function defendingIdFor(ownerId: PlayerId): string | null {
    return attackerOwner && attackerOwner !== ownerId ? liveDefenderId : null;
  }

  const summonRequired = uiMode.kind === "summon" ? uiMode.required : 0;
  const summonPool = uiMode.kind === "summon" ? selectors.getValidSacrifices(state, HUMAN_PLAYER) : [];
  const summonSelection = useSelection(summonPool, summonRequired);

  const spellRule = uiMode.kind === "spell" ? uiMode.card.validTargets[0] : undefined;
  const spellCardName = uiMode.kind === "spell" ? uiMode.card.name : "";
  const spellPool = uiMode.kind === "spell" && spellRule ? selectors.getEligibleTargets(state, HUMAN_PLAYER, spellRule, uiMode.card.conditions) : [];
  const spellSelection = useSelection(spellPool, spellRule?.count ?? 0);
  const spellNeedsGraveyard = uiMode.kind === "spell" && GRAVEYARD_TARGET_KINDS.has(spellRule?.kind ?? "");

  const attackTargets = uiMode.kind === "attack" ? selectors.getAttackTargets(state, HUMAN_PLAYER) : null;

  function exitMode() {
    setUiMode({ kind: "idle" });
    summonSelection.clear();
    spellSelection.clear();
  }

  function handleHandCardClick(card: CardInstance) {
    if (respondingToPending) {
      if (!validTrapResponseIds.has(card.instanceId)) return;
      const def = getCardDefinition(card.definitionId) as EffectCardDef;
      const targets = selectors.defaultTargetsFor(state, HUMAN_PLAYER, def, pending!);
      dispatch({ type: "ACTIVATE_TRAP", handInstanceId: card.instanceId, targets });
      return;
    }
    if (state.mustDiscardToLimit) {
      if (isHumanTurn) dispatch({ type: "DISCARD_TO_LIMIT", instanceId: card.instanceId });
      return;
    }
    if (!isHumanTurn || pending) return;

    if (uiMode.kind === "summon" && uiMode.handInstanceId === card.instanceId) return exitMode();
    if (uiMode.kind === "spell" && uiMode.handInstanceId === card.instanceId) return exitMode();
    if (uiMode.kind !== "idle") return;

    const def = getCardDefinition(card.definitionId);
    if (def.type === "monster") {
      const preview = selectors.getMonsterSummonPreview(state, HUMAN_PLAYER, card.instanceId);
      if (!preview.ok) return;
      if (preview.required === 0) {
        const freeSlot = human.board.monsterSlots.findIndex((s) => s === null);
        dispatch({ type: "NORMAL_SUMMON", handInstanceId: card.instanceId, sacrificeInstanceIds: [], slotIndex: freeSlot });
        return;
      }
      setUiMode({ kind: "summon", handInstanceId: card.instanceId, level: preview.level, required: preview.required });
      return;
    }
    if (def.type === "spell") {
      const preview = selectors.getSpellActivationPreview(state, card.instanceId);
      if (!preview.ok) return;
      setUiMode({ kind: "spell", handInstanceId: card.instanceId, card: preview.card });
    }
  }

  function handleBoardCardClick(ownerId: PlayerId, card: CardInstance) {
    if (uiMode.kind === "summon" && ownerId === HUMAN_PLAYER) {
      summonSelection.toggle(card.instanceId);
      return;
    }
    if (uiMode.kind === "spell") {
      spellSelection.toggle(card.instanceId);
      return;
    }
    if (uiMode.kind === "attack" && ownerId === AI_PLAYER) {
      if (!attackTargets?.monsterTargets.includes(card.instanceId)) return;
      dispatch({ type: "DECLARE_ATTACK", attackerInstanceId: uiMode.attackerInstanceId, targetInstanceId: card.instanceId });
      exitMode();
      return;
    }
    if (
      uiMode.kind === "idle" &&
      ownerId === HUMAN_PLAYER &&
      isHumanTurn &&
      !pending &&
      state.phase === "battle" &&
      attackableIds.has(card.instanceId)
    ) {
      setUiMode({ kind: "attack", attackerInstanceId: card.instanceId });
    }
  }

  function handleConfirmSummon() {
    if (uiMode.kind !== "summon" || !summonSelection.isComplete) return;
    const sacrifices = summonSelection.selected;
    const freedSlot = human.board.monsterSlots.findIndex((s) => s !== null && sacrifices.includes(s.instanceId));
    const freeSlot = human.board.monsterSlots.findIndex((s) => s === null);
    const slotIndex = freedSlot !== -1 ? freedSlot : freeSlot;
    dispatch({ type: "NORMAL_SUMMON", handInstanceId: uiMode.handInstanceId, sacrificeInstanceIds: sacrifices, slotIndex });
    exitMode();
  }

  function handleConfirmSpell() {
    if (uiMode.kind !== "spell" || !spellSelection.isComplete) return;
    dispatch({ type: "PLAY_SPELL", handInstanceId: uiMode.handInstanceId, targets: spellSelection.selected });
    exitMode();
  }

  function handleDirectAttack() {
    if (uiMode.kind !== "attack") return;
    dispatch({ type: "DECLARE_ATTACK", attackerInstanceId: uiMode.attackerInstanceId, targetInstanceId: "direct" });
    exitMode();
  }

  function handCardDisabledReason(card: CardInstance): string | undefined {
    if (respondingToPending) {
      return validTrapResponseIds.has(card.instanceId) ? undefined : "No puedes responder con esta carta.";
    }
    if (state.mustDiscardToLimit) return isHumanTurn ? undefined : "Esperando al oponente.";
    if (!isHumanTurn) return "No es tu turno.";
    if (pending) return "Hay una acción pendiente de resolución.";
    if (uiMode.kind === "summon" || uiMode.kind === "spell") {
      return uiMode.handInstanceId === card.instanceId ? undefined : "Termina o cancela la acción en curso.";
    }
    if (uiMode.kind === "attack") return "Termina o cancela el ataque en curso.";

    const def = getCardDefinition(card.definitionId);
    if (def.type === "monster") {
      if (state.phase !== "summon") return "Solo puedes invocar en la fase de Invocación.";
      const preview = selectors.getMonsterSummonPreview(state, HUMAN_PLAYER, card.instanceId);
      return preview.ok ? undefined : preview.message;
    }
    if (def.type === "spell") {
      if (state.phase !== "spell") return "Solo puedes jugar Magias en la fase de Magia.";
      const preview = selectors.getSpellActivationPreview(state, card.instanceId);
      return preview.ok ? undefined : preview.message;
    }
    return "Las Trampas solo se activan como respuesta a una acción rival.";
  }

  function slotSelectable(ownerId: PlayerId) {
    return (index: number) => {
      const card = state.players[ownerId].board.monsterSlots[index];
      if (!card) return false;
      if (uiMode.kind === "summon" && ownerId === HUMAN_PLAYER) return summonPool.includes(card.instanceId);
      if (uiMode.kind === "spell") return spellPool.includes(card.instanceId);
      if (uiMode.kind === "attack" && ownerId === AI_PLAYER) return attackTargets?.monsterTargets.includes(card.instanceId) ?? false;
      if (uiMode.kind === "idle" && ownerId === HUMAN_PLAYER && isHumanTurn && !pending && state.phase === "battle") {
        return attackableIds.has(card.instanceId);
      }
      return false;
    };
  }

  function slotSelected(ownerId: PlayerId) {
    return (index: number) => {
      const card = state.players[ownerId].board.monsterSlots[index];
      if (!card) return false;
      if (uiMode.kind === "summon" && ownerId === HUMAN_PLAYER) return summonSelection.isSelected(card.instanceId);
      if (uiMode.kind === "spell") return spellSelection.isSelected(card.instanceId);
      if (uiMode.kind === "attack" && ownerId === HUMAN_PLAYER) return uiMode.attackerInstanceId === card.instanceId;
      return false;
    };
  }

  function slotDisabledReason(ownerId: PlayerId) {
    return (index: number): string | undefined => {
      if (uiMode.kind === "idle") return undefined;
      const card = state.players[ownerId].board.monsterSlots[index];
      if (!card) return undefined;
      return slotSelectable(ownerId)(index) ? undefined : "No es un objetivo válido ahora.";
    };
  }

  const pendingDescription = describePendingForHuman();
  function describePendingForHuman(): string {
    if (!pending) return "";
    if (pending.type === "attackDeclared" && pending.payload.kind === "attack") {
      const { attackerInstanceId, targetInstanceId } = pending.payload;
      const attackerCard = state.players[pending.controller].board.monsterSlots.find((s) => s?.instanceId === attackerInstanceId);
      const name = attackerCard ? getCardDefinition(attackerCard.definitionId).name : "un monstruo";
      const directNote = targetInstanceId === "direct" ? " (ataque directo)" : "";
      return `El oponente ataca con ${name}${directNote}. ¿Respondes con una Trampa?`;
    }
    if (pending.type === "spellActivated" && pending.payload.kind === "spell") {
      const def = getCardDefinition(pending.payload.definitionId);
      return `El oponente activó ${def.name}. ¿Respondes con una Trampa?`;
    }
    return "El oponente realizó una acción. ¿Respondes con una Trampa?";
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 pb-2">
      <div className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
        <header className="flex items-center justify-between gap-2 px-3 py-2">
          <h1 className="text-sm font-black tracking-wide text-amber-400 sm:text-base">GUARDIANES</h1>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLogOpen((o) => !o)}
              className="rounded bg-slate-800 px-2 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              📜 Log
            </button>
            <button
              type="button"
              disabled={!isHumanTurn || Boolean(pending) || state.mustDiscardToLimit || uiMode.kind !== "idle"}
              onClick={() => dispatch({ type: "ADVANCE_PHASE" })}
              className="rounded bg-slate-800 px-2 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
            >
              Siguiente fase
            </button>
            <button
              type="button"
              disabled={!isHumanTurn || Boolean(pending) || state.mustDiscardToLimit || uiMode.kind !== "idle"}
              onClick={() => dispatch({ type: "END_TURN" })}
              className="rounded bg-amber-600 px-2 py-1 text-xs font-semibold text-black hover:bg-amber-500 disabled:opacity-40 disabled:bg-slate-800 disabled:text-slate-400"
            >
              Terminar turno
            </button>
          </div>
        </header>

        <PhaseTracker phase={state.phase} currentPlayerLabel={isHumanTurn ? "Tú" : "Oponente"} />
      </div>

      <main className={`flex flex-1 flex-col gap-3 px-2 pb-24 ${anim.impactActive ? "animate-board-shake" : ""}`}>
        {anim.impactActive && (
          <div className="pointer-events-none fixed inset-0 z-20 animate-impact-flash bg-red-500/20" />
        )}
        <section>
          <div className="mb-1 flex items-center gap-2 px-1 text-xs text-red-300">
            <CardBack size="sm" />
            <span>Mano del oponente: {rival.hand.length} carta(s)</span>
          </div>
          <PlayerBoardRow
            label="OPONENTE"
            playerState={rival}
            accent="opponent"
            slotSelectable={slotSelectable(AI_PLAYER)}
            slotSelected={slotSelected(AI_PLAYER)}
            slotDisabledReason={slotDisabledReason(AI_PLAYER)}
            onSlotClick={(index) => {
              const card = rival.board.monsterSlots[index];
              if (card) handleBoardCardClick(AI_PLAYER, card);
            }}
            onGraveyardClick={() => setGraveyardView(AI_PLAYER)}
            attackingInstanceId={attackingIdFor(AI_PLAYER)}
            defendingInstanceId={defendingIdFor(AI_PLAYER)}
            buffPops={anim.buffPops}
          />
        </section>

        <section>
          <PlayerBoardRow
            label="TÚ"
            playerState={human}
            accent="player"
            slotSelectable={slotSelectable(HUMAN_PLAYER)}
            slotSelected={slotSelected(HUMAN_PLAYER)}
            slotDisabledReason={slotDisabledReason(HUMAN_PLAYER)}
            onSlotClick={(index) => {
              const card = human.board.monsterSlots[index];
              if (card) handleBoardCardClick(HUMAN_PLAYER, card);
            }}
            onGraveyardClick={() => setGraveyardView(HUMAN_PLAYER)}
            attackingInstanceId={attackingIdFor(HUMAN_PLAYER)}
            defendingInstanceId={defendingIdFor(HUMAN_PLAYER)}
            buffPops={anim.buffPops}
          />
        </section>

        <section className="rounded-lg border border-slate-800 bg-slate-900/40">
          <Hand
            hand={human.hand}
            isSelectable={(card) => handCardDisabledReason(card) === undefined}
            isSelected={(card) => (uiMode.kind === "summon" || uiMode.kind === "spell") && uiMode.handInstanceId === card.instanceId}
            disabledReason={handCardDisabledReason}
            onCardClick={handleHandCardClick}
          />
        </section>
      </main>

      {uiMode.kind === "summon" && (
        <SelectionBar
          message={`Invocando Nivel ${uiMode.level} — requiere ${uiMode.required} sacrificio(s)`}
          subMessage={`Selecciona ${uiMode.required} monstruo(s) o Guardián(es) propios en el campo (${summonSelection.selected.length}/${uiMode.required}).`}
          onConfirm={handleConfirmSummon}
          confirmDisabled={!summonSelection.isComplete}
          confirmLabel="Confirmar Invocación"
          onCancel={exitMode}
        />
      )}

      {uiMode.kind === "spell" && !spellNeedsGraveyard && (
        <SelectionBar
          message={`Jugando ${uiMode.card.name}`}
          subMessage={
            (spellRule?.count ?? 0) > 0
              ? `Selecciona ${spellRule!.count} objetivo(s) (${spellSelection.selected.length}/${spellRule!.count}).`
              : uiMode.card.description
          }
          onConfirm={handleConfirmSpell}
          confirmDisabled={!spellSelection.isComplete}
          confirmLabel="Confirmar Magia"
          onCancel={exitMode}
        />
      )}

      {uiMode.kind === "attack" && (
        <SelectionBar
          message="Selecciona un objetivo"
          subMessage={attackTargets?.canAttackDirectly ? "El oponente no tiene monstruos: puedes atacar directamente." : "Elige un monstruo rival."}
          onCancel={exitMode}
          extra={
            attackTargets?.canAttackDirectly ? (
              <button type="button" onClick={handleDirectAttack} className="rounded bg-red-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-red-500">
                ⚔️ Ataque directo
              </button>
            ) : undefined
          }
        />
      )}

      {respondingToPending && (
        <SelectionBar
          tone="warning"
          message={pendingDescription}
          subMessage={validTrapResponseIds.size === 0 ? "No tienes ninguna Trampa válida." : "Toca una Trampa resaltada en tu mano para activarla."}
          onConfirm={() => dispatch({ type: "PASS_RESPONSE" })}
          confirmLabel="Continuar"
        />
      )}

      {state.mustDiscardToLimit && isHumanTurn && (
        <SelectionBar tone="warning" message="Tu mano superó el límite de 7 cartas." subMessage="Toca una carta para descartarla." />
      )}

      {(graveyardView || spellNeedsGraveyard) && (
        <GraveyardModal
          title={`Cementerio — ${(spellNeedsGraveyard ? HUMAN_PLAYER : graveyardView) === HUMAN_PLAYER ? "Tú" : "Oponente"}`}
          helperText={
            spellNeedsGraveyard
              ? `Jugando ${spellCardName} — selecciona ${spellRule?.count ?? 1} objetivo(s) (${spellSelection.selected.length}/${spellRule?.count ?? 1}).`
              : undefined
          }
          cards={state.players[spellNeedsGraveyard ? HUMAN_PLAYER : graveyardView!].graveyard}
          onClose={spellNeedsGraveyard ? undefined : () => setGraveyardView(null)}
          selectableIds={spellNeedsGraveyard ? new Set(spellPool) : undefined}
          selectedIds={spellNeedsGraveyard ? new Set(spellSelection.selected) : undefined}
          onSelectCard={spellNeedsGraveyard ? (card) => spellSelection.toggle(card.instanceId) : undefined}
          onConfirm={spellNeedsGraveyard ? handleConfirmSpell : undefined}
          confirmDisabled={spellNeedsGraveyard ? !spellSelection.isComplete : undefined}
          confirmLabel="Confirmar Magia"
          onCancel={spellNeedsGraveyard ? exitMode : undefined}
        />
      )}

      {logOpen && (
        <div className="fixed inset-y-0 right-0 z-40 w-full max-w-xs border-l border-slate-800 bg-slate-950 shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 p-2">
            <h2 className="text-sm font-bold text-slate-200">Registro de partida</h2>
            <button type="button" onClick={() => setLogOpen(false)} className="rounded bg-slate-800 px-2 py-1 text-xs">
              Cerrar
            </button>
          </div>
          <GameLog log={state.log} />
        </div>
      )}

      {state.winner && (
        <GameOverModal winner={state.winner} reason={state.winReason!} onRestart={onRequestNewGame} />
      )}

      <TurnBanner event={anim.turnBanner} />
      <CardRevealOverlay event={anim.cardReveal} />

      <DebugPanel state={state} />
    </div>
  );
}
