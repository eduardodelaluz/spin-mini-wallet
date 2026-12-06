/**
 * Representa una operación inválida sobre
 * el borrador de transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Se utiliza para identificar errores de estado
 * y uso incorrecto de las operaciones del store.
 */
export class TransactionDraftError extends Error {
  /**
   * Construye un error relacionado con el borrador.
   *
   * @param message - Descripción del error.
   */
  public constructor(message: string) {
    super(message);

    this.name = 'TransactionDraftError';
  }
}
