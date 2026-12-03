/**
 * Registra carteras con operaciones inciertas.
 *
 * @remarks
 * Su alcance está limitado a una instancia
 * del proceso Node.js.
 */
export class InMemoryUncertainOperations {
  /**
   * Operaciones pendientes de verificar.
   *
   * @remarks
   * - Tipo: `Map<string, string>`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura de la referencia.
   */
  private readonly operations: Map<string, string> = new Map();

  /**
   * Registra una operación incierta.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param userId - Identificador del propietario.
   * @param key - Clave de la operación.
   * @returns No devuelve contenido.
   */
  public register(userId: string, key: string): void {
    this.operations.set(userId, key);
  }

  /**
   * Recupera la operación pendiente.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param userId - Identificador del propietario.
   * @returns Clave pendiente o null.
   */
  public find(userId: string): string | null {
    return this.operations.get(userId) ?? null;
  }

  /**
   * Elimina una operación verificada.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param userId - Identificador del propietario.
   * @param key - Clave que fue verificada.
   * @returns No devuelve contenido.
   */
  public resolve(userId: string, key: string): void {
    if (this.operations.get(userId) === key) {
      this.operations.delete(userId);
    }
  }
}
