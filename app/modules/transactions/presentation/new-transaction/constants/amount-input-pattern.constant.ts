/**
 * Patrón utilizado para validar una captura monetaria.
 *
 * @remarks
 * Tipo: `RegExp`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura de la referencia.
 *
 * Permite números enteros no negativos y hasta
 * dos posiciones decimales.
 *
 * No admite notación científica, signos negativos,
 * separadores de miles ni símbolos monetarios.
 *
 * La validación de importes mayores que cero
 * corresponde al dominio.
 */
export const AMOUNT_INPUT_PATTERN: RegExp = /^\d+(?:\.\d{1,2})?$/;
