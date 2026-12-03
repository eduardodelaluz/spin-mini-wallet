import { describe, expect, it, vi } from 'vitest';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { HttpUserRepository } from '@modules/authentication/infrastructure/repositories/http-user.repository';
import { UserMapper } from '@modules/authentication/infrastructure/mappers/user.mapper';
import { getLoginUseCase } from './get-login-use-case';
import type { Result } from '@shared/domain/result/result.type';
import type { User } from '@modules/authentication/domain/entities/user.entity';
import type { OperationError } from '@shared/application/types/operation-error.type';

vi.mock('server-only', () => ({}));
vi.mock('@composition/http/get-server-http-client', () => ({
  getServerHttpClient: vi.fn(),
}));
vi.mock('@modules/authentication/infrastructure/repositories/http-user.repository', { spy: true });

describe('getLoginUseCase', (): void => {
  it('debe conectar el repositorio y consultar el identificador', async (): Promise<void> => {
    const httpClient: HttpClient = {
      get: vi.fn<() => Promise<never>>(),
      post: vi.fn<() => Promise<never>>(),
      put: vi.fn<() => Promise<never>>(),
      patch: vi.fn<() => Promise<never>>(),
      delete: vi.fn<() => Promise<never>>(),
      head: vi.fn<() => Promise<never>>(),
    };
    vi.spyOn(httpClient, 'get').mockResolvedValue({
      data: [],
      status: 200,
      correlationId: 'test',
      attempts: 1,
      durationMs: 0,
    });
    vi.mocked(getServerHttpClient).mockReturnValue(httpClient);

    const result: Result<User, OperationError> =
      await getLoginUseCase().execute('demo@example.com');

    expect(result.ok).toBe(false);
    expect(httpClient.get).toHaveBeenCalledWith('/users', {
      params: { email: 'demo@example.com' },
    });
    expect(HttpUserRepository).toHaveBeenCalledWith(httpClient, expect.any(UserMapper));
  });
});
