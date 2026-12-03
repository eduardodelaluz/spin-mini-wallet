/**
 * Propiedades de un estado de carga.
 */
export interface LoadingStateProps {
  /**
   * Mensaje visible durante la operación.
   *
   * @remarks
   * Tipo: `string`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly message?: string;
}
