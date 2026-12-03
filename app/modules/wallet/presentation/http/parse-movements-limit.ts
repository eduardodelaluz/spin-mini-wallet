import { HttpRequestError } from '@shared/presentation/http/errors/http-request.error';

/**
 * Valida el número de movimientos solicitados.
 *
 * @param value - Parámetro recibido.
 * @returns Límite de movimientos.
 */
export function parseMovementsLimit(value: string | null): number {
  if (value === null) {
    return 10;
  }

  if (!/^[1-9][0-9]?$/.test(value)) {
    throw new HttpRequestError('INVALID_INPUT');
  }

  const limit = Number(value);

  if (limit > 50) {
    throw new HttpRequestError('INVALID_INPUT');
  }

  return limit;
}
