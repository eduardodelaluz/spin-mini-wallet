/**
 * Representa los valores capturados durante
 * la creación de una transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * El importe se mantiene como texto mientras
 * el usuario interactúa con el formulario.
 */
export interface NewTransactionFormValues {
  /**
   * Importe capturado en pesos mexicanos.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: modificable.
   */
  amount: string;

  /**
   * Identificador del destinatario seleccionado.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: modificable.
   */
  recipientId: string;
}
