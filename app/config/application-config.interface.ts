/**
 * Define la configuración pública de la aplicación.
 *
 * @remarks
 * Este contrato contiene exclusivamente información
 * que puede exponerse al navegador.
 *
 * No debe utilizarse para almacenar credenciales,
 * secretos ni datos privados.
 */
export interface ApplicationConfig {
  /**
   * Nombre comercial de la aplicación.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura (`readonly`).
   */
  readonly name: string;

  /**
   * Descripción general de la aplicación.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura (`readonly`).
   */
  readonly description: string;

  /**
   * Identificador del idioma y región.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura (`readonly`).
   *
   * Se utiliza para formatear información regional.
   */
  readonly locale: string;

  /**
   * Código de moneda utilizado por la wallet.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura (`readonly`).
   *
   * Debe corresponder a un código ISO 4217.
   */
  readonly currency: string;
}
