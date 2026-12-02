import type { HttpConfig } from './contracts/http-config.interface';

/**
 * Obtiene la configuración del cliente HTTP
 * utilizado desde el navegador.
 *
 * @remarks
 * Utiliza una dirección relativa al mismo origen
 * de la aplicación.
 *
 * Los reintentos automáticos se deshabilitan
 * para evitar duplicar los reintentos realizados
 * por el BFF.
 *
 * @returns Configuración HTTP inmutable.
 */
export function getBrowserHttpConfig(): HttpConfig {
  return Object.freeze({
    baseUrl: '/api/v1',
    timeoutMs: 20000,
    maxRetries: 0,
    retryBaseDelayMs: 300,
    retryMaxDelayMs: 2000,
    requestBudgetMs: 20000,
    logEnabled: false,
  });
}
