import type { TransactionReceipt } from '../confirm-transaction/contracts/transaction-receipt.interface';

/**
 * Payload inmutable de una confirmación iniciada por el navegador.
 */
export interface BrowserConfirmationInput {
  /** Importe entero y positivo en centavos.
   * @remarks Tipo: `number`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly amountInCents: number;

  /** Identificador del destinatario revisado.
   * @remarks Tipo: `string`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly recipientId: string;

  /** Clave UUID v4 del borrador.
   * @remarks Tipo: `string`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly idempotencyKey: string;

  /** Sesión que abrió la revisión.
   * @remarks Tipo: `string`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly sessionId: string;
}

/**
 * Distingue un recibo válido, un rechazo sin débito y un resultado incierto.
 */
export type BrowserConfirmationResult =
  | {
      /** Resultado financiero validado.
       * @remarks Tipo: `'confirmed'`. Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly status: 'confirmed';
      /** Comprobante validado.
       * @remarks Tipo: `TransactionReceipt`. Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly receipt: TransactionReceipt;
    }
  | {
      /** Rechazo que garantiza ausencia de débito.
       * @remarks Tipo: `'rejected'`. Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly status: 'rejected';
      /** Causa explícita de un rechazo recuperable.
       * @remarks Tipo: `'INSUFFICIENT_FUNDS' | 'NOT_FOUND'`.
       * Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly reason: 'INSUFFICIENT_FUNDS' | 'NOT_FOUND';
    }
  | {
      /** Ausencia de evidencia concluyente.
       * @remarks Tipo: `'uncertain'`. Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly status: 'uncertain';
    };

/**
 * Puerto de confirmación y reconocimiento utilizado por la presentación.
 */
export interface TransactionConfirmationGateway {
  /**
   * Reserva y confirma con la clave del borrador.
   * @param input - Snapshot de confirmación y contexto de sesión.
   * @returns Resultado con la evidencia disponible.
   */
  confirm(input: BrowserConfirmationInput): Promise<BrowserConfirmationResult>;

  /**
   * Comprueba que la cookie todavía represente la sesión original.
   * @param sessionId - Identificador del contexto original.
   * @returns Verdadero si la sesión sigue vigente.
   */
  isCurrentSession(sessionId: string): Promise<boolean>;

  /**
   * Reconoce un comprobante ya verificado.
   * @param transactionId - Identificador del comprobante.
   * @param sessionId - Sesión que recibió la vista.
   * @returns Promesa de reconocimiento.
   */
  acknowledge(transactionId: string, sessionId: string): Promise<void>;
}
