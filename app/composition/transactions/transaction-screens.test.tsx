// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';
import { TransactionDraftContext } from '@modules/transactions/presentation/transaction-draft/context/transaction-draft.context';
import { createTransactionDraftStore } from '@modules/transactions/presentation/transaction-draft/store/create-transaction-draft-store';
import CaptureLoading from '../../(private)/transactions/new/loading';
import ReviewLoading from '../../(private)/transactions/review/loading';
import { CONTACTS_GATEWAY } from './contacts-gateway.constant';
import { NewTransactionScreen } from './new-transaction-screen';
import { RecipientSelectionPreview } from './recipient-selection-preview';
import { TransactionReviewScreen } from './transaction-review-screen';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('./contacts-gateway.constant', () => ({
  CONTACTS_GATEWAY: { findFavorites: vi.fn(), create: vi.fn() },
}));

const contact = {
  id: 'contact-001',
  name: 'Contacto sintético',
  reference: 'demo-001',
  favorite: true,
};

/**
 * Construye las dependencias de captura y revisión sin reutilizar datos entre casos.
 *
 * @param withDraft - Indica si se prepara un borrador revisable.
 * @returns Store y proveedor de pruebas.
 */
function setup(withDraft = false) {
  vi.mocked(CONTACTS_GATEWAY.findFavorites).mockResolvedValue([contact]);
  const client = new QueryClient();
  const store = createTransactionDraftStore({ generateIdempotencyKey: () => 'draft-001' });
  if (withDraft) store.getState().saveDraft({ amountInCents: 1500, recipientId: contact.id });

  /**
   * Proporciona el cliente de consultas y el store aislados.
   * @param props - Contenido a renderizar.
   * @returns Contenido dentro de los proveedores.
   */
  function Wrapper({ children }: LayoutProps) {
    return (
      <QueryClientProvider client={client}>
        <TransactionDraftContext.Provider value={store}>
          {children}
        </TransactionDraftContext.Provider>
      </QueryClientProvider>
    );
  }

  return { store, wrapper: Wrapper };
}

describe('Composición de captura y revisión', () => {
  it('convierte el importe del formulario a centavos antes de revisar', async () => {
    const { wrapper, store } = setup();
    render(<NewTransactionScreen balanceInCents={500000} />, { wrapper });
    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox', { name: /importe/i }), '15.25');
    await user.click(await screen.findByRole('radio', { name: /contacto sintético/i }));
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    await waitFor(() => expect(push).toHaveBeenCalledExactlyOnceWith('/transactions/review'));
    expect(store.getState().draft).toMatchObject({ amountInCents: 1525, recipientId: contact.id });
  });

  it.each([false, true])(
    'habilita el control solo cuando la revisión tiene sesión: %s',
    async (hasSession) => {
      const { wrapper } = setup(true);
      render(
        <TransactionReviewScreen
          balanceInCents={500000}
          {...(hasSession ? { sessionId: 'session-001' } : {})}
        />,
        { wrapper }
      );
      const button = await screen.findByRole('button', { name: 'Confirmar transferencia' });
      if (hasSession) expect(button).toBeEnabled();
      else expect(button).toBeDisabled();
    }
  );

  it('actualiza la selección en la vista previa al cambiar de destinatario', async () => {
    const { wrapper } = setup();
    render(<RecipientSelectionPreview />, { wrapper });
    const option = await screen.findByRole('radio', { name: /contacto sintético/i });
    expect(option).not.toBeChecked();
    await userEvent.click(option);
    expect(option).toBeChecked();
  });

  it.each([
    [CaptureLoading, /cargando nueva transferencia/i],
    [ReviewLoading, /cargando revisión de transferencia/i],
  ] as const)('anuncia la carga del segmento', (Loading, message) => {
    render(<Loading />);
    expect(screen.getByRole('status')).toHaveTextContent(message);
  });
});
