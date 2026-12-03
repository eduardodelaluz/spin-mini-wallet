// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EmptyState } from './empty-state';

describe('EmptyState', (): void => {
  it('debe comunicar la ausencia de información', (): void => {
    render(<EmptyState title="Sin movimientos" description="No existen registros." />);

    expect(screen.getByText('Sin movimientos')).toBeInTheDocument();
    expect(screen.getByText('No existen registros.')).toBeInTheDocument();
  });

  it('debe permitir proporcionar una acción', (): void => {
    render(
      <EmptyState
        title="Sin contactos"
        description="Registra un contacto."
        action={<button>Agregar contacto</button>}
      />
    );

    expect(
      screen.getByRole('button', {
        name: 'Agregar contacto',
      })
    ).toBeInTheDocument();
  });
});
