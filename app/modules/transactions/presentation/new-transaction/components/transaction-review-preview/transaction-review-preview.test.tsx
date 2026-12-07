// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';

import { TransactionDraftProvider } from '@modules/transactions/presentation/transaction-draft/providers/transaction-draft-provider';
import { useTransactionDraftStore } from '@modules/transactions/presentation/transaction-draft/hooks/use-transaction-draft-store';
import { TransactionReviewPreview } from './transaction-review-preview';
import type { TransactionDraftStore } from '@modules/transactions/presentation/transaction-draft/types/transaction-draft-store.type';
import type { TransactionDraft } from '@modules/transactions/presentation/transaction-draft/contracts/transaction-draft.interface';
import type { SaveTransactionDraftInput } from '@modules/transactions/presentation/transaction-draft/contracts/save-transaction-draft-input.interface';

/**
 * Permite preparar un borrador de prueba.
 *
 * @returns Controles para preparar el estado.
 */
function DraftControls(): ReactElement {
  const saveDraft: (input: SaveTransactionDraftInput) => TransactionDraft =
    useTransactionDraftStore(
      (state: TransactionDraftStore): ((input: SaveTransactionDraftInput) => TransactionDraft) =>
        state.saveDraft
    );
  const beginSubmission: () => TransactionDraft = useTransactionDraftStore(
    (state: TransactionDraftStore): (() => TransactionDraft) => state.beginSubmission
  );

  return (
    <>
      <button
        type="button"
        onClick={(): void => {
          saveDraft({
            amountInCents: 10000,
            recipientId: 'contact-001',
          });
        }}
      >
        Preparar borrador
      </button>

      <button
        type="button"
        onClick={(): void => {
          beginSubmission();
        }}
      >
        Iniciar envío
      </button>
    </>
  );
}

describe('TransactionReviewPreview', (): void => {
  it('debe informar cuando no existe borrador', (): void => {
    render(
      <TransactionDraftProvider>
        <TransactionReviewPreview />
      </TransactionDraftProvider>
    );

    expect(screen.getByText('No existe una transferencia')).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: 'Iniciar transferencia',
      })
    ).toHaveAttribute('href', '/transactions/new');
  });

  it('debe presentar la información del borrador', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();

    render(
      <TransactionDraftProvider>
        <DraftControls />
        <TransactionReviewPreview />
      </TransactionDraftProvider>
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Preparar borrador',
      })
    );

    expect(screen.getByText('$100.00')).toBeInTheDocument();
    expect(screen.getByText('contact-001')).toBeInTheDocument();
  });

  it('debe mantener deshabilitada la confirmación', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();

    render(
      <TransactionDraftProvider>
        <DraftControls />
        <TransactionReviewPreview />
      </TransactionDraftProvider>
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Preparar borrador',
      })
    );

    expect(
      screen.getByRole('button', {
        name: 'Confirmar transferencia',
      })
    ).toBeDisabled();
  });

  it('debe bloquear la revisión de operaciones pendientes', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();

    render(
      <TransactionDraftProvider>
        <DraftControls />
        <TransactionReviewPreview />
      </TransactionDraftProvider>
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Preparar borrador',
      })
    );
    await user.click(
      screen.getByRole('button', {
        name: 'Iniciar envío',
      })
    );

    expect(screen.getByText('Transferencia pendiente')).toBeInTheDocument();
  });
});
