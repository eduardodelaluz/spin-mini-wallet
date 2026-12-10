import 'server-only';

import type { Result } from '@shared/domain/result/result.type';
import type { OperationError } from '@shared/application/types/operation-error.type';
import { ApplicationError } from '@shared/application/errors/application.error';
import { normalizeOperationError } from '@shared/application/errors/normalize-operation-error';
import { success } from '@shared/domain/result/success';
import { failure } from '@shared/domain/result/failure';
import { Money } from '@shared/domain/value-objects/money.vo';
import type { TransferExecutionPort } from '../../application/ports/transfer-execution.port';
import type { ConfirmTransactionInput } from '../../application/confirm-transaction/contracts/confirm-transaction-input.interface';
import type { TransactionReceipt } from '../../application/confirm-transaction/contracts/transaction-receipt.interface';
import type { TransferExecutionDependencies } from '../contracts/transfer-execution-dependencies.interface';
import type { ConfirmationReservationDto } from '../dto/confirmation-reservation.dto';
import type { WalletAggregateDto } from '../dto/wallet-aggregate.dto';
import type { WalletUpdateDto } from '../dto/wallet-update.dto';
import { createTransactionFingerprint } from '../utilities/create-transaction-fingerprint';
import { resolveOutcomeError } from '../utilities/resolve-outcome-error';
import { buildTransferUpdate } from '../utilities/build-transfer-update';
import type { DomainError } from '@shared/domain/errors/domain.error';
import type { TransactionAmount } from '@modules/transactions/domain/value-objects/transaction-amount.vo';
import type { TransactionOutcome } from '@modules/transactions/application/confirm-transaction/types/transaction-outcome.type';
import { TransactionPolicy } from '@modules/transactions/domain/policies/transaction.policy';
import type { TransactionRecipient } from '@modules/transactions/application/confirm-transaction/contracts/transaction-recipient.interface';

/**
 * Ejecuta transferencias mediante el agregado
 * financiero almacenado en JSON Server.
 *
 * @remarks
 * Proporciona exclusión mutua dentro del proceso
 * y recuperación de operaciones confirmadas.
 *
 * No proporciona garantías ACID ni
 * bloqueo distribuido.
 */
export class HttpTransferExecutionAdapter implements TransferExecutionPort {
  /**
   * Dependencias utilizadas por el adaptador.
   *
   * @remarks
   * - Tipo: `TransferExecutionDependencies`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly dependencies: TransferExecutionDependencies;

  /**
   * Exige preparación previa de las escrituras de navegador.
   *
   * @remarks
   * Tipo: `boolean`. Acceso: privado. Mutabilidad: solo lectura.
   */
  private readonly requirePreparation: boolean;

  /**
   * Construye el adaptador de ejecución.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param dependencies - Dependencias configuradas.
   * @param requirePreparation - Exige reserva antes de ejecutar.
   */
  public constructor(dependencies: TransferExecutionDependencies, requirePreparation = false) {
    this.dependencies = dependencies;
    this.requirePreparation = requirePreparation;
  }

  /**
   * Ejecuta una transferencia bajo exclusión mutua.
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
    try {
      return await this.dependencies.lock.runExclusive(
        `wallet-owner:${input.userId}`,
        (): Promise<Result<TransactionReceipt, OperationError>> => this.executeLocked(input)
      );
    } catch (error) {
      return failure(normalizeOperationError(error));
    }
  }

  /**
   * Persiste la reserva antes de que el navegador pueda enviar el débito.
   *
   * @param input - Solicitud del titular y clave del borrador.
   * @returns Promesa que finaliza cuando el servidor verificó la reserva.
   */
  public async prepare(input: ConfirmTransactionInput): Promise<void> {
    await this.dependencies.lock.runExclusive(`wallet-owner:${input.userId}`, async () => {
      const wallet = await this.dependencies.repository.findByUserId(input.userId);
      if (!wallet) {
        throw new ApplicationError('NOT_FOUND', 'No se encontró la cartera.');
      }
      const fingerprint = createTransactionFingerprint(input);
      if (this.dependencies.idempotency.resolve(wallet, input.idempotencyKey, fingerprint)) {
        return;
      }
      const reservation = wallet.confirmationReservation;
      if (reservation) {
        this.validatePreparation(reservation, input.idempotencyKey, fingerprint);
        return;
      }
      await this.dependencies.repository.updateConfirmationReservation(wallet, {
        key: input.idempotencyKey,
        fingerprint,
        phase: 'prepared',
      });
    });
  }

