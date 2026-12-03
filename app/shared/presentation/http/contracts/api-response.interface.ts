import type { ResponseMeta } from './response-meta.interface';

/**
 * Representa una respuesta HTTP exitosa.
 *
 * @typeParam TData - Tipo del contenido.
 */
export interface ApiResponse<TData> {
  /**
   * Contenido de la respuesta.
   *
   * @remarks
   * - Tipo: `TData`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly data: TData;

  /**
   * Metadatos de seguimiento.
   *
   * @remarks
   * - Tipo: `ResponseMeta`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly meta: ResponseMeta;
}
