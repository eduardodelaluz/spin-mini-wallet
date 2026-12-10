/**
 * Expone los efectos de confirmación y la evidencia para el usuario.
 */
export interface TransactionConfirmationController {
  /**
   * Comprobante validado en esta vista, si existe.
   *
   * @remarks Tipo: `string | null`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly receiptId: string | null;

  /**
   * Mensaje de rechazo definitivo.
   *
   * @remarks Tipo: `string | null`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly rejectionMessage: string | null;

  /**
   * Indica si se puede iniciar la confirmación para el resumen visible.
   *
   * @remarks Tipo: `boolean`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly canConfirm: boolean;

  /** Solicita la confirmación del borrador revisado. */
  confirm(): void;
}
