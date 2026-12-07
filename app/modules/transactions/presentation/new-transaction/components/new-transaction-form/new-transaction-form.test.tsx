// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';

import { TransactionDraftProvider } from '@modules/transactions/presentation/transaction-draft/providers/transaction-draft-provider';
import { NewTransactionForm } from './new-transaction-form';

const { push, replace } = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
}));

const { replaceBrowserLocation } = vi.hoisted(() => ({ replaceBrowserLocation: vi.fn() }));
vi.mock('@shared/presentation/utilities/replace-browser-location', () => ({
  replaceBrowserLocation,
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push,
    replace,
  }),
}));

/**
 * Construye el formulario con dependencias
 * controladas para las pruebas.
 *
 * @returns Formulario de pruebas.
 */
function TestForm(): ReactElement {
  return (
    <TransactionDraftProvider>
      <NewTransactionForm
        balanceInCents={500000}
        parseAmount={(amount: string): number | null => {
          const values = new Map([
            ['0', 0],
            ['100', 10000],
            ['6000', 600000],
          ]);

          return values.get(amount) ?? null;
        }}
        renderRecipientSelector={(
          recipientId: string,
          onSelect: (recipientId: string) => void
        ): ReactElement => (
          <form aria-label="Registro de contacto">
            <button type="button" onClick={(): void => onSelect('contact-001')}>
              Ana Martínez
            </button>

            <p>{recipientId}</p>
          </form>
        )}
      />
    </TransactionDraftProvider>
  );
}

describe('NewTransactionForm', (): void => {
  beforeEach((): void => {
    vi.clearAllMocks();
  });

  it('debe presentar el saldo disponible', (): void => {
    render(<TestForm />);

    expect(screen.getByText('$5,000.00')).toBeInTheDocument();
  });

  it('debe presentar el campo monetario', (): void => {
    render(<TestForm />);

    expect(
      screen.getByRole('textbox', {
        name: /Importe en pesos mexicanos/,
      })
    ).toBeInTheDocument();
  });

  it('debe requerir el importe', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();

    render(<TestForm />);

    await user.click(
      screen.getByRole('button', {
        name: 'Continuar',
      })
    );

    expect(await screen.findByText('Ingresa el importe de la transferencia.')).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it('debe requerir un destinatario', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();

    render(<TestForm />);

    await user.type(screen.getByRole('textbox'), '100');
    await user.click(
      screen.getByRole('button', {
        name: 'Continuar',
      })
    );

    expect(await screen.findByText('Selecciona un destinatario.')).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it.each([
    ['0', 'El importe debe ser mayor que cero.'],
    ['-100', 'Ingresa un importe válido con máximo dos decimales.'],
    ['1.234', 'Ingresa un importe válido con máximo dos decimales.'],
    ['6000', 'El importe supera tu saldo disponible.'],
  ])('debe rechazar el importe %s', async (amount: string, message: string): Promise<void> => {
    const user: UserEvent = userEvent.setup();

    render(<TestForm />);

    await user.type(screen.getByRole('textbox'), amount);
    await user.click(
      screen.getByRole('button', {
        name: 'Ana Martínez',
      })
    );
    await user.click(
      screen.getByRole('button', {
        name: 'Continuar',
      })
    );

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it('debe continuar cuando la transferencia es válida', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();

    render(<TestForm />);

    await user.type(screen.getByRole('textbox'), '100');
    await user.click(
      screen.getByRole('button', {
        name: 'Ana Martínez',
      })
    );
    await user.click(
      screen.getByRole('button', {
        name: 'Continuar',
      })
    );

    await waitFor((): void => {
      expect(push).toHaveBeenCalledWith('/transactions/review');
    });
  });

  it('debe evitar formularios HTML anidados', (): void => {
    const { container } = render(<TestForm />);

    expect(container.querySelectorAll('form form')).toHaveLength(0);
    expect(container.querySelectorAll('form')).toHaveLength(2);
  });

  it('debe cancelar la transferencia', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();

    render(<TestForm />);

    await user.click(
      screen.getByRole('button', {
        name: 'Cancelar transferencia',
      })
    );

    expect(replaceBrowserLocation).toHaveBeenCalledExactlyOnceWith('/home');
    expect(replace).not.toHaveBeenCalled();
  });
});
