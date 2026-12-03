// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, type Mock, vi } from 'vitest';

import { FavoriteContacts } from './favorite-contacts';

describe('FavoriteContacts', (): void => {
  const contacts = [
    {
      id: 'contact-001',
      name: 'Ana Martínez',
      reference: 'mock-001',
      favorite: true,
    },
    {
      id: 'contact-002',
      name: 'Carlos Hernández',
      reference: 'mock-002',
      favorite: true,
    },
  ];

  it('debe presentar los contactos disponibles', (): void => {
    render(<FavoriteContacts contacts={contacts} value="" onChange={vi.fn()} />);

    expect(screen.getAllByRole('radio')).toHaveLength(2);
  });

  it('debe reflejar el contacto seleccionado', (): void => {
    render(<FavoriteContacts contacts={contacts} value="contact-001" onChange={vi.fn()} />);

    expect(
      screen.getByRole('radio', {
        name: /Ana Martínez/,
      })
    ).toBeChecked();
  });

  it('debe notificar un cambio de selección', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const onChange: Mock = vi.fn();

    render(<FavoriteContacts contacts={contacts} value="contact-001" onChange={onChange} />);

    await user.click(
      screen.getByRole('radio', {
        name: /Carlos Hernández/,
      })
    );

    expect(onChange).toHaveBeenCalledWith('contact-002');
  });

  it('debe mostrar el estado vacío', (): void => {
    render(<FavoriteContacts contacts={[]} value="" onChange={vi.fn()} />);

    expect(screen.getByText('Sin contactos favoritos')).toBeInTheDocument();
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
  });

  it('debe deshabilitar la selección', async (): Promise<void> => {
    const user: UserEvent = userEvent.setup();
    const onChange: Mock = vi.fn();

    render(<FavoriteContacts contacts={contacts} value="" onChange={onChange} disabled />);

    const radio: HTMLElement = screen.getByRole('radio', {
      name: /Ana Martínez/,
    });

    expect(radio).toBeDisabled();

    await user.click(radio);

    expect(onChange).not.toHaveBeenCalled();
  });
});
