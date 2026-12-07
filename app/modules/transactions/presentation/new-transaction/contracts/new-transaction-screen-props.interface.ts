/**
 * Define los datos serializables que recibe
 * la pantalla cliente de nueva transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export interface NewTransactionScreenProps {
  /**
   * Saldo recuperado desde el servidor.
   *
   * @remarks
   * Tipo: `number`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly balanceInCents: number;
}
