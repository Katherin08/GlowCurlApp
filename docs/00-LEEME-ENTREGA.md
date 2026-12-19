# Glow Curl App | Entrega final académica
**Programa:** Análisis y Desarrollo de Software (ADSO), SENA · **Edición:** 2026-12-v1

## Qué entregar
1. Proyecto fuente de Node.js y su frontend; incluye package-lock para instalar las mismas versiones.
2. Base de datos: database/01-esquema.sql, database/02-datos-demo.sql, database/03-migracion-final.sql.
3. Manual de usuario, manual técnico y reporte de pruebas (PDF).
4. Modelo entidad-relación editable (.dot) y su imagen; matriz de requisitos y lista de sustentación.
5. Capturas obtenidas en navegador automatizado, con clientes y correo ficticios.

## Comenzar desde cero (recomendado para demostración)
- Tener Node.js 22+ y MySQL 8. Crear una base vacía llamada, por ejemplo, glowcurl_demo y seleccionar esa base.
- Importar 01-esquema.sql y luego 02-datos-demo.sql.
- Copiar .env.example a .env, cambiar DB_NAME y credenciales de MySQL. No subir .env a GitHub.
- Ejecutar npm ci, npm test, npm run build y npm start. Abrir http://localhost:3000.
- Registrar un cliente con datos ficticios (contraseña de al menos 15 caracteres). No hay cuentas ni claves predeterminadas.
- Si ya tienes una BD en Railway, **no cargues el esquema nuevo sobre ella**. Respaldar, verificar compatibilidad, aplicar migrate:security si corresponde y migrate:final, primero en un entorno de pruebas.
- Para activar recuperación de contraseña real, configurar Resend y APP_PUBLIC_URL; consultar el manual técnico. Sin configuración, se informa de que el envío no está habilitado.

## Demostración local sin MySQL (opcional)
La prueba de navegador utiliza un doble en memoria; no guarda los datos al reiniciar ni envía correos. No usarlo como despliegue real.
```
node tests/fixtures/serve-browser.cjs
```
Abrir http://127.0.0.1:3033. Para sustentar persistencia real, usar MySQL.

## Antes de presentar
- [ ] Verificar que npm test pasa en tu equipo.
- [ ] Ejecutar una prueba con la base MySQL de demostración.
- [ ] Demostrar registros, login, catálogo, carrito y compra simulada, citas, cancelación, historial, perfil y logout.
- [ ] Si se demostrará recuperación real, configurar correo y probar un destinatario de prueba; de lo contrario explicar el doble de correo.
- [ ] Revisar documentación y añadir ficha, nombre del aprendiz e instructor donde se requiera.
- [ ] Si la guía exige video, grabar la demostración siguiendo docs/guion-sustentacion.md.
- [ ] Rotar las credenciales de la versión antigua y mantener secretos fuera del repositorio.
- [ ] Si la entrega requiere un enlace público, desplegar coordinadamente y realizar la lista de verificación del manual técnico.

**Estado:** código y pruebas locales con dobles de MySQL/correo; esquema nuevo derivado de los contratos SQL. No se modificó Railway, Netlify, Render ni GitHub. Este es un proyecto de demostración: usa datos ficticios. La política de privacidad es académica y requiere datos reales del responsable antes de uso comercial.
