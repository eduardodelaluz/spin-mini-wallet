import type { AxiosRequestConfig } from 'axios';

import type { RequestMetadata } from './request-metadata.interface';

/**
 * Extiende la configuración de Axios
 * con metadatos internos del proyecto.
 *
 * @typeParam TBody - Tipo del cuerpo HTTP.
 */
export interface AxiosRequestConfigWithMetadata<TBody> extends AxiosRequestConfig<TBody> {
  /**
   * Información interna de seguimiento.
   *
   * @remarks
   * - Tipo: `RequestMetadata`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly metadata?: RequestMetadata;
}
