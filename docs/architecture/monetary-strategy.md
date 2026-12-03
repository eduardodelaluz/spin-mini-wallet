# Estrategia de representación monetaria

## Objetivo

Evitar errores de precisión durante la captura,
validación y procesamiento de importes financieros.

## Representación interna

Los importes monetarios se representan mediante
números enteros expresados en centavos.

La moneda utilizada por el proyecto es MXN.

## Captura de información

Los formularios utilizan cadenas de texto para
representar importes editables.

Se admiten números enteros no negativos y hasta
dos posiciones decimales.

No se admiten separadores de miles, notación
científica ni símbolos monetarios.

## Conversión

La función parseAmountToCents transforma la
captura textual en centavos.

La función formatCentsToInput realiza la
transformación inversa.

Ambas operaciones evitan cálculos innecesarios
con números decimales.

## Validaciones

La capa de presentación valida el formato.

El dominio valida las reglas de negocio mediante
Money, TransactionAmount y TransactionPolicy.

El servidor realiza nuevamente las validaciones
antes de ejecutar una transferencia.

## Límites

Las cantidades deben permanecer dentro del
rango de enteros seguros de JavaScript.

No se realizan redondeos silenciosos.

La aplicación no admite múltiples monedas
ni conversiones de divisas.

## Pruebas

Las pruebas unitarias contemplan:

- Importes enteros.
- Importes decimales.
- Cantidades en cero.
- Formatos inválidos.
- Límites de precisión.
- Conversión reversible.
