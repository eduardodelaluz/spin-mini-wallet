// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ButtonContent } from './button-content';

describe('ButtonContent', (): void => {
  it('debe renderizar el contenido predeterminado', (): void => {
    render(<ButtonContent loading={false}>Enviar dinero</ButtonContent>);

    expect(screen.getByText('Enviar dinero')).toBeInTheDocument();
  });

  it('debe renderizar los iconos cuando no existe una operación en progreso', (): void => {
    render(
      <ButtonContent
        loading={false}
        startIcon={<svg data-testid="start-icon" />}
        endIcon={<svg data-testid="end-icon" />}
      >
        Enviar dinero
      </ButtonContent>
    );

    expect(screen.getByTestId('start-icon')).toBeInTheDocument();
    expect(screen.getByTestId('end-icon')).toBeInTheDocument();
  });

  it('debe ocultar los iconos a las tecnologías de asistencia', (): void => {
    render(
      <ButtonContent
        loading={false}
        startIcon={<svg data-testid="start-icon" />}
        endIcon={<svg data-testid="end-icon" />}
      >
        Enviar dinero
      </ButtonContent>
    );

    expect(screen.getByTestId('start-icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('end-icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('debe mostrar el texto alternativo durante una operación', (): void => {
    render(
      <ButtonContent loading loadingLabel="Procesando...">
        Enviar dinero
      </ButtonContent>
    );

    expect(screen.getByText('Procesando...')).toBeInTheDocument();
    expect(screen.queryByText('Enviar dinero')).not.toBeInTheDocument();
  });

  it('debe conservar el texto original cuando no existe un texto alternativo', (): void => {
    render(<ButtonContent loading>Enviar dinero</ButtonContent>);

    expect(screen.getByText('Enviar dinero')).toBeInTheDocument();
  });

  it('debe ocultar los iconos durante una operación en progreso', (): void => {
    render(
      <ButtonContent
        loading
        startIcon={<svg data-testid="start-icon" />}
        endIcon={<svg data-testid="end-icon" />}
      >
        Enviar dinero
      </ButtonContent>
    );

    expect(screen.queryByTestId('start-icon')).not.toBeInTheDocument();
    expect(screen.queryByTestId('end-icon')).not.toBeInTheDocument();
  });

  it('debe ignorar el texto alternativo cuando no existe una operación en progreso', (): void => {
    render(
      <ButtonContent loading={false} loadingLabel="Procesando...">
        Enviar dinero
      </ButtonContent>
    );

    expect(screen.getByText('Enviar dinero')).toBeInTheDocument();
    expect(screen.queryByText('Procesando...')).not.toBeInTheDocument();
  });
});
