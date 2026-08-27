import woodTurnBanner from "../../../ui-mobile/assets/ui/guardianes-asset-wood_turn_banner.png";
import { useCardTheme } from "../../context/CardThemeContext";
import type { TurnBannerEvent } from "../../hooks/useAnimationEvents";

// Tabla de madera tallada (1100x467) — la veta ocupa casi todo el ancho pintado (bbox
// x[40,1061] y[130,337] sobre el lienzo completo), así que el texto se acomoda dentro de esa
// franja central con margen suficiente para no pisar las puntas talladas de los extremos.
const BANNER_ASPECT = 1100 / 467;

export function TurnBanner({ event }: { event: TurnBannerEvent | null }) {
  const isWatercolor = useCardTheme() === "watercolor";
  if (!event) return null;

  if (isWatercolor) {
    return (
      <div key={event.key} className="pointer-events-none fixed inset-x-0 top-24 z-30 flex justify-center">
        <div
          className="animate-turn-banner flex items-center justify-center bg-contain bg-center bg-no-repeat px-4 drop-shadow-lg"
          style={{ backgroundImage: `url(${woodTurnBanner})`, width: 300, height: 300 / BANNER_ASPECT }}
        >
          <span className="font-display text-base font-bold tracking-widest text-amber-50 [text-shadow:0_1px_3px_rgba(40,20,5,0.8)] sm:text-lg">
            {event.label}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div key={event.key} className="pointer-events-none fixed inset-x-0 top-24 z-30 flex justify-center">
      <div className="animate-turn-banner rounded-md border-2 border-amber-400 bg-gradient-to-r from-amber-600/90 via-amber-500/90 to-amber-600/90 px-8 py-2 shadow-[0_0_30px_rgba(245,158,11,0.6)]">
        <span className="text-lg font-black tracking-widest text-black sm:text-xl">{event.label}</span>
      </div>
    </div>
  );
}
