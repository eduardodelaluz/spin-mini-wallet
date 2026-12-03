import { describe, expect, it } from 'vitest';
import type { NextResponse } from 'next/server';

import { DomainError } from '@shared/domain/errors/domain.error';
import { ApplicationError } from '@shared/application/errors/application.error';
import type { RequestContext } from '../contracts/request-context.interface';
import { createProblemResponse } from './create-problem-response';
import type { ProblemDetails } from '@shared/presentation/http/contracts/problem-details.interface';

describe('Respuestas Problem Details', (): void => {
  const context: RequestContext = {
    requestId: '550e8400-e29b-41d4-a716-446655440000',
    pathname: '/api/v1/transactions',
  };

  it('debe representar fondos insuficientes', async (): Promise<void> => {
    const response: NextResponse<ProblemDetails> = createProblemResponse(
      new DomainError('INSUFFICIENT_FUNDS', 'Error interno'),
      context
    );

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({
      code: 'INSUFFICIENT_FUNDS',
      retryable: false,
      status: 409,
    });
  });

  it('debe conservar errores recuperables', async (): Promise<void> => {
    const response: NextResponse<ProblemDetails> = createProblemResponse(
      new ApplicationError('NETWORK_ERROR', 'Error de red', true),
      context
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      code: 'NETWORK_ERROR',
      retryable: true,
    });
  });

  it('debe ocultar información interna', async (): Promise<void> => {
    const response: NextResponse<ProblemDetails> = createProblemResponse(
      new Error('SECRET_INTERNAL_INFORMATION'),
      context
    );

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain('SECRET_INTERNAL_INFORMATION');
  });

  it('debe deshabilitar el almacenamiento en caché', (): void => {
    const response: NextResponse<ProblemDetails> = createProblemResponse(new Error(), context);

    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.get('content-type')).toContain('application/problem+json');
  });
});
