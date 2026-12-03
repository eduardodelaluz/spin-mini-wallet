// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, type Mock, vi } from 'vitest';

import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import { CreateContactForm } from './create-contact-form';
import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';

describe('CreateContactForm', (): void => {
  const contact = {
    id: 'contact-005',
    name: 'María López',
    reference: 'mock-005',
    favorite: true,
  };

  /**
   * Renderiza un formulario independiente.
   *
   * @param gateway - Puerto de contactos.
   * @param onCreated - Notificación de éxito.
   * @param onCancel - Notificación de cancelación.
   */
  function renderForm(
    gateway: ContactsGateway,
    onCreated: Mock = vi.fn(),
    onCancel: Mock = vi.fn()
  ): void {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          gcTime: 0,
        },
        mutations: {
          retry: false,
          gcTime: 0,
        },
      },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <CreateContactForm gateway={gateway} onCreated={onCreated} onCancel={onCancel} />
      </QueryClientProvider>
    );
  }

  it('debe presentar los campos requeridos', (): void => {
    renderForm({
      findFavorites: vi.fn(),
      create: vi.fn(),
    });

    expect(
      screen.getByRole('textbox', {
        name: /Nombre del destinatario/,
      })
    ).toBeRequired();
    expect(
      screen.getByRole('textbox', {
        name: /Referencia de cuenta simulada/,
      })
    ).toBeRequired();
  });

  it('debe impedir el envío de campos vacíos', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const gateway: ContactsGateway = {
      findFavorites: vi.fn(),
      create: vi.fn(),
    };

    renderForm(gateway);

    await user.click(
      screen.getByRole('button', {
        name: 'Guardar contacto',
      })
    );

    expect(await screen.findByText('Ingresa el nombre del destinatario.')).toBeInTheDocument();

    expect(gateway.create).not.toHaveBeenCalled();
  });

  it('debe registrar un contacto válido', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const onCreated: Mock = vi.fn();
    const gateway: ContactsGateway = {
      findFavorites: vi.fn(),
      create: vi.fn().mockResolvedValue(contact),
    };

    renderForm(gateway, onCreated);

    await user.type(
      screen.getByRole('textbox', {
        name: /Nombre del destinatario/,
      }),
      contact.name
    );
    await user.type(
      screen.getByRole('textbox', {
        name: /Referencia de cuenta simulada/,
      }),
      contact.reference
    );
    await user.click(
      screen.getByRole('button', {
        name: 'Guardar contacto',
      })
    );

    await waitFor((): void => {
      expect(onCreated).toHaveBeenCalledWith(contact);
    });

    expect(gateway.create).toHaveBeenCalledWith({
      name: contact.name,
      reference: contact.reference,
      favorite: true,
    });
  });

  it('debe mostrar un error y conservar la captura', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const onCreated: Mock = vi.fn();
    const gateway: ContactsGateway = {
      findFavorites: vi.fn(),
      create: vi.fn().mockRejectedValue(new Error('Error de comunicación')),
    };

    renderForm(gateway, onCreated);

    const nameInput: HTMLElement = screen.getByRole('textbox', {
      name: /Nombre del destinatario/,
    });

    await user.type(nameInput, contact.name);
    await user.type(
      screen.getByRole('textbox', {
        name: /Referencia de cuenta simulada/,
      }),
      contact.reference
    );
    await user.click(
      screen.getByRole('button', {
        name: 'Guardar contacto',
      })
    );

    expect(await screen.findByText('No fue posible registrar el contacto')).toBeInTheDocument();
    expect(nameInput).toHaveValue(contact.name);
    expect(onCreated).not.toHaveBeenCalled();
  });

  it('debe notificar la cancelación', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const onCancel: Mock = vi.fn();

    renderForm(
      {
        findFavorites: vi.fn(),
        create: vi.fn(),
      },
      vi.fn(),
      onCancel
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Cancelar',
      })
    );

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('debe impedir nuevos envíos mientras existe una solicitud pendiente', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const gateway: ContactsGateway = {
      findFavorites: vi.fn(),
      create: vi.fn((): Promise<ContactSummary> => new Promise((): undefined => undefined)),
    };

    renderForm(gateway);

    await user.type(
      screen.getByRole('textbox', {
        name: /Nombre del destinatario/,
      }),
      contact.name
    );
    await user.type(
      screen.getByRole('textbox', {
        name: /Referencia de cuenta simulada/,
      }),
      contact.reference
    );
    await user.click(
      screen.getByRole('button', {
        name: 'Guardar contacto',
      })
    );

    const pendingButton: HTMLElement = await screen.findByRole('button', {
      name: 'Guardando contacto...',
    });

    expect(pendingButton).toBeDisabled();
    expect(
      screen.getByRole('button', {
        name: 'Cancelar',
      })
    ).toBeDisabled();

    await user.click(pendingButton);

    expect(gateway.create).toHaveBeenCalledTimes(1);
  });
});
