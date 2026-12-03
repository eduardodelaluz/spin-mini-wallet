import type { TransactionRecipient } from '../confirm-transaction/contracts/transaction-recipient.interface';

/**
 * Define el acceso a destinatarios autorizados.
 */
export interface TransactionRecipientPort {
  /**
   * Recupera un destinatario perteneciente
   * al usuario que realiza la transferencia.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @param recipientId - Identificador del destinatario.
   * @param userId - Identificador del propietario.
   * @returns Destinatario encontrado o null.
   */
  findByIdAndUserId(recipientId: string, userId: string): Promise<TransactionRecipient | null>;
}
