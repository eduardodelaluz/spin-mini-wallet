import { HttpRequestError } from '@shared/presentation/http/errors/http-request.error';

import { isValidIdempotencyKey } from '../../application/confirm-transaction/is-valid-idempotency-key';

/**
 * Recupera una clave de idempotencia válida.
 *
 * @param request - Solicitud recibida.
 * @returns Clave validada.
 */
export function requireIdempotencyKey(request: Request): string {
  const key: string | null = request.headers.get('idempotency-key');

  if (!key || !isValidIdempotencyKey(key)) {
    throw new HttpRequestError('INVALID_INPUT');
  }

  return key;
}
