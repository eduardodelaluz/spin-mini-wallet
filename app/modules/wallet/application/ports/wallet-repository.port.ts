import type { Wallet } from '../../domain/entities/wallet.entity';

/**
 * Define las operaciones de consulta necesarias
 * para acceder a carteras financieras.
 */
export interface WalletRepository {
  /**
   * Busca la cartera asociada a un usuario.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @param userId - Identificador del propietario.
   *
   * @returns Promesa con la cartera o null.
   */
  findByUserId(userId: string): Promise<Wallet | null>;
}
