import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';

/**
 * Representa un contacto recuperado mediante
 * una solicitud HTTP al BFF.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Extiende el contrato de aplicación ContactSummary
 * para incorporar propiedades específicas del
 * contrato de comunicación HTTP.
 *
 * No debe utilizarse directamente desde los
 * componentes de presentación.
 */
export interface ContactResponse extends ContactSummary {
  /**
   * Identificador del usuario propietario
   * del contacto.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly userId: string;
}
