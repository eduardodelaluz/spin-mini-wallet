import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { ApplicationError } from '@shared/application/errors/application.error';
import { HttpError } from '@shared/infrastructure/http/errors/http-error';
import { mapHttpError } from '@shared/infrastructure/http/errors/map-http-error';
import { validateDto } from '@shared/infrastructure/validation/validate-dto';
import type { TransactionRepository } from '@modules/transactions/application/ports/transaction-repository.port';
import type { Transaction } from '@modules/transactions/domain/entities/transaction.entity';
import type { TransactionDto } from '../dto/transaction.dto';
import type { TransactionMapper } from '../mappers/transaction.mapper';
import { WALLET_TRANSACTIONS_SCHEMA } from '../schemas/wallet-transactions.schema';
import type { HttpResponse } from '@shared/application/ports/http/http-response.interface';
import type { WalletTransactionsDto } from '@modules/transactions/infrastructure/dto/wallet-transactions.dto';
import type { TransactionReceipt } from '@modules/transactions/application/confirm-transaction/contracts/transaction-receipt.interface';

/**
 * Recupera movimientos desde el agregado
 * financiero almacenado en JSON Server.
 */
export class HttpTransactionRepository implements TransactionRepository {
  /**
   * Puerto de comunicación HTTP.
   *
   * @remarks
   * - Tipo: `HttpClient`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly httpClient: HttpClient;

  /**
   * Transformador de movimientos.
   *
   * @remarks
   * - Tipo: `TransactionMapper`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly mapper: TransactionMapper;

  /**
   * Construye el repositorio.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param httpClient - Cliente HTTP.
   * @param mapper - Transformador de movimientos.
   */
  public constructor(httpClient: HttpClient, mapper: TransactionMapper) {
    this.httpClient = httpClient;
    this.mapper = mapper;
  }

  /**
   * Recupera los movimientos más recientes.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param walletId - Identificador de la cartera.
   * @param limit - Número máximo de movimientos.
   * @returns Movimientos ordenados.
   */
  public async findRecent(walletId: string, limit: number): Promise<ReadonlyArray<Transaction>> {
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
      throw new ApplicationError('INVALID_INPUT', 'El límite de movimientos no es válido.');
    }

    const transactions: readonly TransactionDto[] = await this.findTransactions(walletId);

    return [...transactions]
      .sort(
        (first: TransactionDto, second: TransactionDto): number =>
          Date.parse(second.createdAt) - Date.parse(first.createdAt) ||
          second.id.localeCompare(first.id)
      )
      .slice(0, limit)
      .map((dto: TransactionDto): Transaction => this.mapper.map(dto));
  }

  /**
   * Recupera una transacción de la cartera.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param id - Identificador de la transacción.
   * @param walletId - Identificador de la cartera.
   * @returns Transacción encontrada o null.
   */
  public async findByIdAndWalletId(id: string, walletId: string): Promise<Transaction | null> {
    const transactions: readonly TransactionDto[] = await this.findTransactions(walletId);
    const transaction: TransactionDto | undefined = transactions.find(
      (item: TransactionDto): boolean => item.id === id
    );

    return transaction ? this.mapper.map(transaction) : null;
  }

  /**
   * Recupera y valida los movimientos persistidos.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param walletId - Identificador de la cartera.
   * @returns Movimientos validados.
   */
  private async findTransactions(walletId: string): Promise<ReadonlyArray<TransactionDto>> {
    try {
      const response: HttpResponse<unknown> = await this.httpClient.get<unknown>(
        `/wallets/${walletId}`
      );
      const wallet: WalletTransactionsDto = validateDto(WALLET_TRANSACTIONS_SCHEMA, response.data);

      this.validateOwnership(walletId, wallet.id, wallet.transactions);

      return wallet.transactions;
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) {
        throw new ApplicationError('NOT_FOUND', 'No se encontró la cartera.');
      }

      throw mapHttpError(error);
    }
  }

  /**
   * Verifica la consistencia de los movimientos.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param expectedId - Cartera solicitada.
   * @param actualId - Cartera recibida.
   * @param transactions - Movimientos recibidos.
   * @returns No devuelve contenido.
   */
  private validateOwnership(
    expectedId: string,
    actualId: string,
    transactions: ReadonlyArray<TransactionDto>
  ): void {
    const ids = new Set(transactions.map((item: TransactionDto): string => item.id));

    if (
      expectedId !== actualId ||
      ids.size !== transactions.length ||
      transactions.some((item: TransactionDto): boolean => item.walletId !== expectedId)
    ) {
      throw new ApplicationError(
        'INVALID_RESPONSE',
        'Los movimientos recibidos son inconsistentes.'
      );
    }
  }

  /**
   * Recupera el comprobante de una transacción confirmada.
   *
   * @remarks
   * - Acceso: público (`public`).
   *
   * Reutiliza el mecanismo existente de recuperación
   * y validación de transacciones persistidas.
   *
   * No reconstruye el comprobante desde la entidad
   * de dominio, debido a que esta no contiene todos
   * los datos históricos requeridos.
   *
   * @param id - Identificador de la transacción.
   * @param walletId - Identificador de la cartera autorizada.
   * @returns Comprobante encontrado o `null`.
   */
  public async findReceiptByIdAndWalletId(
    id: string,
    walletId: string
  ): Promise<TransactionReceipt | null> {
    const transactions: readonly TransactionDto[] = await this.findTransactions(walletId);
    const transaction: TransactionDto | undefined = transactions.find(
      (item: TransactionDto): boolean => item.id === id
    );

    if (
      !transaction ||
      transaction.walletId !== walletId ||
      transaction.status !== 'confirmed' ||
      !transaction.confirmedAt
    ) {
      return null;
    }

    return Object.freeze({
      transactionId: transaction.id,
      recipientName: transaction.recipientName,
      amountInCents: transaction.amountInCents,
      currency: transaction.currency,
      confirmedAt: transaction.confirmedAt,
      status: 'confirmed',
    });
  }
}
