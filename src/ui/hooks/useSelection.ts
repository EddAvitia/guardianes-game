import { useCallback, useMemo, useState } from "react";

/**
 * Selección genérica de N objetivos entre una lista de opciones válidas. Reutilizada para
 * elegir sacrificios de Invocación y objetivos de Magias/Trampas/ataques.
 */
export function useSelection(validOptions: string[], requiredCount: number) {
  const [selected, setSelected] = useState<string[]>([]);
  const validSet = useMemo(() => new Set(validOptions), [validOptions]);

  const toggle = useCallback(
    (id: string) => {
      if (!validSet.has(id)) return;
      setSelected((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= requiredCount) return prev;
        return [...prev, id];
      });
    },
    [validSet, requiredCount],
  );

  const clear = useCallback(() => setSelected([]), []);
  const isSelected = useCallback((id: string) => selected.includes(id), [selected]);
  const isComplete = selected.length === requiredCount;

  return { selected, toggle, clear, isSelected, isComplete, validOptions: validSet };
}
