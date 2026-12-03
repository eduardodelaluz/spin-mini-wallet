// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Alert } from './alert';

describe('Alert', (): void => {
  it('debe anunciar los errores como alertas', (): void => {
    render(
      <Alert variant="danger" title="Error">
        No fue posible completar la operación.
      </Alert>
    );

    expect(screen.getByRole('alert')).toHaveTextContent('No fue posible completar la operación.');
  });

  it.each(['success', 'warning', 'info'] as const)(
    'debe comunicar la variante %s como estado',
    (variant: 'success' | 'warning' | 'info'): void => {
      render(<Alert variant={variant} title="Mensaje" />);

      expect(screen.getByRole('status')).toHaveTextContent('Mensaje');
    }
  );

  it('debe permitir proporcionar una acción', (): void => {
    render(<Alert title="Error" variant="danger" action={<button>Reintentar</button>} />);

    expect(
      screen.getByRole('button', {
        name: 'Reintentar',
      })
    ).toBeInTheDocument();
  });
});
