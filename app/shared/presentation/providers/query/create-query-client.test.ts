import { describe, expect, it } from 'vitest';

import { createQueryClient } from './create-query-client';
import type { QueryClient } from '@tanstack/react-query';

describe('createQueryClient', (): void => {
  it('debe crear instancias independientes', (): void => {
    const firstClient: QueryClient = createQueryClient();
    const secondClient: QueryClient = createQueryClient();

    expect(firstClient).not.toBe(secondClient);
  });

  it('debe deshabilitar los reintentos de consultas', (): void => {
    const client: QueryClient = createQueryClient();

    expect(client.getDefaultOptions().queries?.retry).toBe(false);
  });

  it('debe deshabilitar los reintentos de mutaciones', (): void => {
    const client: QueryClient = createQueryClient();

    expect(client.getDefaultOptions().mutations?.retry).toBe(false);
  });

  it('debe establecer el tiempo de vigencia', (): void => {
    const client: QueryClient = createQueryClient();

    expect(client.getDefaultOptions().queries?.staleTime).toBe(30_000);
  });

  it('debe evitar consultas al recuperar el foco', (): void => {
    const client: QueryClient = createQueryClient();

    expect(client.getDefaultOptions().queries?.refetchOnWindowFocus).toBe(false);
  });
});
