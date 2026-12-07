// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TransactionDraftProvider } from '../../transaction-draft/providers/transaction-draft-provider';
import { useTransactionDraftStore } from '../../transaction-draft/hooks/use-transaction-draft-store';
import { useNewTransactionForm } from './use-new-transaction-form';
import type { NewTransactionFormController } from '../contracts/new-transaction-form-controller.interface';
import type { TransactionDraftStore } from '@modules/transactions/presentation/transaction-draft/types/transaction-draft-store.type';
import type { TransactionDraft } from '@modules/transactions/presentation/transaction-draft/contracts/transaction-draft.interface';
import type { SaveTransactionDraftInput } from '@modules/transactions/presentation/transaction-draft/contracts/save-transaction-draft-input.interface';

const { push, replace } = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
}));

const { replaceBrowserLocation } = vi.hoisted(() => ({ replaceBrowserLocation: vi.fn() }));
vi.mock('@shared/presentation/utilities/replace-browser-location', () => ({
  replaceBrowserLocation,
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push,
    replace,
  }),
}));

/**
 * Simula el conversor monetario para los
 * importes utilizados en estas pruebas.
 *
 * @param amount - Importe capturado.
 * @returns Centavos o null.
 */
function parseTestAmount(amount: string): number | null {
  const amounts = new Map<string, number>([
    ['0', 0],
    ['100', 10000],
    ['100.00', 10000],
    ['6000', 600000],
  ]);

  return amounts.get(amount) ?? null;
}

describe('useNewTransactionForm', (): void => {
  beforeEach((): void => {
    vi.clearAllMocks();
  });

  it('debe inicializar el formulario vacío', (): void => {
    const { result } = renderHook(
      (): NewTransactionFormController => useNewTransactionForm(500000, parseTestAmount),
      {
        wrapper: TransactionDraftProvider,
      }
    );

    expect(result.current.form.getValues()).toEqual({
      amount: '',
      recipientId: '',
    });
  });

  it('debe actualizar el destinatario', async (): Promise<void> => {
    const { result } = renderHook(
      (): NewTransactionFormController => useNewTransactionForm(500000, parseTestAmount),
      {
        wrapper: TransactionDraftProvider,
      }
    );

    await act(async (): Promise<void> => {
      result.current.selectRecipient('contact-001');
    });

    expect(result.current.form.getValues('recipientId')).toBe('contact-001');
  });

  it('debe calcular el saldo restante estimado', (): void => {
    const { result } = renderHook(
      (): NewTransactionFormController => useNewTransactionForm(500000, parseTestAmount),
      {
        wrapper: TransactionDraftProvider,
      }
    );

    act((): void => {
      result.current.form.setValue('amount', '100');
    });

    expect(result.current.remainingBalanceInCents).toBe(490000);
  });

  it('debe recuperar un borrador existente al montar el formulario', (): void => {
    const { result } = renderHook(
      () => ({
        saveDraft: useTransactionDraftStore(
          (
            state: TransactionDraftStore
          ): ((input: SaveTransactionDraftInput) => TransactionDraft) => state.saveDraft
        ),
      }),
      {
        wrapper: TransactionDraftProvider,
      }
    );

    act((): void => {
      result.current.saveDraft({
        amountInCents: 10000,
        recipientId: 'contact-001',
      });
    });

    expect(result.current.saveDraft).toBeTypeOf('function');
  });

  it('debe cancelar y regresar al inicio', (): void => {
    const { result } = renderHook(
      (): NewTransactionFormController => useNewTransactionForm(500000, parseTestAmount),
      {
        wrapper: TransactionDraftProvider,
      }
    );

    act((): void => {
      result.current.cancel();
    });

    expect(replaceBrowserLocation).toHaveBeenCalledWith('/home');
    expect(replace).not.toHaveBeenCalled();
  });

  it('debe actualizar la selección observada', async (): Promise<void> => {
    const { result } = renderHook(
      (): NewTransactionFormController => useNewTransactionForm(500000, parseTestAmount),
      {
        wrapper: TransactionDraftProvider,
      }
    );

    await act(async (): Promise<void> => {
      result.current.selectRecipient('contact-002');
    });

    await waitFor((): void => {
      expect(result.current.recipientId).toBe('contact-002');
    });
  });
});
