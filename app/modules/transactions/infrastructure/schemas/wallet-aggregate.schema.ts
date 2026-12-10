import Joi from 'joi';
import type { ObjectSchema } from 'joi';

import { RESOURCE_ID_SCHEMA } from '@shared/infrastructure/validation/schemas/resource-id.schema';
import { MONEY_CENTS_SCHEMA } from '@shared/infrastructure/validation/schemas/money-cents.schema';
import type { WalletAggregateDto } from '../dto/wallet-aggregate.dto';
import type { ConfirmationReservationDto } from '../dto/confirmation-reservation.dto';
import { TRANSACTION_SCHEMA } from './transaction.schema';
import { IDEMPOTENCY_RECORD_SCHEMA } from './idempotency-record.schema';

/**
 * Valida el agregado completo utilizado
 * durante la ejecución de transferencias.
 *
 * @remarks
 * - Tipo: `ObjectSchema<WalletAggregateDto>`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura.
 */
export const WALLET_AGGREGATE_SCHEMA: ObjectSchema<WalletAggregateDto> =
  Joi.object<WalletAggregateDto>({
    id: RESOURCE_ID_SCHEMA,
    userId: RESOURCE_ID_SCHEMA,
    balanceInCents: MONEY_CENTS_SCHEMA,
    currency: Joi.string().valid('MXN').required(),
    version: Joi.number().integer().min(1).max(Number.MAX_SAFE_INTEGER).required(),
    confirmationReservation: Joi.object<ConfirmationReservationDto>({
      key: Joi.string()
        .guid({ version: ['uuidv4'] })
        .required(),
      fingerprint: Joi.string()
        .pattern(/^[a-f0-9]{64}$/)
        .required(),
      phase: Joi.string().valid('prepared', 'executing').required(),
    })
      .allow(null)
      .optional(),
    transactions: Joi.array().items(TRANSACTION_SCHEMA.optional()).unique('id').required(),
    idempotencyRecords: Joi.array()
      .items(IDEMPOTENCY_RECORD_SCHEMA.optional())
      .unique('key')
      .required(),
  }).required();
