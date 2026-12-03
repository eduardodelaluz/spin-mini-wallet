import Joi from 'joi';

import { CONTACT_SUMMARY_SCHEMA } from './contact-summary.schema';

/**
 * Esquema de validación para una colección
 * de contactos favoritos.
 *
 * @remarks
 * Tipo: `Joi.ArraySchema`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura de la referencia.
 *
 * Permite colecciones vacías y rechaza elementos
 * que no cumplan el contrato esperado.
 */
export const FAVORITE_CONTACTS_SCHEMA: Joi.ArraySchema = Joi.array()
  .items(
    CONTACT_SUMMARY_SCHEMA.keys({
      favorite: Joi.boolean().valid(true).required(),
    }).optional()
  )
  .unique('id')
  .required();
