import Joi from 'joi';
import type { ObjectSchema } from 'joi';

import { RESOURCE_ID_SCHEMA } from '@shared/infrastructure/validation/schemas/resource-id.schema';
import { MONEY_CENTS_SCHEMA } from '@shared/infrastructure/validation/schemas/money-cents.schema';
import type { WalletDto } from '../dto/wallet.dto';

/**
 * Valida la proyección financiera de una cartera.
 *
 * @remarks
 * - Tipo: `ObjectSchema<WalletDto>`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura.
 *
 * Permite atributos adicionales del agregado
 * que no son utilizados por este repositorio.
 */
export const WALLET_SCHEMA: ObjectSchema<WalletDto> = Joi.object<WalletDto>({
  id: RESOURCE_ID_SCHEMA,
  userId: RESOURCE_ID_SCHEMA,
  balanceInCents: MONEY_CENTS_SCHEMA,
  currency: Joi.string().valid('MXN').required(),
})
  .unknown(true)
  .required();
