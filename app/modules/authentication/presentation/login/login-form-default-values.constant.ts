import type { LoginFormValues } from './contracts/login-form-values.interface';

/**
 * Valores iniciales del formulario de autenticación.
 *
 * @remarks
 * Tipo: `Readonly<LoginFormValues>`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura.
 *
 * El formulario debe iniciar sin información
 * personal precargada.
 */
export const LOGIN_FORM_DEFAULT_VALUES: Readonly<LoginFormValues> = Object.freeze({
  identifier: '',
});
