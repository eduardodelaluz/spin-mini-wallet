import Joi from 'joi';

import type { LoginFormValues } from '../contracts/login-form-values.interface';
import type { LoginIdentifierValidator } from '../contracts/login-identifier-validator.type';

/**
 * Construye el esquema de validación del formulario.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Delega la validación del formato a las reglas
 * existentes del módulo de autenticación.
 *
 * No verifica la existencia del usuario ni establece
 * una sesión. Esas responsabilidades corresponden
 * al servidor.
 *
 * @param validateIdentifier - Validador del identificador.
 * @returns Esquema Joi del formulario.
 */
export function createLoginFormSchema(
  validateIdentifier: LoginIdentifierValidator
): Joi.ObjectSchema<LoginFormValues> {
  return Joi.object<LoginFormValues>({
    identifier: Joi.string()
      .trim()
      .required()
      .custom((value: string, helpers: Joi.CustomHelpers): string | Joi.ErrorReport => {
        if (!validateIdentifier(value)) {
          return helpers.error('any.invalid');
        }

        return value;
      })
      .messages({
        'string.base': 'El identificador debe ser un texto.',
        'string.empty': 'Ingresa tu correo electrónico o teléfono.',
        'any.required': 'Ingresa tu correo electrónico o teléfono.',
        'any.invalid': 'Ingresa un correo electrónico válido o un teléfono de 10 dígitos.',
      }),
  }).unknown(false);
}
