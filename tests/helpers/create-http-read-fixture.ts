import { vi } from 'vitest';

import type { HttpClient } from '@shared/application/ports/http/http-client.interface';

/**
 * Prepara una respuesta HTTP sintética para probar un puerto de lectura.
 *
 * @param data - Contenido de la respuesta.
 * @returns Cliente inyectable y función de lectura controlable.
 */
export function createHttpReadFixture(data: unknown) {
  const get = vi.fn().mockResolvedValue({
    data,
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

  return { client, get };
}
