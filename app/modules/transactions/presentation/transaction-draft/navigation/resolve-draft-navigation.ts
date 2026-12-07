import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import type { TransactionDraftStatus } from '../types/transaction-draft-status.type';

/**
 * Determina el destino permitido para las rutas de captura y revisión.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 * No autoriza solicitudes ni modifica el store. Un resultado nulo permite
 * permanecer en la ruta solicitada. Las operaciones bloqueadas permanecen
 * en revisión; su reconciliación corresponde a la fase 8.
 *
 * @param pathname - Ruta solicitada, sin parámetros de consulta.
 * @param status - Estado vigente del borrador.
 * @returns Destino de reemplazo o null si no se requiere redirección.
 */
export function resolveDraftNavigation(
  pathname: string,
  status: TransactionDraftStatus
): string | null {
  if (pathname === APPLICATION_ROUTES.reviewTransaction && status === 'empty') {
    return APPLICATION_ROUTES.newTransaction;
  }

  if (
    pathname === APPLICATION_ROUTES.newTransaction &&
    (status === 'submitting' || status === 'uncertain')
  ) {
    return APPLICATION_ROUTES.reviewTransaction;
  }

  return null;
}
