import { produce } from "immer";
import {
  buildDeckFromIds,
  buildGuardianDeck,
  buildStandardDeck,
  defaultGuardianIds,
  randomGuardianIds,
  recommendedRandomDeckIds,
} from "../data/deck";
import { beginTurn } from "./rules/turn";
import { createRng, shuffle } from "./shuffle";
import type { GameState, PlayerId, PlayerState } from "./types";

const HAND_SIZE_START = 5;

/**
 * @param deckDefinitionIds Si se pasa, el Mazo Principal se arma con exactamente esas cartas
 * (30 distintas — ver DeckBuilderScreen). Sin este parámetro, comportamiento sin cambios:
 * `buildStandardDeck()`, el mazo original fijo (así es como sigue jugando el desktop).
 */
function createInitialPlayerState(id: PlayerId, rng: () => number, guardianIds: string[], deckDefinitionIds?: string[]): PlayerState {
  const deck = shuffle(deckDefinitionIds ? buildDeckFromIds(deckDefinitionIds) : buildStandardDeck(), rng);
  const hand = deck.slice(0, HAND_SIZE_START);
  const remainingDeck = deck.slice(HAND_SIZE_START);

  return {
    id,
    deck: remainingDeck,
    hand,
    graveyard: [],
    guardianDeck: buildGuardianDeck(guardianIds),
    board: { monsterSlots: [null, null, null] },
    normalSummonUsed: false,
    spellPlayedThisTurn: false,
    trapActivatedThisTurn: false,
  };
}

/**
 * @param playerGuardianIds Los 4 Guardianes elegidos por el jugador humano (ver
 * GuardianSelectScreen). Si no se pasan exactamente 4, se usa la selección por defecto.
 * El oponente siempre recibe una selección aleatoria de 4 del mismo roster.
 * @param playerDeckIds Mazo Principal custom del jugador humano (ver DeckBuilderScreen, 30 ids
 * distintos del pool de 100). Si se pasa, el rival también recibe su propio mazo recomendado al
 * azar del mismo pool (más variedad); si no se pasa (caso desktop), ambos usan
 * `buildStandardDeck()` como siempre — comportamiento sin cambios.
 */
export function createInitialGameState(seed = String(Date.now()), playerGuardianIds?: string[], playerDeckIds?: string[]): GameState {
  const rng = createRng(seed);
  const resolvedPlayerGuardianIds =
    playerGuardianIds && playerGuardianIds.length === 4 ? playerGuardianIds : defaultGuardianIds();
  const opponentGuardianIds = randomGuardianIds(rng);
  const opponentDeckIds = playerDeckIds ? recommendedRandomDeckIds(rng) : undefined;

  const player = createInitialPlayerState("player", rng, resolvedPlayerGuardianIds, playerDeckIds);
  const opponent = createInitialPlayerState("opponent", rng, opponentGuardianIds, opponentDeckIds);
  const startingPlayer: PlayerId = rng() < 0.5 ? "player" : "opponent";

  return {
    players: { player, opponent },
    currentPlayer: startingPlayer,
    startingPlayer,
    phase: "draw",
    turnNumber: 1,
    winner: null,
    winReason: null,
    pendingAction: null,
    mustDiscardToLimit: false,
    log: [
      { turn: 1, player: "system", message: "La partida comienza." },
      {
        turn: 1,
        player: "system",
        message: `${startingPlayer === "player" ? "Tú" : "El oponente"} empieza. No puede atacar en su primer turno.`,
      },
    ],
  };
}

/** Partida nueva lista para jugarse: estado inicial + la fase de robo del turno 1 ya resuelta. */
export function createNewGame(seed?: string, playerGuardianIds?: string[], playerDeckIds?: string[]): GameState {
  return produce(createInitialGameState(seed, playerGuardianIds, playerDeckIds), (draft) => {
    beginTurn(draft);
  });
}
