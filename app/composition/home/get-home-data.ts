import 'server-only';

import { getUserUseCase } from '@composition/use-cases/get-user-use-case';
import { getWalletUseCase } from '@composition/use-cases/get-wallet-use-case';
import { getRecentTransactionsUseCase } from '@composition/use-cases/get-recent-transactions-use-case';
import { RECENT_MOVEMENTS_LIMIT } from '@modules/wallet/presentation/home/constants/recent-movements-limit.constant';
import type { HomeViewModel } from '@modules/wallet/presentation/home/contracts/home-view-model.interface';
import { mapWalletSummary } from '@modules/wallet/presentation/home/mappers/map-wallet-summary';
import { mapMovement } from '@modules/wallet/presentation/home/mappers/map-movement';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { Result } from '@shared/domain/result/result.type';
import { success } from '@shared/domain/result/success';

/**
 * Recupera la información requerida por Home.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Reutiliza los casos de uso existentes y ejecuta
 * las consultas independientes en paralelo.
 *
 * El identificador debe proceder exclusivamente
 * de una sesión previamente validada.
 *
 * Los errores de Wallet y movimientos se representan
 * de manera independiente.
 *
 * @param userId - Identificador autenticado.
 * @returns Resultado de la composición de Home.
 */
export async function getHomeData(userId: string): Promise<Result<HomeViewModel, OperationError>> {
  const [userResult, walletResult, movementsResult] = await Promise.all([
    getUserUseCase().execute(userId),
    getWalletUseCase().execute(userId),
    getRecentTransactionsUseCase().execute({
      userId,
      limit: RECENT_MOVEMENTS_LIMIT,
    }),
  ]);

  if (!userResult.ok) {
    return userResult;
  }

  return success({
    userName: userResult.value.name,
    wallet: walletResult.ok
      ? {
          status: 'success',
          data: mapWalletSummary(walletResult.value),
        }
      : {
          status: 'error',
        },
    movements: movementsResult.ok
      ? {
          status: 'success',
          data: movementsResult.value.map(mapMovement),
        }
      : {
          status: 'error',
        },
  });
}
