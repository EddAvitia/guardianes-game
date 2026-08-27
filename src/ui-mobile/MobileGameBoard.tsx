import { useEffect, useState } from "react";
import { getCardDefinition } from "../data/cards";
import * as selectors from "../engine/selectors";
import type { CardInstance, EffectCardDef, MonsterLevel, PlayerId } from "../engine/types";
import { AI_PLAYER, HUMAN_PLAYER, useGame } from "../ui/context/GameContext";
import boardWatercolorBg from "./assets/backgrounds/board-watercolor.png";
import guardianTrayBg from "./assets/ui/guardianes-asset-guardian_tray.png";
import stoneSlotTabletBg from "./assets/ui/guardianes-asset-stone_slot_tablet.png";
import { DeckPile } from "../ui/components/board/DeckPile";
import { GraveyardPile } from "../ui/components/board/GraveyardPile";
import { MonsterSlot } from "../ui/components/board/MonsterSlot";
import { GameLog } from "../ui/components/log/GameLog";
import { GameOverModal } from "../ui/components/modals/GameOverModal";
import { GraveyardModal } from "../ui/components/modals/GraveyardModal";
import { CardRevealOverlay } from "../ui/components/effects/CardRevealOverlay";
import { TurnBanner } from "../ui/components/effects/TurnBanner";
import { autoFillIfForced } from "./autoFill";
import { AttackArrowOverlay } from "./components/AttackArrowOverlay";
import { CardFlightOverlay } from "./components/CardFlightOverlay";
import { CardReadModal } from "./components/CardReadModal";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { HandCardActionSheet } from "./components/HandCardActionSheet";
import { MobileHand } from "./components/MobileHand";
import { MobileMenu } from "./components/MobileMenu";
import { MobilePhaseTracker } from "./components/MobilePhaseTracker";
import { PhaseActionStack } from "./components/PhaseActionStack";
import { registerRectTarget } from "./hooks/useElementRect";
import { useMobileAnimationEvents } from "./hooks/useMobileAnimationEvents";
import { soundManager } from "./sound/SoundManager";
import { recordMatchResult } from "./storage/localProfile";

type UiMode =
  | { kind: "idle" }
  | { kind: "summon"; handInstanceId: string; level: MonsterLevel; required: number }
  | { kind: "spell"; handInstanceId: string; card: EffectCardDef }
  | { kind: "attack"; attackerInstanceId: string };

const GRAVEYARD_TARGET_KINDS = new Set(["ownGraveyardMonster", "ownGraveyardGuardian"]);

// Bandeja de madera (1100x467) — misma proporción que el banner de turno; la veta pintada ocupa
// x[42,1057] y[137,328] del lienzo completo, así que los 4 pips se centran dentro de esa franja.
const GUARDIAN_TRAY_ASPECT = 1100 / 467;

// Tablet de piedra con 3 recesos tallados (1100x738). Los recesos están medidos a mano sobre el
// lienzo completo: 3 rectángulos iguales de 20.9% de ancho cada uno, centrados verticalmente
// entre 30.5% y 71.8% de alto. El contenedor mantiene el ancho que ya usaba la fila de 3 slots
// (para no reacomodar mazo/cementerio ni arriesgar overflow en el viewport), así que cada carta
// se escala hacia abajo con `transform: scale()` para caber exactamente en su receso — a este
// ancho los recesos son más chicos que el tamaño nativo de la carta (ver conversación: opción
// elegida fue encoger la carta en vez de ensanchar la fila o usar el tablet suelto sin encajar).
const TABLET_ASPECT = 1100 / 738;
const RECESS_WIDTH_FRACTION = 0.2091;
const RECESS_HEIGHT_FRACTION = 0.4133;
const RECESS_TOP_FRACTION = 0.3049;
const RECESS_LEFT_FRACTIONS = [0.1364, 0.4018, 0.6673];
// Dimensiones nativas en px de CARD_SIZE_STYLES.sm/md (CardView.tsx) — deben coincidir con esas
// clases; solo esos dos tamaños se usan en `renderMonsterRow`.
const CARD_PX: Record<"sm" | "md", { w: number; h: number }> = { sm: { w: 64, h: 96 }, md: { w: 88, h: 136 } };

