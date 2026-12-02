/**
 * Define la respuesta del endpoint de salud.
 *
 * @remarks
 * Permite comprobar que el servidor puede recibir
 * solicitudes HTTP y generar respuestas JSON.
 */
export interface HealthResponse {
  /**
   * Estado operativo de la aplicación.
   *
   * @remarks
   * - Tipo: literal `'ok'`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura (`readonly`).
   */
  readonly status: 'ok';
}
