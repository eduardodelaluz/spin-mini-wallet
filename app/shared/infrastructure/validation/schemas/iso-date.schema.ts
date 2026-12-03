import Joi from 'joi';
import type { CustomHelpers, ErrorReport, StringSchema } from 'joi';

/**
 * Valida fechas ISO 8601 en formato UTC canónico.
 *
 * @remarks
 * - Tipo: `StringSchema`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura.
 *
 * Ejemplo: 2026-01-10T12:00:00.000Z.
 */
export const ISO_DATE_SCHEMA: StringSchema = Joi.string()
  .isoDate()
  .custom((value: string, helpers: CustomHelpers): string | ErrorReport => {
    const timestamp = Date.parse(value);

    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== value) {
      return helpers.error('string.isoDate');
    }

    return value;
  })
  .required();
