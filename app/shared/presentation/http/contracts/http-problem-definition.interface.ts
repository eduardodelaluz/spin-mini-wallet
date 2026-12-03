/**
 * Define la representación pública de un error.
 */
export interface HttpProblemDefinition {
  /**
   * Código de estado HTTP.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly status: number;

  /**
   * Título público del problema.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly title: string;

  /**
   * Descripción segura del problema.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly detail: string;
}
