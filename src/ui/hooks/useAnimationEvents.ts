import { useEffect, useRef, useState } from "react";
import { allCardDefinitions, getCardDefinition } from "../../data/cards";
import type { CardInstance, GameState } from "../../engine/types";

export interface TurnBannerEvent {
  key: number;
  label: string;
}

export interface CardRevealEvent {
  key: number;
  name: string;
  kind: "spell" | "trap";
  image: string;
  playerLabel: string;
}

export interface BuffPop {
  key: number;
  amount: number;
}

/**
 * Deriva eventos de animación transitorios comparando el GameState anterior con el actual.
 * No muta el motor ni el estado del juego — es puramente de presentación (efectos al estilo
 * Yu-Gi-Oh Master Duel: banner de turno, revelado de Magia/Trampa, flash de impacto, +ATK).
 */
export function useAnimationEvents(state: GameState) {
  const prevRef = useRef<GameState | null>(null);
  const counterRef = useRef(0);

  const [turnBanner, setTurnBanner] = useState<TurnBannerEvent | null>(null);
  const [cardReveal, setCardReveal] = useState<CardRevealEvent | null>(null);
  const [impactKey, setImpactKey] = useState(0);
  const [buffPops, setBuffPops] = useState<Record<string, BuffPop>>({});
  const [attackerLunge, setAttackerLunge] = useState<{ id: string; key: number } | null>(null);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = state;
    if (!prev) return; // primer render: no animar el tablero inicial

    // --- Cambio de turno ---
    if (prev.currentPlayer !== state.currentPlayer) {
      counterRef.current += 1;
      setTurnBanner({
        key: counterRef.current,
        label: state.currentPlayer === "player" ? "TU TURNO" : "TURNO DEL OPONENTE",
      });
    }

    // --- Ataque recién declarado: lunge del atacante ---
    if (
      state.pendingAction?.type === "attackDeclared" &&
      state.pendingAction.payload.kind === "attack" &&
      prev.pendingAction?.sourceInstanceId !== state.pendingAction.sourceInstanceId
    ) {
      counterRef.current += 1;
      setAttackerLunge({ id: state.pendingAction.payload.attackerInstanceId, key: counterRef.current });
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
    }

    // --- Nuevas entradas de log: Trampas activadas / impactos de combate ---
    // (las Magias ya se revelan arriba vía pendingAction; aquí solo detectamos Trampas —
    // ambas comparten el mismo texto de log "X activó Y.", así que se distinguen por el tipo
    // real de la carta, no por el mensaje).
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
        }
      }

      if (
        entry.message.includes("destruyó a") ||
        entry.message.includes("ambos destruidos") ||
        entry.message.includes("ataque directo") ||
        entry.message.includes("Guardián")
      ) {
        setImpactKey((k) => k + 1);
      }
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
    if (!attackerLunge) return;
    const t = setTimeout(() => setAttackerLunge(null), 500);
    return () => clearTimeout(t);
  }, [attackerLunge]);

  useEffect(() => {
    const ids = Object.keys(buffPops);
    if (ids.length === 0) return;
    const t = setTimeout(() => setBuffPops({}), 1100);
    return () => clearTimeout(t);
  }, [buffPops]);

  return { turnBanner, cardReveal, impactActive: impactKey > 0, buffPops, attackerLungeId: attackerLunge?.id ?? null };
}

function getBaseAttackSafe(instance: CardInstance): number {
  const def = getCardDefinition(instance.definitionId);
  return def.type === "monster" || def.type === "guardian" ? def.attack : 0;
}