/** Indicador compacto de Guardianes restantes (4 círculos, más liviano que la grilla del desktop
 * — en mobile las zonas de monstruos deben ser el foco visual, no el pool de Guardianes). Se
 * puede tocar para ver los Guardianes como las cartas reales que son (ver `onOpen`). */
function GuardianPips({ guardians, onOpen }: { guardians: CardInstance[]; onOpen: () => void }) {
  const count = guardians.length;
  return (
    <div
      className="flex items-center justify-center bg-contain bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${guardianTrayBg})`, width: 172, height: 172 / GUARDIAN_TRAY_ASPECT }}
    >
      <button type="button" onClick={onOpen} className="flex items-center justify-center gap-1.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <span
            key={i}
            className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] ${
              i < count ? "border-amber-700/70 bg-amber-300/50" : "border-amber-800/25 bg-white/20"
            }`}
          >
            {i < count ? "🛡️" : ""}
          </span>
        ))}
      </button>
    </div>
  );
}

export function MobileGameBoard({ onRequestNewGame }: { onRequestNewGame: () => void }) {
  const { state, dispatch } = useGame();
  const [uiMode, setUiMode] = useState<UiMode>({ kind: "idle" });
  const [selectedTargets, setSelectedTargets] = useState<string[]>([]);
  const [handSheetCard, setHandSheetCard] = useState<CardInstance | null>(null);
  const [readCard, setReadCard] = useState<CardInstance | null>(null);
  const [graveyardView, setGraveyardView] = useState<PlayerId | null>(null);
  const [guardianPoolView, setGuardianPoolView] = useState<PlayerId | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const anim = useMobileAnimationEvents(state);

  useEffect(() => {
    soundManager.setMuted(muted);
  }, [muted]);

  // Registra el resultado de la partida (para Perfil/Leaderboard) una sola vez, en cuanto
  // aparece un ganador.
  useEffect(() => {
    if (!state.winner) return;
    recordMatchResult(state.winner === HUMAN_PLAYER ? "win" : "loss");
  }, [state.winner]);

  // Cambios de turno/fase/pendingAction invalidan cualquier selección o menú en curso.
  useEffect(() => {
    setUiMode({ kind: "idle" });
    setSelectedTargets([]);
    setHandSheetCard(null);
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
  const spellRule = uiMode.kind === "spell" ? uiMode.card.validTargets[0] : undefined;
  const spellPool = uiMode.kind === "spell" && spellRule ? selectors.getEligibleTargets(state, HUMAN_PLAYER, spellRule, uiMode.card.conditions) : [];
  const spellRequired = spellRule?.count ?? 0;
  const spellNeedsGraveyard = uiMode.kind === "spell" && GRAVEYARD_TARGET_KINDS.has(spellRule?.kind ?? "");
  const attackTargets = uiMode.kind === "attack" ? selectors.getAttackTargets(state, HUMAN_PLAYER) : null;

  const activePool = uiMode.kind === "summon" ? summonPool : uiMode.kind === "spell" ? spellPool : [];
  const activeRequired = uiMode.kind === "summon" ? summonRequired : uiMode.kind === "spell" ? spellRequired : 0;

  function exitMode() {
    setUiMode({ kind: "idle" });
    setSelectedTargets([]);
  }

  function toggleTarget(id: string) {
    if (!activePool.includes(id)) return;
    setSelectedTargets((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= activeRequired) return prev;
      return [...prev, id];
    });
  }

  function findCardAnywhere(instanceId: string): CardInstance | undefined {
    for (const p of ["player", "opponent"] as const) {
      const ps = state.players[p];
      const found =
        ps.board.monsterSlots.find((s) => s?.instanceId === instanceId) ??
        ps.graveyard.find((c) => c.instanceId === instanceId) ??
        ps.hand.find((c) => c.instanceId === instanceId);
      if (found) return found;
    }
    return undefined;
  }
  function nameFor(instanceId: string): string {
    if (instanceId === "direct") return "ataque directo";
    const card = findCardAnywhere(instanceId);
    return card ? getCardDefinition(card.definitionId).name : "?";
  }

  function handCardDisabledReason(card: CardInstance): string | undefined {
    if (!isHumanTurn) return "No es tu turno.";
    if (pending) return "Hay una acción pendiente de resolución.";
    if (state.mustDiscardToLimit) return "Debes descartar hasta el límite de mano primero.";
    if (uiMode.kind !== "idle") return "Termina o cancela la acción en curso.";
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

  /** Para resaltar en la mano: ¿tocar esta carta ahora mismo lleva a alguna acción real
   * (invocarla, jugarla, responder con ella)? */
  function canActOnCard(card: CardInstance): boolean {
    if (respondingToPending) return validTrapResponseIds.has(card.instanceId);
    if (state.mustDiscardToLimit) return isHumanTurn;
    return handCardDisabledReason(card) === undefined;
  }

  function handleHandCardTap(card: CardInstance) {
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
    if (uiMode.kind !== "idle") return;
    soundManager.play("uiTap");
    setHandSheetCard(card);
  }

  function handlePlayFromSheet() {
    const card = handSheetCard;
    if (!card) return;
    setHandSheetCard(null);
    const def = getCardDefinition(card.definitionId);
    if (def.type === "monster") {
      const preview = selectors.getMonsterSummonPreview(state, HUMAN_PLAYER, card.instanceId);
      if (!preview.ok) return;
      if (preview.required === 0) {
        const freeSlot = human.board.monsterSlots.findIndex((s) => s === null);
        dispatch({ type: "NORMAL_SUMMON", handInstanceId: card.instanceId, sacrificeInstanceIds: [], slotIndex: freeSlot });
        return;
      }
      const pool = selectors.getValidSacrifices(state, HUMAN_PLAYER);
      const forced = autoFillIfForced(pool, preview.required);
      setUiMode({ kind: "summon", handInstanceId: card.instanceId, level: preview.level, required: preview.required });
      setSelectedTargets(forced ?? []);
      return;
    }
    if (def.type === "spell") {
      const preview = selectors.getSpellActivationPreview(state, card.instanceId);
      if (!preview.ok) return;
      const rule = preview.card.validTargets[0];
      const pool = rule ? selectors.getEligibleTargets(state, HUMAN_PLAYER, rule, preview.card.conditions) : [];
      const forced = autoFillIfForced(pool, rule?.count ?? 0);
      setUiMode({ kind: "spell", handInstanceId: card.instanceId, card: preview.card });
      setSelectedTargets(forced ?? []);
    }
  }

  function handleBoardCardTap(ownerId: PlayerId, card: CardInstance) {
    if (uiMode.kind === "summon" && ownerId === HUMAN_PLAYER) {
      toggleTarget(card.instanceId);
      return;
    }
    if (uiMode.kind === "spell") {
      toggleTarget(card.instanceId);
      return;
    }
    if (uiMode.kind === "attack" && ownerId === AI_PLAYER) {
      if (!attackTargets?.monsterTargets.includes(card.instanceId)) return;
      setSelectedTargets([card.instanceId]);
      return;
    }
    if (uiMode.kind === "idle" && ownerId === HUMAN_PLAYER && isHumanTurn && !pending && state.phase === "battle" && attackableIds.has(card.instanceId)) {
      const targets = selectors.getAttackTargets(state, HUMAN_PLAYER);
      setUiMode({ kind: "attack", attackerInstanceId: card.instanceId });
      if (targets.canAttackDirectly) setSelectedTargets(["direct"]);
      else if (targets.monsterTargets.length === 1) setSelectedTargets([targets.monsterTargets[0]]);
      else setSelectedTargets([]);
    }
  }

  function handleConfirmSummon() {
    if (uiMode.kind !== "summon") return;
    const sacrifices = selectedTargets;
    const freedSlot = human.board.monsterSlots.findIndex((s) => s !== null && sacrifices.includes(s.instanceId));
    const freeSlot = human.board.monsterSlots.findIndex((s) => s === null);
    const slotIndex = freedSlot !== -1 ? freedSlot : freeSlot;
    dispatch({ type: "NORMAL_SUMMON", handInstanceId: uiMode.handInstanceId, sacrificeInstanceIds: sacrifices, slotIndex });
    exitMode();
  }

  function handleConfirmSpell() {
    if (uiMode.kind !== "spell") return;
    dispatch({ type: "PLAY_SPELL", handInstanceId: uiMode.handInstanceId, targets: selectedTargets });
    exitMode();
  }

  function handleConfirmAttack() {
    if (uiMode.kind !== "attack" || selectedTargets.length !== 1) return;
    dispatch({ type: "DECLARE_ATTACK", attackerInstanceId: uiMode.attackerInstanceId, targetInstanceId: selectedTargets[0] });
    exitMode();
  }

  function pendingDescription(): string {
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

  // --- Diálogo central de confirmación: solo existe una vez la selección está completa ---
  let confirmDialog: { title: string; message?: string; confirmLabel: string; onConfirm: () => void } | null = null;
  if (uiMode.kind === "summon" && selectedTargets.length === uiMode.required) {
    const handCard = human.hand.find((c) => c.instanceId === uiMode.handInstanceId);
    confirmDialog = {
      title: `Invocar ${handCard ? getCardDefinition(handCard.definitionId).name : ""}`,
      message: uiMode.required > 0 ? `Sacrificando: ${selectedTargets.map(nameFor).join(", ")}` : undefined,
      confirmLabel: "Confirmar Invocación",
      onConfirm: handleConfirmSummon,
    };
  } else if (uiMode.kind === "spell" && !spellNeedsGraveyard && selectedTargets.length === spellRequired) {
    confirmDialog = {
      title: `Jugar ${uiMode.card.name}`,
      message: spellRequired > 0 ? `Objetivo: ${selectedTargets.map(nameFor).join(", ")}` : uiMode.card.description,
      confirmLabel: "Confirmar Magia",
      onConfirm: handleConfirmSpell,
    };
  } else if (uiMode.kind === "attack" && selectedTargets.length === 1) {
    confirmDialog = {
      title: selectedTargets[0] === "direct" ? "¿Ataque directo?" : `¿Atacar a ${nameFor(selectedTargets[0])}?`,
      message: `Con ${nameFor(uiMode.attackerInstanceId)}`,
      confirmLabel: "Confirmar Ataque",
      onConfirm: handleConfirmAttack,
    };
  }

  function slotSelectable(ownerId: PlayerId, index: number): boolean {
    const card = state.players[ownerId].board.monsterSlots[index];
    if (!card) return false;
    if (uiMode.kind === "summon" && ownerId === HUMAN_PLAYER) return summonPool.includes(card.instanceId);
    if (uiMode.kind === "spell") return spellPool.includes(card.instanceId);
    if (uiMode.kind === "attack" && ownerId === AI_PLAYER) return attackTargets?.monsterTargets.includes(card.instanceId) ?? false;
    if (uiMode.kind === "idle" && ownerId === HUMAN_PLAYER && isHumanTurn && !pending && state.phase === "battle") {
      return attackableIds.has(card.instanceId);
    }
    return false;
  }

  function slotSelected(ownerId: PlayerId, index: number): boolean {
    const card = state.players[ownerId].board.monsterSlots[index];
    if (!card) return false;
    if (uiMode.kind === "summon" && ownerId === HUMAN_PLAYER) return selectedTargets.includes(card.instanceId);
    if (uiMode.kind === "spell") return selectedTargets.includes(card.instanceId);
    if (uiMode.kind === "attack" && ownerId === HUMAN_PLAYER) return uiMode.attackerInstanceId === card.instanceId;
    return false;
  }

  function renderMonsterRow(ownerId: PlayerId, size: "sm" | "md") {
    const playerState = state.players[ownerId];
    const { w: cardW } = CARD_PX[size];
    // Mismo ancho que la fila de 3 slots usaba antes (3 cartas + 2 gap-2 de 8px), para no
    // reacomodar mazo/cementerio ni arriesgar overflow horizontal en el viewport.
    const containerWidth = cardW * 3 + 8 * 2;
    const containerHeight = containerWidth / TABLET_ASPECT;
    const scale = (RECESS_WIDTH_FRACTION * containerWidth) / cardW;
    return (
      <div
        className="relative shrink-0 bg-contain bg-center bg-no-repeat"
        style={{ width: containerWidth, height: containerHeight, backgroundImage: `url(${stoneSlotTabletBg})` }}
      >
        {playerState.board.monsterSlots.map((card, index) => (
          <div
            key={card?.instanceId ?? `empty-${ownerId}-${index}`}
            ref={(el) => card && registerRectTarget(`monster:${card.instanceId}`, el)}
            className="absolute flex items-center justify-center"
            style={{
              left: `${RECESS_LEFT_FRACTIONS[index] * 100}%`,
              top: `${RECESS_TOP_FRACTION * 100}%`,
              width: `${RECESS_WIDTH_FRACTION * 100}%`,
              height: `${RECESS_HEIGHT_FRACTION * 100}%`,
            }}
          >
            {/* La carta se escala hacia abajo para caber en el receso tallado (ver constantes
                arriba) — el ancho de la fila se mantuvo igual al de antes, así que a este tamaño
                el receso es más chico que la carta nativa. */}
            <div style={{ transform: `scale(${scale})` }}>
              <MonsterSlot
                card={card}
                size={size}
                selectable={slotSelectable(ownerId, index)}
                selected={slotSelected(ownerId, index)}
                disabledReason={uiMode.kind === "idle" ? undefined : card && !slotSelectable(ownerId, index) ? "No es un objetivo válido ahora." : undefined}
                onClick={card ? () => handleBoardCardTap(ownerId, card) : undefined}
                isAttacking={card?.instanceId !== undefined && card.instanceId === attackingIdFor(ownerId)}
                isBeingAttacked={card?.instanceId !== undefined && card.instanceId === defendingIdFor(ownerId)}
                buffPop={card ? anim.buffPops[card.instanceId] : undefined}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col bg-amber-50 font-parchment">
      <header className="z-30 flex shrink-0 items-center justify-between gap-2 border-b-2 border-amber-800/30 bg-amber-100/95 px-3 py-2 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <h1 className="font-display text-sm font-bold tracking-wide text-amber-800">GUARDIANES</h1>
          <span className="rounded-full border border-amber-800/30 bg-amber-200/60 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
            Turno de {isHumanTurn ? "Tú" : "Oponente"}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="rounded-full border border-amber-800/30 bg-amber-200/60 px-2 py-1 text-xs font-semibold text-amber-900 active:bg-amber-300/60"
          >
            {muted ? "🔇" : "🔊"}
          </button>
          <button
            type="button"
            onClick={() => setLogOpen((o) => !o)}
            className="rounded-full border border-amber-800/30 bg-amber-200/60 px-2 py-1 text-xs font-semibold text-amber-900 active:bg-amber-300/60"
          >
            📜
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="rounded-full border border-amber-800/30 bg-amber-200/60 px-2 py-1 text-xs font-semibold text-amber-900 active:bg-amber-300/60"
          >
            ☰
          </button>
        </div>
      </header>

      {/* min-h-0 es necesario para que un hijo flex con overflow-y-auto realmente se contraiga y
          scrollee en vez de estirar el contenedor — así el tablero SIEMPRE queda delimitado
          entre el header y la mano/carrusel fijos de abajo, sin que ningún contenido en flujo
          pueda terminar tapado de forma permanente por los elementos `fixed` del pie. Fondo:
          la misma pintura de mesa/bosque del mockup acuarela — `bg-cover`/`bg-top` para que la
          losa de piedra quede detrás de las filas reales de monstruos sin depender de recortar
          el arte en piezas. */}
      <main
        className={`board-scene min-h-0 flex-1 overflow-y-auto bg-amber-100 bg-cover bg-top bg-no-repeat pb-40 ${anim.impactActive ? "animate-board-shake" : ""}`}
        style={{ backgroundImage: `url(${boardWatercolorBg})` }}
      >
        <div className="board-tilt flex flex-col gap-1.5 px-2 pt-1.5">
        {anim.impactActive && <div className="pointer-events-none fixed inset-0 z-20 animate-impact-flash bg-red-500/20" />}

        {/* --- Fila del oponente --- */}
        <section className="rounded-2xl border-2 border-red-900/25 bg-white/20 p-1.5 backdrop-blur-[1px]">
          <div className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-red-900/70">
            <span>🂠</span>
            <span>Mano: {rival.hand.length}</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <DeckPile count={rival.deck.length} size="sm" />
            {renderMonsterRow(AI_PLAYER, "sm")}
            <div ref={(el) => registerRectTarget(`graveyard:opponent`, el)}>
              <GraveyardPile count={rival.graveyard.length} size="sm" onClick={() => setGraveyardView(AI_PLAYER)} />
            </div>
          </div>
          <div ref={(el) => registerRectTarget(`guardianPool:opponent`, el)} className="mt-1.5 flex justify-center">
            <GuardianPips guardians={rival.guardianDeck} onOpen={() => setGuardianPoolView(AI_PLAYER)} />
          </div>
        </section>

        <MobilePhaseTracker phase={state.phase} />

        {/* --- Fila propia: el foco visual principal --- */}
        <section className="rounded-2xl border-2 border-sky-900/25 bg-white/20 p-1.5 backdrop-blur-[1px]">
          <div ref={(el) => registerRectTarget(`guardianPool:player`, el)} className="mb-1 flex justify-center">
            <GuardianPips guardians={human.guardianDeck} onOpen={() => setGuardianPoolView(HUMAN_PLAYER)} />
          </div>
          {/* overflow-hidden: el mazo asoma hacia la izquierda (fuera del viewport, x negativa)
              y por eso nunca generaba scroll; el cementerio asomaba hacia la derecha, que sí
              extiende el ancho del documento y habilitaba scroll horizontal. Con esto ninguno
              de los dos puede empujar el ancho de la página. */}
          <div className="flex items-center justify-center gap-2">
            <DeckPile count={human.deck.length} size="sm" />
            {renderMonsterRow(HUMAN_PLAYER, "md")}
            <div ref={(el) => registerRectTarget(`graveyard:player`, el)}>
              <GraveyardPile count={human.graveyard.length} size="sm" onClick={() => setGraveyardView(HUMAN_PLAYER)} />
            </div>
          </div>
        </section>
        </div>
      </main>

      <MobileHand
        hand={human.hand}
        isHighlighted={(card) => (uiMode.kind === "summon" || uiMode.kind === "spell") && uiMode.handInstanceId === card.instanceId}
        isPlayable={canActOnCard}
        onCardTap={handleHandCardTap}
        rightSlot={
          <PhaseActionStack
            phase={state.phase}
            disabled={!isHumanTurn || Boolean(pending) || state.mustDiscardToLimit || uiMode.kind !== "idle"}
            onAdvance={() => {
              soundManager.play("uiTap");
              dispatch({ type: "ADVANCE_PHASE" });
            }}
          />
        }
      />

      {handSheetCard && (
        <HandCardActionSheet
          card={handSheetCard}
          canPlay={handCardDisabledReason(handSheetCard) === undefined}
          playDisabledReason={handCardDisabledReason(handSheetCard)}
          onPlay={handlePlayFromSheet}
          onView={() => {
            setReadCard(handSheetCard);
            setHandSheetCard(null);
          }}
          onClose={() => setHandSheetCard(null)}
        />
      )}

      {readCard && <CardReadModal card={readCard} onClose={() => setReadCard(null)} />}

      {confirmDialog && (
        <ConfirmDialog
          open
          title={confirmDialog.title}
          message={confirmDialog.message}
          confirmLabel={confirmDialog.confirmLabel}
          onConfirm={confirmDialog.onConfirm}
          cancelLabel="Cancelar"
          onCancel={exitMode}
        />
      )}

      {respondingToPending && (
        <ConfirmDialog
          open
          tone="warning"
          title={pendingDescription()}
          message={validTrapResponseIds.size === 0 ? "No tienes ninguna Trampa válida." : "Toca una Trampa resaltada en tu mano para activarla."}
          confirmLabel="Continuar"
          onConfirm={() => dispatch({ type: "PASS_RESPONSE" })}
        />
      )}

      {state.mustDiscardToLimit && isHumanTurn && (
        <div className="fixed inset-x-0 top-16 z-30 mx-auto w-fit rounded-full border border-amber-700 bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 shadow-lg">
          Mano llena — toca una carta para descartarla.
        </div>
      )}

      {(graveyardView || spellNeedsGraveyard) && (
        <GraveyardModal
          title={`Cementerio — ${(spellNeedsGraveyard ? HUMAN_PLAYER : graveyardView) === HUMAN_PLAYER ? "Tú" : "Oponente"}`}
          helperText={spellNeedsGraveyard ? `Jugando ${uiMode.kind === "spell" ? uiMode.card.name : ""} — selecciona ${spellRequired} objetivo(s) (${selectedTargets.length}/${spellRequired}).` : undefined}
          cards={state.players[spellNeedsGraveyard ? HUMAN_PLAYER : graveyardView!].graveyard}
          onClose={spellNeedsGraveyard ? undefined : () => setGraveyardView(null)}
          selectableIds={spellNeedsGraveyard ? new Set(spellPool) : undefined}
          selectedIds={spellNeedsGraveyard ? new Set(selectedTargets) : undefined}
          onSelectCard={spellNeedsGraveyard ? (card) => toggleTarget(card.instanceId) : undefined}
          onConfirm={spellNeedsGraveyard && selectedTargets.length === spellRequired ? handleConfirmSpell : undefined}
          confirmDisabled={spellNeedsGraveyard ? selectedTargets.length !== spellRequired : undefined}
          confirmLabel="Confirmar Magia"
          onCancel={spellNeedsGraveyard ? exitMode : undefined}
        />
      )}

      {guardianPoolView && (
        <GraveyardModal
          title={`Guardianes — ${guardianPoolView === HUMAN_PLAYER ? "Tú" : "Oponente"}`}
          cards={state.players[guardianPoolView].guardianDeck}
          onClose={() => setGuardianPoolView(null)}
        />
      )}

      {logOpen && (
        <div className="fixed inset-y-0 right-0 z-40 w-full max-w-xs border-l-2 border-amber-800/30 bg-amber-50 shadow-2xl">
          <div className="flex items-center justify-between border-b border-amber-800/20 p-2">
            <h2 className="font-display text-sm font-bold text-amber-900">Registro de partida</h2>
            <button type="button" onClick={() => setLogOpen(false)} className="rounded-full border border-amber-800/30 bg-amber-200/60 px-2 py-1 text-xs text-amber-900">
              Cerrar
            </button>
          </div>
          <GameLog log={state.log} />
        </div>
      )}

      {state.winner && <GameOverModal winner={state.winner} reason={state.winReason!} onRestart={onRequestNewGame} />}

      {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}

      <TurnBanner event={anim.turnBanner} />
      <CardRevealOverlay event={anim.cardReveal} />
      <AttackArrowOverlay event={anim.attackArrow} />
      <CardFlightOverlay event={anim.cardFlight} />
    </div>
  );
}
