import type { WalletAggregateDto } from '@modules/transactions/infrastructure/dto/wallet-aggregate.dto';

/**
 * Construye un agregado financiero independiente
 * para cada prueba automatizada.
 *
 * @returns Agregado financiero de prueba.
 */
export function createWalletAggregateFixture(): WalletAggregateDto {
  return {
    id: 'wallet-001',
    userId: 'user-001',
    balanceInCents: 500000,
    currency: 'MXN',
    version: 1,
    transactions: [],
    idempotencyRecords: [],
  };
}
