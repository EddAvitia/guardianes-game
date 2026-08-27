import { useCallback } from "react";

/**
 * Registro imperativo de elementos del tablero por clave lógica (instanceId de un monstruo,
 * o un centinela fijo como "graveyard:player"), para poder leer su `getBoundingClientRect()` en
 * el instante en que se dispara una animación geométrica (flecha de ataque, vuelo de carta) sin
 * tener que enhebrar refs a través de props por todo el árbol de componentes.
 */
const registry = new Map<string, HTMLElement>();

export function registerRectTarget(key: string, el: HTMLElement | null): void {
  if (el) registry.set(key, el);
  else registry.delete(key);
}

export function getRect(key: string): DOMRect | null {
  const el = registry.get(key);
  return el ? el.getBoundingClientRect() : null;
}

/** Devuelve un callback-ref estable para registrar un elemento bajo `key`. */
export function useElementRect(key: string): (el: HTMLElement | null) => void {
  return useCallback((el: HTMLElement | null) => registerRectTarget(key, el), [key]);
}
