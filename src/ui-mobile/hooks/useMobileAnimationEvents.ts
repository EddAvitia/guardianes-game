import { useEffect, useRef, useState } from "react";
import { allCardDefinitions, getCardDefinition } from "../../data/cards";
import type { CardInstance, GameState, PlayerId } from "../../engine/types";
import { emojiForImageKey } from "../../ui/cardArt";
import { HUMAN_PLAYER } from "../../ui/context/GameContext";
import type { BuffPop, CardRevealEvent, TurnBannerEvent } from "../../ui/hooks/useAnimationEvents";
import { getRect } from "./useElementRect";
import { soundManager } from "../sound/SoundManager";
import type { AttackArrowEvent } from "../components/AttackArrowOverlay";
import type { CardFlightEvent } from "../components/CardFlightOverlay";

export interface Point {
  x: number;
  y: number;
}

function centerOf(rect: DOMRect): Point {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/**
 * Versión mobile de `ui/hooks/useAnimationEvents.ts`: mismo patrón de diffing (comparar
 * `prevState` vs `state`, mirar `pendingAction`/`log`), extendido con la geometría real de los
 * elementos en pantalla (vía `useElementRect`) para animar la flecha de ataque y el vuelo de
 * cartas con Remotion, y con sonido enganchado a los mismos eventos.
 */
export function useMobileAnimationEvents(state: GameState) {
  const prevRef = useRef<GameState | null>(null);
  const counterRef = useRef(0);

  const [turnBanner, setTurnBanner] = useState<TurnBannerEvent | null>(null);
  const [cardReveal, setCardReveal] = useState<CardRevealEvent | null>(null);
  const [impactKey, setImpactKey] = useState(0);
  const [buffPops, setBuffPops] = useState<Record<string, BuffPop>>({});
  const [attackArrow, setAttackArrow] = useState<AttackArrowEvent | null>(null);
  const [cardFlight, setCardFlight] = useState<CardFlightEvent | null>(null);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = state;
    if (!prev) return; // primer render: no animar el tablero inicial

    // --- Cambio de turno ---
    if (prev.currentPlayer !== state.currentPlayer) {
      counterRef.current += 1;
      setTurnBanner({ key: counterRef.current, label: state.currentPlayer === "player" ? "TU TURNO" : "TURNO DEL OPONENTE" });
      soundManager.play("turnChange");
    }

    // --- Ataque recién declarado: flecha del atacante al objetivo ---
    if (
      state.pendingAction?.type === "attackDeclared" &&
      state.pendingAction.payload.kind === "attack" &&
      prev.pendingAction?.sourceInstanceId !== state.pendingAction.sourceInstanceId
    ) {
      const { attackerInstanceId, targetInstanceId } = state.pendingAction.payload;
      const fromRect = getRect(`monster:${attackerInstanceId}`);
      const defenderPlayer: PlayerId = state.pendingAction.controller === "player" ? "opponent" : "player";
      const toRect = targetInstanceId === "direct" ? getRect(`guardianPool:${defenderPlayer}`) : getRect(`monster:${targetInstanceId}`);
      if (fromRect && toRect) {
        counterRef.current += 1;
        setAttackArrow({ key: counterRef.current, from: centerOf(fromRect), to: centerOf(toRect) });
      }
      soundManager.play("attackSwing");
    }

    // --- Magia activada: revelado centrado ---
    if (!prev.pendingAction && state.pendingAction?.type === "spellActivated" && state.pendingAction.payload.kind === "spell") {
      const def = getCardDefinition(state.pendingAction.payload.definitionId);
      counterRef.current += 1;
      setCardReveal({
        key: counterRef.current,
        name: def.name,
        kind: "spell",
        image: def.image,
        playerLabel: state.pendingAction.controller === "player" ? "Tú" : "El oponente",
      });
      soundManager.play("spell");
    }

    // --- Nuevas entradas de log: Trampas activadas / robo / impactos de combate ---
    const newEntries = state.log.slice(prev.log.length);
    for (const entry of newEntries) {
      const activationMatch = /^(Tú|Jugador|Oponente) activó ([^.]+)\.$/.exec(entry.message);
      if (activationMatch && entry.player !== "system") {
        const def = allCardDefinitions.find((d) => d.name === activationMatch[2] && d.type === "trap");
        if (def) {
          counterRef.current += 1;
          setCardReveal({
            key: counterRef.current,
            name: def.name,
            kind: "trap",
            image: def.image,
            playerLabel: entry.player === "player" ? "Tú" : "El oponente",
          });
          soundManager.play("trap");
        }
      }

      if (entry.message.includes("robó")) {
        soundManager.play("draw");
      }

      if (
        entry.message.includes("destruyó a") ||
        entry.message.includes("ambos destruidos") ||
        entry.message.includes("ataque directo") ||
        entry.message.includes("Guardián")
      ) {
        setImpactKey((k) => k + 1);
        soundManager.play("attackImpact");
      }
    }

    // --- Victoria/derrota ---
    if (!prev.winner && state.winner) {
      soundManager.play(state.winner === HUMAN_PLAYER ? "victory" : "defeat");
    }

    // --- ATK buffs: comparar currentAttack de cada carta en ambos tableros ---
    const prevAttack = new Map<string, number | undefined>();
    for (const playerId of ["player", "opponent"] as const) {
      for (const slot of prev.players[playerId].board.monsterSlots) {
        if (slot) prevAttack.set(slot.instanceId, slot.currentAttack);
      }
    }
    const newPops: Record<string, BuffPop> = {};
    for (const playerId of ["player", "opponent"] as const) {
      for (const slot of state.players[playerId].board.monsterSlots) {
        if (!slot) continue;
        const before = prevAttack.get(slot.instanceId);
        const after = slot.currentAttack;
        if (after !== undefined && after !== before && (before ?? -Infinity) < after) {
          counterRef.current += 1;
          newPops[slot.instanceId] = { key: counterRef.current, amount: after - (before ?? getBaseAttackSafe(slot)) };
        }
      }
    }
    if (Object.keys(newPops).length > 0) {
      setBuffPops((prevPops) => ({ ...prevPops, ...newPops }));
    }

    // --- Vuelo de cartas: campo <-> Cementerio (invocar/revivir vs. sacrificar/destruir) ---
    for (const playerId of ["player", "opponent"] as const) {
      const prevBoardIds = new Set(
        prev.players[playerId].board.monsterSlots.filter((s): s is CardInstance => s !== null).map((s) => s.instanceId),
      );
      const boardIds = new Set(
        state.players[playerId].board.monsterSlots.filter((s): s is CardInstance => s !== null).map((s) => s.instanceId),
      );
      const prevGraveIds = new Set(prev.players[playerId].graveyard.map((c) => c.instanceId));
      const graveIds = new Set(state.players[playerId].graveyard.map((c) => c.instanceId));
      const graveyardRect = getRect(`graveyard:${playerId}`);

      for (const id of boardIds) {
        if (!prevBoardIds.has(id) && prevGraveIds.has(id) && !graveIds.has(id)) {
          const monsterRect = getRect(`monster:${id}`);
          if (graveyardRect && monsterRect) {
            const card = state.players[playerId].board.monsterSlots.find((s) => s?.instanceId === id) as CardInstance;
            const def = getCardDefinition(card.definitionId);
            counterRef.current += 1;
            setCardFlight({
              key: counterRef.current,
              from: centerOf(graveyardRect),
              to: centerOf(monsterRect),
              label: def.name,
              emoji: emojiForImageKey(def.image),
            });
          }
        } else if (!prevBoardIds.has(id) && !prevGraveIds.has(id)) {
          soundManager.play("summon");
        }
      }

      for (const id of graveIds) {
        if (!prevGraveIds.has(id) && prevBoardIds.has(id)) {
          const monsterRect = getRect(`monster:${id}`);
          if (graveyardRect && monsterRect) {
            const card = state.players[playerId].graveyard.find((c) => c.instanceId === id)!;
            const def = getCardDefinition(card.definitionId);
            counterRef.current += 1;
            setCardFlight({
              key: counterRef.current,
              from: centerOf(monsterRect),
              to: centerOf(graveyardRect),
              label: def.name,
              emoji: emojiForImageKey(def.image),
            });
          }
        }
      }
    }
  }, [state]);

  // Auto-limpieza de eventos transitorios.
  useEffect(() => {
    if (!turnBanner) return;
    const t = setTimeout(() => setTurnBanner(null), 1800);
    return () => clearTimeout(t);
  }, [turnBanner]);

  useEffect(() => {
    if (!cardReveal) return;
    const t = setTimeout(() => setCardReveal(null), 1400);
    return () => clearTimeout(t);
  }, [cardReveal]);

  useEffect(() => {
    if (impactKey === 0) return;
    const t = setTimeout(() => setImpactKey(0), 500);
    return () => clearTimeout(t);
  }, [impactKey]);

  useEffect(() => {
    const ids = Object.keys(buffPops);
    if (ids.length === 0) return;
    const t = setTimeout(() => setBuffPops({}), 1100);
    return () => clearTimeout(t);
  }, [buffPops]);

  useEffect(() => {
    if (!attackArrow) return;
    const t = setTimeout(() => setAttackArrow(null), 1000);
    return () => clearTimeout(t);
  }, [attackArrow]);

  useEffect(() => {
    if (!cardFlight) return;
    const t = setTimeout(() => setCardFlight(null), 1200);
    return () => clearTimeout(t);
  }, [cardFlight]);

  return { turnBanner, cardReveal, impactActive: impactKey > 0, buffPops, attackArrow, cardFlight };
}

function getBaseAttackSafe(instance: CardInstance): number {
  const def = getCardDefinition(instance.definitionId);
  return def.type === "monster" || def.type === "guardian" ? def.attack : 0;
}
