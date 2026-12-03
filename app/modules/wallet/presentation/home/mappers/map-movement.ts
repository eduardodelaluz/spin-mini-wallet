import type { Transaction } from '@modules/transactions/domain/entities/transaction.entity';
import type { MovementViewModel } from '../contracts/movement-view-model.interface';
import type { Money } from '@shared/domain/value-objects/money.vo';

/**
 * Transforma una transacción en un movimiento
 * apto para su presentación.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * No expone identificadores de Wallet ni
 * información interna del destinatario.
 *
 * Los importes permanecen expresados en centavos.
 *
 * @param transaction - Transacción del dominio.
 * @returns Modelo serializable del movimiento.
 */
export function mapMovement(transaction: Transaction): MovementViewModel {
  const money: Money = transaction.amount.toMoney();

  return {
    id: transaction.id,
    description: 'Transferencia enviada',
    amountInCents: money.cents,
    currency: money.currency,
    createdAt: transaction.createdAt,
    status: transaction.status,
  };
}
