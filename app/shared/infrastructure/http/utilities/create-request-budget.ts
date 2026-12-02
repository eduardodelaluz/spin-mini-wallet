/**
 * Crea una señal de cancelación que combina
 * el presupuesto total y la cancelación externa.
 *
 * @param durationMs - Presupuesto en milisegundos.
 * @param externalSignal - Señal del consumidor.
 * @returns Señal combinada de cancelación.
 */
export function createRequestBudget(durationMs: number, externalSignal?: AbortSignal): AbortSignal {
  const budgetSignal: AbortSignal = AbortSignal.timeout(durationMs);

  if (!externalSignal) {
    return budgetSignal;
  }

  return AbortSignal.any([budgetSignal, externalSignal]);
}
