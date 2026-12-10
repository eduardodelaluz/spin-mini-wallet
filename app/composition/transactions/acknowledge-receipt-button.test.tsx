// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { CONFIRMATION_GATEWAY } from './confirmation-gateway.constant';
import { replaceBrowserLocation } from '@shared/presentation/utilities/replace-browser-location';
import { AcknowledgeReceiptButton } from './acknowledge-receipt-button';

vi.mock('./confirmation-gateway.constant', () => ({
  CONFIRMATION_GATEWAY: { acknowledge: vi.fn() },
}));
vi.mock('@shared/presentation/utilities/replace-browser-location', () => ({
  replaceBrowserLocation: vi.fn(),
}));

/**
 * Renderiza la acción en un cliente de consultas independiente.
 */
function renderRecognition(): void {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AcknowledgeReceiptButton transactionId="transfer-001" sessionId="session-001" />
    </QueryClientProvider>
  );
}

describe('Reconocimiento del comprobante', () => {
  it('bloquea el control durante la petición y vuelve a Inicio al confirmar el reconocimiento', async () => {
    const pending = Promise.withResolvers<void>();
    vi.mocked(CONFIRMATION_GATEWAY.acknowledge).mockReturnValueOnce(pending.promise);
    renderRecognition();
    const button = screen.getByRole('button', { name: /reconocer/i });
    await userEvent.click(button);
    await waitFor(() => expect(button).toBeDisabled());
    expect(CONFIRMATION_GATEWAY.acknowledge).toHaveBeenCalledExactlyOnceWith(
      'transfer-001',
      'session-001'
    );
    expect(replaceBrowserLocation).not.toHaveBeenCalled();
    pending.resolve();
    await waitFor(() => expect(replaceBrowserLocation).toHaveBeenCalledExactlyOnceWith('/home'));
  });

  it('muestra recuperación ante un error sin reintentar ni navegar', async () => {
    vi.mocked(CONFIRMATION_GATEWAY.acknowledge).mockRejectedValueOnce(new Error('Fallo sintético'));
    renderRecognition();
    await userEvent.click(screen.getByRole('button', { name: /reconocer/i }));
    expect(await screen.findByText('Reconocimiento pendiente')).toBeVisible();
    expect(CONFIRMATION_GATEWAY.acknowledge).toHaveBeenCalledOnce();
    expect(replaceBrowserLocation).not.toHaveBeenCalled();
  });
});
