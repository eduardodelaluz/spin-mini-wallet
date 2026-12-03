import { describe, expect, it, vi } from 'vitest';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { HttpContactRepository } from '@modules/contacts/infrastructure/repositories/http-contact.repository';
import { ContactMapper } from '@modules/contacts/infrastructure/mappers/contact.mapper';
import { UuidGenerator } from '@shared/infrastructure/identity/uuid-generator';
import { CreateContactUseCase } from '@modules/contacts/application/create-contact/create-contact.use-case';
import { getCreateContactUseCase } from './get-create-contact-use-case';

vi.mock('server-only', () => ({}));
vi.mock('@composition/http/get-server-http-client', () => ({
  getServerHttpClient: vi.fn(),
}));
vi.mock('@modules/contacts/infrastructure/repositories/http-contact.repository', { spy: true });
vi.mock('@shared/infrastructure/identity/uuid-generator', { spy: true });
vi.mock('@modules/contacts/application/create-contact/create-contact.use-case', { spy: true });

describe('getCreateContactUseCase', (): void => {
  it('debe conectar el repositorio y el generador de identificadores', (): void => {
    const httpClient: HttpClient = {
      get: vi.fn<() => Promise<never>>(),
      post: vi.fn<() => Promise<never>>(),
      put: vi.fn<() => Promise<never>>(),
      patch: vi.fn<() => Promise<never>>(),
      delete: vi.fn<() => Promise<never>>(),
      head: vi.fn<() => Promise<never>>(),
    };
    vi.mocked(getServerHttpClient).mockReturnValue(httpClient);
    vi.spyOn(UuidGenerator.prototype, 'generate').mockReturnValue('contact-001');

    getCreateContactUseCase();

    expect(HttpContactRepository).toHaveBeenCalledWith(httpClient, expect.any(ContactMapper));

    const generator: UuidGenerator | undefined = vi.mocked(UuidGenerator).mock.instances[0];

    expect(CreateContactUseCase).toHaveBeenCalledWith(
      vi.mocked(HttpContactRepository).mock.instances[0],
      generator
    );
    expect(generator?.generate()).toBe('contact-001');
  });
});
