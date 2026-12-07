/**
 * Convierte un importe expresado en centavos
 * a un texto decimal apto para un formulario.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * No agrega símbolos monetarios ni separadores
 * de miles.
 *
 * @param amountInCents - Importe en centavos.
 * @returns Representación decimal del importe.
 * @throws RangeError Cuando el importe es inválido.
 */
export function formatDraftAmount(amountInCents: number): string {
  if (!Number.isSafeInteger(amountInCents) || amountInCents < 0) {
    throw new RangeError('El importe del borrador no es válido.');
  }

  const cents: bigint = BigInt(amountInCents);
  const integerPart: bigint = cents / 100n;
  const decimalPart = (cents % 100n).toString().padStart(2, '0');

  return `${integerPart}.${decimalPart}`;
}
