/**
 * "Acciones inmediatas": si el número de opciones válidas es exactamente el requerido (incluido
 * el caso de un solo objetivo posible), no tiene sentido pedirle al jugador que las toque una
 * por una — se auto-seleccionan todas y el flujo salta directo al diálogo de confirmación.
 * Devuelve `null` cuando sigue existiendo una elección real y hace falta seleccionar a mano.
 */
export function autoFillIfForced(pool: string[], required: number): string[] | null {
  if (required === 0) return [];
  if (pool.length === required) return [...pool];
  return null;
}
