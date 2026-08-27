import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

export interface AttackArrowProps {
  from: { x: number; y: number };
  to: { x: number; y: number };
}

/** Punto sobre una curva cuadrática de Bézier con control en `ctrl`, en `t` ∈ [0,1]. */
function quadPoint(from: { x: number; y: number }, ctrl: { x: number; y: number }, to: { x: number; y: number }, t: number) {
  const mt = 1 - t;
  return {
    x: mt * mt * from.x + 2 * mt * t * ctrl.x + t * t * to.x,
    y: mt * mt * from.y + 2 * mt * t * ctrl.y + t * t * to.y,
  };
}

/**
 * Flecha de ataque estilo Duel Monsters: una curva (no una línea recta) de `from` a `to`
 * (coordenadas relativas al contenedor del <Player>, ver AttackArrowOverlay.tsx), gruesa y con
 * un pequeño arqueo perpendicular a la dirección del golpe para que se sienta más dinámica que
 * un trazo rígido, terminando en un flash de impacto. 30 frames a 30fps (1s), se monta una sola
 * vez por ataque (o ataque directo — el mismo componente apunta al pool de Guardianes).
 */
export function AttackArrow({ from, to }: AttackArrowProps) {
  const frame = useCurrentFrame();

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.max(1, Math.hypot(dx, dy));
  // Normal perpendicular a la dirección del ataque, con el arqueo proporcional a la distancia
  // (curvas sutiles en ataques cortos, más pronunciadas en ataques largos) y acotado.
  const bow = Math.min(46, dist * 0.22);
  const nx = -dy / dist;
  const ny = dx / dist;
  const ctrl = { x: (from.x + to.x) / 2 + nx * bow, y: (from.y + to.y) / 2 + ny * bow };

  const travel = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const head = quadPoint(from, ctrl, to, travel);
  // Un paso atrás sobre la misma curva para orientar la punta de flecha con la tangente real.
  const tail = quadPoint(from, ctrl, to, Math.max(0, travel - 0.02));
  const headAngle = (Math.atan2(head.y - tail.y, head.x - tail.x) * 180) / Math.PI;

  const opacity = interpolate(frame, [0, 3, 22, 30], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const impactScale = interpolate(frame, [16, 20, 30], [0, 1.6, 0.4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fullPath = `M ${from.x} ${from.y} Q ${ctrl.x} ${ctrl.y} ${to.x} ${to.y}`;

  return (
    <AbsoluteFill style={{ opacity }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="guardianes-arrow-gradient" x1={from.x} y1={from.y} x2={to.x} y2={to.y} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fca5a5" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#ef4444" stopOpacity={1} />
          </linearGradient>
        </defs>
        {/* Trazo completo, tenue: da referencia del recorrido total desde el primer frame. */}
        <path d={fullPath} fill="none" stroke="#ef4444" strokeWidth={7} strokeLinecap="round" opacity={0.22} />
        {/* Trazo animado hasta la punta actual, grueso, con brillo. */}
        <path
          d={fullPath}
          fill="none"
          stroke="url(#guardianes-arrow-gradient)"
          strokeWidth={7}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - travel}
          style={{ filter: "drop-shadow(0 0 8px rgba(239,68,68,0.85))" }}
        />
        {/* Punta de flecha orientada a la tangente real de la curva en el punto actual. */}
        <path d="M0,-9 L16,0 L0,9 Z" fill="#fecaca" transform={`translate(${head.x}, ${head.y}) rotate(${headAngle})`} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: to.x,
          top: to.y,
          width: 52,
          height: 52,
          marginLeft: -26,
          marginTop: -26,
          borderRadius: "9999px",
          background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(239,68,68,0.65) 45%, transparent 70%)",
          transform: `scale(${impactScale})`,
        }}
      />
    </AbsoluteFill>
  );
}
