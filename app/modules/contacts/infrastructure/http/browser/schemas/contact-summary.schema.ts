import Joi from 'joi';

import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
import { CONTACT_SUMMARY_RULES } from './contact-summary-rules.constant';

/**
 * Define el esquema de validación de un
 * resumen de contacto.
 *
 * @remarks
 * Tipo: `Joi.ObjectSchema<ContactSummary>`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Reutiliza las reglas de validación de las
 * propiedades definidas en ContactSummary.
 *
 * Rechaza propiedades desconocidas que no
 * pertenecen al contrato de aplicación.
 */
export const CONTACT_SUMMARY_SCHEMA: Joi.ObjectSchema<ContactSummary> = Joi.object<ContactSummary>(
  CONTACT_SUMMARY_RULES
)
  .required()
  .unknown(false);
