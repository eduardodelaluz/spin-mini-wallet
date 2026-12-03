import Joi from 'joi';

import type { LoginRequest } from './contracts/login-request.interface';

/**
 * Valida solicitudes de inicio de sesión.
 *
 * @remarks
 * - Tipo: `Joi.ObjectSchema<LoginRequest>`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura de la referencia.
 */
export const LOGIN_REQUEST_SCHEMA: Joi.ObjectSchema<LoginRequest> = Joi.object<LoginRequest>({
  identifier: Joi.alternatives()
    .try(
      Joi.string()
        .max(254)
        .email({
          tlds: { allow: false },
        }),

      Joi.string().pattern(/^[0-9]{10}$/)
    )
    .required(),
}).required();
