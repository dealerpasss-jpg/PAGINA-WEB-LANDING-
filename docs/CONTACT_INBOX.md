# Bandeja privada de contacto

- /contacto permite consultas generales y de una ficha disponible. Los vehículos vendidos conservan su ficha y no pueden recibir consultas de compra por esa ficha.
- /api/lead valida origen (APP_URL exacta), tamaño, campos, consentimiento y disponibilidad del vehículo. Acepta una vez que Supabase guardó el mensaje; nunca envía correos ni webhooks.
- /equipo/contactos muestra las 100 consultas más recientes y se protege en el servidor por sesión confirmada y rol admin; sin acceso de lectura o escritura directa para anon/authenticated. La clave de servicio permanece en el servidor.
- La base evita duplicados de red del mismo mensaje dentro de 2 minutos y limita el volumen por contacto y globalmente (5 y 200 por hora). No registra direcciones IP para ese propósito. No aceptar contraseñas, tarjetas ni documentación personal en el formulario.
- Para publicar: aplica primero la migración aditiva en el Supabase correcto, verifica RLS y grants, configura APP_URL con el origen exacto, revisa que el administrador tenga acceso al buzón y ensaya en un entorno aislado con datos sintéticos. No uses claves de producción en previews.
- El propietario debe definir retención y atender la bandeja; no hay notificaciones automáticas, no se deben reutilizar las consultas para mercadeo sin consentimiento. La política general de privacidad existente requiere revisión por el propietario antes de un lanzamiento público.
