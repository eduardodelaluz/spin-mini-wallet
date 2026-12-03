/**
 * Representa la información financiera básica
 * de una cartera persistida.
 */
export interface WalletDto {
  /**
   * Identificador de la cartera.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly id: string;

  /**
   * Identificador del propietario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly userId: string;

  /**
   * Saldo disponible expresado en centavos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly balanceInCents: number;

  /**
   * Moneda utilizada por la cartera.
   *
   * @remarks
   * - Tipo: `'MXN'`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly currency: 'MXN';
}
