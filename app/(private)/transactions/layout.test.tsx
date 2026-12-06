// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';

import { useTransactionDraftStore } from '@modules/transactions/presentation/transaction-draft/hooks/use-transaction-draft-store';
import { selectTransactionDraftStatus } from '@modules/transactions/presentation/transaction-draft/selectors/select-transaction-draft-status';
import type { TransactionDraftStatus } from '@modules/transactions/presentation/transaction-draft/types/transaction-draft-status.type';
import TransactionsLayout from './layout';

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
