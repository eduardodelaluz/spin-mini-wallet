import type { Mapper } from '@shared/application/contracts/mapper.interface';
import { Money } from '@shared/domain/value-objects/money.vo';
import { resolveDomainResult } from '@shared/infrastructure/mappers/resolve-domain-result';
import { Wallet } from '@modules/wallet/domain/entities/wallet.entity';
import type { WalletDto } from '../dto/wallet.dto';

/**
 * Transforma datos financieros persistidos
 * en una entidad Wallet.
 */
export class WalletMapper implements Mapper<WalletDto, Wallet> {
  /**
   * Reconstruye una cartera válida.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param source - Datos previamente validados.
   * @returns Entidad Wallet.
   */
  public map(source: WalletDto): Wallet {
    const balance: Money = resolveDomainResult(
      Money.create(source.balanceInCents, source.currency)
    );

    return resolveDomainResult(
      Wallet.create({
        id: source.id,
        userId: source.userId,
        balance,
      })
    );
  }
}
