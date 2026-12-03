import type { Schema, ValidationResult } from 'joi';

import { ApplicationError } from '@shared/application/errors/application.error';

/**
 * Valida datos externos mediante un esquema Joi.
 *
 * @remarks
 * Deshabilita conversiones implícitas y rechaza
 * propiedades desconocidas, salvo que el esquema
 * las permita expresamente.
 *
 * El esquema debe corresponder con TData.
 *
 * @typeParam TData - Tipo esperado de los datos.
 * @param schema - Esquema de validación.
 * @param data - Información externa sin validar.
 * @returns Información validada.
 * @throws ApplicationError cuando los datos no
 * cumplen con el esquema.
 */
export function validateDto<TData>(schema: Schema<TData>, data: unknown): TData {
  const result: ValidationResult<TData> = schema.validate(data, {
    abortEarly: false,
    convert: false,
    allowUnknown: false,
  });

  if (result.error) {
    throw new ApplicationError('INVALID_RESPONSE', 'El servicio devolvió información no válida.');
  }

  return result.value;
}
