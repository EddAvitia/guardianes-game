import type { GuardianCardDef } from "../engine/types";

// Roster de Guardianes disponible para elegir. Cada jugador usa 4 (REGLAS.md §4), ATK 2 fijo.
// Un roster más grande que 4 permite que cada jugador elija su propio grupo al inicio de la partida.
export const guardianCards: GuardianCardDef[] = [
  { id: "guardian-chivo", name: "Chivo Guardián", type: "guardian", attack: 2, image: "guardian-goat" },
  { id: "guardian-gato", name: "Gato Guardián", type: "guardian", attack: 2, image: "guardian-cat" },
  { id: "guardian-rana", name: "Rana Guardiana", type: "guardian", attack: 2, image: "guardian-frog" },
  { id: "guardian-cachorro", name: "Cachorro Guardián", type: "guardian", attack: 2, image: "guardian-pup" },
  { id: "guardian-buho", name: "Búho Guardián", type: "guardian", attack: 2, image: "guardian-owl" },
  { id: "guardian-tortuga", name: "Tortuga Guardiana", type: "guardian", attack: 2, image: "guardian-turtle" },
  { id: "guardian-zorro", name: "Zorro Guardián", type: "guardian", attack: 2, image: "guardian-fox" },
  { id: "guardian-oso", name: "Oso Guardián", type: "guardian", attack: 2, image: "guardian-bear" },
];

export const GUARDIANS_PER_PLAYER = 4;
