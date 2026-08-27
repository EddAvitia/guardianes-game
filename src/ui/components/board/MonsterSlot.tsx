import type { CardInstance } from "../../../engine/types";
import { useCardTheme } from "../../context/CardThemeContext";
import { CARD_SIZE_STYLES, CardView } from "../card/CardView";

interface MonsterSlotProps {
  card: CardInstance | null;
  size?: "sm" | "md" | "lg";
  selectable?: boolean;
  selected?: boolean;
  disabledReason?: string;
  onClick?: () => void;
  /** Anima un "lunge" hacia el objetivo cuando este monstruo es el atacante activo. */
  isAttacking?: boolean;
  /** Resalta con un brillo/temblor de alerta cuando este monstruo es el objetivo de un ataque. */
  isBeingAttacked?: boolean;
  /** +N ATK flotante transitorio (ver useAnimationEvents). */
  buffPop?: { key: number; amount: number };
}

export function MonsterSlot({
  card,
  size = "md",
  selectable,
  selected,
  disabledReason,
  onClick,
  isAttacking,
  isBeingAttacked,
  buffPop,
}: MonsterSlotProps) {
  const theme = useCardTheme();
  if (!card) {
    // En el skin acuarela el receso tallado del stone_slot_tablet (ver MobileGameBoard) ya
    // dibuja el marco del slot vacío — un borde punteado propio encimado se vería como un doble
    // marco, así que aquí solo queda el texto.
    if (theme === "watercolor") {
      return <div className={`flex items-center justify-center text-[10px] text-amber-900/40 ${CARD_SIZE_STYLES[size]}`}>vacío</div>;
    }
    return (
      <div className={`flex items-center justify-center rounded-md border-2 border-dashed border-stone-700/70 text-[10px] text-stone-600 ${CARD_SIZE_STYLES[size]}`}>
        vacío
      </div>
    );
  }
  return (
    <div className="relative">
      {/* PlayerBoardRow ya usa card.instanceId como key de este componente, así que React lo
          remonta (y esta animación de entrada se reproduce) cada vez que una instancia de carta
          *distinta* ocupa este espacio — invocar, revivir o llegar por efecto. */}
      <div className={`animate-summon-in ${isAttacking ? "animate-attack-lunge" : ""}`}>
        <div className={isBeingAttacked ? "animate-brace rounded-md" : ""}>
          <CardView card={card} size={size} selectable={selectable} selected={selected} disabledReason={disabledReason} onClick={onClick} />
        </div>
      </div>
      {buffPop && (
        <span
          key={buffPop.key}
          className="animate-buff-pop pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 text-sm font-black text-emerald-400 drop-shadow"
        >
          +{buffPop.amount} ATK
        </span>
      )}
    </div>
  );
}
