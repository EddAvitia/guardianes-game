import { getCardDefinition } from "../../data/cards";
import { getEffectiveAttack } from "../../engine/cardHelpers";
import type { CardInstance } from "../../engine/types";
import { emojiForImageKey, realArtForCard } from "../../ui/cardArt";
import { Modal } from "../../ui/components/modals/Modal";

/** Vista ampliada de una carta (arte + texto completo) para las acciones "Ver"/"Leer" del menú contextual de mano. */
export function CardReadModal({ card, onClose }: { card: CardInstance; onClose: () => void }) {
  const def = getCardDefinition(card.definitionId);
  const isMonsterLike = def.type === "monster" || def.type === "guardian";
  const art = realArtForCard(def.id, def.type);

  return (
    <Modal title={def.name} onClose={onClose}>
      <div className="relative mx-auto mb-3 aspect-[5/7] w-40 overflow-hidden rounded-lg border-2 border-amber-500/70 bg-stone-900">
        {art ? (
          <img src={art} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-6xl">{emojiForImageKey(def.image)}</div>
        )}
      </div>
      <div className="flex items-center justify-center gap-2 text-sm">
        {def.type === "monster" && <span className="rounded bg-slate-800 px-2 py-0.5 font-semibold text-slate-200">Nivel {def.level}</span>}
        {isMonsterLike && <span className="rounded bg-amber-500/90 px-2 py-0.5 font-bold text-black">ATK {getEffectiveAttack(card)}</span>}
        {!isMonsterLike && (
          <span className="rounded bg-slate-800 px-2 py-0.5 font-semibold uppercase tracking-wide text-slate-200">
            {def.type === "spell" ? "Magia" : "Trampa"}
          </span>
        )}
      </div>
      {def.description && <p className="mt-3 text-center text-sm leading-relaxed text-slate-300">{def.description}</p>}
    </Modal>
  );
}
