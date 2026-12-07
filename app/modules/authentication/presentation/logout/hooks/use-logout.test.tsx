// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import type { QueryClient, UseMutationResult } from '@tanstack/react-query';
import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import type { Mock } from 'vitest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';
import { createQueryClient } from '@shared/presentation/providers/query/create-query-client';
import { useLogout } from './use-logout';

const mocks = vi.hoisted(() => ({
  replaceBrowserLocation: vi.fn(),
}));

vi.mock('@shared/presentation/utilities/replace-browser-location', () => ({
  replaceBrowserLocation: mocks.replaceBrowserLocation,
}));

describe('useLogout', (): void => {
  beforeEach((): void => {
    vi.clearAllMocks();
  });

  it('debe iniciar en estado inactivo', (): void => {
    const queryClient: QueryClient = createQueryClient();

    /**
     *
     */
    function Wrapper({ children }: LayoutProps): ReactElement {
      return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    }

    const { result } = renderHook((): UseMutationResult<void, Error, void> => useLogout(vi.fn()), {
      wrapper: Wrapper,
    });

    expect(result.current.isIdle).toBe(true);
  });

  it('debe limpiar la información privada al cerrar la sesión', async (): Promise<void> => {
    const queryClient: QueryClient = createQueryClient();

    queryClient.setQueryData(['wallet'], {
      balanceInCents: 500_000,
    });

    const cancelQueries = vi.spyOn(queryClient, 'cancelQueries');
    const clear = vi.spyOn(queryClient, 'clear');
    const action: Mock = vi.fn().mockResolvedValue(undefined);

    /**
     *
     */
    function Wrapper({ children }: LayoutProps): ReactElement {
      return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    }

    const { result } = renderHook((): UseMutationResult<void, Error, void> => useLogout(action), {
      wrapper: Wrapper,
    });

    await act(async (): Promise<void> => {
      await result.current.mutateAsync();
    });

    expect(action).toHaveBeenCalledTimes(1);
    expect(action).toHaveBeenCalledBefore(cancelQueries);
    expect(cancelQueries).toHaveBeenCalledBefore(clear);
    expect(clear).toHaveBeenCalledBefore(mocks.replaceBrowserLocation);
    expect(queryClient.getQueryData(['wallet'])).toBeUndefined();
    expect(mocks.replaceBrowserLocation).toHaveBeenCalledWith('/login');
  });

  it('debe conservar la sesión visual cuando falla el cierre', async (): Promise<void> => {
    const queryClient: QueryClient = createQueryClient();

    queryClient.setQueryData(['wallet'], {
      balanceInCents: 500_000,
    });

    const action: Mock = vi.fn().mockRejectedValue(new Error('Error de comunicación'));

    /**
     *
     */
    function Wrapper({ children }: LayoutProps): ReactElement {
      return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    }

    const { result } = renderHook((): UseMutationResult<void, Error, void> => useLogout(action), {
      wrapper: Wrapper,
    });

    act((): void => {
      result.current.mutate();
    });

    await waitFor((): void => {
      expect(result.current.isError).toBe(true);
    });

    expect(mocks.replaceBrowserLocation).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(['wallet'])).toBeDefined();
    expect(action).toHaveBeenCalledTimes(1);
  });
});
