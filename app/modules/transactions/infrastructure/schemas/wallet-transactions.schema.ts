import Joi from 'joi';
import type { ObjectSchema } from 'joi';

import { RESOURCE_ID_SCHEMA } from '@shared/infrastructure/validation/schemas/resource-id.schema';
import type { WalletTransactionsDto } from '../dto/wallet-transactions.dto';
import { TRANSACTION_SCHEMA } from './transaction.schema';

/**
 * Valida los movimientos contenidos
 * en un agregado de persistencia.
 *
 * @remarks
 * - Tipo: `ObjectSchema<WalletTransactionsDto>`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura.
 */
export const WALLET_TRANSACTIONS_SCHEMA: ObjectSchema<WalletTransactionsDto> =
  Joi.object<WalletTransactionsDto>({
    id: RESOURCE_ID_SCHEMA,
    transactions: Joi.array().items(TRANSACTION_SCHEMA.optional()).required(),
  })
    .unknown(true)
    .required();
