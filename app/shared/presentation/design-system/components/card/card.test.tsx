// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card } from './card';

describe('Card', (): void => {
  it('debe mostrar su contenido', (): void => {
    render(
      <Card>
        <h2>Resumen</h2>
      </Card>
    );

    expect(
      screen.getByRole('heading', {
        name: 'Resumen',
      })
    ).toBeInTheDocument();
  });

  it('debe aplicar elevación cuando se solicita', (): void => {
    render(
      <Card elevated data-testid="card">
        Contenido
      </Card>
    );

    expect(screen.getByTestId('card')).toHaveClass('shadow-card');
  });

  it('no debe aplicar elevación por defecto', (): void => {
    render(<Card data-testid="card">Contenido</Card>);

    expect(screen.getByTestId('card')).not.toHaveClass('shadow-card');
  });
});
