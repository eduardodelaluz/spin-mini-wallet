// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { MovementViewModel } from '../../contracts/movement-view-model.interface';
import { MovementList } from './movement-list';

const movement: MovementViewModel = {
  id: 'transaction-001',
  description: 'Transferencia enviada',
  amountInCents: 25_000,
  currency: 'MXN',
  createdAt: '2026-01-10T18:00:00.000Z',
  status: 'confirmed',
};

describe('MovementList', (): void => {
  it('debe presentar un estado vacío', (): void => {
    render(<MovementList movements={[]} />);

    expect(screen.getByText('Sin movimientos')).toBeInTheDocument();
  });

  it('debe presentar un movimiento disponible', (): void => {
    render(<MovementList movements={[movement]} />);

    expect(screen.getByText('Transferencia enviada')).toBeInTheDocument();
    expect(screen.getByText('-$250.00')).toBeInTheDocument();
  });

  it('debe utilizar una lista semántica', (): void => {
    render(<MovementList movements={[movement]} />);

    const list: HTMLElement = screen.getByRole('list', {
      name: 'Movimientos recientes',
    });

    expect(within(list).getAllByRole('listitem')).toHaveLength(1);
  });

  it('debe presentar todos los movimientos recibidos', (): void => {
    render(
      <MovementList
        movements={[
          movement,
          {
            ...movement,
            id: 'transaction-002',
          },
        ]}
      />
    );

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});
