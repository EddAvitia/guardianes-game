import type { EffectCardDef, MonsterCardDef } from "../engine/types";
import { monsterCards, registerCardDefinitions, spellCards, trapCards } from "./cards";

// Pool ampliado para el selector de mazo (menú ☰ → Mazo): 100 cartas únicas entre las que el
// jugador arma su mazo de 30 (ver data/deck.ts::recommendedRandomDeckIds/buildDeckFromIds).
// Deliberadamente aditivo: `monsterCards`/`spellCards`/`trapCards` de cards.ts (y por lo tanto
// `buildStandardDeck()` y el desktop) quedan intactos — este archivo solo agrega definiciones
// nuevas, sin reutilizar ningún EffectKind/ConditionKind fuera de los que el motor ya soporta.

const IMAGE_CYCLE = [
  "wolf", "mage", "knight", "archer", "goblin", "scout",
  "warbeast", "ironknight", "ghostrider", "shaman", "golem",
  "titan", "phoenix", "dragon", "shadowlord",
];
function imageFor(index: number): string {
  return IMAGE_CYCLE[index % IMAGE_CYCLE.length];
}

// --- 35 Monstruos nuevos (14 Nivel1 / 13 Nivel2 / 8 Nivel3) ---

const poolLevel1: Omit<MonsterCardDef, "type">[] = [
  { id: "mon-arquero-elfico", name: "Arquero Élfico", level: 1, attack: 3, image: imageFor(0) },
  { id: "mon-centinela-bronce", name: "Centinela de Bronce", level: 1, attack: 2, image: imageFor(1) },
  { id: "mon-espadachin-novato", name: "Espadachín Novato", level: 1, attack: 3, image: imageFor(2) },
  { id: "mon-cazador-sombras", name: "Cazador de Sombras", level: 1, attack: 2, image: imageFor(3) },
  { id: "mon-druida-bosque", name: "Druida del Bosque", level: 1, attack: 1, image: imageFor(4) },
  { id: "mon-ladron-astuto", name: "Ladrón Astuto", level: 1, attack: 3, image: imageFor(5) },
  { id: "mon-escudero-valiente", name: "Escudero Valiente", level: 1, attack: 4, image: imageFor(6) },
  { id: "mon-monje-errante", name: "Monje Errante", level: 1, attack: 2, image: imageFor(7) },
  { id: "mon-barbaro-joven", name: "Bárbaro Joven", level: 1, attack: 4, image: imageFor(8) },
  { id: "mon-rastreador-nocturno", name: "Rastreador Nocturno", level: 1, attack: 3, image: imageFor(9) },
  { id: "mon-guerrero-piedra", name: "Guerrero de Piedra", level: 1, attack: 2, image: imageFor(10) },
  { id: "mon-hechicero-aprendiz", name: "Hechicero Aprendiz", level: 1, attack: 1, image: imageFor(11) },
  { id: "mon-vigia-puente", name: "Vigía del Puente", level: 1, attack: 3, image: imageFor(12) },
  { id: "mon-trampero-veloz", name: "Trampero Veloz", level: 1, attack: 2, image: imageFor(13) },
];

const poolLevel2: Omit<MonsterCardDef, "type">[] = [
  { id: "mon-caballero-templario", name: "Caballero Templario", level: 2, attack: 6, image: imageFor(0) },
  { id: "mon-bestia-cavernas", name: "Bestia de las Cavernas", level: 2, attack: 5, image: imageFor(1) },
  { id: "mon-nigromante-menor", name: "Nigromante Menor", level: 2, attack: 4, image: imageFor(2) },
  { id: "mon-guardian-hierro", name: "Guardián de Hierro", level: 2, attack: 7, image: imageFor(3) },
  { id: "mon-cazador-dragones", name: "Cazador de Dragones", level: 2, attack: 6, image: imageFor(4) },
  { id: "mon-berserker-norte", name: "Berserker del Norte", level: 2, attack: 7, image: imageFor(5) },
  { id: "mon-sacerdotisa-fuego", name: "Sacerdotisa de Fuego", level: 2, attack: 5, image: imageFor(6) },
  { id: "mon-golem-obsidiana", name: "Golem de Obsidiana", level: 2, attack: 6, image: imageFor(7) },
  { id: "mon-lobo-alfa", name: "Lobo Alfa", level: 2, attack: 5, image: imageFor(8) },
  { id: "mon-jinete-grifo", name: "Jinete de Grifo", level: 2, attack: 6, image: imageFor(9) },
  { id: "mon-espectro-encadenado", name: "Espectro Encadenado", level: 2, attack: 4, image: imageFor(10) },
  { id: "mon-minotauro-errante", name: "Minotauro Errante", level: 2, attack: 7, image: imageFor(11) },
  { id: "mon-arquera-elite", name: "Arquera de Élite", level: 2, attack: 5, image: imageFor(12) },
];

