/**
 * Define las propiedades de un Error Boundary
 * administrado por Next.js.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export interface RouteErrorProps {
  /**
   * Error producido durante el renderizado.
   *
   * @remarks
   * Tipo: `Error`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly error: Error;

  /**
   * Operación para intentar recuperar el segmento.
   *
   * @remarks
   * Tipo: `() => void`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly reset: () => void;
}
