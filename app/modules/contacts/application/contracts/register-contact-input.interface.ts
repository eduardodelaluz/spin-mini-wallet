/**
 * Define la información necesaria para registrar
 * un contacto mediante el BFF.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * El propietario del contacto se obtiene desde
 * la sesión autenticada en el servidor.
 */
export interface RegisterContactInput {
  /**
   * Nombre del destinatario.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly name: string;

  /**
   * Referencia simulada del destinatario.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly reference: string;

  /**
   * Indica si se registra como favorito.
   *
   * @remarks
   * Tipo: `boolean`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly favorite: boolean;
}
