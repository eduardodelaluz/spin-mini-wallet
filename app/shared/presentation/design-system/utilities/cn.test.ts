import { describe, expect, it } from 'vitest';

import { cn } from './cn';

describe('cn', (): void => {
  it('debe combinar clases independientes', (): void => {
    expect(cn('flex', 'items-center')).toBe('flex items-center');
  });

  it('debe resolver clases incompatibles', (): void => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
  });

  it('debe incluir clases condicionales válidas', (): void => {
    expect(
      cn('flex', {
        hidden: false,
        'items-center': true,
      })
    ).toBe('flex items-center');
  });

  it('debe ignorar valores indefinidos o nulos', (): void => {
    expect(cn('flex', undefined, null, false)).toBe('flex');
  });

  it('debe aceptar arreglos de clases', (): void => {
    expect(cn(['flex', 'gap-2'], 'gap-4')).toBe('flex gap-4');
  });

  it('debe conservar variantes responsivas independientes', (): void => {
    expect(cn('px-2', 'md:px-4', 'px-8')).toBe('md:px-4 px-8');
  });

  it('debe retornar una cadena vacía sin argumentos', (): void => {
    expect(cn()).toBe('');
  });
});
