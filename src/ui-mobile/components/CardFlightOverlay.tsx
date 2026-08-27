import { Player } from "@remotion/player";
import { CardFlight } from "../remotion/CardFlight";
import type { Point } from "../hooks/useMobileAnimationEvents";

export interface CardFlightEvent {
  key: number;
  from: Point;
  to: Point;
  label: string;
  emoji: string;
}

const PAD = 60;

/** Monta el <Player> de Remotion para el vuelo rápido de una carta (revivir/sacrificar). */
export function CardFlightOverlay({ event }: { event: CardFlightEvent | null }) {
  if (!event) return null;
  const left = Math.min(event.from.x, event.to.x) - PAD;
  const top = Math.min(event.from.y, event.to.y) - PAD;
  const width = Math.max(event.from.x, event.to.x) + PAD - left;
  const height = Math.max(event.from.y, event.to.y) + PAD - top;

  return (
    <div className="pointer-events-none fixed z-40" style={{ left, top, width, height }}>
      <Player
        key={event.key}
        component={CardFlight}
        durationInFrames={36}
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
          label: event.label,
          emoji: event.emoji,
        }}
      />
    </div>
  );
}
