import Joi, { type ObjectSchema } from 'joi';
import { describe, expect, it } from 'vitest';

import { parseJsonBody } from './parse-json-body';

describe('Validación de solicitudes JSON', (): void => {
  const schema: ObjectSchema = Joi.object({
    amountInCents: Joi.number().integer().min(1).required(),
  }).required();

  it('debe aceptar contenido válido', async (): Promise<void> => {
    const request = new Request('http://localhost:3000', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amountInCents: 75000,
      }),
    });

    await expect(parseJsonBody(request, schema)).resolves.toEqual({
      amountInCents: 75000,
    });
  });

  it.each([
    { amountInCents: '75000' },
    { amountInCents: 0 },
    { amountInCents: -100 },
    { amountInCents: 10.5 },
    { amountInCents: 75000, userId: 'user-002' },
  ])('debe rechazar contenido inválido: %j', async (body): Promise<void> => {
    const request = new Request('http://localhost:3000', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    await expect(parseJsonBody(request, schema)).rejects.toMatchObject({
      code: 'INVALID_INPUT',
    });
  });

  it('debe rechazar JSON malformado', async (): Promise<void> => {
    const request = new Request('http://localhost:3000', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: '{"amountInCents":',
    });

    await expect(parseJsonBody(request, schema)).rejects.toMatchObject({
      code: 'INVALID_JSON',
    });
  });

  it('debe rechazar formatos no autorizados', async (): Promise<void> => {
    const request = new Request('http://localhost:3000', {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain',
      },
      body: 'test',
    });

    await expect(parseJsonBody(request, schema)).rejects.toMatchObject({
      code: 'UNSUPPORTED_MEDIA_TYPE',
    });
  });

  it('debe rechazar solicitudes demasiado grandes', async (): Promise<void> => {
    const request = new Request('http://localhost:3000', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        value: 'a'.repeat(20000),
      }),
    });

    await expect(parseJsonBody(request, schema)).rejects.toMatchObject({
      code: 'PAYLOAD_TOO_LARGE',
    });
  });
});
