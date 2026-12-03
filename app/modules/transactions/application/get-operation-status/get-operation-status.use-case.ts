import type { UseCase } from '@shared/application/contracts/use-case.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { OperationError } from '@shared/application/types/operation-error.type';
import { ApplicationError } from '@shared/application/errors/application.error';
import { success } from '@shared/domain/result/success';
import { failure } from '@shared/domain/result/failure';
import { normalizeOperationError } from '@shared/application/errors/normalize-operation-error';
import { isValidResourceId } from '@shared/application/validation/is-valid-resource-id';
import { isValidIdempotencyKey } from '../confirm-transaction/is-valid-idempotency-key';
import type { OperationStatusPort } from '../ports/operation-status.port';
import type { GetOperationStatusInput } from './contracts/get-operation-status-input.interface';
import type { OperationStatus } from './contracts/operation-status.type';

/**
 * Consulta el estado de una transferencia
 * sin realizar operaciones de escritura.
 */
export class GetOperationStatusUseCase implements UseCase<
  GetOperationStatusInput,
  Result<OperationStatus, OperationError>
> {
  /**
   * Puerto de consulta de operaciones.
   *
   * @remarks
   * - Tipo: `OperationStatusPort`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly operations: OperationStatusPort;

  /**
   * Construye el caso de uso.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param operations - Puerto de consulta.
   */
  public constructor(operations: OperationStatusPort) {
    this.operations = operations;
  }

  /**
   * Recupera el estado de una operación.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param input - Datos de consulta.
   * @returns Estado o error de aplicación.
   */
  public async execute(
    input: GetOperationStatusInput
  ): Promise<Result<OperationStatus, OperationError>> {
    if (!isValidResourceId(input.userId) || !isValidIdempotencyKey(input.idempotencyKey)) {
      return failure(new ApplicationError('INVALID_INPUT', 'La consulta no es válida.'));
    }

    try {
      return success(await this.operations.find(input));
    } catch (error) {
      return failure(normalizeOperationError(error));
    }
  }
}
