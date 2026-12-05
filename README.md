# Glow Curl App – Tu cabello, tu esencia

Aplicación web académica del programa Análisis y Desarrollo de Software del SENA, orientada al cuidado del cabello ondulado, rizado y afro. Permite explorar productos y servicios, registrar clientes, gestionar perfiles, carrito, citas e historial de compras.

## Arquitectura

- Frontend: HTML5, CSS3 y JavaScript. Netlify publica exclusivamente `dist/`.
- Backend: Node.js (se recomienda Node 22 LTS), Express y API REST. Render aloja el servidor.
- Persistencia: MySQL mediante `mysql2`; Railway en la configuración original. LocalStorage se conserva para el carrito; la sesión del navegador usa sessionStorage.
- Seguridad: hash de contraseñas con scrypt y sal aleatoria; sesiones opacas de 8 horas con huella SHA-256 almacenada en MySQL; autorización por rol y propietario en el servidor. Los roles administrativos permitidos son explícitamente `admin` y `administrador`; confirmar los roles reales de la BD antes de habilitar otros. El cierre de sesión elimina el token en el servidor cuando la solicitud llega correctamente.

## Estructura

- `index.html`, `pages/auth/`, `pages/cliente/`: interfaces.
- `css/style.css` y archivos CSS por página: estilos comunes y específicos, en el orden original.
- `js/clientes.js`, `js/menu.js`: lógica de interfaz, navegación y API.
- `server.js`: servidor y rutas.
- `backend/db.js`, `backend/security.js`: conexión y funciones de seguridad.
- `backend/migrate-security.js`: migración de contraseñas y creación de tabla de sesiones.
- `js/pruebas.test.js`: pruebas unitarias originales de Jest.
- `tests/`: comprobaciones nuevas de seguridad y API simulada.
- `scripts/build-public.js`, `netlify.toml`: publicación exclusiva del frontend.
- `.env.example`: plantilla sin secretos. Nunca publicar el `.env` real.

## Preparación y prueba LOCAL (no producción)

1. Hacer copia del proyecto original y de la base de datos. Usar una base de pruebas con esquema equivalente y registros ficticios. No reutilizar las credenciales expuestas; rotarlas en el proveedor y actualizar el backend con los valores nuevos. Si hubo exposición de contraseñas de usuarios, gestionar su restablecimiento; convertirlas a hash no deshace la exposición.
2. En la copia del proyecto, ejecutar `npm ci`. El archivo de bloqueo original se conserva porque las dependencias no cambian.
3. Ejecutar `cp .env.example .env` y configurar en el editor los datos de **la base de pruebas**. No imprimirlos ni incluirlos en capturas. Verificar que MYSQLHOST, MYSQLDATABASE y MYSQLUSER sean los del entorno de pruebas, no producción. El servidor requiere una BD ya creada con el esquema original; este ZIP no contiene un volcado SQL ni datos reales.
4. Confirmar que `usuarios.password` permite al menos 104 caracteres. Si no, revisar el esquema y ampliar a `VARCHAR(255)` conservando su nulabilidad y restricciones, con copia de seguridad. El script no cambia el tipo de columna automáticamente.
5. Con el backend anterior detenido en el entorno de pruebas, ejecutar `npm run migrate:security`. Crea `sesiones_glow`, convierte las contraseñas de texto plano a scrypt, conserva las que ya están en el formato propio e invalida las sesiones previas. Si encuentra bcrypt u otros datos inesperados, revisar el formato antes de migrar; no ejecutar contra una base con hashes de otro algoritmo sin adaptar la migración. La tabla se crea antes de la transacción (DDL de MySQL); si falla, podría quedar la tabla creada, aunque los cambios de contraseña se revierten en tablas transaccionales. No usar el backend anterior con contraseñas ya migradas.
6. Ejecutar `npm test`, `npm run test:security` y `npm run build`. El test de API usa una BD simulada, no Railway. Ejecutar `npm start` y abrir `http://localhost:3000`. Esta URL utiliza el backend local; otros puertos siguen utilizando la URL remota original. Probar registro, acceso válido/inválido, perfil, carrito, compra con datos ficticios, citas, cancelación, historial, cierre de sesión y diseño móvil.
7. Comprobar que sin sesión la ruta `/api/usuarios` responde 401, que un cliente recibe 403 al acceder a datos ajenos y que las sesiones cerradas no se aceptan. El catálogo público debe seguir respondiendo 200. Las pruebas nuevas automatizan estos escenarios contra datos simulados; repetir con la BD de pruebas para comprobar la integración real.

## Despliegue coordinado (solo después de aprobar pruebas)

- Preparar una ventana de mantenimiento y respaldo recuperable de producción. No ejecutar la migración en producción mientras la versión antigua atiende usuarios.
- Revisar en Railway la vigencia del servicio, el tamaño de la columna de contraseñas y los roles administrativos existentes. Configurar las variables del backend de Render con los valores rotados y el origen Netlify permitido (`ALLOWED_ORIGINS`). Ejecutar la migración sobre la BD objetivo únicamente cuando corresponda y desplegar el backend y frontend juntos. Los usuarios deberán volver a iniciar sesión. No volver al backend anterior sin una estrategia de compatibilidad o restauración segura.
- Render: comando de inicio `npm start`. Netlify: comando `npm run build`, directorio de publicación `dist` (el archivo netlify.toml ya lo configura). El frontend publicado usa la URL original de Render en `js/clientes.js`.
- Repetir las verificaciones de integración y Lighthouse después del despliegue; comprobar que el repositorio y sitio no publican archivos privados. No subir `.env`, `node_modules`, `dist`, copias de BD ni archivos de evidencia con datos personales.

## API

Públicas: GET `/api/productos`, GET `/api/servicios`, POST `/api/clientes`, POST `/api/login`.
Privadas: GET `/api/perfil`, PUT `/api/usuarios/:id` (propio), GET `/api/citas/cliente/:id` y `/api/ventas/cliente/:id` (propios), POST `/api/citas`, POST `/api/ventas`, DELETE `/api/citas/:id` (propia), POST `/api/logout`. Las demás rutas requieren rol administrativo permitido. Las operaciones privadas reciben el token mediante el encabezado Authorization Bearer. El servidor toma la identidad de la sesión, no del navegador.

## Alcance y mejoras pendientes

Las pruebas de Selenium y sus capturas de la versión antigua se excluyen de esta distribución para no confundirlas con evidencias actuales. Se mantienen los cuatro casos Jest originales. Los nuevos tests usan Node y una API con base simulada. Aún se requiere verificar el sistema con MySQL real de pruebas y repetir pruebas visuales; no se afirma que el sistema sea seguro para producción. Revisar protección contra intentos masivos de acceso, política de restablecimiento de contraseñas, gestión de sesiones y validación TLS del enlace MySQL (la configuración original desactiva la validación del certificado; ajustar con una CA válida del proveedor). Los tokens en sessionStorage siguen siendo accesibles a scripts del mismo origen; una evolución podría utilizar cookies HttpOnly con controles CSRF y arquitectura de mismo origen.

Repositorio: https://github.com/Katherin08/GlowCurlApp
