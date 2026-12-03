import type { WalletRepository } from '@modules/wallet/application/ports/wallet-repository.port';
import type { WalletOwnershipPort } from '../../application/ports/wallet-ownership.port';
import type { Wallet } from '@modules/wallet/domain/entities/wallet.entity';

/**
 * Resuelve la propiedad de una cartera mediante
 * el contrato público del módulo Wallet.
 */
export class WalletOwnershipAdapter implements WalletOwnershipPort {
  /**
   * Puerto de acceso a carteras.
   *
   * @remarks
   * - Tipo: `WalletRepository`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly repository: WalletRepository;

  /**
   * Construye el adaptador.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param repository - Repositorio de carteras.
   */
  public constructor(repository: WalletRepository) {
    this.repository = repository;
  }

  /**
   * Recupera la cartera del propietario.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param userId - Identificador del propietario.
   * @returns Identificador de cartera o null.
   */
  public async findWalletId(userId: string): Promise<string | null> {
    const wallet: Wallet | null = await this.repository.findByUserId(userId);

    return wallet?.id ?? null;
  }
}
