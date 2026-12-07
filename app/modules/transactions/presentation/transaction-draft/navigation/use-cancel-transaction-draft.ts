'use client';

import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { replaceBrowserLocation } from '@shared/presentation/utilities/replace-browser-location';
import { useTransactionDraftContext } from '../hooks/use-transaction-draft-store';

/**
 * Coordina la cancelación de captura y revisión con el guard.
 * @remarks
 * Acceso: público mediante exportación del módulo.
 * Establece la intención antes de limpiar el borrador y reemplaza el documento.
 * @returns Acción que indica si pudo iniciar la salida hacia Inicio.
 */
export function useCancelTransactionDraft(): () => boolean {
  const store = useTransactionDraftContext();

  /**
   * Descarta un borrador editable y sale sin dejar un formulario en el historial.
   * @returns Verdadero si solicitó la salida; falso si se bloqueó o falló.
   */
  return function cancelDraft(): boolean {
    const current = store.getState();
    if (current.isLeaving || current.status === 'submitting' || current.status === 'uncertain') {
      return false;
    }

    store.setState({ isLeaving: true });
    try {
      store.getState().clearDraft();
      replaceBrowserLocation(APPLICATION_ROUTES.home);
      return true;
    } catch {
      store.setState(current, true);
      return false;
    }
  };
}
