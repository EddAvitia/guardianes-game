import type { TurnBannerEvent } from "../../hooks/useAnimationEvents";

export function TurnBanner({ event }: { event: TurnBannerEvent | null }) {
  if (!event) return null;
  return (
    <div key={event.key} className="pointer-events-none fixed inset-x-0 top-24 z-30 flex justify-center">
      <div className="animate-turn-banner rounded-md border-2 border-amber-400 bg-gradient-to-r from-amber-600/90 via-amber-500/90 to-amber-600/90 px-8 py-2 shadow-[0_0_30px_rgba(245,158,11,0.6)]">
        <span className="text-lg font-black tracking-widest text-black sm:text-xl">{event.label}</span>
      </div>
    </div>
  );
}
