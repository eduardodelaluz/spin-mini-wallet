import type { DomainErrorCode } from './domain-error-code.type';

/**
 * Representa el incumplimiento de una regla de negocio.
 *
 * @remarks
 * Extiende la clase nativa Error para conservar
 * información útil durante el diagnóstico.
 *
 * Los errores esperados se devolverán mediante
 * Result Pattern y no necesariamente serán lanzados.
 */
export class DomainError extends Error {
  /**
   * Código estable que identifica el error.
   *
   * @remarks
   * - Tipo: `DomainErrorCode`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly code: DomainErrorCode;

  /**
   * Construye un error de dominio.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param code - Código del error.
   * @param message - Descripción del error de tipo
   * `string`, redactada en español.
   */
  public constructor(code: DomainErrorCode, message: string) {
    super(message);

    this.name = 'DomainError';
    this.code = code;
  }
}
