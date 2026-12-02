import type { Result } from '@shared/domain/result/result.type';

/**
 * Recupera el valor exitoso de un resultado
 * durante una prueba automatizada.
 *
 * @typeParam T - Tipo del valor esperado.
 * @typeParam E - Tipo del error.
 *
 * @param result - Resultado que será evaluado.
 *
 * @returns Valor exitoso de tipo `T`.
 *
 * @throws Error cuando el resultado es fallido.
 */
export function unwrapResult<T, E>(result: Result<T, E>): T {
  if (!result.ok) {
    throw new Error('La prueba esperaba un resultado exitoso.', {
      cause: result.error,
    });
  }

  return result.value;
}
