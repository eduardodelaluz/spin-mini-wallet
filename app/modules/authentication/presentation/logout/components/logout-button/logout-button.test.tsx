// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, type Mock, vi } from 'vitest';

import { QueryProvider } from '@shared/presentation/providers/query/query-provider';
import { LogoutButton } from './logout-button';

vi.mock('@shared/presentation/utilities/replace-browser-location', () => ({
  replaceBrowserLocation: vi.fn(),
}));

describe('LogoutButton', (): void => {
  it('debe mostrar la acción de cierre de sesión', (): void => {
    render(<LogoutButton action={vi.fn()} />, {
      wrapper: QueryProvider,
    });

    expect(
      screen.getByRole('button', {
        name: 'Cerrar sesión',
      })
    ).toBeEnabled();
  });

  it('debe ejecutar la acción al seleccionar el botón', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const action: Mock = vi.fn().mockResolvedValue(undefined);

    render(<LogoutButton action={action} />, {
      wrapper: QueryProvider,
    });

    await user.click(
      screen.getByRole('button', {
        name: 'Cerrar sesión',
      })
    );

    expect(action).toHaveBeenCalledTimes(1);
  });

  it('debe deshabilitar el botón durante la solicitud', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const action: Mock = vi.fn((): Promise<void> => new Promise<void>((): undefined => undefined));

    render(<LogoutButton action={action} />, {
      wrapper: QueryProvider,
    });

    await user.click(
      screen.getByRole('button', {
        name: 'Cerrar sesión',
      })
    );

    const button: HTMLButtonElement = await screen.findByRole('button', {
      name: 'Cerrando sesión...',
    });

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('debe presentar un mensaje seguro cuando ocurre un error', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const action: Mock = vi.fn().mockRejectedValue(new Error('Detalle interno del servidor'));

    render(<LogoutButton action={action} />, {
      wrapper: QueryProvider,
    });

    await user.click(
      screen.getByRole('button', {
        name: 'Cerrar sesión',
      })
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('No fue posible cerrar la sesión.');

    expect(screen.queryByText('Detalle interno del servidor')).not.toBeInTheDocument();
  });
});
