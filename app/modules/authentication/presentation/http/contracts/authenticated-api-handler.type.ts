import type { NextRequest, NextResponse } from 'next/server';

import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';

import type { Session } from '../../../application/session/contracts/session.interface';

/**
 * Representa una operación HTTP que requiere
 * una sesión previamente validada.
 */
export type AuthenticatedApiHandler = (
  request: NextRequest,
  context: RequestContext,
  session: Session
) => Promise<NextResponse>;
