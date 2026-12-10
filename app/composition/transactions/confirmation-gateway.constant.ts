import type { TransactionConfirmationGateway } from '@modules/transactions/application/ports/transaction-confirmation-gateway.port';
import { createHttpTransactionConfirmationGateway } from '@modules/transactions/infrastructure/http/browser/http-transaction-confirmation.gateway';
import { getBrowserHttpClient } from '@composition/http/get-browser-http-client';

/**
 * Proyecta el cliente del navegador sin inicializarlo durante el renderizado servidor.
 *
 * @remarks
 * Tipo: `TransactionConfirmationGateway`. Acceso: público. Mutabilidad: referencia constante.
 */
export const CONFIRMATION_GATEWAY: TransactionConfirmationGateway = {
  confirm: (input) =>
    createHttpTransactionConfirmationGateway(getBrowserHttpClient()).confirm(input),
  isCurrentSession: (sessionId) =>
    createHttpTransactionConfirmationGateway(getBrowserHttpClient()).isCurrentSession(sessionId),
  acknowledge: (id, sessionId) =>
    createHttpTransactionConfirmationGateway(getBrowserHttpClient()).acknowledge(id, sessionId),
};
