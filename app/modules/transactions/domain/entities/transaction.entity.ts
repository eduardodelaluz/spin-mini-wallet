import type { TransactionProps } from '../contracts/transaction-props.interface';
import type { TransactionStatus } from '../types/transaction-status.type';
import type { TransactionAmount } from '../value-objects/transaction-amount.vo';
import type { Result } from '@shared/domain/result/result.type';
import { DomainError } from '@shared/domain/errors/domain.error';
import { failure } from '@shared/domain/result/failure';
import { success } from '@shared/domain/result/success';

/**
 * Representa una operación financiera y protege
 * las transiciones entre sus estados.
 */
export class Transaction {
  /**
   * Identificador único de la transacción.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly id: string;

  /**
   * Identificador de la cartera de origen.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly walletId: string;

  /**
   * Identificador del destinatario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly recipientId: string;

  /**
   * Monto de la operación.
   *
   * @remarks
   * - Tipo: `TransactionAmount`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly amount: TransactionAmount;

  /**
   * Estado actual de la operación.
   *
   * @remarks
   * - Tipo: `TransactionStatus`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly status: TransactionStatus;

  /**
   * Fecha de creación en formato ISO 8601 UTC.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly createdAt: string;

  /**
   * Construye una transacción previamente validada.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param props - Propiedades de la transacción.
   */
  private constructor(props: TransactionProps) {
    this.id = props.id;
    this.walletId = props.walletId;
    this.recipientId = props.recipientId;
    this.amount = props.amount;
    this.status = props.status;
    this.createdAt = props.createdAt;

    Object.freeze(this);
  }

  /**
   * Crea una transacción pendiente.
   *
   * @remarks
   * Acceso: público y estático (`public static`).
   *
   * No permite que el consumidor establezca
   * directamente un estado confirmado.
   *
   * @param props - Datos de la operación sin estado.
   *
   * @returns Transacción pendiente o error de dominio.
   */
  public static create(props: Omit<TransactionProps, 'status'>): Result<Transaction, DomainError> {
    if (!props.recipientId.trim()) {
      return failure(new DomainError('RECIPIENT_REQUIRED', 'Debes seleccionar un destinatario.'));
    }

    if (!props.id.trim() || !props.walletId.trim()) {
      return failure(
        new DomainError('INVALID_TRANSACTION', 'La información de la operación está incompleta.')
      );
    }

    const timestamp = Date.parse(props.createdAt);

    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== props.createdAt) {
      return failure(
        new DomainError('INVALID_TRANSACTION', 'La fecha de la operación no es válida.')
      );
    }

    return success(
      new Transaction({
        ...props,
        id: props.id.trim(),
        walletId: props.walletId.trim(),
        recipientId: props.recipientId.trim(),
        status: 'pending',
      })
    );
  }

  /**
   * Confirma una operación pendiente.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * Este método no realiza por sí mismo el cargo
   * ni la persistencia de la operación.
   *
   * @returns Transacción confirmada o error de dominio.
   */
  public confirm(): Result<Transaction, DomainError> {
    return this.transitionTo('confirmed');
  }

  /**
   * Rechaza definitivamente una operación pendiente.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @returns Transacción rechazada o error de dominio.
   */
  public reject(): Result<Transaction, DomainError> {
    return this.transitionTo('rejected');
  }

  /**
   * Reconstruye una transacción previamente persistida.
   *
   * @remarks
   * Acceso: público (`public`).
   * Modificador adicional: estático (`static`).
   *
   * Conserva el estado almacenado sin ejecutar
   * nuevamente una operación financiera.
   *
   * @param props - Información persistida.
   * @returns Transacción reconstruida o error.
   */
  public static rehydrate(props: TransactionProps): Result<Transaction, DomainError> {
    const validStatuses: readonly TransactionStatus[] = ['pending', 'confirmed', 'rejected'];

    if (!validStatuses.includes(props.status)) {
      return failure(
        new DomainError('INVALID_TRANSACTION_STATE', 'El estado de la transacción no es válido.')
      );
    }

    const result: Result<Transaction, DomainError> = Transaction.create({
      id: props.id,
      walletId: props.walletId,
      recipientId: props.recipientId,
      amount: props.amount,
      createdAt: props.createdAt,
    });

    if (!result.ok) {
      return result;
    }

    const transaction: Transaction = result.value;

    return success(
      new Transaction({
        id: transaction.id,
        walletId: transaction.walletId,
        recipientId: transaction.recipientId,
        amount: transaction.amount,
        createdAt: transaction.createdAt,
        status: props.status,
      })
    );
  }

  /**
   * Genera una transición válida de estado.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param status - Estado terminal de destino.
   *
   * @returns Nueva transacción o error de dominio.
   */
  private transitionTo(
    status: Exclude<TransactionStatus, 'pending'>
  ): Result<Transaction, DomainError> {
    if (this.status !== 'pending') {
      return failure(
        new DomainError(
          'INVALID_TRANSACTION_STATE',
          'La transacción ya tiene un estado definitivo.'
        )
      );
    }

    return success(
      new Transaction({
        id: this.id,
        walletId: this.walletId,
        recipientId: this.recipientId,
        amount: this.amount,
        status,
        createdAt: this.createdAt,
      })
    );
  }
}
