// @vitest-environment jsdom
import { QueryClient, QueryClientProvider, type UseQueryResult } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';
import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import { useFavoriteContacts } from './use-favorite-contacts';
import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';

describe('useFavoriteContacts', (): void => {
  /**
   * Construye un proveedor independiente
   * para cada escenario de prueba.
   *
   * @returns Componente proveedor de pruebas.
   */
  function createWrapper(): (props: LayoutProps) => ReactElement {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          gcTime: 0,
        },
      },
    });

    return function Wrapper({ children }: LayoutProps): ReactElement {
      return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    };
  }

  it('debe recuperar los contactos favoritos', async (): Promise<void> => {
    const contacts = [
      {
        id: 'contact-001',
        name: 'Ana Martínez',
        reference: 'mock-001',
        favorite: true,
      },
    ];
    const gateway: ContactsGateway = {
      findFavorites: vi.fn().mockResolvedValue(contacts),
      create: vi.fn(),
    };
    const { result } = renderHook(
      (): UseQueryResult<readonly ContactSummary[], Error> => useFavoriteContacts(gateway),
      {
        wrapper: createWrapper(),
      }
    );

    await waitFor((): void => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(contacts);
    expect(gateway.findFavorites).toHaveBeenCalledTimes(1);
  });

  it('debe manejar una colección vacía', async (): Promise<void> => {
    const gateway: ContactsGateway = {
      findFavorites: vi.fn().mockResolvedValue([]),
      create: vi.fn(),
    };
    const { result } = renderHook(
      (): UseQueryResult<readonly ContactSummary[], Error> => useFavoriteContacts(gateway),
      {
        wrapper: createWrapper(),
      }
    );

    await waitFor((): void => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual([]);
  });

  it('debe manejar errores sin repetir la solicitud', async (): Promise<void> => {
    const gateway: ContactsGateway = {
      findFavorites: vi.fn().mockRejectedValue(new Error('Servicio no disponible')),

      create: vi.fn(),
    };
    const { result } = renderHook(
      (): UseQueryResult<readonly ContactSummary[], Error> => useFavoriteContacts(gateway),
      {
        wrapper: createWrapper(),
      }
    );

    await waitFor((): void => {
      expect(result.current.isError).toBe(true);
    });

    expect(gateway.findFavorites).toHaveBeenCalledTimes(1);
  });
});
