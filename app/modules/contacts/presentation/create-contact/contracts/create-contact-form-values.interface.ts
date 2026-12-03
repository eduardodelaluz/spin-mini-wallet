/**
 * Representa los valores editables del formulario
 * de registro de contactos.
 */
export interface CreateContactFormValues {
  /**
   * Nombre capturado por el usuario.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: modificable.
   */
  name: string;

  /**
   * Referencia simulada capturada.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: modificable.
   */
  reference: string;
}
