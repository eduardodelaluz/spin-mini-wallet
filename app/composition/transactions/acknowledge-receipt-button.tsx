'use client';

import { useMutation } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { Button } from '@shared/presentation/design-system/components/button/button';
import { Alert } from '@shared/presentation/design-system/components/alert/alert';
import { replaceBrowserLocation } from '@shared/presentation/utilities/replace-browser-location';
import { CONFIRMATION_GATEWAY } from './confirmation-gateway.constant';

/**
 * Reconoce explícitamente un comprobante verificado por el servidor.
 *
 * @param props - Comprobante y sesión que renderizó la página.
 * @returns Acción de reconocimiento y mensaje de recuperación.
 */
export function AcknowledgeReceiptButton({
  transactionId,
  sessionId,
}: {
  /** Comprobante reconocido.
   * @remarks Tipo: `string`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly transactionId: string;
  /** Sesión que autorizó el comprobante.
   * @remarks Tipo: `string`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly sessionId: string;
}): ReactElement {
  const acknowledgment = useMutation({
    mutationFn: () => CONFIRMATION_GATEWAY.acknowledge(transactionId, sessionId),
    retry: false,
    networkMode: 'always',
  });

  return (
    <>
      <Button
        loading={acknowledgment.isPending}
        onClick={() =>
          acknowledgment.mutate(undefined, {
            onSuccess: () => replaceBrowserLocation(APPLICATION_ROUTES.home),
          })
        }
      >
        Reconocer y volver a Inicio
      </Button>
      {acknowledgment.isError && (
        <Alert title="Reconocimiento pendiente" variant="warning">
          Recarga el comprobante para revisar si puedes volver a transferir.
        </Alert>
      )}
    </>
  );
}
