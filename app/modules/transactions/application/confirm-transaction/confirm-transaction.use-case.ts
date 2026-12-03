import type { UseCase } from '@shared/application/contracts/use-case.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { OperationError } from '@shared/application/types/operation-error.type';
import { failure } from '@shared/domain/result/failure';
import { ApplicationError } from '@shared/application/errors/application.error';
import { DomainError } from '@shared/domain/errors/domain.error';
import { normalizeOperationError } from '@shared/application/errors/normalize-operation-error';
import { isValidResourceId } from '@shared/application/validation/is-valid-resource-id';
import { TransactionAmount } from '../../domain/value-objects/transaction-amount.vo';
import type { TransferExecutionPort } from '../ports/transfer-execution.port';
import type { ConfirmTransactionInput } from './contracts/confirm-transaction-input.interface';
import type { TransactionReceipt } from './contracts/transaction-receipt.interface';
import { isValidIdempotencyKey } from './is-valid-idempotency-key';

/**
 * Orquesta la confirmación de una transferencia.
 *
 * @remarks
 * No depende de Axios, Joi, Next.js
 * ni de mecanismos concretos de persistencia.
 */
export class ConfirmTransactionUseCase implements UseCase<
  ConfirmTransactionInput,
  Result<TransactionReceipt, OperationError>
> {
  /**
   * Puerto de ejecución financiera.
   *
   * @remarks
   * - Tipo: `TransferExecutionPort`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly execution: TransferExecutionPort;

  /**
   * Construye el caso de uso.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param execution - Ejecutor de transferencias.
   */
  public constructor(execution: TransferExecutionPort) {
    this.execution = execution;
  }

  /**
   * Valida y ejecuta una transferencia.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param input - Solicitud de transferencia.
   * @returns Comprobante o error de operación.
   */
  public async execute(
    input: ConfirmTransactionInput
  ): Promise<Result<TransactionReceipt, OperationError>> {
    const validationError: OperationError | null = this.validateInput(input);

    if (validationError) {
      return failure(validationError);
    }

    try {
      return await this.execution.execute(input);
    } catch (error) {
      return failure(normalizeOperationError(error));
    }
  }

  /**
   * Valida los atributos básicos de la solicitud.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param input - Solicitud recibida.
   * @returns Error de validación o null.
   */
  private validateInput(input: ConfirmTransactionInput): OperationError | null {
    if (!isValidResourceId(input.userId)) {
      return new ApplicationError('UNAUTHORIZED', 'La sesión no es válida.');
    }

    if (!input.recipientId.trim()) {
      return new DomainError('RECIPIENT_REQUIRED', 'Selecciona un destinatario.');
    }

    if (!isValidResourceId(input.recipientId)) {
      return new ApplicationError('INVALID_INPUT', 'El destinatario no es válido.');
    }

    if (!isValidIdempotencyKey(input.idempotencyKey)) {
      return new ApplicationError('INVALID_INPUT', 'La clave de operación no es válida.');
    }

    const amount: Result<TransactionAmount, DomainError> = TransactionAmount.create(
      input.amountInCents
    );

    return amount.ok ? null : amount.error;
  }
}
