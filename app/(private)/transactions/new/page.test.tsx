// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getPageSession } from '@composition/security/get-page-session';
import { getConfirmationAvailability } from '@composition/transactions/get-confirmation-availability';
import NewTransactionPage from './page';

const { execute, redirect } = vi.hoisted(() => ({
  execute: vi.fn(),
  redirect: vi.fn((path: string): never => {
    throw new Error(path);
  }),
}));

vi.mock('next/navigation', () => ({ redirect }));
vi.mock('@composition/security/get-page-session', () => ({ getPageSession: vi.fn() }));
vi.mock('@composition/use-cases/get-wallet-use-case', () => ({
  getWalletUseCase: () => ({ execute }),
}));
vi.mock('@composition/transactions/get-confirmation-availability', () => ({
  getConfirmationAvailability: vi.fn(),
}));
vi.mock('@composition/transactions/new-transaction-screen', () => ({
  NewTransactionScreen: MockNewTransactionScreen,
}));

/**
 * Expone el saldo entregado por la página a la captura.
 *
 * @param props - Saldo de prueba en centavos.
 * @returns Saldo visible para la aserción.
 */
function MockNewTransactionScreen({ balanceInCents }: Record<'balanceInCents', number>) {
  return <p>Saldo de captura: {balanceInCents}</p>;
}

describe('NewTransactionPage', () => {
  beforeEach(() => {
    vi.mocked(getPageSession).mockResolvedValue({
      id: 'session-001',
      userId: 'user-001',
      issuedAt: 1,
      expiresAt: 2,
    });
    execute.mockResolvedValue({ ok: true, value: { balance: { cents: 500000 } } });
  });

  it('redirige a Login sin leer datos privados cuando falta la sesión', async () => {
    vi.mocked(getPageSession).mockResolvedValueOnce(null);
    await expect(NewTransactionPage()).rejects.toThrow('/login');
    expect(redirect).toHaveBeenCalledWith('/login');
    expect(execute).not.toHaveBeenCalled();
    expect(getConfirmationAvailability).not.toHaveBeenCalled();
  });

  it('entrega el saldo del titular a una captura disponible', async () => {
    vi.mocked(getConfirmationAvailability).mockResolvedValueOnce({ status: 'available' });
    render(await NewTransactionPage());
    expect(execute).toHaveBeenCalledExactlyOnceWith('user-001');
    expect(getConfirmationAvailability).toHaveBeenCalledExactlyOnceWith('user-001');
    expect(screen.getByText('Saldo de captura: 500000')).toBeVisible();
  });

  it.each([
    ['pending', 'Transferencia en procesamiento'],
    ['unavailable', 'Confirmación no disponible'],
  ] as const)('mantiene cerrada la captura cuando la cartera está %s', async (status, title) => {
    vi.mocked(getConfirmationAvailability).mockResolvedValueOnce({ status });
    render(await NewTransactionPage());
    expect(screen.getByText(title)).toBeVisible();
    expect(screen.queryByText(/Saldo de captura/)).not.toBeInTheDocument();
  });

  it('ofrece recuperar el comprobante de la reserva confirmada', async () => {
    vi.mocked(getConfirmationAvailability).mockResolvedValueOnce({
      status: 'confirmed',
      transactionId: 'transfer-001',
    });
    render(await NewTransactionPage());
    expect(screen.getByRole('link', { name: 'Ver comprobante' })).toHaveAttribute(
      'href',
      '/transactions/receipt/transfer-001'
    );
    expect(screen.queryByText(/Saldo de captura/)).not.toBeInTheDocument();
  });

  it('muestra el error de saldo sin consultar la disponibilidad', async () => {
    execute.mockResolvedValueOnce({ ok: false, error: { code: 'NOT_FOUND' } });
    render(await NewTransactionPage());
    expect(screen.getByText('Saldo no disponible')).toBeVisible();
    expect(getConfirmationAvailability).not.toHaveBeenCalled();
  });
});
