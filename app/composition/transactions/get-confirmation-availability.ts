import 'server-only';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import { HttpWalletAggregateRepository } from '@modules/transactions/infrastructure/repositories/http-wallet-aggregate.repository';

/**
 * Identifica si el flujo puede preparar otra confirmación.
 */
type ConfirmationAvailability =
  | {
      /** Estado sin comprobante disponible.
       * @remarks Tipo: `'available' | 'pending' | 'unavailable'`.
       * Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly status: 'available' | 'pending' | 'unavailable';
    }
  | {
      /** Estado de una confirmación ya comprobada.
       * @remarks Tipo: `'confirmed'`. Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly status: 'confirmed';
      /** Comprobante asociado a la reserva vigente.
       * @remarks Tipo: `string`. Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly transactionId: string;
    };

/**
 * Identifica una reserva persistida sin recuperar información de otras carteras.
 *
 * @param userId - Identificador obtenido de la sesión.
 * @returns Disponibilidad y comprobante pendiente de reconocer, si existe.
 */
export async function getConfirmationAvailability(
  userId: string
): Promise<ConfirmationAvailability> {
  try {
    const repository = new HttpWalletAggregateRepository(getServerHttpClient());
    const wallet = await repository.findByUserId(userId);
    if (!wallet) return { status: 'unavailable' };
    if (!wallet.confirmationReservation) return { status: 'available' };
    const key = wallet.confirmationReservation.key;
    const record = wallet.idempotencyRecords.find((item) => item.key === key);
    return record
      ? { status: 'confirmed', transactionId: record.transactionId }
      : { status: 'pending' };
  } catch {
    return { status: 'unavailable' };
  }
}
