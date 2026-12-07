import Joi from 'joi';

import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';

/**
 * Define las reglas de validación reutilizables
 * para las propiedades de un resumen de contacto.
 *
 * @remarks
 * Tipo: `Joi.StrictSchemaMap<ContactSummary>`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura mediante Object.freeze().
 *
 * Permite construir diferentes esquemas Joi
 * sin duplicar las reglas de validación ni
 * combinar esquemas con contratos genéricos
 * incompatibles.
 */
export const CONTACT_SUMMARY_RULES: Joi.StrictSchemaMap<ContactSummary> = Object.freeze({
  id: Joi.string().trim().min(1).required(),
  name: Joi.string().trim().min(1).required(),
  reference: Joi.string().trim().min(1).required(),
  favorite: Joi.boolean().required(),
});
