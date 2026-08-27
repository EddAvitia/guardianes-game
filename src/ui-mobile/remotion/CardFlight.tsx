import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface CardFlightProps {
  from: { x: number; y: number };
  to: { x: number; y: number };
  label: string;
  emoji: string;
}

/**
 * Vuelo rápido de una carta de un punto a otro (Cementerio -> campo al revivir, campo ->
 * Cementerio al sacrificar). 36 frames a 30fps (1.2s), con un pequeño rebote de resorte al
 * llegar para que se sienta "física" en vez de un simple fade lineal.
 */
export function CardFlight({ from, to, label, emoji }: CardFlightProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 14, mass: 0.6 } });
  const x = from.x + (to.x - from.x) * progress;
  const y = from.y + (to.y - from.y) * progress;
  const rotate = interpolate(progress, [0, 1], [-14, 0]);
  const scale = interpolate(progress, [0, 0.6, 1], [0.5, 1.15, 1]);
  const opacity = interpolate(frame, [0, 3, 28, 36], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity }}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: 56,
          height: 78,
          marginLeft: -28,
          marginTop: -39,
          transform: `rotate(${rotate}deg) scale(${scale})`,
          borderRadius: 8,
          background: "linear-gradient(to bottom, #78350f, #1c1917)",
          border: "2px solid #fbbf24",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#fef3c7",
          fontSize: 22,
          boxShadow: "0 0 18px rgba(251,191,36,0.6)",
        }}
      >
        <div>{emoji}</div>
        <div style={{ fontSize: 8, marginTop: 4, textAlign: "center", padding: "0 2px", lineHeight: 1.1 }}>{label}</div>
      </div>
    </AbsoluteFill>
  );
}
