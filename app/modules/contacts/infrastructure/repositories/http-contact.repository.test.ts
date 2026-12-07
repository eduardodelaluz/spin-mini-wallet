import { describe, expect, it, vi } from 'vitest';

import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { ContactMapper } from '../mappers/contact.mapper';
import { HttpContactRepository } from './http-contact.repository';

describe('HttpContactRepository', () => {
  it('debe aceptar una búsqueda por referencia sin resultados antes de registrar', async () => {
    const get = vi.fn().mockResolvedValue({
      data: [],
      status: 200,
      correlationId: 'cert-078',
      attempts: 1,
      durationMs: 1,
    });
    const client: HttpClient = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
      head: vi.fn(),
    };
    const repository = new HttpContactRepository(client, new ContactMapper());

    await expect(repository.findByReferenceAndUserId('cert-078', 'user-001')).resolves.toBeNull();
    expect(get).toHaveBeenCalledWith('/contacts', {
      params: { reference: 'cert-078', userId: 'user-001' },
    });
  });
});
