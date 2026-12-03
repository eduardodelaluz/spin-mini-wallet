// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Spinner } from './spinner';

describe('Spinner', (): void => {
  it('debe comunicar el estado de carga', (): void => {
    render(<Spinner />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
  });

  it('debe permitir personalizar el texto accesible', (): void => {
    render(<Spinner label="Consultando saldo" />);

    expect(screen.getByRole('status')).toHaveTextContent('Consultando saldo');
  });

  it('no debe anunciarse cuando es decorativo', (): void => {
    render(<Spinner decorative />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