const poolLevel3: Omit<MonsterCardDef, "type">[] = [
  { id: "mon-dragon-celestial", name: "Dragón Celestial", level: 3, attack: 9, image: imageFor(0) },
  { id: "mon-senor-guerra", name: "Señor de la Guerra", level: 3, attack: 8, image: imageFor(1) },
  { id: "mon-kraken-abisal", name: "Kraken Abisal", level: 3, attack: 10, image: imageFor(2) },
  { id: "mon-fenix-dorado", name: "Fénix Dorado", level: 3, attack: 9, image: imageFor(3) },
  { id: "mon-titan-hielo", name: "Titán de Hielo", level: 3, attack: 7, image: imageFor(4) },
  { id: "mon-behemot-ancestral", name: "Behemot Ancestral", level: 3, attack: 10, image: imageFor(5) },
  { id: "mon-wyrm-infernal", name: "Wyrm Infernal", level: 3, attack: 8, image: imageFor(6) },
  { id: "mon-angel-caido", name: "Ángel Caído", level: 3, attack: 9, image: imageFor(7) },
];

export const poolMonsterCards: MonsterCardDef[] = [...poolLevel1, ...poolLevel2, ...poolLevel3].map((m) => ({
  ...m,
  type: "monster",
}));

// --- 23 Magias nuevas (reutilizan los EffectKind existentes con montos/condiciones distintos) ---

