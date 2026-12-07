import Joi from 'joi';

import type { ContactResponse } from '../contracts/contact-response.interface';
import type { FavoriteContactsResponse } from '../contracts/favorite-contacts-response.interface';
import { CONTACT_SUMMARY_RULES } from './contact-summary-rules.constant';

/**
 * Define el esquema de validación de un contacto
 * favorito recuperado desde el BFF.
 *
 * @remarks
 * Tipo: `Joi.ObjectSchema<ContactResponse>`.
 *
 * Acceso: privado al módulo, sin exportación.
 *
 * Reutiliza las reglas de validación del resumen
 * de contacto y agrega las propiedades específicas
 * del contrato HTTP.
 *
 * Exige que el contacto esté marcado como favorito.
 */
const FAVORITE_CONTACT_SCHEMA: Joi.ObjectSchema<ContactResponse> = Joi.object<ContactResponse>({
  ...CONTACT_SUMMARY_RULES,
  userId: Joi.string().trim().min(1).required(),
  favorite: Joi.boolean().valid(true).required(),
}).unknown(false);

/**
 * Define el esquema de validación del listado
 * de contactos favoritos recuperados desde el BFF.
 *
 * @remarks
 * Tipo: `Joi.ArraySchema`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Permite listados vacíos y rechaza contactos
 * con identificadores duplicados.
 */
export const FAVORITE_CONTACTS_SCHEMA: Joi.ArraySchema = Joi.array()
  .items(FAVORITE_CONTACT_SCHEMA)
  .unique('id')
  .required();

/**
 * Define el esquema de validación de la respuesta
 * HTTP utilizada para consultar contactos favoritos.
 *
 * @remarks
 * Tipo: `Joi.ObjectSchema<FavoriteContactsResponse>`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Valida el listado de contactos y los metadatos
 * asociados a la solicitud HTTP.
 *
 * Rechaza propiedades desconocidas y evita
 * conversiones automáticas de tipos.
 */
export const FAVORITE_CONTACTS_RESPONSE_SCHEMA: Joi.ObjectSchema<FavoriteContactsResponse> =
  Joi.object<FavoriteContactsResponse>({
    data: FAVORITE_CONTACTS_SCHEMA,
    meta: Joi.object({
      requestId: Joi.string().trim().min(1).required(),
    })
      .required()
      .unknown(false),
  })
    .required()
    .unknown(false)
    .strict();
