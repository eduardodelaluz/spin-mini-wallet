import { describe, expect, it } from 'vitest';
import { resolveDraftNavigation } from './resolve-draft-navigation';

describe('resolveDraftNavigation', () => {
  it('redirige revisión vacía a captura', () => {
    expect(resolveDraftNavigation('/transactions/review', 'empty')).toBe('/transactions/new');
  });
  it('permite captura vacía', () => {
    expect(resolveDraftNavigation('/transactions/new', 'empty')).toBeNull();
  });
  it('permite editar un borrador', () => {
    expect(resolveDraftNavigation('/transactions/new', 'draft')).toBeNull();
  });
  it('permite revisar un borrador', () => {
    expect(resolveDraftNavigation('/transactions/review', 'draft')).toBeNull();
  });
  it('impide editar durante el envío', () => {
    expect(resolveDraftNavigation('/transactions/new', 'submitting')).toBe('/transactions/review');
  });
  it('impide editar una operación incierta', () => {
    expect(resolveDraftNavigation('/transactions/new', 'uncertain')).toBe('/transactions/review');
  });
  it('mantiene revisión durante el envío', () => {
    expect(resolveDraftNavigation('/transactions/review', 'submitting')).toBeNull();
  });
  it('mantiene revisión durante incertidumbre', () => {
    expect(resolveDraftNavigation('/transactions/review', 'uncertain')).toBeNull();
  });
  it('no interviene en comprobantes', () => {
    expect(resolveDraftNavigation('/transactions/abc/receipt', 'empty')).toBeNull();
  });
  it('no interviene en inicio', () => {
    expect(resolveDraftNavigation('/home', 'empty')).toBeNull();
  });
});
