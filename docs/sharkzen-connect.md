# SHARKZEN Connect
Estado: diseño; ningún canal conectado.
- Verificar permisos y documentación vigente de Meta antes de activar.
- Vincular cuentas externas a un único workspace mediante autorización oficial. Tokens solo en servidor.
- Verificar firma sobre bytes originales del webhook, rechazar cuentas desconocidas y deduplicar por canal, cuenta e identificador externo.
- Resolver identidad dentro del workspace; no fusionar por nombre ni asumir consentimiento comercial por mensaje entrante.
- Separar recepción, borrador y envío. Envío desactivado por defecto; verificar baja, consentimiento, permisos y ventanas aplicables antes de enviar.
- Probar firma inválida, duplicados, aislamiento, baja, expiración y errores en sandbox.
- Sin scraping ni mensajes masivos no solicitados. Activación real requiere cuenta autorizada y aprobación de costes.
