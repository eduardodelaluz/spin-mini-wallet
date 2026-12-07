import Joi from 'joi';

import type { NewTransactionFormValues } from '../contracts/new-transaction-form-values.interface';

/**
 * Construye el esquema de validación
 * del formulario de nueva transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Valida la estructura y formato de los datos.
 *
 * Las reglas de negocio se verifican
 * posteriormente mediante el dominio.
 *
 * @returns Esquema de validación Joi.
 */
export function createNewTransactionSchema(): Joi.ObjectSchema<NewTransactionFormValues> {
  return Joi.object<NewTransactionFormValues>({
    amount: Joi.string()
      .trim()
      .required()
      .max(17)
      .pattern(/^\d+(?:\.\d{1,2})?$/)
      .messages({
        'string.base': 'El importe debe ser un texto.',
        'string.empty': 'Ingresa el importe de la transferencia.',
        'any.required': 'Ingresa el importe de la transferencia.',
        'string.max': 'El importe excede la longitud permitida.',
        'string.pattern.base': 'Ingresa un importe válido con máximo dos decimales.',
      }),
    recipientId: Joi.string().trim().required().max(128).messages({
      'string.base': 'El destinatario no es válido.',
      'string.empty': 'Selecciona un destinatario.',
      'any.required': 'Selecciona un destinatario.',
      'string.max': 'El destinatario no es válido.',
    }),
  }).unknown(false);
}
