// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import DesignSystemPage from './page';

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('Catálogo no disponible');
  },
}));

it('esconde el catálogo en producción', () => {
  vi.stubEnv('NODE_ENV', 'production');
  expect(() => DesignSystemPage()).toThrow('Catálogo no disponible');
});

it('muestra el catálogo en desarrollo con controles de carga accesibles', () => {
  const nodeEnv = process.env.NODE_ENV;
  vi.stubEnv('NODE_ENV', 'development');
  const content = DesignSystemPage();
  vi.stubEnv('NODE_ENV', nodeEnv);
  render(content);
  expect(screen.getByRole('heading', { name: 'Design System' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Procesando' })).toBeDisabled();
});
