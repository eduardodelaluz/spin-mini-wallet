import Joi from 'joi';
import type { CustomHelpers, ErrorReport, ObjectSchema } from 'joi';

import { RESOURCE_ID_SCHEMA } from '@shared/infrastructure/validation/schemas/resource-id.schema';
import { MONEY_CENTS_SCHEMA } from '@shared/infrastructure/validation/schemas/money-cents.schema';
import { ISO_DATE_SCHEMA } from '@shared/infrastructure/validation/schemas/iso-date.schema';
import type { TransactionDto } from '../dto/transaction.dto';

/**
 * Valida movimientos financieros persistidos.
 *
 * @remarks
 * - Tipo: `ObjectSchema<TransactionDto>`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura.
 */
export const TRANSACTION_SCHEMA: ObjectSchema<TransactionDto> = Joi.object<TransactionDto>({
  id: RESOURCE_ID_SCHEMA,
  walletId: RESOURCE_ID_SCHEMA,
  recipientId: RESOURCE_ID_SCHEMA,
  recipientName: Joi.string().trim().min(1).max(100).required(),
  amountInCents: MONEY_CENTS_SCHEMA.min(1),
  currency: Joi.string().valid('MXN').required(),
  status: Joi.string().valid('pending', 'confirmed', 'rejected').required(),
  createdAt: ISO_DATE_SCHEMA,
  confirmedAt: Joi.when('status', {
    is: 'confirmed',
    then: ISO_DATE_SCHEMA,
    otherwise: Joi.valid(null).required(),
  }),
})
  .custom((value: TransactionDto, helpers: CustomHelpers): TransactionDto | ErrorReport => {
    if (value.confirmedAt !== null && Date.parse(value.confirmedAt) < Date.parse(value.createdAt)) {
      return helpers.error('any.invalid');
    }

    return value;
  })
  .required();
