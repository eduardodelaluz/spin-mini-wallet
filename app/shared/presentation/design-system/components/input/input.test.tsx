// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import type { Mock } from 'vitest';
import { describe, expect, it, vi } from 'vitest';

import { Input } from './input';

describe('Input', (): void => {
  it('debe relacionar la etiqueta con el campo', (): void => {
    render(<Input label="Correo electrónico" />);

    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument();
  });

  it('debe comunicar un error de validación', (): void => {
    render(<Input label="Correo" error="El correo es obligatorio." />);

    const input: HTMLInputElement = screen.getByLabelText('Correo');

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('El correo es obligatorio.');
    expect(screen.getByRole('alert')).toHaveTextContent('El correo es obligatorio.');
  });

  it('debe relacionar la descripción complementaria', (): void => {
    render(<Input label="Importe" hint="Introduce una cantidad en pesos." />);

    expect(screen.getByLabelText('Importe')).toHaveAccessibleDescription(
      'Introduce una cantidad en pesos.'
    );
  });

  it('debe conservar los atributos nativos', (): void => {
    render(<Input label="Correo" type="email" required autoComplete="email" />);

    const input: HTMLInputElement = screen.getByRole('textbox', { name: 'Correo' });

    expect(input).toBeRequired();
    expect(input).toHaveAttribute('type', 'email');
    expect(input).toHaveAttribute('autocomplete', 'email');
  });

  it('debe notificar los cambios del campo', (): void => {
    const onChange: Mock = vi.fn();

    render(<Input label="Nombre" onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Nombre'), {
      target: {
        value: 'Ana',
      },
    });

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('debe generar identificadores independientes', (): void => {
    render(
      <>
        <Input label="Nombre" />
        <Input label="Referencia" />
      </>
    );

    const name: HTMLLabelElement = screen.getByLabelText('Nombre');
    const reference: HTMLInputElement = screen.getByLabelText('Referencia');

    expect(name.id).not.toBe(reference.id);
  });

  it('debe respetar un identificador proporcionado', (): void => {
    render(<Input id="contact-name" label="Nombre" />);

    expect(screen.getByLabelText('Nombre')).toHaveAttribute('id', 'contact-name');
  });

  it('debe conservar una descripción externa', (): void => {
    render(
      <>
        <p id="external-description">Información adicional.</p>

        <Input label="Nombre" aria-describedby="external-description" hint="Escribe tu nombre." />
      </>
    );

    expect(screen.getByLabelText('Nombre')).toHaveAccessibleDescription(
      'Información adicional. Escribe tu nombre.'
    );
  });
});