  /**
   * Reconoce un comprobante y libera solo su reserva.
   *
   * @param userId - Identificador del titular autenticado.
   * @param transactionId - Identificador del comprobante reconocido.
   * @returns Promesa que finaliza al verificar el reconocimiento.
   */
  public async acknowledge(userId: string, transactionId: string): Promise<void> {
    await this.dependencies.lock.runExclusive(`wallet-owner:${userId}`, async () => {
      const wallet = await this.dependencies.repository.findByUserId(userId);
      const record = wallet?.idempotencyRecords.find(
        (item) => item.transactionId === transactionId
      );
      if (!wallet || !record) {
        throw new ApplicationError('NOT_FOUND', 'No se encontró el comprobante.');
      }
      if (wallet.confirmationReservation?.key === record.key) {
        if (wallet.confirmationReservation.fingerprint !== record.fingerprint) {
          throw new ApplicationError(
            'INVALID_RESPONSE',
            'La reserva del comprobante es inconsistente.'
          );
        }
        await this.dependencies.repository.updateConfirmationReservation(wallet, null);
      }
    });
  }

  /**
   * Verifica que la reserva existente pertenezca a la misma solicitud preparada.
   *
   * @param reservation - Reserva vigente de la cartera autenticada.
   * @param key - Clave del borrador.
   * @param fingerprint - Huella del payload.
   * @returns Sin valor de retorno.
   */
  private validatePreparation(
    reservation: ConfirmationReservationDto,
    key: string,
    fingerprint: string
  ): void {
    if (reservation.key === key && reservation.fingerprint !== fingerprint) {
      throw new ApplicationError('IDEMPOTENCY_CONFLICT', 'La clave pertenece a otra operación.');
    }
    if (reservation.key !== key || reservation.phase !== 'prepared') {
      throw new ApplicationError(
        'TRANSACTION_OUTCOME_UNKNOWN',
        'La cartera tiene una confirmación pendiente.'
      );
    }
  }

  /**
   * Ejecuta la transferencia dentro de
   * la sección crítica.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param input - Solicitud de transferencia.
   * @returns Comprobante o error de operación.
   */
  private async executeLocked(
    input: ConfirmTransactionInput
  ): Promise<Result<TransactionReceipt, OperationError>> {
    const wallet: WalletAggregateDto | null = await this.dependencies.repository.findByUserId(
      input.userId
    );

    if (!wallet) {
      return failure(new ApplicationError('NOT_FOUND', 'No se encontró la cartera.'));
    }

    const fingerprint = createTransactionFingerprint(input);
    const existing: TransactionReceipt | null = this.dependencies.idempotency.resolve(
      wallet,
      input.idempotencyKey,
      fingerprint
    );

    if (existing) {
      return success(existing);
    }

    const reservation = wallet.confirmationReservation;
    if (!reservation) {
      if (this.requirePreparation) {
        return failure(
          new ApplicationError(
            'TRANSACTION_OUTCOME_UNKNOWN',
            'La confirmación requiere una reserva vigente.'
          )
        );
      }
      return this.executeNewTransfer(input, wallet, fingerprint);
    }

    this.validatePreparation(reservation, input.idempotencyKey, fingerprint);
    return this.executeReservedTransfer(input, wallet, reservation);
  }

  /**
   * Marca el inicio de la escritura y ejecuta la reserva bajo el mutex.
   *
   * @param input - Solicitud y clave del borrador.
   * @param wallet - Cartera autenticada y validada.
   * @param reservation - Reserva preparada para el payload.
   * @returns Recibo o resultado de la operación.
   */
  private async executeReservedTransfer(
    input: ConfirmTransactionInput,
    wallet: WalletAggregateDto,
    reservation: ConfirmationReservationDto
  ): Promise<Result<TransactionReceipt, OperationError>> {
    const prepared = await this.dependencies.repository.updateConfirmationReservation(wallet, {
      ...reservation,
      phase: 'executing',
    });
    const result = await this.executeNewTransfer(input, prepared, reservation.fingerprint);
    if (!result.ok && ['INSUFFICIENT_FUNDS', 'NOT_FOUND'].includes(result.error.code)) {
      try {
        await this.dependencies.repository.updateConfirmationReservation(prepared, null);
      } catch {
        return failure(
          new ApplicationError(
            'TRANSACTION_OUTCOME_UNKNOWN',
            'No se pudo verificar la liberación de la reserva.'
          )
        );
      }
    }
    return result;
  }

