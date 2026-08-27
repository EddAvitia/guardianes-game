import { createContext, useContext, type ReactNode } from "react";

/**
 * `CardView`, `MonsterSlot`, `DeckPile`, `GraveyardPile` y `CardBack` son compartidos entre el
 * tablero desktop (oscuro, mockup.png) y el mobile (acuarela/fantasía, mockup-watercolor.png) —
 * en vez de threadear una prop de tema a través de cada uno de sus padres (Hand, PlayerBoardRow,
 * GameLog, etc.), `MobileApp` envuelve toda su rama del árbol en
 * `<CardThemeProvider theme="watercolor">` una sola vez, y estos componentes leen el tema por
 * contexto. Cualquier árbol que no esté envuelto (desktop) recibe el default "dark" y se ve
 * exactamente igual que antes de este cambio.
 */
export type CardTheme = "dark" | "watercolor";

const CardThemeContext = createContext<CardTheme>("dark");

export function CardThemeProvider({ theme, children }: { theme: CardTheme; children: ReactNode }) {
  return <CardThemeContext.Provider value={theme}>{children}</CardThemeContext.Provider>;
}

export function useCardTheme(): CardTheme {
  return useContext(CardThemeContext);
}
