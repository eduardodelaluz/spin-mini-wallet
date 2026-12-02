/**
 * Define la información requerida para representar
 * a un usuario de Mini Wallet.
 */
export interface UserProps {
  /**
   * Identificador único del usuario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly id: string;

  /**
   * Nombre visible del usuario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly name: string;
}
