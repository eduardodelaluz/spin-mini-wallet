import { describe, expect, it, vi } from 'vitest';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { HttpContactRepository } from '@modules/contacts/infrastructure/repositories/http-contact.repository';
import { ContactMapper } from '@modules/contacts/infrastructure/mappers/contact.mapper';
import { GetFavoriteContactsUseCase } from '@modules/contacts/application/get-favorite-contacts/get-favorite-contacts.use-case';
import { getFavoriteContactsUseCase } from './get-favorite-contacts-use-case';

vi.mock('server-only', () => ({}));
vi.mock('@composition/http/get-server-http-client', () => ({
  getServerHttpClient: vi.fn(),
}));
vi.mock('@modules/contacts/infrastructure/repositories/http-contact.repository', { spy: true });
vi.mock('@modules/contacts/application/get-favorite-contacts/get-favorite-contacts.use-case', {
  spy: true,
});

describe('getFavoriteContactsUseCase', (): void => {
  it('debe conectar el repositorio de contactos', (): void => {
    const httpClient: HttpClient = {
      get: vi.fn<() => Promise<never>>(),
      post: vi.fn<() => Promise<never>>(),
      put: vi.fn<() => Promise<never>>(),
      patch: vi.fn<() => Promise<never>>(),
      delete: vi.fn<() => Promise<never>>(),
      head: vi.fn<() => Promise<never>>(),
    };
    vi.mocked(getServerHttpClient).mockReturnValue(httpClient);

    const useCase: GetFavoriteContactsUseCase = getFavoriteContactsUseCase();

    expect(HttpContactRepository).toHaveBeenCalledWith(httpClient, expect.any(ContactMapper));
    expect(GetFavoriteContactsUseCase).toHaveBeenCalledWith(
      vi.mocked(HttpContactRepository).mock.instances[0]
    );
    expect(useCase).toBeInstanceOf(GetFavoriteContactsUseCase);
  });
});
