// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getPageSession } from '@composition/security/get-page-session';
import { ApplicationError } from '@shared/application/errors/application.error';
import { failure } from '@shared/domain/result/failure';
import { success } from '@shared/domain/result/success';
import { Money } from '@shared/domain/value-objects/money.vo';
import { TransactionAmount } from '@modules/transactions/domain/value-objects/transaction-amount.vo';
import { unwrapResult } from '@tests/helpers/unwrap-result';
import HomePage from './page';
import HomeError from './error';
import HomeLoading from './loading';

const mocks = vi.hoisted(() => ({
  wallet: vi.fn(),
  user: vi.fn(),
  movements: vi.fn(),
  refresh: vi.fn(),
  redirect: vi.fn((path: string): never => {
    throw new Error(path);
  }),
}));
vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({
  redirect: mocks.redirect,
  useRouter: () => ({ refresh: mocks.refresh }),
}));
vi.mock('@composition/security/get-page-session', () => ({ getPageSession: vi.fn() }));
vi.mock('@composition/use-cases/get-user-use-case', () => ({
  getUserUseCase: () => ({ execute: mocks.user }),
}));
vi.mock('@composition/use-cases/get-wallet-use-case', () => ({
  getWalletUseCase: () => ({ execute: mocks.wallet }),
}));
vi.mock('@composition/use-cases/get-recent-transactions-use-case', () => ({
  getRecentTransactionsUseCase: () => ({ execute: mocks.movements }),
}));

describe('Home autenticado', () => {
  beforeEach(() => {
    vi.mocked(getPageSession).mockResolvedValue({
      id: 'session-001',
      userId: 'user-001',
      issuedAt: 1,
      expiresAt: 2,
    });
    mocks.user.mockResolvedValue(success({ name: 'Usuario sintético' }));
    mocks.wallet.mockResolvedValue(success({ balance: unwrapResult(Money.create(500000)) }));
    mocks.movements.mockResolvedValue(
      success([
        {
          id: 'transfer-001',
          recipientId: 'secret-reference',
          createdAt: '2026-01-01T12:00:00.000Z',
          status: 'confirmed',
          amount: unwrapResult(TransactionAmount.create(1500)),
        },
      ])
    );
  });

  it('redirige sin consultar recursos cuando no hay sesión', async () => {
    vi.mocked(getPageSession).mockResolvedValueOnce(null);
    await expect(HomePage()).rejects.toThrow('/login');
    expect(mocks.user).not.toHaveBeenCalled();
    expect(mocks.wallet).not.toHaveBeenCalled();
    expect(mocks.movements).not.toHaveBeenCalled();
  });

  it('muestra el saldo y movimientos del titular con su navegación', async () => {
    render(await HomePage());
    expect(mocks.user).toHaveBeenCalledExactlyOnceWith('user-001');
    expect(mocks.wallet).toHaveBeenCalledExactlyOnceWith('user-001');
    expect(mocks.movements).toHaveBeenCalledExactlyOnceWith({
      userId: 'user-001',
      limit: expect.any(Number),
    });
    expect(screen.getByRole('heading', { name: 'Hola, Usuario sintético' })).toBeVisible();
    expect(screen.getByText('$5,000.00')).toBeVisible();
    expect(screen.getByText('Transferencia enviada')).toBeVisible();
    expect(screen.queryByText('secret-reference')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Nueva transacción' })).toHaveAttribute(
      'href',
      '/transactions/new'
    );
  });

  it('permite consultar movimientos aunque el saldo falle y refresca al reintentar', async () => {
    mocks.wallet.mockResolvedValueOnce(
      failure(new ApplicationError('SERVICE_UNAVAILABLE', 'Error sintético'))
    );
    render(await HomePage());
    expect(screen.getByText('Saldo no disponible')).toBeVisible();
    expect(screen.getByText('Transferencia enviada')).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Nueva transacción' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(mocks.refresh).toHaveBeenCalledOnce();
  });

  it('conserva el saldo y la acción de transferir si fallan los movimientos', async () => {
    mocks.movements.mockResolvedValueOnce(
      failure(new ApplicationError('SERVICE_UNAVAILABLE', 'Error sintético'))
    );
    render(await HomePage());
    expect(screen.getByText('Movimientos no disponibles')).toBeVisible();
    expect(screen.getByText('$5,000.00')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Nueva transacción' })).toBeVisible();
  });

  it.each([
    ['UNAUTHORIZED', '/login'],
    ['SERVICE_UNAVAILABLE', 'No fue posible recuperar la información de Home.'],
  ] as const)('maneja el fallo %s del usuario autenticado', async (code, message) => {
    mocks.user.mockResolvedValueOnce(failure(new ApplicationError(code, 'Detalle interno')));
    await expect(HomePage()).rejects.toThrow(message);
  });

  it('permite recuperarse de un fallo de la ruta sin mostrar su detalle interno', async () => {
    const reset = vi.fn();
    render(<HomeError error={new Error('Detalle interno')} reset={reset} />);
    expect(screen.getByText('No fue posible cargar tu Wallet')).toBeVisible();
    expect(screen.queryByText('Detalle interno')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(reset).toHaveBeenCalledOnce();
  });

  it('presenta un estado accesible durante la carga', () => {
    render(<HomeLoading />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
