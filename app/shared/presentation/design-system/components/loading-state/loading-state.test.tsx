// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LoadingState } from './loading-state';

describe('LoadingState', (): void => {
  it('debe mostrar el mensaje predeterminado', (): void => {
    render(<LoadingState />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando información...');
  });

  it('debe permitir personalizar el mensaje', (): void => {
    render(<LoadingState message="Consultando cartera..." />);

    expect(screen.getByRole('status')).toHaveTextContent('Consultando cartera...');
  });

  it('debe evitar regiones de estado duplicadas', (): void => {
    render(<LoadingState />);

    expect(screen.getAllByRole('status')).toHaveLength(1);
  });
});
