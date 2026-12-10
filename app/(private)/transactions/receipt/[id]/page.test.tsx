// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getPageSession } from '@composition/security/get-page-session';
import { getConfirmationAvailability } from '@composition/transactions/get-confirmation-availability';
import { AcknowledgeReceiptButton } from '@composition/transactions/acknowledge-receipt-button';
import TransactionReceiptPage from './page';

const { execute, notFound, redirect } = vi.hoisted(() => ({
  execute: vi.fn(),
  notFound: vi.fn((): never => {
    throw new Error('Comprobante no encontrado');
  }),
  redirect: vi.fn((path: string): never => {
    throw new Error(path);
  }),
}));

vi.mock('next/navigation', () => ({ notFound, redirect }));
vi.mock('@composition/security/get-page-session', () => ({ getPageSession: vi.fn() }));
vi.mock('@composition/use-cases/get-transaction-receipt-use-case', () => ({
  getTransactionReceiptUseCase: () => ({ execute }),
}));
vi.mock('@composition/transactions/get-confirmation-availability', () => ({
  getConfirmationAvailability: vi.fn(),
}));
vi.mock('@composition/transactions/acknowledge-receipt-button', () => ({
  AcknowledgeReceiptButton: vi.fn(() => <button type="button">Reconocer comprobante</button>),
}));

const transactionId = 'transfer-001';
const page = () => TransactionReceiptPage({ params: Promise.resolve({ id: transactionId }) });

describe('TransactionReceiptPage', () => {
  beforeEach(() => {
    vi.mocked(getPageSession).mockResolvedValue({
      id: 'session-001',
      userId: 'user-001',
      issuedAt: 1,
      expiresAt: 2,
    });
    execute.mockResolvedValue({
      ok: true,
      value: {
        transactionId,
        recipientName: 'Contacto de prueba',
        amountInCents: 1500,
        currency: 'MXN',
        confirmedAt: '2026-01-01T12:00:00.000Z',
        status: 'confirmed',
      },
    });
  });

  it('redirige a Login antes de consultar el comprobante sin sesión', async () => {
    vi.mocked(getPageSession).mockResolvedValueOnce(null);
    await expect(page()).rejects.toThrow('/login');
    expect(redirect).toHaveBeenCalledWith('/login');
    expect(execute).not.toHaveBeenCalled();
    expect(getConfirmationAvailability).not.toHaveBeenCalled();
  });

  it.each([
    ['ajeno', 'NOT_FOUND'],
    ['inexistente', 'NOT_FOUND'],
    ['inválido', 'INVALID_INPUT'],
  ])(
    'responde con la misma vista de recurso no encontrado para un comprobante %s',
    async (_, code) => {
      execute.mockResolvedValueOnce({ ok: false, error: { code } });
      await expect(page()).rejects.toThrow('Comprobante no encontrado');
      expect(execute).toHaveBeenCalledExactlyOnceWith({ userId: 'user-001', transactionId });
      expect(notFound).toHaveBeenCalledOnce();
      expect(getConfirmationAvailability).not.toHaveBeenCalled();
      expect(AcknowledgeReceiptButton).not.toHaveBeenCalled();
    }
  );

  it('muestra un error recuperable si el servicio está indisponible', async () => {
    execute.mockResolvedValueOnce({ ok: false, error: { code: 'SERVICE_UNAVAILABLE' } });
    render(await page());
    expect(screen.getByText('Comprobante no disponible')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Reconocer comprobante' })).not.toBeInTheDocument();
  });

  it('vincula el reconocimiento a la sesión y al recibo de la reserva vigente', async () => {
    vi.mocked(getConfirmationAvailability).mockResolvedValueOnce({
      status: 'confirmed',
      transactionId,
    });
    render(await page());
    expect(screen.getByRole('heading', { name: 'Transferencia confirmada' })).toBeVisible();
    expect(screen.getByText('Destinatario Contacto de prueba')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Reconocer comprobante' })).toBeVisible();
    expect(getConfirmationAvailability).toHaveBeenCalledExactlyOnceWith('user-001');
    expect(vi.mocked(AcknowledgeReceiptButton).mock.calls[0]?.[0]).toEqual({
      transactionId,
      sessionId: 'session-001',
    });
  });

  it.each([
    { status: 'confirmed', transactionId: 'transfer-other' },
    { status: 'available' },
  ] as const)('muestra el comprobante sin reconocimiento para %j', async (availability) => {
    vi.mocked(getConfirmationAvailability).mockResolvedValueOnce(availability);
    render(await page());
    expect(screen.getByRole('link', { name: 'Volver a Inicio' })).toHaveAttribute('href', '/home');
    expect(screen.queryByRole('button', { name: 'Reconocer comprobante' })).not.toBeInTheDocument();
  });
});
