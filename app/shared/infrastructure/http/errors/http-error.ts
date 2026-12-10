import type { HttpErrorCode } from './http-error-code.type';

/**
 * Representa un error normalizado
 * de comunicación HTTP.
 *
 * @remarks
 * Evita propagar detalles internos de Axios,
 * configuraciones privadas o cuerpos sensibles.
 */
export class HttpError extends Error {
  /**
   * Código normalizado del error.
   *
   * @remarks
   * - Tipo: `HttpErrorCode`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly code: HttpErrorCode;

  /**
   * Código de estado HTTP, cuando existe.
   *
   * @remarks
   * - Tipo: `number | null`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly status: number | null;

  /**
   * Identificador de correlación.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly correlationId: string;

  /**
   * Tiempo de espera indicado por el servicio.
   *
   * @remarks
   * - Tipo: `number | null`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   *
   * Se expresa en milisegundos.
   */
  public readonly retryAfterMs: number | null;

  /**
   * Código de Problem Details verificado.
   *
   * @remarks
   * Tipo: `string | null`. Acceso: público. Mutabilidad: solo lectura.
   */
  public readonly problemCode: string | null;

  /**
   * Construye un error HTTP normalizado.
   *
   * @param code - Código interno.
   * @param message - Mensaje seguro.
   * @param correlationId - Identificador de seguimiento.
   * @param status - Estado HTTP recibido.
   * @param retryAfterMs - Espera sugerida por el servicio.
   * @param problemCode - Código público validado de la respuesta.
   */
  public constructor(
    code: HttpErrorCode,
    message: string,
    correlationId: string,
    status: number | null = null,
    retryAfterMs: number | null = null,
    problemCode: string | null = null
  ) {
    super(message);

    this.name = 'HttpError';
    this.code = code;
    this.status = status;
    this.correlationId = correlationId;
    this.retryAfterMs = retryAfterMs;
    this.problemCode = problemCode;
  }
}
