import { NextResponse } from 'next/server';

import type { RequestContext } from '../contracts/request-context.interface';
import type { ProblemDetails } from '../contracts/problem-details.interface';
import { HTTP_PROBLEM_CATALOG } from '../constants/http-problem-catalog.constant';
import { resolveHttpProblem } from '../errors/resolve-http-problem';
import type { ResolvedProblem } from '@shared/presentation/http/contracts/resolved-problem.interface';
import type { HttpProblemDefinition } from '@shared/presentation/http/contracts/http-problem-definition.interface';

/**
 * Construye una respuesta HTTP de error.
 *
 * @param error - Error que será normalizado.
 * @param context - Contexto de la solicitud.
 * @returns Respuesta Problem Details.
 */
export function createProblemResponse(
  error: unknown,
  context: RequestContext
): NextResponse<ProblemDetails> {
  const problem: ResolvedProblem = resolveHttpProblem(error);
  const definition: HttpProblemDefinition = HTTP_PROBLEM_CATALOG[problem.code];
  const body: ProblemDetails = {
    type: `urn:spin-mini-wallet:problem:${problem.code.toLowerCase().replaceAll('_', '-')}`,
    title: definition.title,
    status: definition.status,
    detail: definition.detail,
    instance: context.pathname,
    code: problem.code,
    retryable: problem.retryable,
    requestId: context.requestId,
  };

  return NextResponse.json(body, {
    status: definition.status,
    headers: {
      'Content-Type': 'application/problem+json',
      'Cache-Control': 'no-store',
      'X-Request-Id': context.requestId,
    },
  });
}