  /**
   * Ejecuta una transferencia que todavía
   * no ha sido confirmada.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param input - Solicitud de transferencia.
   * @param wallet - Agregado financiero actual.
   * @param fingerprint - Huella de la solicitud.
   * @returns Comprobante o error de operación.
   */
  private async executeNewTransfer(
    input: ConfirmTransactionInput,
    wallet: WalletAggregateDto,
    fingerprint: string
  ): Promise<Result<TransactionReceipt, OperationError>> {
    const balance: Result<Money, DomainError> = Money.create(
      wallet.balanceInCents,
      wallet.currency
    );

    if (!balance.ok) {
      return failure(balance.error);
    }

    const policy = new TransactionPolicy();
    const validation: Result<TransactionAmount, DomainError> = policy.validate({
      amountInCents: input.amountInCents,
      balance: balance.value,
      recipientId: input.recipientId,
    });

    if (!validation.ok) {
      return failure(validation.error);
    }

    const recipient: TransactionRecipient | null =
      await this.dependencies.recipients.findByIdAndUserId(input.recipientId, input.userId);

    if (!recipient || recipient.id !== input.recipientId) {
      return failure(new ApplicationError('NOT_FOUND', 'No se encontró el destinatario.'));
    }

    const outcome: TransactionOutcome = await this.dependencies.outcomes.resolve();
    const outcomeError: OperationError | null = resolveOutcomeError(outcome);

    if (outcomeError) {
      return failure(outcomeError);
    }

    const update: WalletUpdateDto = buildTransferUpdate({
      wallet,
      recipient,
      amount: validation.value,
      transactionId: this.dependencies.idGenerator.generate(),
      idempotencyKey: input.idempotencyKey,
      fingerprint,
      timestamp: this.dependencies.clock.now().toISOString(),
    });

    return this.persistTransfer(input, wallet, update, fingerprint);
  }

  /**
   * Persiste la actualización financiera.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * Ante una respuesta incierta intenta recuperar
   * la operación sin ejecutar nuevamente el débito.
   *
   * @param input - Solicitud original.
   * @param wallet - Agregado anterior.
   * @param update - Actualización financiera.
   * @param fingerprint - Huella de la solicitud.
   * @returns Comprobante o error de operación.
   */
  private async persistTransfer(
    input: ConfirmTransactionInput,
    wallet: WalletAggregateDto,
    update: WalletUpdateDto,
    fingerprint: string
  ): Promise<Result<TransactionReceipt, OperationError>> {
    try {
      const updated: WalletAggregateDto = await this.dependencies.repository.update(
        wallet.id,
        update
      );

      if (updated.userId !== input.userId) {
        throw new ApplicationError('INVALID_RESPONSE', 'La cartera actualizada no corresponde.');
      }

      const receipt: TransactionReceipt | null = this.dependencies.idempotency.resolve(
        updated,
        input.idempotencyKey,
        fingerprint
      );

      if (!receipt) {
        throw new ApplicationError('INVALID_RESPONSE', 'No se encontró el comprobante generado.');
      }

      return success(receipt);
    } catch {
      return this.reconcileTransfer(input, fingerprint);
    }
  }

  /**
   * Intenta recuperar una operación cuya
   * respuesta de escritura fue incierta.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * No ejecuta solicitudes de escritura.
   *
   * @param input - Solicitud original.
   * @param fingerprint - Huella de la solicitud.
   * @returns Comprobante recuperado o error incierto.
   */
  private async reconcileTransfer(
    input: ConfirmTransactionInput,
    fingerprint: string
  ): Promise<Result<TransactionReceipt, OperationError>> {
    try {
      const wallet: WalletAggregateDto | null = await this.dependencies.repository.findByUserId(
        input.userId
      );

      if (
        wallet &&
        (!this.requirePreparation ||
          (wallet.confirmationReservation?.key === input.idempotencyKey &&
            wallet.confirmationReservation.phase === 'executing' &&
            wallet.confirmationReservation.fingerprint === fingerprint))
      ) {
        const receipt: TransactionReceipt | null = this.dependencies.idempotency.resolve(
          wallet,
          input.idempotencyKey,
          fingerprint
        );

        if (receipt) {
          return success(receipt);
        }
      }
    } catch {
      // No fue posible determinar el resultado.
    }

    return failure(
      new ApplicationError(
        'TRANSACTION_OUTCOME_UNKNOWN',
        'No fue posible verificar el resultado de la transferencia.',
        false
      )
    );
  }
}
