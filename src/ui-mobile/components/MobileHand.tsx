import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { CardInstance } from "../../engine/types";
import { CardView } from "../../ui/components/card/CardView";

interface MobileHandProps {
  hand: CardInstance[];
  isHighlighted: (card: CardInstance) => boolean;
  /** Si tocarla ahora mismo lleva a una acción real (invocarla, jugarla, responder) — se
   * resalta con un brillo, para que se note a simple vista sin tener que centrar cada carta. */
  isPlayable: (card: CardInstance) => boolean;
  onCardTap: (card: CardInstance) => void;
  /** Slot para el carrusel de fase (PhaseActionStack): comparte el mismo bloque fijo que la
   * mano en vez de flotar por separado, para no competir por el mismo hueco de pantalla ahora
   * que la mano siempre está visible (ver MobileGameBoard). */
  rightSlot?: ReactNode;
}

/**
 * Mano mobile: siempre visible por completo (sin ocultar ni recortar — ambos estorbaban la
 * jugabilidad, ver feedback del usuario). Scroll horizontal nativo con snap ("tap first, drag
 * and drop second": el swipe es scroll táctil del navegador) y la carta centrada se resalta.
 * Tocar la carta ya centrada dispara `onCardTap` (abre el mini menú de acciones); tocar
 * cualquier otra la trae al centro primero.
 */
export function MobileHand({ hand, isHighlighted, isPlayable, onCardTap, rightSlot }: MobileHandProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const [focusedId, setFocusedId] = useState<string | null>(hand[0]?.instanceId ?? null);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    // rootMargin negativo en ambos lados reduce el área observada a una franja delgada en el
    // centro horizontal del contenedor: solo la carta que realmente cruza esa línea central
    // dispara una intersección, así que sirve para detectar "cuál carta está centrada" incluso
    // cuando varias caben enteras en pantalla a la vez (a diferencia de comparar ratios, que
    // empata cuando más de una carta está 100% visible).
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.getAttribute("data-instance-id");
          if (id) setFocusedId(id);
        }
      },
      { root, rootMargin: "0px -45% 0px -45%", threshold: 0 },
    );
    for (const el of cardRefs.current.values()) observer.observe(el);
    return () => observer.disconnect();
  }, [hand.length]);

  if (hand.length === 0) {
    return (
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between border-t-2 border-amber-800/30 bg-amber-50 px-3 py-3">
        <span className="text-xs text-amber-900/60">Sin cartas en mano.</span>
        {rightSlot}
      </div>
    );
  }

  const focusedIndex = hand.findIndex((c) => c.instanceId === focusedId);

  return (
    <div className="hand-scene fixed inset-x-0 bottom-0 z-20 border-t-2 border-amber-800/30 bg-amber-50 pt-1.5 shadow-[0_-4px_12px_rgba(120,80,30,0.15)]">
      <div className="flex items-start justify-between px-3 pb-1">
        <p className="text-[10px] font-semibold text-amber-900/60">Mano: {hand.length}/7</p>
        {rightSlot}
      </div>
      {/* hand-tilt levanta todo el abanico ~30° (ver index.css); cada carta suma su propia
          rotación/profundidad según la distancia a la carta enfocada, para que el conjunto se
          sienta como cartas reales sostenidas en abanico y no como una fila plana inclinada de
          una sola pieza. Como el transform reemplaza por completo el de Tailwind, la escala y el
          desplazamiento de foco también se calculan aquí en vez de con clases scale-*. */}
      <div ref={scrollRef} className="hand-tilt flex snap-x snap-mandatory gap-3 overflow-x-auto px-[38vw] pb-2 pt-[1rem]">
        {hand.map((card, index) => {
          const focused = focusedId === card.instanceId;
          const playable = isPlayable(card);
          const offset = focusedIndex === -1 ? 0 : Math.max(-3, Math.min(3, index - focusedIndex));
          const fanRotate = offset * -9;
          const fanDrop = Math.abs(offset) * 10;
          const liftZ = focused ? 48 : -Math.abs(offset) * 18;
          const scale = focused ? 1.14 : 0.88;
          const transform = `translateZ(${liftZ}px) translateY(${focused ? -6 : fanDrop}px) rotateY(${fanRotate}deg) scale(${scale})`;
          return (
            <div
              key={card.instanceId}
              data-instance-id={card.instanceId}
              ref={(el) => {
                if (el) cardRefs.current.set(card.instanceId, el);
                else cardRefs.current.delete(card.instanceId);
              }}
              style={{ transform, transformStyle: "preserve-3d" }}
              className={[
                "shrink-0 snap-center rounded-md transition-transform duration-200 ease-out",
                focused ? "opacity-100" : "opacity-60",
                playable ? "ring-2 ring-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.65)]" : "",
              ].join(" ")}
            >
              <CardView
                card={card}
                size="md"
                selectable
                selected={focused && isHighlighted(card)}
                onClick={() => {
                  if (focused) {
                    onCardTap(card);
                  } else {
                    cardRefs.current.get(card.instanceId)?.scrollIntoView({ inline: "center", behavior: "smooth", block: "nearest" });
                  }
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
