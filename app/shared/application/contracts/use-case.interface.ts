/**
 * Define el contrato general de un caso de uso.
 *
 * @remarks
 * Establece una forma consistente de ejecutar
 * operaciones de aplicación sin depender de
 * frameworks ni mecanismos de transporte.
 *
 * @typeParam TInput - Datos requeridos para ejecutar
 * la operación.
 *
 * @typeParam TOutput - Resultado de la operación.
 */
export interface UseCase<TInput, TOutput> {
  /**
   * Ejecuta la operación de aplicación.
   *
   * @remarks
   * - Acceso: público por contrato.
   * - Tipo de retorno: `Promise<TOutput>`.
   *
   * @param input - Datos de entrada de tipo `TInput`.
   *
   * @returns Promesa con el resultado de la operación.
   */
  execute(input: TInput): Promise<TOutput>;
}
