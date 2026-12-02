// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import HomePage from './page';

describe('Pantalla inicial de certificación', (): void => {
  it('debe mostrar el nombre de la aplicación', (): void => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Mini Wallet',
      })
    ).toBeInTheDocument();
  });

  it('debe informar que el entorno está configurado', (): void => {
    render(<HomePage />);

    expect(screen.getByText('Entorno de desarrollo configurado.')).toBeInTheDocument();
  });
});
