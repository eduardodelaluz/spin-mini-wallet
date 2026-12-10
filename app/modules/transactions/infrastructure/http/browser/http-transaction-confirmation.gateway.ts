import Joi from 'joi';

import type { ApiResponse } from '@shared/presentation/http/contracts/api-response.interface';

import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import type {
  BrowserConfirmationInput,
  BrowserConfirmationResult,
  TransactionConfirmationGateway,
} from '../../../application/ports/transaction-confirmation-gateway.port';
import type { TransactionReceipt } from '../../../application/confirm-transaction/contracts/transaction-receipt.interface';
import { HttpError } from '@shared/infrastructure/http/errors/http-error';
import { validateDto } from '@shared/infrastructure/validation/validate-dto';
import { ISO_DATE_SCHEMA } from '@shared/infrastructure/validation/schemas/iso-date.schema';
import { MONEY_CENTS_SCHEMA } from '@shared/infrastructure/validation/schemas/money-cents.schema';
import { RESOURCE_ID_SCHEMA } from '@shared/infrastructure/validation/schemas/resource-id.schema';

/**
 * Esquema estricto del sobre de confirmación del BFF.
 *
 * @remarks
 * Tipo: `Joi.ObjectSchema`. Acceso: privado al módulo. Mutabilidad: constante.
 */
const confirmationResponseSchema = Joi.object<ApiResponse<TransactionReceipt>>({
  data: Joi.object<TransactionReceipt>({
    transactionId: RESOURCE_ID_SCHEMA,
    recipientName: Joi.string().trim().min(1).max(100).required(),
    amountInCents: MONEY_CENTS_SCHEMA.min(1),
    currency: Joi.valid('MXN').required(),
    confirmedAt: ISO_DATE_SCHEMA,
    status: Joi.valid('confirmed').required(),
  }).required(),
  meta: Joi.object({
    requestId: Joi.string()
      .guid({ version: ['uuidv4'] })
      .required(),
  }).required(),
})
  .required()
  .strict();

/**
 * Valida el sobre del endpoint que comprueba el contexto de sesión.
 *
 * @remarks
 * Tipo: `Joi.ObjectSchema`. Acceso: privado al módulo. Mutabilidad: constante.
 */
const sessionResponseSchema = Joi.object({
  data: Joi.object({
    user: Joi.object({ id: RESOURCE_ID_SCHEMA, name: Joi.string().required() }).required(),
    expiresAt: Joi.number().integer().positive().required(),
  }).required(),
  meta: Joi.object({
    requestId: Joi.string()
      .guid({ version: ['uuidv4'] })
      .required(),
  }).required(),
})
  .required()
  .strict();

/**
 * Adapta el BFF al puerto de confirmación del navegador.
 *
 * @param client - Cliente HTTP de mismo origen.
 * @returns Gateway que valida la evidencia y evita reintentar escrituras.
 */
export function createHttpTransactionConfirmationGateway(
  client: HttpClient
): TransactionConfirmationGateway {
  return {
    async confirm(input: BrowserConfirmationInput): Promise<BrowserConfirmationResult> {
      const body = { recipientId: input.recipientId, amountInCents: input.amountInCents };
      const options = {
        idempotencyKey: input.idempotencyKey,
        sessionContext: input.sessionId,
        skipRetry: true,
      };
      try {
        const preparation = await client.put('/transactions', body, options);
        if (preparation.status !== 204) {
          return { status: 'uncertain' };
        }
        const response = await client.post('/transactions', body, options);
        const receipt = validateDto(confirmationResponseSchema, response.data).data;
        if (response.status !== 200 || receipt.amountInCents !== input.amountInCents) {
          return { status: 'uncertain' };
        }
        return { status: 'confirmed', receipt };
      } catch (error) {
        if (
          error instanceof HttpError &&
          ((error.problemCode === 'INSUFFICIENT_FUNDS' && error.status === 409) ||
            (error.problemCode === 'NOT_FOUND' && error.status === 404))
        ) {
          return { status: 'rejected', reason: error.problemCode };
        }
        return { status: 'uncertain' };
      }
    },
    async isCurrentSession(sessionId: string): Promise<boolean> {
      try {
        const response = await client.get('/auth/session', {
          sessionContext: sessionId,
          skipRetry: true,
        });
        validateDto(sessionResponseSchema, response.data);
        return response.status === 200;
      } catch {
        return false;
      }
    },
    async acknowledge(transactionId: string, sessionId: string): Promise<void> {
      const response = await client.patch(
        `/transactions/${encodeURIComponent(transactionId)}`,
        {},
        {
          sessionContext: sessionId,
          skipRetry: true,
        }
      );
      if (response.status !== 204) {
        throw new Error('El reconocimiento del comprobante no pudo verificarse.');
      }
    },
  };
}
