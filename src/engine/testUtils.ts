// Utilidades exclusivas para tests: construyen GameState/CardInstance deterministas
// sin pasar por el barajado aleatorio de createInitialGameState.
import type { CardInstance, GameState, PlayerState } from "./types";

let counter = 0;

export function card(definitionId: string, overrides: Partial<CardInstance> = {}): CardInstance {
  counter += 1;
  return { instanceId: `${definitionId}#t${counter}`, definitionId, ...overrides };
}

export function emptyPlayerState(id: "player" | "opponent"): PlayerState {
  return {
    id,
    deck: [],
    hand: [],
    graveyard: [],
    guardianDeck: [],
    board: { monsterSlots: [null, null, null] },
    normalSummonUsed: false,
    spellPlayedThisTurn: false,
    trapActivatedThisTurn: false,
  };
}

export function testState(
  overrides: {
    player?: Partial<PlayerState>;
    opponent?: Partial<PlayerState>;
  } & Partial<Omit<GameState, "players">> = {},
): GameState {
  const { player: playerOverrides, opponent: opponentOverrides, ...rest } = overrides;
  return {
    players: {
      player: { ...emptyPlayerState("player"), ...playerOverrides },
      opponent: { ...emptyPlayerState("opponent"), ...opponentOverrides },
    },
    currentPlayer: "player",
    startingPlayer: "player",
    phase: "summon",
    // turno 2 por defecto: evita interferir con la regla "quien empieza no ataca en su turno 1"
    // salvo que un test la esté probando explícitamente.
    turnNumber: 2,
    winner: null,
    winReason: null,
    pendingAction: null,
    mustDiscardToLimit: false,
    log: [],
    ...rest,
  };
}
