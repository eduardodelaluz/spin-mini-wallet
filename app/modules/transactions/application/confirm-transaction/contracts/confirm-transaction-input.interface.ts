/**
 * Define los datos necesarios para confirmar
 * una transferencia.
 *
 * @remarks
 * El identificador del usuario debe obtenerse
 * de la sesión del servidor.
 */
export interface ConfirmTransactionInput {
  /**
   * Identificador del usuario autenticado.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly userId: string;

  /**
   * Identificador del destinatario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly recipientId: string;

  /**
   * Cantidad solicitada en centavos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly amountInCents: number;

  /**
   * Identificador estable de la solicitud.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   *
   * Debe conservarse durante los reintentos.
   */
  readonly idempotencyKey: string;
}
