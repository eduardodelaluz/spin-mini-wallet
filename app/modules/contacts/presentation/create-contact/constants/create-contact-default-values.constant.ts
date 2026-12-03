import type { CreateContactFormValues } from '../contracts/create-contact-form-values.interface';

/**
 * Valores iniciales del formulario de contactos.
 *
 * @remarks
 * Tipo: `Readonly<CreateContactFormValues>`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura.
 */
export const CREATE_CONTACT_DEFAULT_VALUES: Readonly<CreateContactFormValues> = Object.freeze({
  name: '',
  reference: '',
});
