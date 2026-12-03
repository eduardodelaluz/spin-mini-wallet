import 'server-only';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import { WalletMapper } from '@modules/wallet/infrastructure/mappers/wallet.mapper';
import { HttpWalletRepository } from '@modules/wallet/infrastructure/repositories/http-wallet.repository';
import { GetRecentTransactionsUseCase } from '@modules/transactions/application/get-recent-transactions/get-recent-transactions.use-case';
import { TransactionMapper } from '@modules/transactions/infrastructure/mappers/transaction.mapper';
import { HttpTransactionRepository } from '@modules/transactions/infrastructure/repositories/http-transaction.repository';
import { WalletOwnershipAdapter } from '@modules/transactions/infrastructure/adapters/wallet-ownership.adapter';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';

/**
 * Construye el caso de uso de consulta
 * de movimientos recientes.
 *
 * @returns Caso de uso configurado.
 */
export function getRecentTransactionsUseCase(): GetRecentTransactionsUseCase {
  const client: HttpClient = getServerHttpClient();
  const walletRepository = new HttpWalletRepository(client, new WalletMapper());

  return new GetRecentTransactionsUseCase(
    new HttpTransactionRepository(client, new TransactionMapper()),
    new WalletOwnershipAdapter(walletRepository)
  );
}
