import Joi from 'joi';
import type { ObjectSchema } from 'joi';

import { RESOURCE_ID_SCHEMA } from '@shared/infrastructure/validation/schemas/resource-id.schema';
import type { ContactDto } from '../dto/contact.dto';

/**
 * Valida contactos recuperados desde persistencia.
 *
 * @remarks
 * - Tipo: `ObjectSchema<ContactDto>`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura.
 */
export const CONTACT_SCHEMA: ObjectSchema<ContactDto> = Joi.object<ContactDto>({
  id: RESOURCE_ID_SCHEMA,
  userId: RESOURCE_ID_SCHEMA,
  name: Joi.string().trim().min(1).max(100).required(),
  reference: Joi.string()
    .trim()
    .pattern(/^[a-zA-Z0-9_-]{1,64}$/)
    .required(),
  favorite: Joi.boolean().required(),
}).required();
