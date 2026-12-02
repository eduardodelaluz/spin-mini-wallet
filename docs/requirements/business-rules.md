# Reglas de negocio

## RN-001: Monto válido

La cantidad de una transferencia debe ser mayor
que cero y representarse mediante centavos enteros.

Implementación:

- TransactionAmount
- TransactionPolicy

Pruebas:

- transaction-amount.vo.test.ts
- transaction.policy.test.ts

## RN-002: Saldo suficiente

El monto solicitado no debe superar el saldo
disponible de la cartera.

Implementación:

- Money
- Wallet
- TransactionPolicy

La comprobación definitiva deberá ejecutarse
dentro de una operación atómica de persistencia.

## RN-003: Destinatario obligatorio

Toda transferencia requiere un destinatario.

Implementación:

- Transaction
- TransactionPolicy

La existencia y propiedad del destinatario
se comprobarán en la capa de aplicación.
