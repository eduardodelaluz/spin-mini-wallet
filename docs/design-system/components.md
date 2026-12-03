# Componentes reutilizables

## Button

Permite ejecutar acciones del usuario.

```tsx
<Button variant="primary" loading={false} fullWidth>
  Transferir
</Button>
```

El estado loading deshabilita temporalmente
la interacción.

No sustituye los mecanismos de idempotencia
implementados en el servidor.

## Input

Representa un campo de entrada accesible.

```tsx
<Input label="Correo electrónico" type="email" hint="Correo asociado a tu cuenta." />
```

La validación de negocio debe permanecer
fuera del componente.

## Card

Agrupa información relacionada.

```tsx
<Card elevated>
  <h2>Resumen</h2>
</Card>
```

## Badge

Representa estados mediante texto y color.

```tsx
<Badge variant="success">Confirmada</Badge>
```

## Alert

Comunica información o errores.

```tsx
<Alert variant="danger" title="Fondos insuficientes">
  Verifica el importe de la transferencia.
</Alert>
```

## LoadingState

Representa una operación en progreso.

```tsx
<LoadingState message="Consultando saldo..." />
```

## EmptyState

Comunica la ausencia de registros.

```tsx
<EmptyState title="Sin movimientos" description="Todavía no existen registros." />
```

## Formateadores

Los valores financieros se reciben en centavos.

```typescript
formatCurrency(500000);
```

Resultado:

    $5,000.00

El formateo pertenece exclusivamente
a la capa de presentación.
