import type { HttpRequestOptions } from './http-request-options.interface';
import type { HttpResponse } from './http-response.interface';

/**
 * Define las operaciones disponibles
 * para consumir servicios HTTP.
 *
 * @remarks
 * Las implementaciones pueden utilizar Axios,
 * Fetch API u otro mecanismo de transporte.
 *
 * Las operaciones fallidas rechazan la promesa
 * mediante un error normalizado.
 */
export interface HttpClient {
  /**
   * Consulta un recurso.
   *
   * @typeParam TResponse - Contenido esperado.
   * @param path - Ruta relativa del recurso.
   * @param options - Configuración adicional.
   * @returns Respuesta HTTP normalizada.
   */
  get<TResponse>(path: string, options?: HttpRequestOptions): Promise<HttpResponse<TResponse>>;

  /**
   * Crea un recurso o ejecuta una operación.
   *
   * @typeParam TResponse - Contenido esperado.
   * @typeParam TBody - Contenido enviado.
   * @param path - Ruta relativa del recurso.
   * @param body - Cuerpo de la solicitud.
   * @param options - Configuración adicional.
   * @returns Respuesta HTTP normalizada.
   */
  post<TResponse, TBody>(
    path: string,
    body: TBody,
    options?: HttpRequestOptions
  ): Promise<HttpResponse<TResponse>>;

  /**
   * Reemplaza un recurso.
   *
   * @typeParam TResponse - Contenido esperado.
   * @typeParam TBody - Contenido enviado.
   * @param path - Ruta relativa del recurso.
   * @param body - Cuerpo de la solicitud.
   * @param options - Configuración adicional.
   * @returns Respuesta HTTP normalizada.
   */
  put<TResponse, TBody>(
    path: string,
    body: TBody,
    options?: HttpRequestOptions
  ): Promise<HttpResponse<TResponse>>;

  /**
   * Actualiza parcialmente un recurso.
   *
   * @typeParam TResponse - Contenido esperado.
   * @typeParam TBody - Contenido enviado.
   * @param path - Ruta relativa del recurso.
   * @param body - Cambios solicitados.
   * @param options - Configuración adicional.
   * @returns Respuesta HTTP normalizada.
   */
  patch<TResponse, TBody>(
    path: string,
    body: TBody,
    options?: HttpRequestOptions
  ): Promise<HttpResponse<TResponse>>;

  /**
   * Elimina un recurso.
   *
   * @typeParam TResponse - Contenido esperado.
   * @param path - Ruta relativa del recurso.
   * @param options - Configuración adicional.
   * @returns Respuesta HTTP normalizada.
   */
  delete<TResponse>(path: string, options?: HttpRequestOptions): Promise<HttpResponse<TResponse>>;

  /**
   * Consulta el estado de un recurso sin su cuerpo.
   *
   * @param path - Ruta relativa del recurso.
   * @param options - Configuración adicional.
   * @returns Respuesta HTTP sin contenido.
   */
  head(path: string, options?: HttpRequestOptions): Promise<HttpResponse<void>>;
}
