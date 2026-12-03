import Joi from 'joi';

import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';

/**
 * Esquema de validación para la información
 * de contactos recibida desde el BFF.
 *
 * @remarks
 * Tipo: `Joi.ObjectSchema<ContactSummary>`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura de la referencia.
 */
export const CONTACT_SUMMARY_SCHEMA: Joi.ObjectSchema<ContactSummary> = Joi.object<ContactSummary>({
  id: Joi.string().trim().min(1).required(),
  name: Joi.string().trim().min(1).required(),
  reference: Joi.string().trim().min(1).required(),
  favorite: Joi.boolean().required(),
})
  .required()
  .unknown(false);
