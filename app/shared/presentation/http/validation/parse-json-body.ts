import type { Schema, ValidationResult } from 'joi';

import { HttpRequestError } from '../errors/http-request.error';
import { MAX_JSON_BODY_SIZE } from '../constants/max-json-body-size.constant';
import { readLimitedBody } from './read-limited-body';

/**
 * Lee y valida una solicitud JSON.
 *
 * @typeParam TData - Tipo esperado.
 * @param request - Solicitud recibida.
 * @param schema - Schema de validación.
 * @returns Información validada.
 */
export async function parseJsonBody<TData>(
  request: Request,
  schema: Schema<TData>
): Promise<TData> {
  const contentType: string | undefined = request.headers
    .get('content-type')
    ?.split(';')[0]
    ?.trim()
    .toLowerCase();

  if (contentType !== 'application/json') {
    throw new HttpRequestError('UNSUPPORTED_MEDIA_TYPE');
  }

  const content = await readLimitedBody(request, MAX_JSON_BODY_SIZE);
  let payload: unknown;

  try {
    payload = JSON.parse(content);
  } catch {
    throw new HttpRequestError('INVALID_JSON');
  }

  const result: ValidationResult<TData> = schema.validate(payload, {
    abortEarly: false,
    allowUnknown: false,
    stripUnknown: false,
    convert: false,
  });

  if (result.error) {
    throw new HttpRequestError('INVALID_INPUT');
  }

  return result.value;
}
