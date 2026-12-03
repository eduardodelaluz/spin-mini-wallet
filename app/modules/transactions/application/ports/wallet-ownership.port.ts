/**
 * Permite resolver la cartera asociada
 * con un usuario.
 *
 * @remarks
 * Evita acoplar el módulo de transacciones
 * con las entidades de otro dominio.
 */
export interface WalletOwnershipPort {
  /**
   * Recupera el identificador de la cartera.
   *
   * @param userId - Identificador del propietario.
   * @returns Identificador de cartera o null.
   */
  findWalletId(userId: string): Promise<string | null>;
}
