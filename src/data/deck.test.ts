import { describe, expect, it } from "vitest";
import { getCardDefinition } from "./cards";
import { buildGuardianDeck, buildStandardDeck, defaultGuardianIds, guardianIdsFor, randomGuardianIds } from "./deck";
import { guardianCards } from "./guardians";

describe("buildStandardDeck", () => {
  it("has exactly 30 cards distributed 18 monsters / 7 spells / 5 traps", () => {
    const deck = buildStandardDeck();
    expect(deck).toHaveLength(30);

    const counts = { monster: 0, spell: 0, trap: 0, guardian: 0 };
    for (const card of deck) {
      const def = getCardDefinition(card.definitionId);
      counts[def.type] += 1;
    }
    expect(counts).toEqual({ monster: 18, spell: 7, trap: 5, guardian: 0 });
  });

  it("produces unique instance ids", () => {
    const deck = buildStandardDeck();
    expect(new Set(deck.map((c) => c.instanceId)).size).toBe(30);
  });
});

describe("buildGuardianDeck", () => {
  it("builds exactly the 4 requested guardians with 2 ATK each", () => {
    const ids = guardianCards.slice(2, 6).map((g) => g.id);
    const guardians = buildGuardianDeck(ids);
    expect(guardians).toHaveLength(4);
    const defs = guardians.map((g) => getCardDefinition(g.definitionId));
    expect(defs.every((d) => d.type === "guardian" && d.attack === 2)).toBe(true);
    expect(defs.map((d) => d.id)).toEqual(ids);
  });
});

describe("guardianIdsFor / defaultGuardianIds / randomGuardianIds", () => {
  it("guardianIdsFor returns 4 copies of the same guardian type", () => {
    const ids = guardianIdsFor("guardian-chivo");
    expect(ids).toEqual(["guardian-chivo", "guardian-chivo", "guardian-chivo", "guardian-chivo"]);
  });

  it("defaultGuardianIds returns 4 copies of a single valid guardian from the roster", () => {
    const ids = defaultGuardianIds();
    expect(ids).toHaveLength(4);
    expect(new Set(ids).size).toBe(1);
    expect(guardianCards.some((g) => g.id === ids[0])).toBe(true);
  });

  it("randomGuardianIds returns 4 copies of a single valid guardian from the roster", () => {
    const ids = randomGuardianIds();
    expect(ids).toHaveLength(4);
    expect(new Set(ids).size).toBe(1);
    expect(guardianCards.some((g) => g.id === ids[0])).toBe(true);
  });
});
