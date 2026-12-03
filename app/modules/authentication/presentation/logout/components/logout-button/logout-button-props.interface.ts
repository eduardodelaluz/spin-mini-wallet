import type { LogoutAction } from '../../contracts/logout-action.type';

/**
 * Define las propiedades del botón de cierre
 * de sesión.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export interface LogoutButtonProps {
  /**
   * Acción encargada de finalizar la sesión.
   *
   * @remarks
   * Tipo: `LogoutAction`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly action: LogoutAction;
}
