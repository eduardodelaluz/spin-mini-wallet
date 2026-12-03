/**
 * Variantes semánticas utilizadas para comunicar
 * estados y resultados al usuario.
 *
 * @remarks
 * Tipo: unión de literales de cadena.
 * Acceso: público mediante exportación del módulo.
 *
 * - `success`: operación satisfactoria.
 * - `warning`: advertencia.
 * - `danger`: error.
 * - `info`: información.
 */
export type FeedbackVariant = 'success' | 'warning' | 'danger' | 'info';