export const poolSpellCards: EffectCardDef[] = [
  { id: "spell-golpe-furia", name: "Golpe de Furia", type: "spell", image: "spell-buff", description: "Un monstruo propio gana +2 ATK hasta el final del turno.", effect: { kind: "buffAttack", amount: 2 }, validTargets: [{ kind: "ownMonster", count: 1 }], conditions: [] },
  { id: "spell-bendicion-guerrero", name: "Bendición del Guerrero", type: "spell", image: "spell-buff", description: "Un monstruo propio gana +4 ATK hasta el final del turno.", effect: { kind: "buffAttack", amount: 4 }, validTargets: [{ kind: "ownMonster", count: 1 }], conditions: [] },
  { id: "spell-ola-poder", name: "Ola de Poder", type: "spell", image: "spell-buff", description: "Un monstruo propio gana +6 ATK hasta el final del turno.", effect: { kind: "buffAttack", amount: 6 }, validTargets: [{ kind: "ownMonster", count: 1 }], conditions: [] },
  { id: "spell-grito-batalla", name: "Grito de Batalla", type: "spell", image: "spell-buff", description: "Un monstruo propio gana +1 ATK hasta el final del turno.", effect: { kind: "buffAttack", amount: 1 }, validTargets: [{ kind: "ownMonster", count: 1 }], conditions: [] },
  { id: "spell-fuerza-draconiana", name: "Fuerza Draconiana", type: "spell", image: "spell-buff", description: "Un monstruo propio gana +8 ATK hasta el final del turno.", effect: { kind: "buffAttack", amount: 8 }, validTargets: [{ kind: "ownMonster", count: 1 }], conditions: [] },
  { id: "spell-furia-contenida", name: "Furia Contenida", type: "spell", image: "spell-buff", description: "Un monstruo propio gana +3 ATK hasta el final del turno.", effect: { kind: "buffAttack", amount: 3 }, validTargets: [{ kind: "ownMonster", count: 1 }], conditions: [] },
  { id: "spell-lanza-certera", name: "Lanza Certera", type: "spell", image: "spell-destroy", description: "Destruye 1 monstruo rival con ATK 2 o menos.", effect: { kind: "destroyMonster" }, validTargets: [{ kind: "opponentMonster", count: 1 }], conditions: [{ kind: "targetAttackAtMost", value: 2 }] },
  { id: "spell-corte-preciso", name: "Corte Preciso", type: "spell", image: "spell-destroy", description: "Destruye 1 monstruo rival con ATK 3 o menos.", effect: { kind: "destroyMonster" }, validTargets: [{ kind: "opponentMonster", count: 1 }], conditions: [{ kind: "targetAttackAtMost", value: 3 }] },
  { id: "spell-golpe-gracia", name: "Golpe de Gracia", type: "spell", image: "spell-destroy", description: "Destruye 1 monstruo rival con ATK 4 o menos.", effect: { kind: "destroyMonster" }, validTargets: [{ kind: "opponentMonster", count: 1 }], conditions: [{ kind: "targetAttackAtMost", value: 4 }] },
  { id: "spell-estallido-arcano", name: "Estallido Arcano", type: "spell", image: "spell-destroy", description: "Destruye 1 monstruo rival con ATK 5 o menos.", effect: { kind: "destroyMonster" }, validTargets: [{ kind: "opponentMonster", count: 1 }], conditions: [{ kind: "targetAttackAtMost", value: 5 }] },
  { id: "spell-tormenta-filo", name: "Tormenta de Filo", type: "spell", image: "spell-destroy", description: "Destruye 1 monstruo rival con ATK 6 o menos.", effect: { kind: "destroyMonster" }, validTargets: [{ kind: "opponentMonster", count: 1 }], conditions: [{ kind: "targetAttackAtMost", value: 6 }] },
  { id: "spell-juicio-final", name: "Juicio Final", type: "spell", image: "spell-destroy", description: "Destruye 1 monstruo rival con ATK 7 o menos.", effect: { kind: "destroyMonster" }, validTargets: [{ kind: "opponentMonster", count: 1 }], conditions: [{ kind: "targetAttackAtMost", value: 7 }] },
  { id: "spell-segundo-aliento", name: "Segundo Aliento", type: "spell", image: "spell-revive", description: "Devuelve al campo 1 monstruo propio de Nivel 1 desde tu Cementerio.", effect: { kind: "reviveMonster" }, validTargets: [{ kind: "ownGraveyardMonster", count: 1 }], conditions: [{ kind: "targetLevelAtMost", value: 1 }, { kind: "freeSlotAvailable" }] },
  { id: "spell-retorno-heroico", name: "Retorno Heroico", type: "spell", image: "spell-revive", description: "Devuelve al campo 1 monstruo propio de Nivel 3 o menor desde tu Cementerio.", effect: { kind: "reviveMonster" }, validTargets: [{ kind: "ownGraveyardMonster", count: 1 }], conditions: [{ kind: "targetLevelAtMost", value: 3 }, { kind: "freeSlotAvailable" }] },
  { id: "spell-lectura-rapida", name: "Lectura Rápida", type: "spell", image: "spell-draw", description: "Roba 1 carta.", effect: { kind: "drawCards", amount: 1 }, validTargets: [{ kind: "none", count: 0 }], conditions: [] },
  { id: "spell-inspiracion-subita", name: "Inspiración Súbita", type: "spell", image: "spell-draw", description: "Roba 1 carta.", effect: { kind: "drawCards", amount: 1 }, validTargets: [{ kind: "none", count: 0 }], conditions: [] },
  { id: "spell-memoria-perdida", name: "Memoria Perdida", type: "spell", image: "spell-draw", description: "Roba 2 cartas.", effect: { kind: "drawCards", amount: 2 }, validTargets: [{ kind: "none", count: 0 }], conditions: [] },
  { id: "spell-estudio-profundo", name: "Estudio Profundo", type: "spell", image: "spell-draw", description: "Roba 3 cartas.", effect: { kind: "drawCards", amount: 3 }, validTargets: [{ kind: "none", count: 0 }], conditions: [] },
  { id: "spell-sabiduria-ancestral", name: "Sabiduría Ancestral", type: "spell", image: "spell-draw", description: "Roba 4 cartas.", effect: { kind: "drawCards", amount: 4 }, validTargets: [{ kind: "none", count: 0 }], conditions: [] },
  { id: "spell-llamado-menor", name: "Llamado Menor", type: "spell", image: "spell-guardian", description: "Invoca 1 Guardián de tu Mazo de Guardianes al campo.", effect: { kind: "summonGuardian" }, validTargets: [{ kind: "none", count: 0 }], conditions: [{ kind: "freeSlotAvailable" }, { kind: "guardianDeckNotEmpty" }] },
  { id: "spell-pacto-proteccion", name: "Pacto de Protección", type: "spell", image: "spell-guardian", description: "Invoca 1 Guardián de tu Mazo de Guardianes al campo.", effect: { kind: "summonGuardian" }, validTargets: [{ kind: "none", count: 0 }], conditions: [{ kind: "freeSlotAvailable" }, { kind: "guardianDeckNotEmpty" }] },
  { id: "spell-vinculo-restaurado", name: "Vínculo Restaurado", type: "spell", image: "spell-guardian", description: "Devuelve 1 Guardián de tu Cementerio a tu Mazo de Guardianes.", effect: { kind: "recoverGuardian" }, validTargets: [{ kind: "ownGraveyardGuardian", count: 1 }], conditions: [{ kind: "guardianDeckNotFull" }] },
  { id: "spell-lazo-eterno", name: "Lazo Eterno", type: "spell", image: "spell-guardian", description: "Devuelve 1 Guardián de tu Cementerio a tu Mazo de Guardianes.", effect: { kind: "recoverGuardian" }, validTargets: [{ kind: "ownGraveyardGuardian", count: 1 }], conditions: [{ kind: "guardianDeckNotFull" }] },
];

