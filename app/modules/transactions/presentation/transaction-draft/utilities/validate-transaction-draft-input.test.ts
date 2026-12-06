import { describe, expect, it } from 'vitest';

import { TransactionDraftError } from '../errors/transaction-draft.error';
import { validateTransactionDraftInput } from './validate-transaction-draft-input';

describe('validateTransactionDraftInput', (): void => {
  it('debe aceptar un importe y destinatario válidos', (): void => {
    expect((): void =>
      validateTransactionDraftInput({
        amountInCents: 10000,
        recipientId: 'contact-001',
      })
    ).not.toThrow();
  });

  it.each([0, -100, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
    'debe rechazar el importe inválido %s',
    (amountInCents: number): void => {
      expect((): void =>
        validateTransactionDraftInput({
          amountInCents,
          recipientId: 'contact-001',
        })
      ).toThrow(TransactionDraftError);
    }
  );

  it.each(['', ' ', '   '])('debe rechazar destinatarios vacíos', (recipientId: string): void => {
    expect((): void =>
      validateTransactionDraftInput({
        amountInCents: 10000,
        recipientId,
      })
    ).toThrow(TransactionDraftError);
  });
});
