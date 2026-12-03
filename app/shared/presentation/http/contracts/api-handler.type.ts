import type { NextRequest, NextResponse } from 'next/server';

import type { RequestContext } from './request-context.interface';

/**
 * Representa una operación HTTP normalizada.
 */
export type ApiHandler = (request: NextRequest, context: RequestContext) => Promise<NextResponse>;
