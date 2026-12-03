// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BalanceCard } from './balance-card';

describe('BalanceCard', (): void => {
  it('debe mostrar el saldo disponible', (): void => {
    render(
      <BalanceCard
        wallet={{
          balanceInCents: 500_000,
          currency: 'MXN',
        }}
      />
    );

    expect(screen.getByText('$5,000.00')).toBeInTheDocument();
  });

  it('debe representar correctamente un saldo en cero', (): void => {
    render(
      <BalanceCard
        wallet={{
          balanceInCents: 0,
          currency: 'MXN',
        }}
      />
    );

    expect(screen.getByText('$0.00')).toBeInTheDocument();
  });

  it('debe conservar la precisión de los centavos', (): void => {
    render(
      <BalanceCard
        wallet={{
          balanceInCents: 1050,
          currency: 'MXN',
        }}
      />
    );

    expect(screen.getByText('$10.50')).toBeInTheDocument();
  });

  it('debe mostrar la moneda correspondiente', (): void => {
    render(
      <BalanceCard
        wallet={{
          balanceInCents: 100,
          currency: 'MXN',
        }}
      />
    );

    expect(screen.getByText(/MXN/)).toBeInTheDocument();
  });
});
