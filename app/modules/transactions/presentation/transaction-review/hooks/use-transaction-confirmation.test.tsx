// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';
import type {
  BrowserConfirmationResult,
  TransactionConfirmationGateway,
} from '../../../application/ports/transaction-confirmation-gateway.port';
import { TransactionDraftContext } from '../../transaction-draft/context/transaction-draft.context';
import { createTransactionDraftStore } from '../../transaction-draft/store/create-transaction-draft-store';
import { useTransactionConfirmation } from './use-transaction-confirmation';

const { replace, refresh } = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace, refresh }) }));

const key = '550e8400-e29b-41d4-a716-446655440000';
const confirmed: BrowserConfirmationResult = {
  status: 'confirmed',
  receipt: {
    transactionId: 'transfer-001',
    recipientName: 'Contacto de prueba',
    amountInCents: 1500,
    currency: 'MXN',
    confirmedAt: '2026-01-01T12:00:00.000Z',
    status: 'confirmed',
  },
};

/**
 * Monta la confirmación con un resultado y una sesión controlables.
 *
 * @returns Contextos, spies y resultado de la mutación.
 */
function setup() {
  const pending = Promise.withResolvers<BrowserConfirmationResult>();
  const client = new QueryClient();
  const store = createTransactionDraftStore({ generateIdempotencyKey: () => key });
  const draft = store.getState().saveDraft({ amountInCents: 1500, recipientId: 'contact-001' });
  const confirm = vi
    .fn<TransactionConfirmationGateway['confirm']>()
    .mockReturnValue(pending.promise);
  const isCurrentSession = vi
    .fn<TransactionConfirmationGateway['isCurrentSession']>()
    .mockResolvedValue(true);
  const gateway = { confirm, isCurrentSession, acknowledge: vi.fn() };

  /**
   * Proporciona los contextos de una sola revisión.
   *
   * @param props - Contenido del hook de prueba.
   * @returns Proveedores aislados.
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

  const hook = renderHook(({ session }) => useTransactionConfirmation(draft, gateway, session), {
    wrapper: Wrapper,
    initialProps: { session: 'session-001' },
  });
  return { ...hook, pending, draft, store, confirm, isCurrentSession };
}

describe('Confirmación desde la revisión', () => {
  beforeEach(() => {
    refresh.mockReset();
    replace.mockReset();
  });

  it('F02: adquiere el bloqueo sincrónico y descarta un segundo callback', async () => {
    const fixture = setup();
    const callback = fixture.result.current.confirm;
    act(() => {
      callback();
      expect(fixture.store.getState().status).toBe('submitting');
      callback();
    });
    await waitFor(() =>
      expect(fixture.confirm).toHaveBeenCalledExactlyOnceWith({
        ...fixture.draft,
        sessionId: 'session-001',
      })
    );
    expect(() => fixture.store.getState().clearDraft()).toThrow();
    expect(() => fixture.store.getState().saveDraft(fixture.draft)).toThrow();
    fixture.pending.resolve(confirmed);
    await waitFor(() => expect(fixture.result.current.receiptId).toBe('transfer-001'));
    expect(fixture.store.getState().draft).toBeNull();
    expect(refresh).toHaveBeenCalledOnce();
    expect(replace).toHaveBeenCalledExactlyOnceWith('/transactions/receipt/transfer-001');
  });

  it('F03: descarta la acción de un resumen que quedó obsoleto', () => {
    const fixture = setup();
    const callback = fixture.result.current.confirm;
    act(() => {
      fixture.store.getState().saveDraft({ ...fixture.draft, amountInCents: 2000 });
      callback();
    });
    expect(fixture.confirm).not.toHaveBeenCalled();
    expect(fixture.store.getState().status).toBe('draft');
  });

  it('F07: revalida la ruta del saldo y restaura el borrador rechazado', async () => {
    const fixture = setup();
    act(() => fixture.result.current.confirm());
    fixture.pending.resolve({ status: 'rejected', reason: 'INSUFFICIENT_FUNDS' });
    await waitFor(() => expect(fixture.store.getState().status).toBe('draft'));
    expect(fixture.store.getState().draft).toBe(fixture.draft);
    expect(fixture.result.current.rejectionMessage).toBe('El saldo disponible cambió.');
    expect(refresh).toHaveBeenCalledOnce();
    expect(replace).not.toHaveBeenCalled();
  });

  it('F10–F13: mantiene el borrador original bloqueado si no hay evidencia', async () => {
    const fixture = setup();
    act(() => fixture.result.current.confirm());
    fixture.pending.resolve({ status: 'uncertain' });
    await waitFor(() => expect(fixture.store.getState().status).toBe('uncertain'));
    expect(fixture.store.getState().draft).toBe(fixture.draft);
    expect(fixture.isCurrentSession).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
  });

  it('F14 y F15: conserva el comprobante ante errores posteriores de actualización y navegación', async () => {
    const fixture = setup();
    refresh.mockImplementationOnce(() => {
      throw new Error('Actualización de prueba');
    });
    replace.mockImplementationOnce(() => {
      throw new Error('Navegación de prueba');
    });
    act(() => fixture.result.current.confirm());
    fixture.pending.resolve(confirmed);

    await waitFor(() => expect(fixture.result.current.receiptId).toBe('transfer-001'));
    act(() => fixture.result.current.confirm());
    expect(fixture.store.getState().draft).toBeNull();
    expect(fixture.confirm).toHaveBeenCalledOnce();
  });

  it('F17: descarta una confirmación tardía al cambiar de sesión', async () => {
    const fixture = setup();
    act(() => fixture.result.current.confirm());
    await waitFor(() => expect(fixture.confirm).toHaveBeenCalledOnce());
    fixture.rerender({ session: 'session-002' });
    await act(async () => fixture.pending.resolve(confirmed));

    expect(fixture.isCurrentSession).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    expect(fixture.result.current.receiptId).toBeNull();
  });

  it('omite efectos de navegación si la sesión cambió en otra pestaña', async () => {
    const fixture = setup();
    fixture.isCurrentSession.mockResolvedValue(false);
    act(() => fixture.result.current.confirm());
    fixture.pending.resolve(confirmed);
    await waitFor(() => expect(fixture.result.current.receiptId).toBe('transfer-001'));
    expect(refresh).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });

  it('conserva el bloqueo si el rechazo llega sin poder verificar la sesión', async () => {
    const fixture = setup();
    fixture.isCurrentSession.mockRejectedValueOnce(new Error('Sesión no verificable'));
    act(() => fixture.result.current.confirm());
    fixture.pending.resolve({ status: 'rejected', reason: 'NOT_FOUND' });
    await waitFor(() => expect(fixture.store.getState().status).toBe('uncertain'));
    expect(fixture.store.getState().draft).toBe(fixture.draft);
    expect(refresh).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });

  it('impide confirmar otra vez un rechazo si falla la actualización de la ruta', async () => {
    const fixture = setup();
    refresh.mockImplementationOnce(() => {
      throw new Error('Actualización de prueba');
    });
    act(() => fixture.result.current.confirm());
    fixture.pending.resolve({ status: 'rejected', reason: 'NOT_FOUND' });
    await waitFor(() =>
      expect(fixture.result.current.rejectionMessage).toBe('El destinatario ya no está disponible.')
    );
    expect(fixture.result.current.canConfirm).toBe(false);
    act(() => fixture.result.current.confirm());
    expect(fixture.confirm).toHaveBeenCalledOnce();
  });

  it('marca incertidumbre si la mutación rechaza sin un resultado de negocio', async () => {
    const fixture = setup();
    act(() => fixture.result.current.confirm());
    fixture.pending.reject(new Error('Transporte interrumpido'));
    await waitFor(() => expect(fixture.store.getState().status).toBe('uncertain'));
    expect(fixture.store.getState().draft).toBe(fixture.draft);
    expect(fixture.isCurrentSession).not.toHaveBeenCalled();
  });
});
