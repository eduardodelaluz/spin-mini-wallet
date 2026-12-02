# Modelo monetario

## Problema

JavaScript utiliza números de punto flotante,
lo que puede introducir errores de precisión
al operar con cantidades decimales.

## Decisión

Representar las cantidades monetarias mediante
centavos enteros seguros.

## Ejemplos

- 1 peso equivale a 100 centavos.
- 150.25 pesos equivalen a 15025 centavos.

## Value Objects

Money representa cantidades no negativas.

TransactionAmount representa cantidades
estrictamente mayores que cero.

## Restricciones

- No se permiten cantidades negativas.
- No se permiten cantidades no finitas.
- No se permiten enteros inseguros.
- No se realizan conversiones entre monedas.

## Limitaciones

Actualmente solo se admite MXN.

Una plataforma financiera real podría necesitar
un modelo monetario de precisión arbitraria
y reglas específicas para múltiples monedas.
