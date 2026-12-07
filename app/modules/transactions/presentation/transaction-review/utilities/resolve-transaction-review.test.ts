import { describe, expect, it } from 'vitest';
import { resolveTransactionReview } from './resolve-transaction-review';
import type { TransactionDraft } from '../../transaction-draft/contracts/transaction-draft.interface';
import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
/**
 * Borrador determinista para validar la revisión.
 * @remarks
 * Tipo: `TransactionDraft`. Acceso: privado al módulo. Mutabilidad: solo lectura.
 */
const draft: TransactionDraft = {
  amountInCents: 35000,
  recipientId: 'contact-001',
  idempotencyKey: 'operation-001',
};
/**
 * Destinatario favorito de prueba.
 * @remarks
 * Tipo: `ContactSummary`. Acceso: privado al módulo. Mutabilidad: solo lectura.
 */
const contact: ContactSummary = {
  id: 'contact-001',
  name: 'Ana Martínez',
  reference: 'mock-001',
  favorite: true,
};
describe('resolveTransactionReview', () => {
  it('calcula el saldo estimado', () =>
    expect(resolveTransactionReview(draft, [contact], 500000)).toMatchObject({
      status: 'ready',
      summary: { remainingBalanceInCents: 465000 },
    }));
  it('permite utilizar todo el saldo', () =>
    expect(resolveTransactionReview(draft, [contact], 35000)).toMatchObject({
      status: 'ready',
      summary: { remainingBalanceInCents: 0 },
    }));
  it.each([0, -1, 1.5, 500001, Number.NaN, Number.MAX_SAFE_INTEGER + 1])(
    'rechaza importe inválido %s',
    (amountInCents) =>
      expect(resolveTransactionReview({ ...draft, amountInCents }, [contact], 500000).status).toBe(
        'invalid'
      )
  );
  it('rechaza destinatario ausente', () =>
    expect(resolveTransactionReview(draft, [], 500000).status).toBe('invalid'));
  it('rechaza contacto no favorito', () =>
    expect(resolveTransactionReview(draft, [{ ...contact, favorite: false }], 500000).status).toBe(
      'invalid'
    ));
  it('rechaza saldo inválido', () =>
    expect(resolveTransactionReview(draft, [contact], -1).status).toBe('invalid'));

  it('construye una instantánea inmutable sin congelar el contacto original', () => {
    const source = { ...contact };
    const state = resolveTransactionReview(draft, [source], 500000);
    expect(state.status).toBe('ready');
    if (state.status !== 'ready') throw new Error('Se esperaba un resumen válido.');
    expect(Object.isFrozen(state.summary)).toBe(true);
    expect(Object.isFrozen(state.summary.recipient)).toBe(true);
    source.name = 'Nombre modificado';
    expect(state.summary.recipient).toEqual(contact);
    expect(draft).toEqual({
      amountInCents: 35000,
      recipientId: 'contact-001',
      idempotencyKey: 'operation-001',
    });
  });
});
