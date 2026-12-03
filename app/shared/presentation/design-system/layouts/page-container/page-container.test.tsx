// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageContainer } from './page-container';

describe('PageContainer', (): void => {
  it('debe proporcionar una región principal', (): void => {
    render(<PageContainer>Contenido</PageContainer>);

    expect(screen.getByRole('main')).toHaveTextContent('Contenido');
  });

  it('debe permitir extender los estilos', (): void => {
    render(<PageContainer className="max-w-md">Contenido</PageContainer>);

    expect(screen.getByRole('main')).toHaveClass('max-w-md');
  });
});
