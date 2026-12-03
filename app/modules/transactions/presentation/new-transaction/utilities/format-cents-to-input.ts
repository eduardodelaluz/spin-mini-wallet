/**
 * Convierte una cantidad de centavos en una
 * representación textual editable.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Conserva exactamente dos posiciones decimales.
 *
 * No agrega símbolos monetarios ni separadores
 * de miles.
 *
 * Utiliza operaciones sobre cadenas para conservar
 * la precisión del importe original.
 *
 * @param cents - Cantidad entera no negativa.
 * @returns Importe preparado para un formulario.
 *
 * @throws `RangeError` cuando la cantidad no es un entero seguro o es negativa.
 */
export function formatCentsToInput(cents: number): string {
  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new RangeError('La cantidad de centavos no es válida.');
  }

  const digits = String(cents).padStart(3, '0');
  const integerPart = digits.slice(0, -2);
  const decimalPart = digits.slice(-2);

  return `${integerPart}.${decimalPart}`;
}
