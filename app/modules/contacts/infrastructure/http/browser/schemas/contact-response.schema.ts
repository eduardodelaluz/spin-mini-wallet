import Joi from 'joi';

import type { ContactResponse } from '../contracts/contact-response.interface';
import type { ContactResponseMeta } from '../contracts/favorite-contacts-response.interface';
import { CONTACT_SUMMARY_RULES } from './contact-summary-rules.constant';

/**
 * Valida un contacto devuelto por el BFF.
 * @remarks
 * Tipo: `Joi.ObjectSchema<ContactResponse>`. Acceso: público por exportación.
 * Mutabilidad: referencia constante.
 */
export const CONTACT_RESPONSE_SCHEMA: Joi.ObjectSchema<ContactResponse> =
  Joi.object<ContactResponse>({
    ...CONTACT_SUMMARY_RULES,
    userId: Joi.string().trim().min(1).required(),
  }).unknown(false);

/**
 * Valida la información de seguimiento del BFF.
 * @remarks
 * Tipo: `Joi.ObjectSchema<ContactResponseMeta>`.
 * Acceso: público por exportación. Mutabilidad: referencia constante.
 */
export const CONTACT_RESPONSE_META_SCHEMA: Joi.ObjectSchema<ContactResponseMeta> =
  Joi.object<ContactResponseMeta>({
    requestId: Joi.string().trim().min(1).required(),
  })
    .required()
    .unknown(false);
