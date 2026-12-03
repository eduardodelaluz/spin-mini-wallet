import 'server-only';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import { GetOperationStatusUseCase } from '@modules/transactions/application/get-operation-status/get-operation-status.use-case';
import { HttpOperationStatusAdapter } from '@modules/transactions/infrastructure/adapters/http-operation-status.adapter';
import { HttpWalletAggregateRepository } from '@modules/transactions/infrastructure/repositories/http-wallet-aggregate.repository';

/**
 * Construye el caso de uso de consulta
 * de operaciones.
 *
 * @returns Caso de uso configurado.
 */
export function getOperationStatusUseCase(): GetOperationStatusUseCase {
  const repository = new HttpWalletAggregateRepository(getServerHttpClient());

  return new GetOperationStatusUseCase(new HttpOperationStatusAdapter(repository));
}
