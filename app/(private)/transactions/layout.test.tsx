// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';

import { useTransactionDraftStore } from '@modules/transactions/presentation/transaction-draft/hooks/use-transaction-draft-store';
import { selectTransactionDraftStatus } from '@modules/transactions/presentation/transaction-draft/selectors/select-transaction-draft-status';
import type { TransactionDraftStatus } from '@modules/transactions/presentation/transaction-draft/types/transaction-draft-status.type';
import TransactionsLayout from './layout';

import { TransactionDraftContext } from '@modules/transactions/presentation/transaction-draft/context/transaction-draft.context';
import { createTransactionDraftStore } from '@modules/transactions/presentation/transaction-draft/store/create-transaction-draft-store';
import { TransactionDraftNavigationGuard } from '@modules/transactions/presentation/transaction-draft/navigation/transaction-draft-navigation-guard';
import { useCancelTransactionDraft } from '@modules/transactions/presentation/transaction-draft/navigation/use-cancel-transaction-draft';

const navigation = vi.hoisted(() => ({
  pathname: '/transactions/new',
  router: { replace: vi.fn() },
  replaceBrowserLocation: vi.fn(),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => navigation.router,
  usePathname: () => navigation.pathname,
}));
vi.mock('@shared/presentation/utilities/replace-browser-location', () => ({
  replaceBrowserLocation: navigation.replaceBrowserLocation,
}));

beforeEach(() => {
  navigation.pathname = '/transactions/new';
  navigation.replaceBrowserLocation.mockReset();
});

/**
 * Componente utilizado para verificar
 * la disponibilidad del store.
 *
 * @returns Estado visible del borrador.
 */
function StoreConsumer(): ReactElement {
  const status: TransactionDraftStatus = useTransactionDraftStore(selectTransactionDraftStatus);

  return <p>{status}</p>;
}

describe('TransactionsLayout', (): void => {
  it('debe presentar el contenido descendiente', (): void => {
    render(
      <TransactionsLayout>
        <h1>Nueva transferencia</h1>
      </TransactionsLayout>
    );

    expect(
      screen.getByRole('heading', {
        name: 'Nueva transferencia',
      })
    ).toBeInTheDocument();
  });

  it('debe proporcionar el store de transferencias', (): void => {
    render(
      <TransactionsLayout>
        <StoreConsumer />
      </TransactionsLayout>
    );

    expect(screen.getByText('empty')).toBeInTheDocument();
  });
});

/**
 * Renderiza una acción de cancelación con el controlador real.
 * @returns Control para simular una cancelación explícita.
 */
function CancelButton(): ReactElement {
  const cancel = useCancelTransactionDraft();
  return <button onClick={cancel}>Cancelar</button>;
}

describe('TransactionDraftNavigationGuard', () => {
  it('oculta la revisión vacía y permite la captura tras el reemplazo', () => {
    navigation.pathname = '/transactions/review';
    const { rerender } = render(
      <TransactionsLayout>
        <p>Contenido</p>
      </TransactionsLayout>
    );
    expect(screen.queryByText('Contenido')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toBeVisible();
    expect(navigation.router.replace).toHaveBeenCalledWith('/transactions/new');

    navigation.pathname = '/transactions/new';
    rerender(
      <TransactionsLayout>
        <p>Contenido</p>
      </TransactionsLayout>
    );
    expect(screen.getByText('Contenido')).toBeVisible();
    expect(navigation.router.replace).toHaveBeenCalledOnce();
  });

  it.each(['submitting', 'uncertain'] as const)('reemplaza captura bloqueada en %s', (status) => {
    const store = createTransactionDraftStore({ generateIdempotencyKey: () => 'operation-001' });
    store.getState().saveDraft({ amountInCents: 35000, recipientId: 'contact-001' });
    const page = (
      <TransactionDraftContext.Provider value={store}>
        <TransactionDraftNavigationGuard>
          <p>Contenido</p>
        </TransactionDraftNavigationGuard>
      </TransactionDraftContext.Provider>
    );
    const { rerender } = render(page);
    expect(screen.getByText('Contenido')).toBeVisible();

    act(() => {
      store.getState().beginSubmission();
      if (status === 'uncertain') store.getState().markUncertain();
    });
    expect(screen.queryByText('Contenido')).not.toBeInTheDocument();
    expect(navigation.router.replace).toHaveBeenCalledWith('/transactions/review');

    navigation.pathname = '/transactions/review';
    rerender(
      <TransactionDraftContext.Provider value={store}>
        <TransactionDraftNavigationGuard>
          <p>Contenido</p>
        </TransactionDraftNavigationGuard>
      </TransactionDraftContext.Provider>
    );
    expect(screen.getByText('Contenido')).toBeVisible();
    expect(navigation.router.replace).toHaveBeenCalledOnce();
    expect(store.getState().draft?.idempotencyKey).toBe('operation-001');
  });

  it.each(['/transactions/new', '/transactions/review'])(
    'da prioridad a cancelar desde %s',
    (pathname) => {
      navigation.pathname = pathname;
      const store = createTransactionDraftStore({ generateIdempotencyKey: () => 'operation-001' });
      store.getState().saveDraft({ amountInCents: 35000, recipientId: 'contact-001' });
      const states: Array<[boolean, string]> = [];
      const unsubscribe = store.subscribe((state) => states.push([state.isLeaving, state.status]));
      render(
        <TransactionDraftContext.Provider value={store}>
          <TransactionDraftNavigationGuard>
            <CancelButton />
          </TransactionDraftNavigationGuard>
        </TransactionDraftContext.Provider>
      );

      fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
      unsubscribe();
      expect(states).toEqual([
        [true, 'draft'],
        [true, 'empty'],
      ]);
      expect(store.getState().draft).toBeNull();
      expect(navigation.replaceBrowserLocation).toHaveBeenCalledExactlyOnceWith('/home');
      expect(navigation.router.replace).not.toHaveBeenCalled();
      expect(screen.getByRole('status')).toBeVisible();
      expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
    }
  );

  it('libera la salida y conserva el intento si falla el reemplazo del documento', () => {
    navigation.pathname = '/transactions/review';
    navigation.replaceBrowserLocation.mockImplementationOnce(() => {
      throw new Error('Navegación fallida');
    });
    const store = createTransactionDraftStore({ generateIdempotencyKey: () => 'operation-001' });
    const draft = store.getState().saveDraft({ amountInCents: 35000, recipientId: 'contact-001' });
    render(
      <TransactionDraftContext.Provider value={store}>
        <TransactionDraftNavigationGuard>
          <CancelButton />
        </TransactionDraftNavigationGuard>
      </TransactionDraftContext.Provider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(store.getState()).toMatchObject({ status: 'draft', isLeaving: false, draft });
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    expect(navigation.router.replace).not.toHaveBeenCalled();
  });
});
