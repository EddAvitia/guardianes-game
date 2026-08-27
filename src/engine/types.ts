// Tipos del motor de reglas. Sin dependencias de React ni de UI.

export type PlayerId = "player" | "opponent";
export type CardType = "monster" | "spell" | "trap" | "guardian";
export type MonsterLevel = 1 | 2 | 3;

export interface CardBase {
  id: string;
  name: string;
  type: CardType;
  image: string;
  description?: string;
}

export interface MonsterCardDef extends CardBase {
  type: "monster";
  level: MonsterLevel;
  attack: number;
}

export interface GuardianCardDef extends CardBase {
  type: "guardian";
  attack: 2;
}

export type EffectKind =
  | "buffAttack"
  | "reviveMonster"
  | "drawCards"
  | "destroyMonster"
  | "summonGuardian"
  | "recoverGuardian"
  | "negateActivation";

export type ConditionKind =
  | "targetAttackAtMost"
  | "targetLevelAtMost"
  | "freeSlotAvailable"
  | "guardianDeckNotFull"
  | "guardianDeckNotEmpty";

export interface Condition {
  kind: ConditionKind;
  value?: number;
}

export type TargetKind =
  | "ownMonster"
  | "opponentMonster"
  | "anyMonster"
  | "ownGraveyardMonster"
  | "ownGraveyardGuardian"
  | "none";

export interface TargetRule {
  kind: TargetKind;
  count: number;
}

export type RespondableActionType = "attackDeclared" | "spellActivated" | "trapActivated";

export interface EffectDefinition {
  kind: EffectKind;
  amount?: number;
}

export interface EffectCardDef extends CardBase {
  type: "spell" | "trap";
  effect: EffectDefinition;
  validTargets: TargetRule[];
  conditions: Condition[];
  /** Solo aplica a trampas: qué tipos de acción pendiente puede responder. */
  respondsTo?: RespondableActionType[];
}

export type CardDefinition = MonsterCardDef | GuardianCardDef | EffectCardDef;

// --- Copias físicas de una carta dentro de una partida ---

export interface CardInstance {
  instanceId: string;
  definitionId: string;
  /** ATK vigente en campo (con buffs aplicados). Solo monstruos/guardianes. */
  currentAttack?: number;
  /** Turno en el que entró al campo. Solo monstruos/guardianes en campo. */
  summonedTurn?: number;
  hasAttackedThisTurn?: boolean;
}

export type BoardSlot = CardInstance | null;

export interface BoardState {
  monsterSlots: [BoardSlot, BoardSlot, BoardSlot];
}

export interface PlayerState {
  id: PlayerId;
  deck: CardInstance[];
  hand: CardInstance[];
  graveyard: CardInstance[];
  /** Guardianes que aún no han sido invocados al campo. */
  guardianDeck: CardInstance[];
  board: BoardState;
  normalSummonUsed: boolean;
  spellPlayedThisTurn: boolean;
  trapActivatedThisTurn: boolean;
}

export type GamePhase = "draw" | "summon" | "spell" | "battle" | "end";

export interface PendingAction {
  id: string;
  type: RespondableActionType;
  /** Jugador dueño de la acción original (quien debe esperar la respuesta rival). */
  controller: PlayerId;
  sourceInstanceId: string;
  payload: PendingActionPayload;
  status: "awaiting_response" | "resolving";
  cancelled?: boolean;
  respondedBy?: PlayerId;
}

// Solo DECLARE_ATTACK y PLAY_SPELL abren una ventana de respuesta (ver §5 del plan de
// implementación); ACTIVATE_TRAP se resuelve en el acto y nunca genera un nuevo PendingAction,
// lo que garantiza la profundidad máxima de 1 por construcción.
export type PendingActionPayload =
  | { kind: "attack"; attackerInstanceId: string; targetInstanceId: string | "direct" }
  | { kind: "spell"; definitionId: string; targets: string[] };

export interface LogEntry {
  turn: number;
  player: PlayerId | "system";
  message: string;
}

export type WinReason = "no_guardians" | "empty_deck";

export interface GameState {
  players: Record<PlayerId, PlayerState>;
  currentPlayer: PlayerId;
  startingPlayer: PlayerId;
  phase: GamePhase;
  turnNumber: number;
  winner: PlayerId | null;
  winReason: WinReason | null;
  pendingAction: PendingAction | null;
  /**
   * true si la mano del jugador activo supera el límite de 7 y debe descartar antes de
   * cualquier otra acción. Cubre tanto el caso de inicio de turno (REGLAS.md §8, tras el cual
   * se roba automáticamente) como el desborde por efectos de robo en medio del turno (red de
   * seguridad, ver plan de implementación). `phase === "draw"` distingue el primer caso.
   */
  mustDiscardToLimit: boolean;
  log: LogEntry[];
}

export type InvalidReason =
  | "wrong_phase"
  | "not_your_turn"
  | "normal_summon_already_used"
  | "spell_already_played"
  | "trap_already_activated"
  | "no_free_slot"
  | "insufficient_sacrifices"
  | "invalid_sacrifice_source"
  | "monster_already_attacked"
  | "no_valid_targets"
  | "own_first_turn"
  | "direct_attack_blocked_by_monsters"
  | "not_awaiting_response"
  | "hand_limit_discard_required"
  | "card_not_in_hand"
  | "invalid_target"
  | "wrong_card_type"
  | "condition_not_met"
  | "game_over";

export interface Invalid {
  ok: false;
  reason: InvalidReason;
  message: string;
}

export type Valid<T = object> = { ok: true } & T;

export type Result<T = object> = Valid<T> | Invalid;

export type GameAction =
  | { type: "START_GAME"; seed?: string; playerGuardianIds?: string[] }
  | { type: "ADVANCE_PHASE" }
  | { type: "DISCARD_TO_LIMIT"; instanceId: string }
  | { type: "NORMAL_SUMMON"; handInstanceId: string; sacrificeInstanceIds: string[]; slotIndex: number }
  | { type: "PLAY_SPELL"; handInstanceId: string; targets: string[] }
  | { type: "ACTIVATE_TRAP"; handInstanceId: string; targets: string[] }
  | { type: "DECLARE_ATTACK"; attackerInstanceId: string; targetInstanceId: string | "direct" }
  | { type: "PASS_RESPONSE" }
  | { type: "END_TURN" };
