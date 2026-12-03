/**
 * Define los valores capturados durante la
 * creación de una nueva transacción.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Representa información de presentación.
 *
 * No constituye una transacción autorizada
 * ni un contrato de ejecución financiera.
 */
export interface TransactionFormValues {
  /**
   * Importe capturado como texto.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: modificable.
   *
   * Permite representar capturas incompletas
   * mientras el usuario escribe.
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
   *
   * Una cadena vacía indica que todavía no
   * existe un destinatario seleccionado.
   */
  recipientId: string;
}
