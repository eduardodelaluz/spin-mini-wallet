import 'server-only';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import { LoginUseCase } from '@modules/authentication/application/login/login.use-case';
import { UserMapper } from '@modules/authentication/infrastructure/mappers/user.mapper';
import { HttpUserRepository } from '@modules/authentication/infrastructure/repositories/http-user.repository';

/**
 * Construye el caso de uso de inicio de sesión.
 *
 * @returns Caso de uso configurado.
 */
export function getLoginUseCase(): LoginUseCase {
  return new LoginUseCase(new HttpUserRepository(getServerHttpClient(), new UserMapper()));
}
