# Motor de transferencias

## Objetivo

Ejecutar transferencias simuladas protegiendo
las reglas de negocio y evitando cargos
duplicados dentro del alcance del challenge.

## Flujo

1. Validar la solicitud.
2. Adquirir exclusión mutua por propietario.
3. Recuperar el agregado financiero.
4. Comprobar la idempotencia y verificar la reserva de navegador.
5. Validar el saldo disponible.
6. Verificar el destinatario.
7. Resolver el escenario simulado.
8. Construir la actualización financiera.
9. Persistir el agregado.
10. Recuperar el comprobante.

## Representación monetaria

Todos los importes se expresan en centavos
mediante números enteros seguros.

## Idempotencia

Cada operación utiliza una clave UUID v4.

La clave se asocia con una huella SHA-256
del contenido de la solicitud.

Una operación confirmada puede recuperar
su comprobante sin ejecutar otro débito.

## Concurrencia

Se utiliza un mutex por propietario dentro
de una instancia del proceso Node.js.

## Reconciliación

Una respuesta de escritura incierta provoca
una consulta de lectura para intentar
recuperar la operación confirmada.

No se ejecutan reintentos automáticos
de solicitudes de escritura.

## Limitaciones

JSON Server no proporciona garantías ACID.

El bloqueo no es distribuido.

La versión del agregado no implementa
compare-and-swap.

La fase 8.1 registra la reserva de confirmación en el agregado.
La reserva sobrevive al reinicio normal con el mismo archivo y
permanece hasta comprobar y reconocer el recibo.

Una operación incierta requiere
verificación adicional antes de repetirla.

Los movimientos y registros idempotentes
se almacenan dentro del agregado Wallet.

Este modelo no está diseñado para
persistencia financiera productiva.
