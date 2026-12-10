// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { RecipientSelector } from './recipient-selector';

const favorite = {
  id: 'contact-001',
  name: 'Contacto de prueba',
  reference: 'demo-001',
  favorite: true,
};

describe('RecipientSelector', () => {
  it('ofrece un reintento explícito si falla la consulta inicial', async () => {
    const findFavorites = vi
      .fn()
      .mockRejectedValueOnce(new Error('Error sintético.'))
      .mockResolvedValue([favorite]);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={client}>
        <RecipientSelector
          gateway={{ findFavorites, create: vi.fn() }}
          value=""
          onChange={onChange}
        />
      </QueryClientProvider>
    );

    expect(screen.getByRole('status')).toHaveTextContent('Cargando contactos');
    await user.click(await screen.findByRole('button', { name: 'Reintentar' }));
    await user.click(await screen.findByRole('radio', { name: /contacto de prueba/i }));

    expect(findFavorites).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenCalledWith(favorite.id);
  });

  it('selecciona el contacto confirmado y vuelve a la lista y permite cancelar sin cambiar la selección', async () => {
    const findFavorites = vi.fn().mockResolvedValue([favorite]);
    const created = {
      ...favorite,
      id: 'contact-002',
      name: 'Nuevo contacto de prueba',
      reference: 'demo-002',
    };
    const create = vi.fn().mockResolvedValue(created);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={client}>
        <RecipientSelector
          gateway={{ findFavorites, create }}
          value={favorite.id}
          onChange={onChange}
        />
      </QueryClientProvider>
    );

    await user.click(await screen.findByRole('button', { name: 'Nuevo contacto' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Nuevo contacto' }));
    await user.type(screen.getByRole('textbox', { name: 'Nombre del destinatario' }), created.name);
    await user.type(
      screen.getByRole('textbox', { name: 'Referencia de cuenta simulada' }),
      created.reference
    );
    await user.click(screen.getByRole('button', { name: 'Guardar contacto' }));

    expect(await screen.findByRole('button', { name: 'Nuevo contacto' })).toBeVisible();
    expect(onChange).toHaveBeenCalledExactlyOnceWith(created.id);
  });
});
