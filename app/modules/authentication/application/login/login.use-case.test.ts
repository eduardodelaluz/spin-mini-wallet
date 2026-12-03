import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApplicationError } from '@shared/application/errors/application.error';
import { User } from '../../domain/entities/user.entity';
import type { UserRepository } from '../ports/user-repository.port';
import { LoginUseCase } from './login.use-case';
import type { Result } from '@shared/domain/result/result.type';
import type { DomainError } from '@shared/domain/errors/domain.error';
import type { OperationError } from '@shared/application/types/operation-error.type';

describe('Inicio de sesión simulado', (): void => {
  const repository = {
    findById: vi.fn<UserRepository['findById']>(),
    findByIdentifier: vi.fn<UserRepository['findByIdentifier']>(),
  } satisfies UserRepository;

  const useCase = new LoginUseCase(repository);

  beforeEach((): void => {
    vi.resetAllMocks();
  });

  it('debe iniciar sesión mediante email', async (): Promise<void> => {
    const user: Result<User, DomainError> = User.create({
      id: 'user-001',
      name: 'Usuario Demo',
    });

    if (!user.ok) {
      throw user.error;
    }

    repository.findByIdentifier.mockResolvedValue(user.value);

    const result: Result<User, OperationError> = await useCase.execute(' DEMO@example.com ');

    expect(result.ok).toBe(true);
    expect(repository.findByIdentifier).toHaveBeenCalledWith('demo@example.com');
  });

  it('debe normalizar un teléfono', async (): Promise<void> => {
    repository.findByIdentifier.mockResolvedValue(null);

    await useCase.execute('(000) 000-0001');

    expect(repository.findByIdentifier).toHaveBeenCalledWith('0000000001');
  });

  it.each(['', 'correo-invalido', '12345', 'demo@'])(
    'debe rechazar %s',
    async (input): Promise<void> => {
      const result: Result<User, OperationError> = await useCase.execute(input);

      expect(result).toMatchObject({
        ok: false,
        error: {
          code: 'INVALID_INPUT',
        },
      });
      expect(repository.findByIdentifier).not.toHaveBeenCalled();
    }
  );

  it('debe manejar un usuario inexistente', async (): Promise<void> => {
    repository.findByIdentifier.mockResolvedValue(null);

    expect(await useCase.execute('demo@example.com')).toMatchObject({
      ok: false,
      error: {
        code: 'UNAUTHORIZED',
      },
    });
  });

  it('debe manejar errores de comunicación', async (): Promise<void> => {
    repository.findByIdentifier.mockRejectedValue(
      new ApplicationError('NETWORK_ERROR', 'Error de comunicación.', true)
    );

    expect(await useCase.execute('demo@example.com')).toMatchObject({
      ok: false,
      error: {
        code: 'NETWORK_ERROR',
        retryable: true,
      },
    });
  });
});
