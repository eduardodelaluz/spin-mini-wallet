import type { Currency } from '@shared/domain/types/currency.type';

/**
 * Formatea una cantidad monetaria expresada en centavos.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * La conversión se realiza exclusivamente para
 * presentación y no debe utilizarse para operaciones
 * aritméticas financieras.
 *
 * @param amountInCents - Cantidad en centavos enteros.
 * @param currency - Código de moneda.
 * @param locale - Configuración regional.
 * @returns Representación monetaria localizada.
 * @throws RangeError si la cantidad no es un entero seguro.
 */
export function formatCurrency(
  amountInCents: number,
  currency: Currency = 'MXN',
  locale: string = 'es-MX'
): string {
  if (!Number.isSafeInteger(amountInCents)) {
    throw new RangeError('La cantidad debe expresarse en centavos enteros.');
  }

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountInCents / 100);
}
