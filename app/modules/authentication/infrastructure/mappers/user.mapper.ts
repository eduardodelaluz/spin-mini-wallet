import type { Mapper } from '@shared/application/contracts/mapper.interface';
import { resolveDomainResult } from '@shared/infrastructure/mappers/resolve-domain-result';
import { User } from '@modules/authentication/domain/entities/user.entity';
import type { UserDto } from '../dto/user.dto';

/**
 * Transforma usuarios persistidos en entidades
 * reconocidas por el dominio.
 */
export class UserMapper implements Mapper<UserDto, User> {
  /**
   * Construye una entidad User.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * No incorpora información innecesaria
   * para el dominio actual.
   *
   * @param source - Usuario previamente validado.
   * @returns Entidad de usuario.
   */
  public map(source: UserDto): User {
    return resolveDomainResult(
      User.create({
        id: source.id,
        name: source.name,
      })
    );
  }
}
