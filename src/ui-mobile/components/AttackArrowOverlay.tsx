import { Player } from "@remotion/player";
import { AttackArrow } from "../remotion/AttackArrow";
import type { Point } from "../hooks/useMobileAnimationEvents";

export interface AttackArrowEvent {
  key: number;
  from: Point;
  to: Point;
}

// Suficiente para el anillo de choque expandido (~46px de radio) + chispas (~40px) + el blur del
// glow, sin que la ventana del <Player> los recorte contra el borde del overlay.
const PAD = 90;

/** Monta el <Player> de Remotion posicionado exactamente sobre el segmento atacante->objetivo. */
export function AttackArrowOverlay({ event }: { event: AttackArrowEvent | null }) {
  if (!event) return null;
  const left = Math.min(event.from.x, event.to.x) - PAD;
  const top = Math.min(event.from.y, event.to.y) - PAD;
  const width = Math.max(event.from.x, event.to.x) + PAD - left;
  const height = Math.max(event.from.y, event.to.y) + PAD - top;

  return (
    <div className="pointer-events-none fixed z-40" style={{ left, top, width, height }}>
      <Player
        key={event.key}
        component={AttackArrow}
        durationInFrames={30}
        fps={30}
        compositionWidth={Math.max(1, Math.round(width))}
        compositionHeight={Math.max(1, Math.round(height))}
        autoPlay
        controls={false}
        loop={false}
        style={{ width: "100%", height: "100%" }}
        inputProps={{
          from: { x: event.from.x - left, y: event.from.y - top },
          to: { x: event.to.x - left, y: event.to.y - top },
        }}
      />
    </div>
  );
}
