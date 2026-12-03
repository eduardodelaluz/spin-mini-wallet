import 'server-only';
import Joi, { type ValidationResult } from 'joi';

import type { SessionConfig } from './session-config.interface';

/**
 * Schema de configuración de sesiones.
 *
 * @remarks
 * - Tipo: `Joi.ObjectSchema<SessionConfig>`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura de la referencia.
 */
const SESSION_CONFIG_SCHEMA: Joi.ObjectSchema<SessionConfig> = Joi.object<SessionConfig>({
  origin: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .required(),
  secret: Joi.string()
    .pattern(/^[A-Za-z0-9_-]{43,}$/)
    .required(),
  ttlSeconds: Joi.number().integer().min(300).max(86400).default(3600),
  secureCookie: Joi.boolean().default(true),
}).required();

/**
 * Recupera y valida la configuración de sesión.
 *
 * @param environment - Variables de entorno.
 * @returns Configuración validada.
 * @throws Error cuando la configuración es inválida.
 */
export function getSessionConfig(environment: NodeJS.ProcessEnv = process.env): SessionConfig {
  const result: ValidationResult<SessionConfig> = SESSION_CONFIG_SCHEMA.validate(
    {
      origin: environment.APP_ORIGIN,
      secret: environment.SESSION_SECRET,
      ttlSeconds: environment.SESSION_TTL_SECONDS,
      secureCookie: environment.SESSION_COOKIE_SECURE,
    },
    {
      abortEarly: false,
      convert: true,
    }
  );

  if (result.error) {
    throw new Error('La configuración de sesión no es válida.');
  }

  const config: SessionConfig = result.value;
  const origin = new URL(config.origin);

  if (config.origin !== origin.origin) {
    throw new Error('APP_ORIGIN debe contener únicamente el origen.');
  }

  if (origin.protocol === 'https:' && !config.secureCookie) {
    throw new Error('HTTPS requiere cookies Secure.');
  }

  return Object.freeze(config);
}
