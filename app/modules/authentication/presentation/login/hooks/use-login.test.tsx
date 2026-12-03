// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, type Mock, vi } from 'vitest';

import { QueryProvider } from '@shared/presentation/providers/query/query-provider';
import { useLogin } from './use-login';

describe('useLogin', (): void => {
  it('debe iniciar en estado inactivo', (): void => {
    const action: Mock = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useLogin(action), {
      wrapper: QueryProvider,
    });

    expect(result.current.isIdle).toBe(true);
  });

  it('debe ejecutar la acción de autenticación', async (): Promise<void> => {
    const action: Mock = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useLogin(action), {
      wrapper: QueryProvider,
    });

    await act(async (): Promise<void> => {
      await result.current.mutateAsync({
        identifier: 'demo@example.com',
      });
    });
    await waitFor((): void => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(action).toHaveBeenCalledWith({
      identifier: 'demo@example.com',
    });
  });

  it('debe exponer el error de autenticación', async (): Promise<void> => {
    const error = new Error('Error de autenticación');
    const action: Mock = vi.fn().mockRejectedValue(error);
    const { result } = renderHook(() => useLogin(action), {
      wrapper: QueryProvider,
    });

    act((): void => {
      result.current.mutate({
        identifier: 'demo@example.com',
      });
    });

    await waitFor((): void => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBe(error);
    expect(action).toHaveBeenCalledTimes(1);
  });
});
