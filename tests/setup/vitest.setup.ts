import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

/**
 * Limpia los componentes renderizados después
 * de cada prueba que utilice un entorno DOM.
 *
 * @remarks
 * Evita que una prueba afecte a otra debido a
 * elementos que permanecen en el documento.
 */
afterEach((): void => {
  if (typeof document !== 'undefined') {
    cleanup();
  }
});
