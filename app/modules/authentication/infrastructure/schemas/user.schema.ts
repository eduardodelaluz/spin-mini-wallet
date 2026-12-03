import Joi from 'joi';
import type { ObjectSchema } from 'joi';

import { RESOURCE_ID_SCHEMA } from '@shared/infrastructure/validation/schemas/resource-id.schema';
import type { UserDto } from '../dto/user.dto';

/**
 * Valida usuarios recibidos desde persistencia.
 *
 * @remarks
 * - Tipo: `ObjectSchema<UserDto>`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura.
 */
export const USER_SCHEMA: ObjectSchema<UserDto> = Joi.object<UserDto>({
  id: RESOURCE_ID_SCHEMA,
  name: Joi.string().trim().min(1).max(150).required(),
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .max(254)
    .required(),
  phone: Joi.string()
    .pattern(/^\d{10}$/)
    .required(),
}).required();
