import type { WalletAggregateDto } from './wallet-aggregate.dto';

/**
 * Define los atributos que pueden modificarse
 * durante una transferencia.
 *
 * @remarks
 * Excluye el identificador, propietario y moneda.
 *
 * Todos los atributos son de solo lectura
 * y públicos por contrato.
 */
export type WalletUpdateDto = Readonly<
  Pick<
    WalletAggregateDto,
    'balanceInCents' | 'version' | 'transactions' | 'idempotencyRecords' | 'confirmationReservation'
  >
>;
