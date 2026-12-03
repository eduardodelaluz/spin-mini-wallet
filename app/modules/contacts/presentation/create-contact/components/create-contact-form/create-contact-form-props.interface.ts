import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';

/**
 * Define las propiedades necesarias para construir
 * el formulario de registro de destinatarios.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Permite desacoplar el componente de la infraestructura
 * HTTP y notificar los resultados de las interacciones
 * al componente que administra el flujo de transferencia.
 */
export interface CreateContactFormProps {
  /**
   * Puerto utilizado para realizar las operaciones
   * relacionadas con los contactos.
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
   * Función ejecutada después de registrar
   * correctamente un nuevo contacto.
   *
   * @remarks
   * Tipo: `(contact: ContactSummary) => void`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   *
   * Recibe el contacto confirmado por el servidor,
   * permitiendo seleccionarlo como destinatario.
   */
  readonly onCreated: (contact: ContactSummary) => void;

  /**
   * Función ejecutada cuando el usuario cancela
   * el registro de un nuevo contacto.
   *
   * @remarks
   * Tipo: `() => void`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly onCancel: () => void;
}
