import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import type { TransactionConfirmationGateway } from '../../../application/ports/transaction-confirmation-gateway.port';
/** Contrato de TransactionReviewProps. */
export interface TransactionReviewProps {
  /** Saldo en centavos.
   * @remarks
   * Tipo: `number`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly balanceInCents: number;
  /** Puerto de contactos.
   * @remarks
   * Tipo: `ContactsGateway`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly gateway: ContactsGateway;

  /**
   * Operaciones de confirmación de la sesión actual.
   *
   * @remarks
   * Tipo: `TransactionConfirmationGateway`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly confirmationGateway?: TransactionConfirmationGateway;

  /**
   * Sesión que abrió esta revisión.
   *
   * @remarks
   * Tipo: `string`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly sessionId?: string;
}
