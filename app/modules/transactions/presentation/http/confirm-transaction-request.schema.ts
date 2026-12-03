import Joi from 'joi';

import type { ConfirmTransactionRequest } from './contracts/confirm-transaction-request.interface';

/**
 * Valida solicitudes HTTP de transferencia.
 *
 * @remarks
 * - Tipo: `Joi.ObjectSchema<ConfirmTransactionRequest>`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura de la referencia.
 */
export const CONFIRM_TRANSACTION_REQUEST_SCHEMA: Joi.ObjectSchema<ConfirmTransactionRequest> =
  Joi.object<ConfirmTransactionRequest>({
    recipientId: Joi.string()
      .pattern(/^[a-zA-Z0-9_-]{1,128}$/)
      .required(),
    amountInCents: Joi.number().integer().min(1).max(Number.MAX_SAFE_INTEGER).required(),
  }).required();
