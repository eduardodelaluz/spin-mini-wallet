import 'server-only';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import { GetWalletUseCase } from '@modules/wallet/application/get-wallet/get-wallet.use-case';
import { WalletMapper } from '@modules/wallet/infrastructure/mappers/wallet.mapper';
import { HttpWalletRepository } from '@modules/wallet/infrastructure/repositories/http-wallet.repository';

/**
 * Construye el caso de uso de consulta de saldo.
 *
 * @returns Caso de uso configurado.
 */
export function getWalletUseCase(): GetWalletUseCase {
  return new GetWalletUseCase(new HttpWalletRepository(getServerHttpClient(), new WalletMapper()));
}
