import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';

/**
 * Propiedades del selector de contactos favoritos.
 */
export interface FavoriteContactsProps {
  /**
   * Contactos disponibles para seleccionar.
   *
   * @remarks
   * Tipo: `readonly ContactSummary[]`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly contacts: readonly ContactSummary[];

  /**
   * Identificador del contacto seleccionado.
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
   * Notifica un cambio de selección.
   *
   * @remarks
   * Tipo: `(contactId: string) => void`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly onChange: (contactId: string) => void;

  /**
   * Indica si la selección está deshabilitada.
   *
   * @remarks
   * Tipo: `boolean`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly disabled?: boolean;
}
