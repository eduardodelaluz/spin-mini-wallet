import type { OperationStatus } from '../get-operation-status/contracts/operation-status.type';
import type { GetOperationStatusInput } from '../get-operation-status/contracts/get-operation-status-input.interface';

/**
 * Define un mecanismo de consulta
 * del estado de una operación.
 */
export interface OperationStatusPort {
  /**
   * Consulta una operación sin modificar información.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @param input - Datos de la operación.
   * @returns Estado verificable.
   */
  find(input: GetOperationStatusInput): Promise<OperationStatus>;
}
