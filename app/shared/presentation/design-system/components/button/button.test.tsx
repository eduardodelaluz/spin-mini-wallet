// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, type Mock, vi } from 'vitest';

import { Button } from './button';

describe('Button', (): void => {
  it('debe mostrar el contenido proporcionado', (): void => {
    render(<Button>Transferir</Button>);

    expect(
      screen.getByRole('button', {
        name: 'Transferir',
      })
    ).toBeInTheDocument();
  });

  it('debe utilizar button como tipo predeterminado', (): void => {
    render(<Button>Continuar</Button>);

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('debe permitir establecer el tipo submit', (): void => {
    render(<Button type="submit">Enviar dinero</Button>);

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('debe permitir enviar formularios explícitamente', (): void => {
    render(<Button type="submit">Confirmar</Button>);

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('debe ejecutar el evento de interacción', (): void => {
    const onClick: Mock = vi.fn();

    render(<Button onClick={onClick}>Continuar</Button>);

    fireEvent.click(screen.getByRole('button'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('debe impedir interacciones cuando está deshabilitado', (): void => {
    const onClick: Mock = vi.fn();

    render(
      <Button disabled onClick={onClick}>
        Continuar
      </Button>
    );

    const button: HTMLButtonElement = screen.getByRole('button');

    expect(button).toBeDisabled();

    fireEvent.click(button);

    expect(onClick).not.toHaveBeenCalled();
  });

  it('debe respetar el estado disabled explícito', (): void => {
    render(<Button disabled>Enviar dinero</Button>);

    const button: HTMLButtonElement = screen.getByRole('button');

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'false');
  });

  it('debe impedir interacciones durante una operación', (): void => {
    const onClick: Mock = vi.fn();

    render(
      <Button loading onClick={onClick}>
        Transferir
      </Button>
    );

    const button: HTMLButtonElement = screen.getByRole('button');

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');

    fireEvent.click(button);

    expect(onClick).not.toHaveBeenCalled();
  });

  it('debe mostrar el texto de carga personalizado', (): void => {
    render(
      <Button loading loadingLabel="Procesando">
        Transferir
      </Button>
    );

    expect(
      screen.getByRole('button', {
        name: 'Procesando',
      })
    ).toBeInTheDocument();
  });

  it('debe conservar los atributos nativos', (): void => {
    render(
      <Button id="transfer-button" name="transfer" data-testid="transfer-button">
        Enviar dinero
      </Button>
    );

    const button: HTMLButtonElement = screen.getByTestId('transfer-button');

    expect(button).toHaveAttribute('id', 'transfer-button');
    expect(button).toHaveAttribute('name', 'transfer');
  });

  it('debe conservar las clases CSS adicionales', (): void => {
    render(<Button className="custom-button">Enviar dinero</Button>);

    expect(screen.getByRole('button')).toHaveClass('custom-button');
  });

  it('debe ocupar todo el ancho cuando se solicita', (): void => {
    render(<Button fullWidth>Continuar</Button>);

    expect(screen.getByRole('button')).toHaveClass('w-full');
  });

  it('debe aplicar la variante solicitada', (): void => {
    render(<Button variant="danger">Eliminar</Button>);

    expect(screen.getByRole('button')).toHaveClass('bg-danger');
  });

  it('debe permitir extender los estilos', (): void => {
    render(<Button className="mt-4">Continuar</Button>);

    expect(screen.getByRole('button')).toHaveClass('mt-4');
  });
});
