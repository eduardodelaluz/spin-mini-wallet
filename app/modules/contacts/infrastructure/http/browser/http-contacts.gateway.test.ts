import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
import { HttpContactsGateway } from './http-contacts.gateway';

describe('HttpContactsGateway', (): void => {
  const contact: ContactSummary = {
    id: 'contact-001',
    name: 'Ana Martínez',
    reference: 'mock-001',
    favorite: true,
  };
  const secondContact: ContactSummary = {
    id: 'contact-003',
    name: 'María López',
    reference: 'mock-003',
    favorite: true,
  };
  const favorite = { ...contact, userId: 'user-001' };
  const meta = { requestId: 'request-001' };
  const httpClient: HttpClient = {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    head: vi.fn(),
  };
  const gateway = new HttpContactsGateway(httpClient);

  beforeEach((): void => {
    vi.resetAllMocks();
  });

  it('debe recuperar los contactos favoritos', async (): Promise<void> => {
    vi.mocked(httpClient.get).mockResolvedValue({
      data: {
        data: [favorite, { ...secondContact, userId: 'user-001' }],
        meta,
      },
      status: 200,
      correlationId: 'correlation-001',
      attempts: 1,
      durationMs: 10,
    });

    await expect(gateway.findFavorites()).resolves.toEqual([contact, secondContact]);

    expect(httpClient.get).toHaveBeenCalledWith('/contacts', {});
  });

  it('debe aceptar una colección vacía', async (): Promise<void> => {
    vi.mocked(httpClient.get).mockResolvedValue({
      data: { data: [], meta },
      status: 200,
      correlationId: 'correlation-001',
      attempts: 1,
      durationMs: 10,
    });

    await expect(gateway.findFavorites()).resolves.toEqual([]);
  });

  it('debe propagar la señal de cancelación', async (): Promise<void> => {
    const controller = new AbortController();

    vi.mocked(httpClient.get).mockResolvedValue({
      data: { data: [], meta },
      status: 200,
      correlationId: 'correlation-001',
      attempts: 1,
      durationMs: 10,
    });

    await gateway.findFavorites(controller.signal);

    expect(httpClient.get).toHaveBeenCalledWith('/contacts', {
      signal: controller.signal,
    });
  });

  it('debe rechazar una respuesta inválida', async (): Promise<void> => {
    vi.mocked(httpClient.get).mockResolvedValue({
      data: { data: [{ id: 'contact-001' }], meta },
      status: 200,
      correlationId: 'correlation-001',
      attempts: 1,
      durationMs: 10,
    });

    await expect(gateway.findFavorites()).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });

  it('debe rechazar contactos duplicados', async (): Promise<void> => {
    vi.mocked(httpClient.get).mockResolvedValue({
      data: { data: [favorite, favorite], meta },
      status: 200,
      correlationId: 'correlation-001',
      attempts: 1,
      durationMs: 10,
    });

    await expect(gateway.findFavorites()).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });

  it('debe rechazar contactos que no sean favoritos', async (): Promise<void> => {
    vi.mocked(httpClient.get).mockResolvedValue({
      data: { data: [{ ...favorite, favorite: false }], meta },
      status: 200,
      correlationId: 'correlation-001',
      attempts: 1,
      durationMs: 10,
    });

    await expect(gateway.findFavorites()).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });

  it('debe propagar errores de comunicación', async (): Promise<void> => {
    vi.mocked(httpClient.get).mockRejectedValue(new Error('Error de comunicación'));

    await expect(gateway.findFavorites()).rejects.toThrow('Error de comunicación');
  });

  it('debe registrar un contacto sin reintentos automáticos', async (): Promise<void> => {
    const input = {
      name: contact.name,
      reference: contact.reference,
      favorite: true,
    };

    vi.mocked(httpClient.post).mockResolvedValue({
      data: { data: favorite, meta },
      status: 201,
      correlationId: 'correlation-002',
      attempts: 1,
      durationMs: 10,
    });

    await expect(gateway.create(input)).resolves.toEqual(contact);

    expect(httpClient.post).toHaveBeenCalledWith('/contacts', input, {
      skipRetry: true,
    });
  });

  it('debe rechazar un contacto registrado con estructura inválida', async (): Promise<void> => {
    vi.mocked(httpClient.post).mockResolvedValue({
      data: null,
      status: 201,
      correlationId: 'correlation-002',
      attempts: 1,
      durationMs: 10,
    });

    await expect(
      gateway.create({
        name: 'Ana Martínez',
        reference: 'mock-001',
        favorite: true,
      })
    ).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
});
