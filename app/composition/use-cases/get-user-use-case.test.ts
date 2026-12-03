import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest';

import { User } from '@modules/authentication/domain/entities/user.entity';
import { ApplicationError } from '@shared/application/errors/application.error';
import { unwrapResult } from '@tests/helpers/unwrap-result';
import { getUserUseCase } from './get-user-use-case';
import type { Result } from '@shared/domain/result/result.type';
import type { OperationError } from '@shared/application/types/operation-error.type';

vi.mock('server-only', () => ({}));

const mocks = vi.hoisted(() => ({
  findById: vi.fn(),
}));

vi.mock('@composition/http/get-server-http-client', () => ({
  getServerHttpClient: vi.fn(),
}));
vi.mock('@modules/authentication/infrastructure/repositories/http-user.repository', () => ({
  HttpUserRepository: class {
    /**
     *
     */
    public findById: Mock = mocks.findById;
  },
}));

describe('getUserUseCase', (): void => {
  beforeEach((): void => {
    vi.resetAllMocks();
  });

  it('debe recuperar la información de un usuario existente', async (): Promise<void> => {
    const user: User = unwrapResult(
      User.create({
        id: 'user-001',
        name: 'Usuario Demo',
      })
    );

    mocks.findById.mockResolvedValue(user);

    const result: Result<User, OperationError> = await getUserUseCase().execute('user-001');

    expect(result).toEqual({
      ok: true,
      value: user,
    });
    expect(mocks.findById).toHaveBeenCalledWith('user-001');
  });

  it('debe retornar NOT_FOUND cuando el usuario no existe', async (): Promise<void> => {
    mocks.findById.mockResolvedValue(null);

    const result: Result<User, OperationError> = await getUserUseCase().execute('user-unknown');

    expect(result).toMatchObject({
      ok: false,
      error: {
        code: 'NOT_FOUND',
      },
    });
  });

  it('debe conservar los errores de aplicación', async (): Promise<void> => {
    mocks.findById.mockRejectedValue(
      new ApplicationError('NETWORK_ERROR', 'Error de comunicación.', true)
    );

    const result: Result<User, OperationError> = await getUserUseCase().execute('user-001');

    expect(result).toMatchObject({
      ok: false,
      error: {
        code: 'NETWORK_ERROR',
        retryable: true,
      },
    });
  });

  it('debe normalizar las excepciones desconocidas', async (): Promise<void> => {
    mocks.findById.mockRejectedValue(new Error('Error inesperado'));

    const result: Result<User, OperationError> = await getUserUseCase().execute('user-001');

    expect(result).toMatchObject({
      ok: false,
      error: {
        code: 'UNKNOWN_ERROR',
      },
    });
  });
});
