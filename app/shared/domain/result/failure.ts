import type { Failure } from './failure.interface';

/**
 * Construye un resultado fallido.
 *
 * @typeParam E - Tipo del error producido.
 *
 * @param error - Información del error.
 *
 * @returns Resultado fallido de tipo `Failure<E>`.
 */
export function failure<E>(error: E): Failure<E> {
  return Object.freeze({
    ok: false,
    error,
  });
}
