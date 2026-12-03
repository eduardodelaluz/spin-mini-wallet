import type { HttpProblemCode } from '../contracts/http-problem-code.type';

/**
 * Representa errores detectados durante
 * el procesamiento de una solicitud HTTP.
 */
export class HttpRequestError extends Error {
  /**
   * Código público del problema.
   *
   * @remarks
   * - Tipo: `HttpProblemCode`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly code: HttpProblemCode;

  /**
   * Construye un error de solicitud.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param code - Código del problema.
   */
  public constructor(code: HttpProblemCode) {
    super(code);

    this.name = 'HttpRequestError';
    this.code = code;
  }
}
