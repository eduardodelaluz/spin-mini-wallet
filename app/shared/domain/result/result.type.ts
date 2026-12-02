import type { Failure } from './failure.interface';
import type { Success } from './success.interface';

/**
 * Representa los posibles resultados de una operación.
 *
 * @remarks
 * Utiliza una unión discriminada para que TypeScript
 * pueda identificar las propiedades disponibles
 * a partir del valor de `ok`.
 *
 * @typeParam T - Tipo del resultado exitoso.
 * @typeParam E - Tipo del error esperado.
 */
export type Result<T, E> = Success<T> | Failure<E>;
