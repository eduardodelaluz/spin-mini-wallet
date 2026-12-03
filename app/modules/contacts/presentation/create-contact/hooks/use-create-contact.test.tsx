// @vitest-environment jsdom
import { QueryClient, QueryClientProvider, type UseMutationResult } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';
import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import { CONTACTS_QUERY_KEYS } from '../../shared/constants/contacts-query-keys.constant';
import { useCreateContact } from './use-create-contact';
import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
import type { RegisterContactInput } from '@modules/contacts/application/contracts/register-contact-input.interface';

describe('useCreateContact', (): void => {
  const contact = {
    id: 'contact-005',
    name: 'María López',
    reference: 'mock-005',
    favorite: true,
  };
  const input = {
    name: contact.name,
    reference: contact.reference,
    favorite: true,
  };

  /**
   * Construye un proveedor de pruebas.
   *
   * @param client - Cliente de consultas.
   * @returns Componente proveedor.
   */
  function createWrapper(client: QueryClient): (props: LayoutProps) => ReactElement {
    return function Wrapper({ children }: LayoutProps): ReactElement {
      return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    };
  }

  it('debe registrar un contacto y actualizar la caché', async (): Promise<void> => {
    const queryClient = new QueryClient();
    const gateway: ContactsGateway = {
      findFavorites: vi.fn(),
      create: vi.fn().mockResolvedValue(contact),
    };
    const { result } = renderHook(() => useCreateContact(gateway), {
      wrapper: createWrapper(queryClient),
    });

    await act(async (): Promise<void> => {
      await result.current.mutateAsync(input);
    });

    expect(gateway.create).toHaveBeenCalledWith(input);
    expect(queryClient.getQueryData(CONTACTS_QUERY_KEYS.favorites)).toEqual([contact]);
  });

  it('debe evitar duplicados en la caché', async (): Promise<void> => {
    const queryClient = new QueryClient();

    queryClient.setQueryData(CONTACTS_QUERY_KEYS.favorites, [contact]);

    const gateway: ContactsGateway = {
      findFavorites: vi.fn(),
      create: vi.fn().mockResolvedValue(contact),
    };

    const { result } = renderHook(
      (): UseMutationResult<ContactSummary, Error, RegisterContactInput> =>
        useCreateContact(gateway),
      {
        wrapper: createWrapper(queryClient),
      }
    );

    await act(async (): Promise<void> => {
      await result.current.mutateAsync(input);
    });

    expect(queryClient.getQueryData(CONTACTS_QUERY_KEYS.favorites)).toEqual([contact]);
  });

  it('debe conservar la caché cuando el registro falla', async (): Promise<void> => {
    const queryClient = new QueryClient();

    queryClient.setQueryData(CONTACTS_QUERY_KEYS.favorites, []);

    const gateway: ContactsGateway = {
      findFavorites: vi.fn(),

      create: vi.fn().mockRejectedValue(new Error('Contacto duplicado')),
    };

    const { result } = renderHook(
      (): UseMutationResult<ContactSummary, Error, RegisterContactInput> =>
        useCreateContact(gateway),
      {
        wrapper: createWrapper(queryClient),
      }
    );

    await act(async (): Promise<void> => {
      await expect(result.current.mutateAsync(input)).rejects.toThrow('Contacto duplicado');
    });

    expect(gateway.create).toHaveBeenCalledTimes(1);
    expect(queryClient.getQueryData(CONTACTS_QUERY_KEYS.favorites)).toEqual([]);
  });
});
