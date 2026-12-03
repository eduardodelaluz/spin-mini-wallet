import Joi from 'joi';

import type { ProblemDetails } from '../contracts/problem-details.interface';

/**
 * Valida errores públicos recibidos desde el BFF.
 *
 * @remarks
 * - Tipo: `Joi.ObjectSchema<ProblemDetails>`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura de la referencia.
 */
export const PROBLEM_DETAILS_SCHEMA: Joi.ObjectSchema<ProblemDetails> = Joi.object<ProblemDetails>({
  type: Joi.string().required(),
  title: Joi.string().required(),
  status: Joi.number().integer().min(400).max(599).required(),
  detail: Joi.string().required(),
  instance: Joi.string().required(),
  code: Joi.string()
    .pattern(/^[A-Z][A-Z0-9_]*$/)
    .required(),
  retryable: Joi.boolean().required(),
  requestId: Joi.string()
    .guid({ version: ['uuidv4'] })
    .required(),
}).required();
