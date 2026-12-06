/**
 * Representa un borrador validado de transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Contiene exclusivamente los datos necesarios
 * para continuar el flujo de transferencia.
 *
 * No representa una transferencia confirmada
 * ni sustituye las entidades del dominio.
 */
export interface TransactionDraft {
  /**
   * Importe de la transferencia expresado en centavos.
   *
   * @remarks
   * Tipo: `number`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly amountInCents: number;

  /**
   * Identificador del destinatario seleccionado.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly recipientId: string;

  /**
   * Clave que identifica un intento lógico
   * de transferencia.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   *
   * Debe conservarse cuando el resultado
   * de una operación sea incierto.
   */
  readonly idempotencyKey: string;
}
