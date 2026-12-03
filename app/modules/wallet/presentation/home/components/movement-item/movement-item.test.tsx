// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { MovementViewModel } from '../../contracts/movement-view-model.interface';
import { MovementItem } from './movement-item';

const movement: MovementViewModel = {
  id: 'transaction-001',
  description: 'Transferencia enviada',
  amountInCents: 25_000,
  currency: 'MXN',
  createdAt: '2026-01-10T18:00:00.000Z',
  status: 'confirmed',
};

describe('MovementItem', (): void => {
  it.each([
    ['confirmed', 'Confirmada'],
    ['pending', 'Pendiente'],
    ['rejected', 'Rechazada'],
  ] as const)('debe presentar el estado %s', (status, label): void => {
    render(
      <ul>
        <MovementItem
          movement={{
            ...movement,
            status,
          }}
        />
      </ul>
    );

    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('debe presentar un débito confirmado', (): void => {
    render(
      <ul>
        <MovementItem movement={movement} />
      </ul>
    );

    expect(screen.getByText('-$250.00')).toBeInTheDocument();
  });

  it('no debe representar una transacción rechazada como débito confirmado', (): void => {
    render(
      <ul>
        <MovementItem
          movement={{
            ...movement,
            status: 'rejected',
          }}
        />
      </ul>
    );

    expect(screen.getByText('$250.00')).toBeInTheDocument();

    expect(screen.queryByText('-$250.00')).not.toBeInTheDocument();
  });
});
