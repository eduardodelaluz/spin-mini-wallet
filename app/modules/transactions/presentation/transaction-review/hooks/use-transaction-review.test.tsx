// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';
import { TransactionDraftContext } from '../../transaction-draft/context/transaction-draft.context';
import { createTransactionDraftStore } from '../../transaction-draft/store/create-transaction-draft-store';
import { useTransactionReview } from './use-transaction-review';

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
const { replaceBrowserLocation } = vi.hoisted(() => ({ replaceBrowserLocation: vi.fn() }));
vi.mock('@shared/presentation/utilities/replace-browser-location', () => ({
  replaceBrowserLocation,
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

/**
 * Contacto devuelto por el gateway de prueba.
 * @remarks
 * Tipo: `ContactSummary`. Acceso: privado al módulo. Mutabilidad: solo lectura.
 */
const contact: ContactSummary = {
  id: 'contact-001',
  name: 'Ana Martínez',
  reference: 'mock-001',
  favorite: true,
};

/**
 * Monta el controlador con contextos independientes para cada prueba.
 * @param startWithDraft - Indica si la revisión empieza con un borrador.
 * @param findFavorites - Respuesta controlada del gateway.
 * @returns Controlador renderizado y store que lo alimenta.
 */
function setup(
  startWithDraft = true,
  findFavorites = vi.fn<() => Promise<readonly ContactSummary[]>>().mockResolvedValue([contact])
) {
  const store = createTransactionDraftStore({ generateIdempotencyKey: () => 'operation-001' });
  if (startWithDraft) {
    store.getState().saveDraft({ amountInCents: 35000, recipientId: contact.id });
  }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const gateway = { findFavorites, create: vi.fn() };

  /**
   * Proporciona el cliente de consultas y el borrador.
   * @param props - Contenido de prueba.
   * @returns Contextos utilizados por el controlador.
   */
  function Wrapper({ children }: LayoutProps): ReactElement {
    return (
      <QueryClientProvider client={client}>
        <TransactionDraftContext.Provider value={store}>
          {children}
        </TransactionDraftContext.Provider>
      </QueryClientProvider>
    );
  }

  const { result } = renderHook(() => useTransactionReview(500000, gateway), { wrapper: Wrapper });
  return { result, store };
}

describe('useTransactionReview', () => {
  it('presenta el estado vacío y bloquea las acciones', () => {
    const findFavorites = vi.fn().mockResolvedValue([contact]);
    const { result } = setup(false, findFavorites);
    expect(result.current.state.status).toBe('empty');
    result.current.edit();
    result.current.cancel();
    result.current.retry();
    expect(findFavorites).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });

  it('pasa de carga a listo cuando se reciben los favoritos', async () => {
    const { result } = setup();
    expect(result.current.state.status).toBe('loading');
    await waitFor(() => expect(result.current.state.status).toBe('ready'));
  });

  it('permite reintentar una consulta fallida', async () => {
    const findFavorites = vi
      .fn<() => Promise<readonly ContactSummary[]>>()
      .mockRejectedValueOnce(new Error('Consulta fallida'))
      .mockResolvedValueOnce([contact]);
    const { result } = setup(true, findFavorites);
    await waitFor(() => expect(result.current.state.status).toBe('error'));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.state.status).toBe('ready'));
    expect(findFavorites).toHaveBeenCalledTimes(2);
  });

  it('presenta un borrador inválido cuando el favorito desaparece', async () => {
    const { result } = setup(true, vi.fn().mockResolvedValue([]));
    await waitFor(() => expect(result.current.state.status).toBe('invalid'));
  });

  it('vuelve a edición sin cambiar el borrador ni su clave', async () => {
    const { result, store } = setup();
    await waitFor(() => expect(result.current.state.status).toBe('ready'));

    const draft = store.getState().draft;
    result.current.edit();

    expect(replace).toHaveBeenCalledWith('/transactions/new');
    expect(store.getState().draft).toBe(draft);
    expect(store.getState().draft?.idempotencyKey).toBe('operation-001');
  });

  it('cancela el borrador y regresa a Inicio', async () => {
    const { result, store } = setup();
    await waitFor(() => expect(result.current.state.status).toBe('ready'));

    act(() => result.current.cancel());

    expect(store.getState()).toMatchObject({ status: 'empty', draft: null });
    expect(replaceBrowserLocation).toHaveBeenCalledWith('/home');
    expect(replace).not.toHaveBeenCalled();
  });

  it.each(['submitting', 'uncertain'] as const)(
    'bloquea acciones vigentes y previas en %s',
    async (status) => {
      const { result, store } = setup();
      await waitFor(() => expect(result.current.state.status).toBe('ready'));
      const previous = result.current;
      const draft = store.getState().draft;

      act(() => {
        store.getState().beginSubmission();
        if (status === 'uncertain') store.getState().markUncertain();
        previous.edit();
        previous.cancel();
      });

      expect(result.current.state.status).toBe('locked');
      result.current.edit();
      result.current.cancel();
      expect(store.getState()).toMatchObject({ status, draft });
      expect(replace).not.toHaveBeenCalled();
      expect(replaceBrowserLocation).not.toHaveBeenCalled();
    }
  );
});
