import type { LoginAction } from '../../contracts/login-action.type';
import type { LoginIdentifierValidator } from '../../contracts/login-identifier-validator.type';

/**
 * Define las dependencias del formulario
 * de autenticación.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export interface LoginFormProps {
  /**
   * Acción de autenticación.
   *
   * @remarks
   * Tipo: `LoginAction`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly action: LoginAction;

  /**
   * Validador del identificador.
   *
   * @remarks
   * Tipo: `LoginIdentifierValidator`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly validateIdentifier: LoginIdentifierValidator;
}
