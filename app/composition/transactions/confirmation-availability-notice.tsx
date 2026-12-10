import Link from 'next/link';
import type { ReactElement } from 'react';

import { Alert } from '@shared/presentation/design-system/components/alert/alert';
import type { getConfirmationAvailability } from './get-confirmation-availability';

/**
 * Explica por qué la cartera no puede iniciar una confirmación.
 *
 * @param props - Estado autoritativo leído del agregado autenticado.
 * @returns Mensaje de recuperación o enlace al comprobante confirmado.
 */
export function ConfirmationAvailabilityNotice({
  availability,
}: {
  /** Evidencia reciente de la cartera.
   * @remarks Tipo: `Awaited<ReturnType<typeof getConfirmationAvailability>>`.
   * Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly availability: Awaited<ReturnType<typeof getConfirmationAvailability>>;
}): ReactElement | null {
  if (availability.status === 'available') return null;
  if (availability.status === 'confirmed') {
    return (
      <Alert
        title="Transferencia confirmada"
        variant="info"
        action={
          <Link href={`/transactions/receipt/${encodeURIComponent(availability.transactionId)}`}>
            Ver comprobante
          </Link>
        }
      >
        Reconoce el comprobante para volver a transferir.
      </Alert>
    );
  }
  return availability.status === 'pending' ? (
    <Alert title="Transferencia en procesamiento" variant="warning">
      La cartera permanece bloqueada mientras el resultado está pendiente de verificación.
    </Alert>
  ) : (
    <Alert title="Confirmación no disponible" variant="warning">
      No fue posible verificar que la cartera esté disponible para transferir.
    </Alert>
  );
}
