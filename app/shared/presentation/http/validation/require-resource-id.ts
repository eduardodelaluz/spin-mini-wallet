import { isValidResourceId } from '@shared/application/validation/is-valid-resource-id';
import { HttpRequestError } from '../errors/http-request.error';

/**
 * Valida un identificador recibido en una ruta.
 *
 * @param value - Identificador recibido.
 * @returns Identificador validado.
 */
export function requireResourceId(value: string): string {
  if (!isValidResourceId(value)) {
    throw new HttpRequestError('INVALID_INPUT');
  }

  return value;
}
