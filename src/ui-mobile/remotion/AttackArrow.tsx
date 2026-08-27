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

const PARTICLE_COUNT = 8;
// Copias fantasma de la punta en posiciones "t" anteriores (más lejos = más tenue): dan
// sensación de velocidad sin depender de motion blur real, que SVG no ofrece.
const TRAIL_STEPS = [0.09, 0.06, 0.035, 0.015];

/**
 * Flecha de ataque estilo Duel Monsters, ahora en tres actos para que se sienta mucho más viva:
 * (1) una breve carga en el origen (un anillo que crece y destella, como si el atacante
 * concentrara energía antes de soltar el golpe), (2) un vuelo muy rápido con salida explosiva
 * (`Easing.out(Easing.exp)`) sobre una curva más pronunciada que antes, con núcleo blanco caliente
 * dentro del trazo de color y una estela de puntos fantasma detrás de la punta, y (3) un impacto
 * con anillo de choque expandiéndose y chispas radiales, además del flash central. 30 frames a
 * 30fps (1s), se monta una sola vez por ataque (o ataque directo — el mismo componente apunta al
 * pool de Guardianes). Ver AttackArrowOverlay.tsx para las coordenadas (relativas al `<Player>`).
 */
export function AttackArrow({ from, to }: AttackArrowProps) {
  const frame = useCurrentFrame();

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.max(1, Math.hypot(dx, dy));
  // Arqueo perpendicular a la dirección del ataque, más pronunciado que antes para que la curva
  // se lea como un trazo enérgico y no una línea recta con esquinas redondeadas.
  const bow = Math.min(70, dist * 0.3);
  const nx = -dy / dist;
  const ny = dx / dist;
  const ctrl = { x: (from.x + to.x) / 2 + nx * bow, y: (from.y + to.y) / 2 + ny * bow };

  // --- Acto 1: carga en el origen (frames 0-7) ---
  const windup = interpolate(frame, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const windupOpacity = interpolate(frame, [0, 4, 7], [0, 0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // --- Acto 2: vuelo (frames 4-19), salida explosiva en vez de una desaceleración suave ---
  const travel = interpolate(frame, [4, 19], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });
  const head = quadPoint(from, ctrl, to, travel);
  // Un paso atrás sobre la misma curva para orientar la punta de flecha con la tangente real.
  const tail = quadPoint(from, ctrl, to, Math.max(0, travel - 0.02));
  const headAngle = (Math.atan2(head.y - tail.y, head.x - tail.x) * 180) / Math.PI;

  const opacity = interpolate(frame, [0, 2, 24, 30], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // --- Acto 3: impacto (frames 17-30) — anillo de choque, flash y chispas radiales ---
  const impactRing = interpolate(frame, [18, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const impactOpacity = interpolate(frame, [17, 20, 28], [1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const impactFlashScale = interpolate(frame, [17, 19, 30], [0, 1.7, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const particleSpread = interpolate(frame, [18, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const particleOpacity = interpolate(frame, [18, 22, 28], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const fullPath = `M ${from.x} ${from.y} Q ${ctrl.x} ${ctrl.y} ${to.x} ${to.y}`;

  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const angle = (i / PARTICLE_COUNT) * Math.PI * 2;
    const spread = particleSpread * (34 + (i % 3) * 6);
    return { x: to.x + Math.cos(angle) * spread, y: to.y + Math.sin(angle) * spread };
  });

  return (
    <AbsoluteFill style={{ opacity }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="guardianes-arrow-gradient" x1={from.x} y1={from.y} x2={to.x} y2={to.y} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" stopOpacity={0.35} />
            <stop offset="55%" stopColor="#fb923c" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#ef4444" stopOpacity={1} />
          </linearGradient>
        </defs>

        {/* Carga: anillo que crece y destella en el origen antes de que la flecha salga disparada. */}
        <circle cx={from.x} cy={from.y} r={4 + windup * 14} fill="none" stroke="#fde68a" strokeWidth={3} opacity={windupOpacity} />

        {/* Trazo completo, tenue: referencia del recorrido total desde el primer frame. */}
        <path d={fullPath} fill="none" stroke="#ef4444" strokeWidth={9} strokeLinecap="round" opacity={0.16} />

        {/* Estela de movimiento: copias fantasma de la punta, cada vez más tenues hacia atrás. */}
        {travel > 0 &&
          TRAIL_STEPS.map((back, i) => {
            const t = Math.max(0, travel - back);
            if (t <= 0) return null;
            const p = quadPoint(from, ctrl, to, t);
            return <circle key={i} cx={p.x} cy={p.y} r={9 - i * 1.6} fill="#fca5a5" opacity={0.22 - i * 0.045} />;
          })}

        {/* Trazo animado grueso, con brillo de energía, hasta la punta actual. */}
        <path
          d={fullPath}
          fill="none"
          stroke="url(#guardianes-arrow-gradient)"
          strokeWidth={9}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - travel}
          style={{ filter: "drop-shadow(0 0 12px rgba(239,68,68,0.9))" }}
        />
        {/* Núcleo interior blanco caliente: sensación de energía concentrada, no solo color plano. */}
        <path
          d={fullPath}
          fill="none"
          stroke="#fff7ed"
          strokeWidth={2.5}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - travel}
          opacity={0.85}
        />

        {/* Punta de flecha orientada a la tangente real de la curva en el punto actual. */}
        <path
          d="M0,-11 L20,0 L0,11 Z"
          fill="#fff7ed"
          stroke="#ef4444"
          strokeWidth={1.5}
          transform={`translate(${head.x}, ${head.y}) rotate(${headAngle}) scale(${0.85 + windup * 0.15})`}
        />

        {/* Anillo de choque expandiéndose al impactar. */}
        <circle cx={to.x} cy={to.y} r={6 + impactRing * 46} fill="none" stroke="#fecaca" strokeWidth={3} opacity={(1 - impactRing) * impactOpacity} />

        {/* Chispas radiales. */}
        {particleOpacity > 0 &&
          particles.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={2.4} fill="#fed7aa" opacity={particleOpacity} />)}
      </svg>
      <div
        style={{
          position: "absolute",
          left: to.x,
          top: to.y,
          width: 64,
          height: 64,
          marginLeft: -32,
          marginTop: -32,
          borderRadius: "9999px",
          background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(251,146,60,0.75) 40%, rgba(239,68,68,0.5) 65%, transparent 75%)",
          transform: `scale(${impactFlashScale})`,
          opacity: impactOpacity,
        }}
      />
    </AbsoluteFill>
  );
}
