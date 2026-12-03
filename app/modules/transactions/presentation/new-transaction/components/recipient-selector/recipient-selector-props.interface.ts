import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';

/**
 * Propiedades del selector de destinatarios.
 */
export interface RecipientSelectorProps {
  /**
   * Puerto de acceso a contactos.
   *
   * @remarks
   * Tipo: `ContactsGateway`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly gateway: ContactsGateway;

  /**
   * Identificador seleccionado.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly value: string;

  /**
   * Notifica un cambio de destinatario.
   *
   * @remarks
   * Tipo: `(contactId: string) => void`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly onChange: (contactId: string) => void;
}
