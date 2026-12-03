// @vitest-environment jsdom

import { render, screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, type Mock, vi } from 'vitest';

import { QueryProvider } from '@shared/presentation/providers/query/query-provider';
import { LoginForm } from './login-form';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mocks.replace,
  }),
}));

describe('LoginForm', (): void => {
  it('debe presentar un campo de autenticación accesible', (): void => {
    render(<LoginForm action={vi.fn()} validateIdentifier={vi.fn()} />, {
      wrapper: QueryProvider,
    });

    expect(
      screen.getByRole('textbox', {
        name: 'Correo electrónico o teléfono',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Continuar',
      })
    ).toBeInTheDocument();
  });

  it('debe impedir el envío de un formulario vacío', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const action: Mock = vi.fn();

    render(<LoginForm action={action} validateIdentifier={vi.fn()} />, {
      wrapper: QueryProvider,
    });

    await user.click(
      screen.getByRole('button', {
        name: 'Continuar',
      })
    );

    expect(
      await screen.findByText('Ingresa tu correo electrónico o teléfono.')
    ).toBeInTheDocument();
    expect(action).not.toHaveBeenCalled();
  });

  it('debe rechazar un identificador inválido', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const action: Mock = vi.fn();

    render(<LoginForm action={action} validateIdentifier={vi.fn().mockReturnValue(false)} />, {
      wrapper: QueryProvider,
    });

    await user.type(screen.getByRole('textbox'), 'correo-invalido');
    await user.click(
      screen.getByRole('button', {
        name: 'Continuar',
      })
    );

    expect(
      await screen.findByText('Ingresa un correo electrónico válido o un teléfono de 10 dígitos.')
    ).toBeInTheDocument();
    expect(action).not.toHaveBeenCalled();
  });

  it('debe navegar a Home después de autenticar', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const action: Mock = vi.fn().mockResolvedValue(undefined);

    render(<LoginForm action={action} validateIdentifier={vi.fn().mockReturnValue(true)} />, {
      wrapper: QueryProvider,
    });

    await user.type(screen.getByRole('textbox'), 'demo@example.com');
    await user.click(
      screen.getByRole('button', {
        name: 'Continuar',
      })
    );

    await waitFor((): void => {
      expect(mocks.replace).toHaveBeenCalledWith('/home');
    });

    expect(action).toHaveBeenCalledWith({
      identifier: 'demo@example.com',
    });
  });

  it('debe presentar un mensaje seguro cuando falla la autenticación', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const action: Mock = vi.fn().mockRejectedValue(new Error('Detalle interno del servidor'));

    render(<LoginForm action={action} validateIdentifier={vi.fn().mockReturnValue(true)} />, {
      wrapper: QueryProvider,
    });

    await user.type(screen.getByRole('textbox'), 'demo@example.com');
    await user.click(
      screen.getByRole('button', {
        name: 'Continuar',
      })
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No fue posible iniciar sesión. Intenta nuevamente.'
    );
    expect(screen.queryByText('Detalle interno del servidor')).not.toBeInTheDocument();
  });
});
