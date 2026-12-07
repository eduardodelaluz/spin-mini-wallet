import type { SubmitEventHandler } from 'react';
import type { UseFormReturn } from 'react-hook-form';

import type { NewTransactionFormValues } from './new-transaction-form-values.interface';

/**
 * Define las operaciones y el estado que consume
 * la interfaz del formulario de transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export interface NewTransactionFormController {
  /**
   * Controlador de React Hook Form.
   *
   * @remarks
   * Tipo: `UseFormReturn<NewTransactionFormValues>`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly form: UseFormReturn<NewTransactionFormValues>;

  /**
   * Identificador del destinatario seleccionado.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly recipientId: string;

  /**
   * Saldo restante estimado en centavos.
   *
   * @remarks
   * Tipo: `number | null`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly remainingBalanceInCents: number | null;

  /**
   * Indica si el flujo está bloqueado.
   *
   * @remarks
   * Tipo: `boolean`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly isLocked: boolean;

  /**
   * Controlador del evento de envío.
   *
   * @remarks
   * Tipo: `SubmitEventHandler<HTMLFormElement>`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly onSubmit: SubmitEventHandler<HTMLFormElement>;

  /**
   * Actualiza el destinatario seleccionado.
   *
   * @param recipientId - Identificador del contacto.
   */
  selectRecipient(recipientId: string): void;

  /**
   * Cancela el borrador editable.
   */
  cancel(): void;
}
