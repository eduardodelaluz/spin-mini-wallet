/**
 * Define la configuración necesaria para construir
 * un cliente de comunicación HTTP.
 *
 * @remarks
 * Este contrato es independiente de Axios y permite
 * sustituir la implementación del cliente HTTP.
 */
export interface HttpConfig {
  /**
   * Dirección base de los servicios.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly baseUrl: string;

  /**
   * Tiempo máximo de espera por intento.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   *
   * Se expresa en milisegundos.
   */
  readonly timeoutMs: number;

  /**
   * Número máximo de reintentos adicionales.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly maxRetries: number;

  /**
   * Tiempo inicial de espera entre reintentos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   *
   * Se expresa en milisegundos.
   */
  readonly retryBaseDelayMs: number;

  /**
   * Tiempo máximo de espera entre reintentos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly retryMaxDelayMs: number;

  /**
   * Presupuesto total de tiempo para una solicitud,
   * incluyendo sus reintentos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly requestBudgetMs: number;

  /**
   * Determina si se habilita el registro
   * de metadatos HTTP.
   *
   * @remarks
   * - Tipo: `boolean`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly logEnabled: boolean;
}
