// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { TransactionReviewController } from '../../contracts/transaction-review-controller.interface';
import type { TransactionReviewState } from '../../contracts/transaction-review-state.type';
import { useTransactionReview } from '../../hooks/use-transaction-review';
import { TransactionReview } from './transaction-review';

vi.mock('../../hooks/use-transaction-review', () => ({ useTransactionReview: vi.fn() }));

/**
 * Renderiza una vista con el estado indicado y acciones observables.
 * @param state - Estado suministrado por el controlador.
 * @param isFetching - Indica si el reintento está en curso.
 * @returns Acciones entregadas a la vista.
 */
function setup(state: TransactionReviewState, isFetching = false): TransactionReviewController {
  const controller = { state, isFetching, edit: vi.fn(), cancel: vi.fn(), retry: vi.fn() };
  vi.mocked(useTransactionReview).mockReturnValue(controller);
  render(
    <TransactionReview
      balanceInCents={500000}
      gateway={{ findFavorites: vi.fn(), create: vi.fn() }}
    />
  );
  return controller;
}

describe('TransactionReview', () => {
  it('ofrece volver a captura cuando no existe borrador', () => {
    setup({ status: 'empty' });
    expect(screen.getByRole('link', { name: 'Nueva transferencia' })).toHaveAttribute(
      'href',
      '/transactions/new'
    );
    expect(
      screen.queryByRole('button', { name: 'Confirmar transferencia' })
    ).not.toBeInTheDocument();
  });

  it('bloquea la revisión durante una operación pendiente', () => {
    setup({ status: 'locked' });
    expect(screen.getByText('Transferencia en procesamiento')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /editar|cancelar|confirmar/i })
    ).not.toBeInTheDocument();
  });

  it('muestra la carga del destinatario', () => {
    setup({ status: 'loading' });
    expect(screen.getByRole('status')).toHaveTextContent('Consultando destinatario');
  });

  it('permite reintentar tras un error', () => {
    const controller = setup({ status: 'error' });
    expect(screen.getByText('No fue posible consultar el destinatario')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(controller.retry).toHaveBeenCalledOnce();
  });

  it('bloquea el botón durante un reintento', () => {
    const controller = setup({ status: 'error' }, true);
    const retry = screen.getByRole('button', { name: /reintentar/i });
    expect(retry).toBeDisabled();
    fireEvent.click(retry);
    expect(controller.retry).not.toHaveBeenCalled();
  });

  it('explica los datos inválidos sin ofrecer confirmación', () => {
    setup({ status: 'invalid', message: 'El destinatario no está disponible.' });
    expect(screen.getByText('El destinatario no está disponible.')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Confirmar transferencia' })
    ).not.toBeInTheDocument();
  });

  it('muestra la revisión, permite editar y cancelar y deshabilita confirmar', () => {
    const controller = setup({
      status: 'ready',
      summary: {
        recipient: {
          id: 'contact-001',
          name: 'Ana Martínez',
          reference: 'mock-001',
          favorite: true,
        },
        amountInCents: 35000,
        balanceInCents: 500000,
        remainingBalanceInCents: 465000,
      },
    });
    expect(screen.getByText('Ana Martínez')).toBeInTheDocument();
    expect(screen.getByText('$350.00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirmar transferencia' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Editar transferencia' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar transferencia' }));
    expect(controller.edit).toHaveBeenCalledOnce();
    expect(controller.cancel).toHaveBeenCalledOnce();
  });
});
