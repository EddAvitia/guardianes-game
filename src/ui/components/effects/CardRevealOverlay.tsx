import { emojiForImageKey } from "../../cardArt";
import type { CardRevealEvent } from "../../hooks/useAnimationEvents";

const KIND_STYLE: Record<CardRevealEvent["kind"], string> = {
  spell: "from-emerald-700 to-emerald-950 border-emerald-300",
  trap: "from-fuchsia-700 to-fuchsia-950 border-fuchsia-300",
};

/** Revelado cinemático centrado al estilo Master Duel cuando se activa una Magia o Trampa. */
export function CardRevealOverlay({ event }: { event: CardRevealEvent | null }) {
  if (!event) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-40 bg-black/30">
      <div
        key={event.key}
        className={`animate-card-reveal absolute left-1/2 top-1/2 flex w-48 flex-col items-center gap-2 rounded-xl border-4 bg-gradient-to-b p-4 text-center shadow-[0_0_40px_rgba(0,0,0,0.6)] ${KIND_STYLE[event.kind]}`}
      >
        <span className="text-5xl">{emojiForImageKey(event.image)}</span>
        <span className="text-base font-black text-white">{event.name}</span>
        <span className="text-xs font-semibold uppercase tracking-widest text-white/80">
          {event.playerLabel} activó {event.kind === "spell" ? "una Magia" : "una Trampa"}
        </span>
      </div>
    </div>
  );
}
