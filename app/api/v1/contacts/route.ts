import type { NextRequest, NextResponse } from 'next/server';

import { withAuthenticatedHandler } from '@composition/http/with-authenticated-handler';
import { getFavoriteContactsUseCase } from '@composition/use-cases/get-favorite-contacts-use-case';
import { getCreateContactUseCase } from '@composition/use-cases/get-create-contact-use-case';
import { parseJsonBody } from '@shared/presentation/http/validation/parse-json-body';
import { respondWithResult } from '@shared/presentation/http/responses/respond-with-result';
import { CREATE_CONTACT_REQUEST_SCHEMA } from '@modules/contacts/presentation/http/create-contact-request.schema';
import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { Contact } from '@modules/contacts/domain/entities/contact.entity';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { CreateContactRequest } from '@modules/contacts/presentation/http/contracts/create-contact-request.interface';

/**
 * Recupera los contactos favoritos
 * del usuario autenticado.
 */
export const GET = withAuthenticatedHandler(
  async (
    _request: NextRequest,
    context: RequestContext,
    session: Session
  ): Promise<NextResponse<unknown>> => {
    const result: Result<readonly Contact[], OperationError> =
      await getFavoriteContactsUseCase().execute(session.userId);

    return respondWithResult(result, context);
  }
);

/**
 * Registra un nuevo destinatario.
 *
 * @remarks
 * El propietario se obtiene desde la sesión,
 * nunca desde el cuerpo HTTP.
 */
export const POST = withAuthenticatedHandler(
  async (
    request: NextRequest,
    context: RequestContext,
    session: Session
  ): Promise<NextResponse<unknown>> => {
    const input: CreateContactRequest = await parseJsonBody(request, CREATE_CONTACT_REQUEST_SCHEMA);
    const result: Result<Contact, OperationError> = await getCreateContactUseCase().execute({
      name: input.name,
      reference: input.reference,
      favorite: input.favorite,
      userId: session.userId,
    });

    return respondWithResult(result, context, 201);
  }
);
