/**
 * Define un mecanismo de generación
 * de identificadores únicos.
 */
export interface IdGenerator {
  /**
   * Genera un identificador.
   *
   * @returns Identificador generado.
   */
  generate(): string;
}
