import { describe, expect, it } from 'vitest';

import { APPLICATION_CONFIG } from './application.config';

describe('Configuración de la aplicación', (): void => {
  it('debe definir el nombre de la aplicación', (): void => {
    expect(APPLICATION_CONFIG.name).toBe('Mini Wallet');
  });

  it('debe utilizar la región de México', (): void => {
    expect(APPLICATION_CONFIG.locale).toBe('es-MX');
  });

  it('debe utilizar pesos mexicanos', (): void => {
    expect(APPLICATION_CONFIG.currency).toBe('MXN');
  });

  it('debe proteger la configuración contra modificaciones', (): void => {
    expect(Object.isFrozen(APPLICATION_CONFIG)).toBe(true);
  });
});
