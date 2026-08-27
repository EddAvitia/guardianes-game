import type { CardInstance } from "../../../engine/types";
import { CardView } from "../card/CardView";

/** Los Guardianes restantes son información pública (ver mockup.png): se muestran boca arriba. */
export function GuardianDeckPile({ guardians }: { guardians: CardInstance[] }) {
  return (
    <div className="grid grid-cols-2 gap-1">
      {guardians.map((g) => (
        <CardView key={g.instanceId} card={g} size="sm" />
      ))}
      {Array.from({ length: Math.max(0, 4 - guardians.length) }).map((_, i) => (
        <div
          key={`empty-${i}`}
          className="flex h-24 w-16 items-center justify-center rounded-md border-2 border-dashed border-stone-700/60 text-[9px] text-stone-700"
        >
          —
        </div>
      ))}
    </div>
  );
}
