// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TransactionDraftProvider } from './transaction-draft-provider';
import { useTransactionDraftStore } from '../hooks/use-transaction-draft-store';
import { selectTransactionDraft } from '../selectors/select-transaction-draft';
import { selectTransactionDraftStatus } from '../selectors/select-transaction-draft-status';
import type { TransactionDraft } from '../contracts/transaction-draft.interface';
import type { TransactionDraftStore } from '../types/transaction-draft-store.type';
import type { TransactionDraftStatus } from '../types/transaction-draft-status.type';

describe('TransactionDraftProvider', (): void => {
  it('debe proporcionar el estado inicial', (): void => {
    const { result } = renderHook(
      (): TransactionDraft | null => useTransactionDraftStore(selectTransactionDraft),
      {
        wrapper: TransactionDraftProvider,
      }
    );

    expect(result.current).toBeNull();
  });

  it('debe notificar actualizaciones a los consumidores', (): void => {
    const { result } = renderHook(
      () => ({
        draft: useTransactionDraftStore(selectTransactionDraft),
        saveDraft: useTransactionDraftStore((state: TransactionDraftStore) => state.saveDraft),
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

    expect(result.current.draft?.amountInCents).toBe(10000);
  });

  it('debe conservar el store durante un nuevo renderizado', (): void => {
    const { result, rerender } = renderHook(
      () => ({
        draft: useTransactionDraftStore(selectTransactionDraft),
        saveDraft: useTransactionDraftStore((state: TransactionDraftStore) => state.saveDraft),
      }),
      {
        wrapper: TransactionDraftProvider,
      }
    );

    act((): void => {
      result.current.saveDraft({
        amountInCents: 20000,
        recipientId: 'contact-001',
      });
    });

    rerender();

    expect(result.current.draft?.amountInCents).toBe(20000);
  });

  it('debe aislar el estado entre proveedores', (): void => {
    const first = renderHook(
      () => ({
        draft: useTransactionDraftStore(selectTransactionDraft),
        saveDraft: useTransactionDraftStore((state: TransactionDraftStore) => state.saveDraft),
      }),
      {
        wrapper: TransactionDraftProvider,
      }
    );

    const second = renderHook(
      (): TransactionDraft | null => useTransactionDraftStore(selectTransactionDraft),
      {
        wrapper: TransactionDraftProvider,
      }
    );

    act((): void => {
      first.result.current.saveDraft({
        amountInCents: 10000,
        recipientId: 'contact-001',
      });
    });

    expect(first.result.current.draft).not.toBeNull();
    expect(second.result.current).toBeNull();
  });

  it('debe iniciar un nuevo estado al desmontar el proveedor', (): void => {
    const first = renderHook(
      () => useTransactionDraftStore((state: TransactionDraftStore) => state.saveDraft),
      {
        wrapper: TransactionDraftProvider,
      }
    );

    act((): void => {
      first.result.current({
        amountInCents: 10000,
        recipientId: 'contact-001',
      });
    });

    first.unmount();

    const second = renderHook(
      (): TransactionDraftStatus => useTransactionDraftStore(selectTransactionDraftStatus),
      {
        wrapper: TransactionDraftProvider,
      }
    );

    expect(second.result.current).toBe('empty');
  });

  it('debe detectar la ausencia del proveedor', (): void => {
    expect(() =>
      renderHook((): TransactionDraft | null => useTransactionDraftStore(selectTransactionDraft))
    ).toThrow('TransactionDraftProvider es obligatorio');
  });
});
