import { cardBackArt } from "../../cardArt";
import { useCardTheme } from "../../context/CardThemeContext";

const SIZE_STYLES: Record<"sm" | "md" | "lg", string> = {
  sm: "w-16 h-24",
  md: "w-24 h-36",
  lg: "w-32 h-48",
};

/** Reverso de carta: mazos y mano rival (cuyo contenido nunca debe mostrarse). */
export function CardBack({ size = "md", label }: { size?: "sm" | "md" | "lg"; label?: string }) {
  const isWatercolor = useCardTheme() === "watercolor";
  return (
    <div
      className={[
        "relative flex flex-col items-center justify-center overflow-hidden rounded-md border-2",
        isWatercolor ? "border-amber-700/60 bg-gradient-to-br from-amber-100 to-amber-200" : "border-indigo-400/50 bg-gradient-to-br from-indigo-950 to-slate-950 text-indigo-300",
        SIZE_STYLES[size],
      ].join(" ")}
    >
      <img src={cardBackArt} alt="" className="absolute inset-0 h-full w-full object-cover" />
      {label && (
        <span
          className={`relative z-10 mt-1 rounded px-1 text-[10px] font-semibold ${isWatercolor ? "bg-white/70 text-amber-900" : "bg-black/60 text-indigo-100"}`}
        >
          {label}
        </span>
      )}
    </div>
  );
}
