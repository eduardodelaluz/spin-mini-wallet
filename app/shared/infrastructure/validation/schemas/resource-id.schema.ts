import Joi from 'joi';
import type { StringSchema } from 'joi';

/**
 * Valida identificadores utilizados por los recursos.
 *
 * @remarks
 * - Tipo: `StringSchema`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura.
 *
 * Permite identificadores UUID y los identificadores
 * simplificados utilizados por los fixtures.
 */
export const RESOURCE_ID_SCHEMA: StringSchema = Joi.string()
  .pattern(/^[a-zA-Z0-9_-]{1,128}$/)
  .required();
