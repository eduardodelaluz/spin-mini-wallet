import Joi from 'joi';

import type { CreateContactRequest } from './contracts/create-contact-request.interface';

/**
 * Valida solicitudes de registro de contactos.
 *
 * @remarks
 * - Tipo: `Joi.ObjectSchema<CreateContactRequest>`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura de la referencia.
 */
export const CREATE_CONTACT_REQUEST_SCHEMA: Joi.ObjectSchema<CreateContactRequest> =
  Joi.object<CreateContactRequest>({
    name: Joi.string()
      .trim()
      .min(2)
      .max(100)
      .pattern(/^[^\p{Cc}\p{Cf}<>]+$/u)
      .required(),
    reference: Joi.string()
      .pattern(/^[a-zA-Z0-9_-]{3,64}$/)
      .required(),
    favorite: Joi.boolean().required(),
  }).required();
