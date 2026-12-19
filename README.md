# Glow Curl App | Entrega final académica ADSO

Aplicación web para cuidado del cabello ondulado, rizado y afro. Catálogo, citas, pedidos de demostración, historial y perfiles de clientes. Proyecto formativo del SENA.

## Inicio rápido con MySQL real
1. Instala Node.js 22+ y MySQL 8.0+.
2. Crea una base de datos **vacía** de demostración (por ejemplo, glowcurl_demo). Selecciónala e importa `database/01-esquema.sql` y `database/02-datos-demo.sql`. **No importes el esquema nuevo sobre una BD existente.**
3. Copia `.env.example` como `.env`. Configura DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME y ALLOWED_ORIGINS. Mantén estos valores privados.
4. Ejecuta:
   ```bash
   npm ci
   npm run verify:db
   npm test
   npm run build
   npm start
   ```
5. Abre http://localhost:3000 y registra una cuenta de prueba. Las nuevas contraseñas requieren 15 caracteres.
6. La recuperación de contraseña real requiere configurar `APP_PUBLIC_URL` (origen exacto), `RESEND_API_KEY` y `MAIL_FROM` (dominio remitente verificado). Sin configuración, la interfaz informa que no está habilitada. La API usa HTTPS y no requiere SMTP.

## Base de datos existente
Respalda primero. Revisa tipos, claves únicas y relaciones del esquema actual. Si aún no ejecutaste la migración de seguridad, verifica la columna usuarios.password (mínimo 104 caracteres) y ejecuta `npm run migrate:security` **solo sobre una BD de pruebas y cuando corresponda**. No migres hashes ajenos al formato scrypt sin un procedimiento específico. Después, `npm run migrate:final` crea las tablas de recuperación y autorización por separado, sin destruir tablas existentes. `npm run verify:db` consulta columnas requeridas; no certifica restricciones ni la integración. No se inventan autorizaciones históricas. Para las cuentas existentes, revisar y documentar la autorización correspondiente.

## Arquitectura y despliegue
- Node.js/Express, mysql2 y dotenv. Interfaz HTML/CSS/JavaScript; el frontend usa exclusivamente `/api` del mismo origen.
- Netlify: build `npm run build`, publicación `dist`. `netlify.toml` configura proxy a la dirección conocida de Render y cabeceras.
- Render: `npm ci --omit=dev`; `npm start`. Define NODE_ENV=production, DB_*, ALLOWED_ORIGINS, APP_PUBLIC_URL, RESEND_API_KEY y MAIL_FROM. Mantén TLS validado en MySQL remoto; usa DB_SSL_CA_FILE si la CA del proveedor lo requiere. No confíes ciegamente en X-Forwarded-For; valida topología antes de configurar TRUST_PROXY_HOPS.
- Railway: usar un usuario MySQL con permisos mínimos. No publicar secrets, respaldos, `.env`, `node_modules`.
- Desplegar backend/frontend juntos; confirmar proxy, cookie `__Host-glow_session`, Set-Cookie y Cache-Control, origen real y pruebas con MySQL/correo. No se modificaron servicios reales desde esta revisión.

## Pruebas y documentos
`npm test` ejecuta pruebas unitarias y de la API contra dobles de MySQL/correo, no contra Railway.
`npm run test:security` ejecuta las pruebas de seguridad y recuperación.
`npm audit` audita dependencias instaladas.
`tests/browser_smoke.py` prueba la interfaz en Chromium y crea evidencias con datos ficticios. Requiere Python y Playwright, ver instrucciones dentro del archivo.

Para una demo local **sin persistencia**, corre `node tests/fixtures/serve-browser.cjs` y abre http://127.0.0.1:3033. Es un doble exclusivo de pruebas; nunca usarlo en producción ni presentarlo como prueba de MySQL real. No envía correos reales.
- `docs/00-LEEME-ENTREGA.md`: guía de entrega.
- `docs/`: manuales, reporte, modelo ER, matriz de requisitos, evidencias y guion de sustentación.
- `database/`: esquema, catálogo de ejemplo y migración.
- `backend/create-admin.js`: crea admin mediante ADMIN_EMAIL y ADMIN_PASSWORD privadas, `npm run create:admin`. Retira ADMIN_PASSWORD después. No incluye claves predeterminadas. Los endpoints administrativos se conservan; no se agregó panel administrativo independiente.

## Seguridad y alcance
Sesiones opacas (solo hash en BD), cookie HttpOnly/Secure en producción/SameSite Strict; ocho horas, revocación de sesión. Contraseñas con scrypt y sal. CSRF por origen, encabezado y SameSite, política de contenido CSP, sentencias preparadas, validación de cuerpos y fechas, límites de solicitudes y trabajos de hash. Recuperación cliente: token aleatorio de un solo uso por veinte minutos, hash, vinculación al correo original, revocación de sesiones y aviso de cambio. Correo de recuperación de clientes no se modifica desde el perfil. Estado de citas y compras gestionados en servidor; precio y stock se consultan en MySQL durante la transacción.

La política y términos son para una **demostración académica** con datos ficticios. Antes de uso comercial, identificar responsable/canal, verificar obligaciones, establecer retención, eliminación y atención de derechos. Sin pasarela de pagos ni verificación inicial de correo. Las citas son solicitudes pendientes, no una agenda de capacidad del personal. Los límites de IP/solicitudes viven en memoria (una instancia); para producción comercial considerar Redis, MFA administrativo, WAF, monitoreo, backups, gestión de incidentes y pruebas autorizadas adicionales. Ninguna revisión garantiza ausencia total de vulnerabilidades.

No se entregan datos reales, credenciales, módulos antiguos inseguros ni evidencia personal; el ZIP original permanece intacto. Rotar credenciales expuestas en la copia anterior antes de publicar.

## Referencias
- OWASP Forgot Password Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- Ley 1581 de 2012 (Colombia): https://sedeelectronica.sic.gov.co/sites/default/files/normatividad/Ley_1581_2012.pdf
- Netlify proxy: https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/
- Render SMTP limitaciones: https://render.com/articles/can-i-send-email-over-smtp-from-render
- Resend API: https://resend.com/docs/api-reference/emails/send-email
