/**
 * Define la configuración de las sesiones
 * simuladas de la aplicación.
 */
export interface SessionConfig {
  /**
   * Origen público autorizado.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly origin: string;

  /**
   * Secreto utilizado para firmar sesiones.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   *
   * No debe exponerse al navegador.
   */
  readonly secret: string;

  /**
   * Duración de una sesión en segundos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly ttlSeconds: number;

  /**
   * Indica si la cookie requiere HTTPS.
   *
   * @remarks
   * - Tipo: `boolean`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly secureCookie: boolean;
}
