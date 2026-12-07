// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TransactionReviewSummary } from './transaction-review-summary';
describe('TransactionReviewSummary', () => {
  it('presenta destinatario y resumen', () => {
    render(
      <TransactionReviewSummary
        summary={{
          recipient: {
            id: 'contact-001',
            name: 'Ana Martínez',
            reference: 'mock-001',
            favorite: true,
          },
          amountInCents: 35000,
          balanceInCents: 500000,
          remainingBalanceInCents: 465000,
        }}
      />
    );
    expect(screen.getByText('Ana Martínez')).toBeInTheDocument();
    expect(screen.getByText('mock-001')).toBeInTheDocument();
    expect(screen.getAllByText('$350.00')).toHaveLength(1);
    expect(screen.getByText('−$350.00')).toBeInTheDocument();
    expect(screen.getByText('$5,000.00')).toBeInTheDocument();
    expect(screen.getByText('$4,650.00')).toBeInTheDocument();
  });
});
