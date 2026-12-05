# SHARKZEN Connect
Estado: diseño; ningún canal conectado.
- Verificar permisos y documentación vigente de Meta antes de activar.
- Vincular cuentas externas a un único workspace mediante autorización oficial. Tokens solo en servidor.
- Verificar firma sobre bytes originales del webhook, rechazar cuentas desconocidas y deduplicar por canal, cuenta e identificador externo.
- Resolver identidad dentro del workspace; no fusionar por nombre ni asumir consentimiento comercial por mensaje entrante.
- Separar recepción, borrador y envío. Envío desactivado por defecto; verificar baja, consentimiento, permisos y ventanas aplicables antes de enviar.
- Probar firma inválida, duplicados, aislamiento, baja, expiración y errores en sandbox.
- Sin scraping ni mensajes masivos no solicitados. Activación real requiere cuenta autorizada y aprobación de costes.

## Estado del receptor
- Implementación en desarrollo: firma HMAC, desafío GET, almacenamiento transaccional y confirmación exacta de duplicados.
- Pruebas de lotes mixtos aprobadas: https://github.com/arandaajorge/plataforma-ventas-inteligentes/actions/runs/47472307220
- Solo texto compatible; multimedia y otros tipos se omiten sin persistencia. No habilitar producción si se requiere conservar esos contenidos.
- Remitentes desconocidos y cuentas no disponibles provocan respuesta de reintento; falta diseñar incorporación y manejo de eventos no recuperables.
- Antes de desplegar: verificar documentación vigente, configuración JWT del webhook, secretos de servidor, retención, límites de reintento y prueba sintética extremo a extremo.
- Mantener SHARKZEN_CONNECT_ENABLED desactivado hasta autorización y validación. Ningún envío automático.
