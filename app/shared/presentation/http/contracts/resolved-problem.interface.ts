import type { HttpProblemCode } from './http-problem-code.type';

/**
 * Representa un error normalizado.
 */
export interface ResolvedProblem {
  /**
   * Código público del error.
   *
   * @remarks
   * - Tipo: `HttpProblemCode`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly code: HttpProblemCode;

  /**
   * Indica si admite reintento.
   *
   * @remarks
   * - Tipo: `boolean`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly retryable: boolean;
}
