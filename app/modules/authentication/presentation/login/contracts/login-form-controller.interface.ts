import type { SubmitEventHandler } from 'react';
import type { UseFormReturn } from 'react-hook-form';

import type { LoginFormValues } from './login-form-values.interface';

/**
 * Define las operaciones y estados expuestos
 * por el controlador del formulario.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export interface LoginFormController {
  /**
   * Instancia de gestión del formulario.
   *
   * @remarks
   * Tipo: `UseFormReturn<LoginFormValues>`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly form: UseFormReturn<LoginFormValues>;

  /**
   * Indica si existe una autenticación en progreso.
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
   * Indica si la autenticación produjo un error.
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
   * Controlador del evento de envío del formulario.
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
