import type { Session } from '../session/contracts/session.interface';

/**
 * Define las operaciones disponibles
 * para administrar sesiones.
 */
export interface SessionServicePort {
  /**
   * Genera una sesión firmada.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @param userId - Identificador del usuario.
   * @returns Token de sesión.
   */
  create(userId: string): Promise<string>;

  /**
   * Verifica la validez de una sesión.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @param token - Token recibido.
   * @returns Sesión válida o null.
   */
  verify(token: string): Promise<Session | null>;
}
