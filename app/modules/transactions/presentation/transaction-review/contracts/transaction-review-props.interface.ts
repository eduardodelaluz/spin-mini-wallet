import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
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
}
