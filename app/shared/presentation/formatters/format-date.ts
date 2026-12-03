/**
 * Formatea una fecha ISO para presentación.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * La zona horaria se declara explícitamente para
 * mantener consistencia entre servidor y navegador.
 *
 * @param value - Fecha previamente validada en formato ISO.
 * @param locale - Configuración regional.
 * @param timeZone - Zona horaria de presentación.
 * @returns Fecha localizada.
 * @throws RangeError si la fecha no es válida.
 */
export function formatDate(
  value: string,
  locale: string = 'es-MX',
  timeZone: string = 'America/Mexico_City'
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new RangeError('La fecha proporcionada no es válida.');
  }

  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone,
  }).format(date);
}
