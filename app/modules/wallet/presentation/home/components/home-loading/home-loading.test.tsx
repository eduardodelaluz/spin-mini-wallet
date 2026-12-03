// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { HomeLoading } from './home-loading';

describe('HomeLoading', (): void => {
  it('debe presentar un estado de carga accesible', (): void => {
    render(<HomeLoading />);

    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
  });

  it('debe informar que la Wallet está cargando', (): void => {
    render(<HomeLoading />);

    expect(screen.getByText('Cargando información de tu Wallet...')).toBeInTheDocument();
  });
});