// --- 15 Trampas nuevas ---

export const poolTrapCards: EffectCardDef[] = [
  { id: "trap-contramedida", name: "Contramedida", type: "trap", image: "trap-negate", description: "Cancela el efecto de una Magia o Trampa que tu oponente está activando.", effect: { kind: "negateActivation" }, validTargets: [{ kind: "none", count: 0 }], conditions: [], respondsTo: ["spellActivated", "trapActivated"] },
  { id: "trap-sello-arcano", name: "Sello Arcano", type: "trap", image: "trap-negate", description: "Cancela el efecto de una Magia o Trampa que tu oponente está activando.", effect: { kind: "negateActivation" }, validTargets: [{ kind: "none", count: 0 }], conditions: [], respondsTo: ["spellActivated", "trapActivated"] },
  { id: "trap-anulacion-total", name: "Anulación Total", type: "trap", image: "trap-negate", description: "Cancela el efecto de una Magia o Trampa que tu oponente está activando.", effect: { kind: "negateActivation" }, validTargets: [{ kind: "none", count: 0 }], conditions: [], respondsTo: ["spellActivated", "trapActivated"] },
  { id: "trap-muro-espinas", name: "Muro de Espinas", type: "trap", image: "trap-wall", description: "Destruye al monstruo que está atacando.", effect: { kind: "destroyMonster" }, validTargets: [{ kind: "opponentMonster", count: 1 }], conditions: [], respondsTo: ["attackDeclared"] },
  { id: "trap-trampa-fuego", name: "Trampa de Fuego", type: "trap", image: "trap-wall", description: "Destruye al monstruo que está atacando.", effect: { kind: "destroyMonster" }, validTargets: [{ kind: "opponentMonster", count: 1 }], conditions: [], respondsTo: ["attackDeclared"] },
  { id: "trap-trampa-letal", name: "Trampa Letal", type: "trap", image: "trap-wall", description: "Destruye al monstruo que está atacando.", effect: { kind: "destroyMonster" }, validTargets: [{ kind: "opponentMonster", count: 1 }], conditions: [], respondsTo: ["attackDeclared"] },
  { id: "trap-escudo-reforzado", name: "Escudo Reforzado", type: "trap", image: "trap-counter", description: "El monstruo propio atacado gana +3 ATK hasta el final del turno.", effect: { kind: "buffAttack", amount: 3 }, validTargets: [{ kind: "ownMonster", count: 1 }], conditions: [], respondsTo: ["attackDeclared"] },
  { id: "trap-ira-defensiva", name: "Ira Defensiva", type: "trap", image: "trap-counter", description: "El monstruo propio atacado gana +6 ATK hasta el final del turno.", effect: { kind: "buffAttack", amount: 6 }, validTargets: [{ kind: "ownMonster", count: 1 }], conditions: [], respondsTo: ["attackDeclared"] },
  { id: "trap-contraataque-feroz", name: "Contraataque Feroz", type: "trap", image: "trap-counter", description: "El monstruo propio atacado gana +5 ATK hasta el final del turno.", effect: { kind: "buffAttack", amount: 5 }, validTargets: [{ kind: "ownMonster", count: 1 }], conditions: [], respondsTo: ["attackDeclared"] },
  { id: "trap-instinto-supervivencia", name: "Instinto de Supervivencia", type: "trap", image: "trap-draw", description: "Roba 1 carta.", effect: { kind: "drawCards", amount: 1 }, validTargets: [{ kind: "none", count: 0 }], conditions: [], respondsTo: ["attackDeclared", "spellActivated", "trapActivated"] },
  { id: "trap-reflejo-rapido", name: "Reflejo Rápido", type: "trap", image: "trap-draw", description: "Roba 2 cartas.", effect: { kind: "drawCards", amount: 2 }, validTargets: [{ kind: "none", count: 0 }], conditions: [], respondsTo: ["attackDeclared", "spellActivated", "trapActivated"] },
  { id: "trap-refuerzo-tactico", name: "Refuerzo Táctico", type: "trap", image: "trap-guardian", description: "Invoca 1 Guardián de tu Mazo de Guardianes al campo.", effect: { kind: "summonGuardian" }, validTargets: [{ kind: "none", count: 0 }], conditions: [{ kind: "freeSlotAvailable" }, { kind: "guardianDeckNotEmpty" }], respondsTo: ["attackDeclared", "spellActivated"] },
  { id: "trap-ultimo-recurso", name: "Último Recurso", type: "trap", image: "trap-guardian", description: "Invoca 1 Guardián de tu Mazo de Guardianes al campo.", effect: { kind: "summonGuardian" }, validTargets: [{ kind: "none", count: 0 }], conditions: [{ kind: "freeSlotAvailable" }, { kind: "guardianDeckNotEmpty" }], respondsTo: ["attackDeclared", "spellActivated"] },
  { id: "trap-guardia-eterna", name: "Guardia Eterna", type: "trap", image: "trap-guardian", description: "Devuelve 1 Guardián de tu Cementerio a tu Mazo de Guardianes.", effect: { kind: "recoverGuardian" }, validTargets: [{ kind: "ownGraveyardGuardian", count: 1 }], conditions: [{ kind: "guardianDeckNotFull" }], respondsTo: ["attackDeclared"] },
  { id: "trap-renacer-protector", name: "Renacer Protector", type: "trap", image: "trap-guardian", description: "Devuelve 1 Guardián de tu Cementerio a tu Mazo de Guardianes.", effect: { kind: "recoverGuardian" }, validTargets: [{ kind: "ownGraveyardGuardian", count: 1 }], conditions: [{ kind: "guardianDeckNotFull" }], respondsTo: ["spellActivated"] },
];

/** Los 100 candidatos del selector de mazo: las 27 definiciones originales (sin `copies`,
 * 1 copia c/u como el resto del pool) + las 73 nuevas. Sin Guardianes — esos se eligen aparte
 * en GuardianSelectScreen. */
export const DECK_POOL: (MonsterCardDef | EffectCardDef)[] = [
  ...monsterCards.map(({ copies: _copies, ...def }) => def),
  ...poolMonsterCards,
  ...spellCards,
  ...poolSpellCards,
  ...trapCards,
  ...poolTrapCards,
];

// getCardDefinition() debe poder resolver las 73 cartas nuevas (las 27 originales ya están en
// allCardDefinitions) en cuanto algo importe este módulo — ver registerCardDefinitions en cards.ts.
registerCardDefinitions([...poolMonsterCards, ...poolSpellCards, ...poolTrapCards]);
