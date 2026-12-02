import type { ApplicationErrorCode } from './application-error-code.type';

/**
 * Representa un problema ocurrido durante la
 * ejecución de una operación de aplicación.
 *
 * @remarks
 * No contiene dependencias de HTTP ni del navegador.
 */
export class ApplicationError extends Error {
  /**
   * Código que identifica el problema.
   *
   * @remarks
   * - Tipo: `ApplicationErrorCode`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly code: ApplicationErrorCode;

  /**
   * Indica si puede intentarse nuevamente la operación.
   *
   * @remarks
   * - Tipo: `boolean`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   *
   * Un valor verdadero no garantiza que sea seguro
   * repetir una operación sin idempotencia.
   */
  public readonly retryable: boolean;

  /**
   * Construye un error de aplicación.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param code - Código del error.
   * @param message - Descripción de tipo `string`.
   * @param retryable - Indicador de reintento.
   */
  public constructor(code: ApplicationErrorCode, message: string, retryable = false) {
    super(message);

    this.name = 'ApplicationError';
    this.code = code;
    this.retryable = retryable;
  }
}
