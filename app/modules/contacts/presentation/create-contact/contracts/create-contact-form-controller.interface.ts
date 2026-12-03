import type { SubmitEventHandler } from 'react';
import type { UseFormReturn } from 'react-hook-form';

import type { CreateContactFormValues } from './create-contact-form-values.interface';

/**
 * Define las operaciones y estados disponibles
 * para el formulario de contactos.
 */
export interface CreateContactFormController {
  /**
   * Controlador de React Hook Form.
   *
   * @remarks
   * Tipo: `UseFormReturn<CreateContactFormValues>`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly form: UseFormReturn<CreateContactFormValues>;

  /**
   * Indica si existe un registro pendiente.
   *
   * @remarks
   * Tipo: `boolean`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly isPending: boolean;

  /**
   * Indica si ocurrió un error de registro.
   *
   * @remarks
   * Tipo: `boolean`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly hasError: boolean;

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
}
