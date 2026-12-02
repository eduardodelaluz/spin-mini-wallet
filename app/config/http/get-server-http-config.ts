import 'server-only';
import Joi, { type ValidationErrorItem, type ValidationResult } from 'joi';

import type { HttpConfig } from './contracts/http-config.interface';

/**
 * Esquema de validación de la configuración HTTP.
 *
 * @remarks
 * - Tipo: `Joi.ObjectSchema<HttpConfig>`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura de la referencia.
 */
const HTTP_CONFIG_SCHEMA: Joi.ObjectSchema<HttpConfig> = Joi.object<HttpConfig>({
  baseUrl: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .required(),
  timeoutMs: Joi.number().integer().min(100).max(30000).default(5000),
  maxRetries: Joi.number().integer().min(0).max(3).default(2),
  retryBaseDelayMs: Joi.number().integer().min(0).max(5000).default(300),
  retryMaxDelayMs: Joi.number().integer().min(Joi.ref('retryBaseDelayMs')).max(10000).default(2000),
  requestBudgetMs: Joi.number().integer().min(Joi.ref('timeoutMs')).max(60000).default(15000),
  logEnabled: Joi.boolean().default(false),
}).required();

/**
 * Obtiene y valida la configuración HTTP
 * exclusiva del servidor.
 *
 * @remarks
 * No expone las variables de entorno privadas
 * al navegador.
 *
 * @param environment - Variables de entorno.
 *
 * @returns Configuración HTTP validada e inmutable.
 *
 * @throws Error cuando la configuración es inválida.
 */
export function getServerHttpConfig(environment: NodeJS.ProcessEnv = process.env): HttpConfig {
  const result: ValidationResult<HttpConfig> = HTTP_CONFIG_SCHEMA.validate(
    {
      baseUrl: environment.MOCK_API_BASE_URL ?? 'http://127.0.0.1:4000',
      timeoutMs: environment.HTTP_TIMEOUT_MS,
      maxRetries: environment.HTTP_MAX_RETRIES,
      retryBaseDelayMs: environment.HTTP_RETRY_BASE_DELAY_MS,
      retryMaxDelayMs: environment.HTTP_RETRY_MAX_DELAY_MS,
      requestBudgetMs: environment.HTTP_REQUEST_BUDGET_MS,
      logEnabled: environment.HTTP_LOG_ENABLED,
    },
    {
      abortEarly: false,
      convert: true,
    }
  );

  if (result.error) {
    const fields = result.error.details
      .map((detail: ValidationErrorItem): string => detail.path.join('.'))
      .join(', ');

    throw new Error(`Configuración HTTP inválida: ${fields}.`);
  }

  return Object.freeze(result.value);
}
