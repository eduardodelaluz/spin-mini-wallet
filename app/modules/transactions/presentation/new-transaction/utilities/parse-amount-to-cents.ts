import { AMOUNT_INPUT_PATTERN } from '../constants/amount-input-pattern.constant';

/**
 * Convierte una representación textual de dinero
 * en una cantidad entera de centavos.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Evita multiplicar directamente números decimales
 * por cien para reducir problemas de precisión.
 *
 * No realiza redondeos silenciosos.
 *
 * Devuelve null cuando la captura es inválida
 * o supera el rango de enteros seguros.
 *
 * La validación de importes positivos y saldo
 * suficiente permanece en el dominio.
 *
 * @param value - Importe capturado por el usuario.
 * @returns Cantidad en centavos o null.
 */
export function parseAmountToCents(value: string): number | null {
  const normalizedValue = value.trim();

  if (!AMOUNT_INPUT_PATTERN.test(normalizedValue)) {
    return null;
  }

  const [integerPart = '0', decimalPart = ''] = normalizedValue.split('.');
  const normalizedDecimal = decimalPart.padEnd(2, '0');
  const cents = Number(`${integerPart}${normalizedDecimal}`);

  return Number.isSafeInteger(cents) ? cents : null;
}
