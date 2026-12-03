import Joi, { type ObjectSchema } from 'joi';
import { describe, expect, it } from 'vitest';

import { validateDto } from './validate-dto';

describe('Validación de DTO', (): void => {
  const schema: ObjectSchema = Joi.object({
    amount: Joi.number().integer().min(0).required(),
  }).required();

  it('debe aceptar datos válidos', (): void => {
    expect(validateDto(schema, { amount: 100 })).toEqual({ amount: 100 });
  });

  it.each([
    { amount: '100' },
    { amount: -1 },
    { amount: 10.5 },
    {},
    { amount: 100, extra: true },
    null,
    [],
  ])('debe rechazar datos inválidos: %j', (data): void => {
    expect(() => validateDto(schema, data)).toThrow('El servicio devolvió información no válida.');
  });
});
