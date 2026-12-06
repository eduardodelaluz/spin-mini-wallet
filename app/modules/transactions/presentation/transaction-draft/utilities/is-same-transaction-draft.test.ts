import { describe, expect, it } from 'vitest';

import type { TransactionDraft } from '../contracts/transaction-draft.interface';
import { isSameTransactionDraft } from './is-same-transaction-draft';

describe('isSameTransactionDraft', (): void => {
  const draft: TransactionDraft = {
    amountInCents: 10000,
    recipientId: 'contact-001',
    idempotencyKey: 'key-001',
  };

  it('debe identificar un borrador sin cambios', (): void => {
    expect(
      isSameTransactionDraft(draft, {
        amountInCents: 10000,
        recipientId: 'contact-001',
      })
    ).toBe(true);
  });

  it('debe identificar un cambio de importe', (): void => {
    expect(
      isSameTransactionDraft(draft, {
        amountInCents: 20000,
        recipientId: 'contact-001',
      })
    ).toBe(false);
  });

  it('debe identificar un cambio de destinatario', (): void => {
    expect(
      isSameTransactionDraft(draft, {
        amountInCents: 10000,
        recipientId: 'contact-002',
      })
    ).toBe(false);
  });

  it('debe manejar la ausencia de un borrador', (): void => {
    expect(
      isSameTransactionDraft(null, {
        amountInCents: 10000,
        recipientId: 'contact-001',
      })
    ).toBe(false);
  });
});
