'use client';

import { useMutation } from '@tanstack/react-query';
import { useEffect, useLayoutEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import type {
  BrowserConfirmationInput,
  TransactionConfirmationGateway,
} from '../../../application/ports/transaction-confirmation-gateway.port';
import type { TransactionDraft } from '../../transaction-draft/contracts/transaction-draft.interface';
import {
  useTransactionDraftContext,
  useTransactionDraftStore,
} from '../../transaction-draft/hooks/use-transaction-draft-store';
import type { TransactionConfirmationController } from '../contracts/transaction-confirmation-controller.interface';

/**
 * Vincula la mutación a la sesión y al snapshot que el usuario revisó.
 *
 * @param reviewed - Borrador validado que corresponde al resumen visible.
 * @param gateway - Puerto de confirmación disponible para esa sesión.
 * @param sessionId - Contexto de la sesión verificada en servidor.
 * @returns Acciones y evidencias de confirmación.
 */
export function useTransactionConfirmation(
  reviewed: TransactionDraft | null,
  gateway?: TransactionConfirmationGateway,
  sessionId?: string
): TransactionConfirmationController {
  const store = useTransactionDraftContext();
  const router = useRouter();
  const receiptId = useTransactionDraftStore((state) => state.confirmedTransactionId);
  const context = useRef<string | undefined>(undefined);
  const [rejectionMessage, setRejectionMessage] = useState<string | null>(null);
  const [isRefreshing, startRefresh] = useTransition();
  const [refreshFailed, setRefreshFailed] = useState(false);
  const canConfirmRef = useRef(false);

  useEffect(() => {
    context.current = sessionId;
    return (): void => {
      context.current = undefined;
    };
  }, [sessionId]);

  const mutation = useMutation({
    retry: false,
    mutationKey: ['transaction-confirmation', sessionId],
    gcTime: 0,
    networkMode: 'always',
    mutationFn: async (input: BrowserConfirmationInput) => {
      if (!gateway) return { status: 'uncertain' } as const;
      return gateway.confirm(input);
    },
  });
  const canConfirm = Boolean(reviewed && gateway && sessionId) && !isRefreshing && !refreshFailed;
  useLayoutEffect(() => {
    canConfirmRef.current = canConfirm;
  }, [canConfirm, reviewed]);

  /**
   * Comprueba que la respuesta siga asociada a la revisión montada.
   *
   * @param snapshot - Borrador bloqueado por la mutación.
   * @param expectedSession - Sesión que inició la escritura.
   * @returns Estado vigente para aplicar el resultado o null.
   */
  function activeSubmission(snapshot: TransactionDraft, expectedSession: string) {
    const current = store.getState();
    return context.current === expectedSession &&
      current.status === 'submitting' &&
      current.draft === snapshot
      ? current
      : null;
  }

  /**
   * Refresca la información de servidor y navega tras un débito verificado.
   *
   * @param id - Identificador del comprobante validado.
   */
  function openReceipt(id: string): void {
    // El saldo y los movimientos se sirven mediante RSC y lecturas sin caché del BFF.
    try {
      router.refresh();
    } catch {
      // El comprobante queda disponible aunque falle la actualización de la ruta.
    }
    try {
      router.replace(`/transactions/receipt/${encodeURIComponent(id)}`);
    } catch {
      // La vista conserva el enlace al comprobante.
    }
  }

  /**
   * Ejecuta una transferencia y actualiza el flujo si la sesión sigue vigente.
   *
   * @param activeGateway - Gateway del contexto original.
   * @param snapshot - Borrador bloqueado sincrónicamente.
   * @param expectedSession - Sesión que inició la escritura.
   * @returns Promesa para completar la transición local.
   */
  async function submit(
    activeGateway: TransactionConfirmationGateway,
    snapshot: TransactionDraft,
    expectedSession: string
  ): Promise<void> {
    const result = await mutation
      .mutateAsync({ ...snapshot, sessionId: expectedSession })
      .catch(() => ({ status: 'uncertain' }) as const);
    const pending = activeSubmission(snapshot, expectedSession);
    if (!pending) return;
    if (result.status === 'uncertain') {
      pending.markUncertain();
      return;
    }

    const isCurrent = await activeGateway.isCurrentSession(expectedSession).catch(() => false);
    const current = activeSubmission(snapshot, expectedSession);
    if (!current) return;

    if (result.status === 'confirmed') {
      current.completeSubmission(result.receipt.transactionId);
      if (isCurrent) openReceipt(result.receipt.transactionId);
      return;
    }

    if (!isCurrent) {
      current.markUncertain();
      return;
    }
    setRejectionMessage(
      result.reason === 'INSUFFICIENT_FUNDS'
        ? 'El saldo disponible cambió.'
        : 'El destinatario ya no está disponible.'
    );
    canConfirmRef.current = false;
    startRefresh(() => {
      try {
        router.refresh();
      } catch {
        setRefreshFailed(true);
      }
    });
    current.markRejected();
  }

  /**
   * Adquiere el bloqueo antes de iniciar trabajo asíncrono.
   */
  function confirm(): void {
    const current = store.getState();
    if (
      !canConfirmRef.current ||
      !reviewed ||
      !gateway ||
      !sessionId ||
      context.current !== sessionId ||
      current.status !== 'draft' ||
      current.isLeaving ||
      current.draft !== reviewed
    ) {
      return;
    }
    const snapshot = current.beginSubmission();
    canConfirmRef.current = false;
    setRejectionMessage(null);
    void submit(gateway, snapshot, sessionId);
  }

  return { receiptId, rejectionMessage, canConfirm, confirm };
}
