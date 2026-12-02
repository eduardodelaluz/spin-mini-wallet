import type { Success } from './success.interface';

/**
 * Construye un resultado exitoso.
 *
 * @typeParam T - Tipo del valor obtenido.
 *
 * @param value - Valor generado por la operación.
 *
 * @returns Resultado exitoso de tipo `Success<T>`.
 *
 * @example
 * ```typescript
 * const result = success(100);
 * // { ok: true, value: 100 }
 * ```
 */
export function success<T>(value: T): Success<T> {
  return Object.freeze({
    ok: true,
    value,
  });
}
