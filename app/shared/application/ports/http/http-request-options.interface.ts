import type { HttpQueryValue } from './http-query-value.type';

/**
 * Define las opciones adicionales permitidas
 * durante una solicitud HTTP.
 *
 * @remarks
 * No expone configuraciones específicas
 * de Axios a las capas consumidoras.
 */
export interface HttpRequestOptions {
  /**
   * Parámetros de consulta de la solicitud.
   *
   * @remarks
   * - Tipo: `Readonly<Record<string, HttpQueryValue>>`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly params?: Readonly<Record<string, HttpQueryValue>>;

  /**
   * Señal utilizada para cancelar la operación.
   *
   * @remarks
   * - Tipo: `AbortSignal`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly signal?: AbortSignal;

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
  readonly timeoutMs?: number;

  /**
   * Identificador de correlación de la operación.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly correlationId?: string;

  /**
   * Clave que identifica una operación idempotente.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   *
   * Su presencia no habilita automáticamente
   * los reintentos de operaciones de escritura.
   */
  readonly idempotencyKey?: string;

  /**
   * Permite deshabilitar los reintentos
   * automáticos de una solicitud.
   *
   * @remarks
   * - Tipo: `boolean`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly skipRetry?: boolean;

  /**
   * Identificador de la sesión que inició una interacción privada.
   *
   * @remarks
   * Tipo: `string`. Acceso: público por contrato. Mutabilidad: solo lectura.
   * Se usa para correlación. La cookie sigue siendo la credencial.
   */
  readonly sessionContext?: string;
}
