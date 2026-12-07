# Navegación de transferencias

La sesión se verifica en servidor y cada endpoint privado autoriza al usuario. El proveedor de Zustand se mantiene compartido entre captura y revisión. El guard de cliente evalúa la ruta y el estado; no concede permisos. Revisión vacía vuelve a captura, captura bloqueada vuelve a revisión. Los comprobantes quedan fuera de esta política.

Cancelar tiene prioridad sobre el guard: coordinar la transición antes de limpiar el store, evitando redirecciones competidoras. El cierre de sesión elimina caché privada y desmonta el proveedor. No persistir borradores ni claves. La recuperación de operaciones inciertas tras recarga queda pendiente de fase 8. La confirmación sigue deshabilitada.
