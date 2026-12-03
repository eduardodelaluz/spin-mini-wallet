/**
 * Representa la solicitud de inicio de sesión.
 */
export interface LoginRequest {
  /**
   * Correo electrónico o teléfono.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly identifier: string;
}
