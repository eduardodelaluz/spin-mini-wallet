// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { PrivateHistoryBoundary } from './private-history-boundary';

describe('PrivateHistoryBoundary', () => {
  it('oculta el contenido antes de conservar el documento en el historial', () => {
    render(
      <PrivateHistoryBoundary>
        <p>Contenido privado</p>
      </PrivateHistoryBoundary>
    );
    const content = screen.getByText('Contenido privado');

    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false }));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false }));
    expect(content).toBeVisible();

    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    expect(content).not.toBeVisible();
  });

  it('solicita una recarga completa al restaurar un documento privado', () => {
    const reload = vi.fn();
    const location = window.location;
    vi.stubGlobal('location', { reload });
    try {
      render(
        <PrivateHistoryBoundary>
          <p>Contenido privado</p>
        </PrivateHistoryBoundary>
      );

      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));

      expect(screen.getByText('Contenido privado')).not.toBeVisible();
      expect(reload).toHaveBeenCalledOnce();
    } finally {
      vi.stubGlobal('location', location);
    }
  });
});
