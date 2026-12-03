// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Skeleton } from './skeleton';

describe('Skeleton', (): void => {
  it('debe ser decorativo para tecnologías asistivas', (): void => {
    const { container } = render(<Skeleton />);

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('debe respetar el movimiento reducido', (): void => {
    const { container } = render(<Skeleton />);

    expect(container.firstElementChild).toHaveClass('motion-reduce:animate-none');
  });

  it('debe permitir personalizar sus dimensiones', (): void => {
    const { container } = render(<Skeleton className="h-8 w-40" />);

    expect(container.firstElementChild).toHaveClass('h-8', 'w-40');
  });
});
