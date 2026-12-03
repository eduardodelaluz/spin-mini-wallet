import Joi from 'joi';
import type { NumberSchema } from 'joi';

/**
 * Valida cantidades monetarias expresadas en centavos.
 *
 * @remarks
 * - Tipo: `NumberSchema`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura.
 */
export const MONEY_CENTS_SCHEMA: NumberSchema = Joi.number()
  .integer()
  .min(0)
  .max(Number.MAX_SAFE_INTEGER)
  .required();
