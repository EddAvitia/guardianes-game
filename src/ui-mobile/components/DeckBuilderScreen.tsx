import { useState } from "react";
import { DECK_POOL } from "../../data/cardPool";
import { recommendedRandomDeckIds } from "../../data/deck";
import type { EffectCardDef, MonsterCardDef } from "../../engine/types";
import { CardView } from "../../ui/components/card/CardView";
import { getDeckIds, saveDeckIds } from "../storage/localProfile";

const DECK_SIZE = 30;

const monsters = DECK_POOL.filter((c): c is MonsterCardDef => c.type === "monster");
const spells = DECK_POOL.filter((c): c is EffectCardDef => c.type === "spell");
const traps = DECK_POOL.filter((c): c is EffectCardDef => c.type === "trap");

const SECTIONS = [
  { title: "Monstruos — Nivel 1", cards: monsters.filter((m) => m.level === 1) },
  { title: "Monstruos — Nivel 2", cards: monsters.filter((m) => m.level === 2) },
  { title: "Monstruos — Nivel 3", cards: monsters.filter((m) => m.level === 3) },
  { title: "Magias", cards: spells },
  { title: "Trampas", cards: traps },
];

/** Selector de mazo: 30 cartas distintas de un pool de 100 (ver data/cardPool.ts). Toca una
 * carta para incluirla/excluirla; "Mazo recomendado" arma las 30 al azar respetando la curva de
 * niveles del juego (8/6/4 + 7 magias + 5 trampas). Guardar aplica a la próxima partida. */
export function DeckBuilderScreen({ onBack }: { onBack: () => void }) {
  const [selected, setSelected] = useState<Set<string>>(() => new Set(getDeckIds() ?? recommendedRandomDeckIds()));
  const [savedFlash, setSavedFlash] = useState(false);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < DECK_SIZE) next.add(id);
      return next;
    });
    setSavedFlash(false);
  }

  function randomize() {
    setSelected(new Set(recommendedRandomDeckIds()));
    setSavedFlash(false);
  }

  function save() {
    saveDeckIds([...selected]);
    setSavedFlash(true);
  }

  const count = selected.size;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-3 py-2">
        <button type="button" onClick={onBack} className="rounded bg-slate-800 px-2 py-1 text-xs font-semibold text-slate-200 active:bg-slate-700">
          ← Volver
        </button>
        <p className={`text-sm font-bold ${count === DECK_SIZE ? "text-emerald-400" : "text-amber-300"}`}>{count}/{DECK_SIZE} seleccionadas</p>
      </div>

      <div className="flex gap-2 border-b border-slate-800 px-3 py-2">
        <button type="button" onClick={randomize} className="flex-1 rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 active:bg-slate-700">
          🎲 Mazo recomendado
        </button>
        <button
          type="button"
          onClick={save}
          disabled={count !== DECK_SIZE}
          className="flex-1 rounded bg-amber-500 px-3 py-2 text-xs font-bold text-black active:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          {savedFlash ? "✅ Guardado" : "Guardar mazo"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3">
        {SECTIONS.map((section) => (
          <div key={section.title} className="mb-4">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">{section.title}</h3>
            <div className="flex flex-wrap gap-2">
              {section.cards.map((def) => (
                <CardView
                  key={def.id}
                  card={{ instanceId: def.id, definitionId: def.id }}
                  size="sm"
                  selectable
                  selected={selected.has(def.id)}
                  onClick={() => toggle(def.id)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
