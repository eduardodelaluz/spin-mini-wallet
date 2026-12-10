// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { getPageSession } from '@composition/security/get-page-session';
import type { TransactionReviewScreenProps } from '@modules/transactions/presentation/transaction-review/contracts/transaction-review-screen-props.interface';
import TransactionReviewPage from './page';

const { execute, redirect } = vi.hoisted(() => ({
  execute: vi.fn(),
  redirect: vi.fn((path: string): never => {
    throw new Error(path);
  }),
}));

vi.mock('@composition/transactions/get-confirmation-availability', () => ({
  getConfirmationAvailability: vi.fn().mockResolvedValue({ status: 'available' }),
}));
vi.mock('@composition/security/get-page-session', () => ({ getPageSession: vi.fn() }));
vi.mock('@composition/use-cases/get-wallet-use-case', () => ({
  getWalletUseCase: () => ({ execute }),
}));
vi.mock('next/navigation', () => ({ redirect }));
vi.mock('@composition/transactions/transaction-review-screen', () => ({
  TransactionReviewScreen: ({ balanceInCents }: TransactionReviewScreenProps) => (
    <p>{balanceInCents}</p>
  ),
}));

describe('TransactionReviewPage', () => {
  it('envía el saldo de cada usuario autenticado a su pantalla', async () => {
    vi.mocked(getPageSession)
      .mockResolvedValueOnce({ id: 'session-001', userId: 'user-001', issuedAt: 1, expiresAt: 2 })
      .mockResolvedValueOnce({ id: 'session-002', userId: 'user-002', issuedAt: 1, expiresAt: 2 });
    execute
      .mockResolvedValueOnce({ ok: true, value: { balance: { cents: 500000 } } })
      .mockResolvedValueOnce({ ok: true, value: { balance: { cents: 250000 } } });

    const { rerender } = render(await TransactionReviewPage());
    expect(screen.getByRole('heading', { name: 'Revisa tu transferencia' })).toBeInTheDocument();
    expect(screen.getByText('500000')).toBeInTheDocument();
    rerender(await TransactionReviewPage());
    expect(screen.getByText('250000')).toBeInTheDocument();
    expect(screen.queryByText('500000')).not.toBeInTheDocument();
    expect(execute).toHaveBeenNthCalledWith(1, 'user-001');
    expect(execute).toHaveBeenNthCalledWith(2, 'user-002');
  });

  it('redirige cuando no hay una sesión válida sin consultar el saldo', async () => {
    vi.mocked(getPageSession).mockResolvedValueOnce(null);

    await expect(TransactionReviewPage()).rejects.toThrow('/login');
    expect(redirect).toHaveBeenCalledWith('/login');
    expect(execute).not.toHaveBeenCalled();
  });

  it('muestra la alerta cuando no se recupera el saldo', async () => {
    vi.mocked(getPageSession).mockResolvedValueOnce({
      id: 'session-001',
      userId: 'user-001',
      issuedAt: 1,
      expiresAt: 2,
    });
    execute.mockResolvedValueOnce({ ok: false, error: { code: 'NOT_FOUND' } });

    render(await TransactionReviewPage());
    expect(screen.getByText('Saldo no disponible')).toBeInTheDocument();
  });
});
