import Joi from 'joi';
import type { ObjectSchema } from 'joi';

import { RESOURCE_ID_SCHEMA } from '@shared/infrastructure/validation/schemas/resource-id.schema';
import { ISO_DATE_SCHEMA } from '@shared/infrastructure/validation/schemas/iso-date.schema';
import type { IdempotencyRecordDto } from '../dto/idempotency-record.dto';

/**
 * Valida registros persistidos de idempotencia.
 *
 * @remarks
 * - Tipo: `ObjectSchema<IdempotencyRecordDto>`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura.
 */
export const IDEMPOTENCY_RECORD_SCHEMA: ObjectSchema<IdempotencyRecordDto> =
  Joi.object<IdempotencyRecordDto>({
    key: Joi.string()
      .guid({ version: ['uuidv4'] })
      .required(),
    fingerprint: Joi.string()
      .pattern(/^[a-f0-9]{64}$/)
      .required(),
    transactionId: RESOURCE_ID_SCHEMA,
    createdAt: ISO_DATE_SCHEMA,
  }).required();
