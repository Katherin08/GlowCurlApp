# Matriz de requisitos y trazabilidad
La matriz describe el alcance entregado, no requisitos oficiales del instructor (no se suministró rúbrica).

| ID | Requisito | Implementación | Evidencia |
|---|---|---|---|
| RF01 | Registro de cliente y autorización informada | /api/clientes; registroCliente.html; autorizaciones_datos | functional.test; 02 |
| RF02 | Autenticación y salida | /api/login, /api/logout | api.test; browser_smoke |
| RF03 | Editar perfil propio | /api/perfil, PUT /api/usuarios/:id | functional.test; browser_smoke |
| RF04 | Consultar productos y servicios | /api/productos, /api/servicios | browser_smoke; 03 |
| RF05 | Agregar productos al carrito, registrar venta | /api/ventas; carritoCliente.html | functional.test; 04-05 |
| RF06 | Agendar y cancelar citas propias | /api/citas; /api/citas/:id | functional.test; 06-07 |
| RF07 | Historial de citas y compras | consultas por id_usuario | browser_smoke; 05-07 |
| RF08 | Restablecer clave por enlace enviado al correo | /api/recuperar-password y /api/restablecer-password | reset.test; 08 |
| RF09 | Consultar aviso de cookies, política y términos | UI / pages/legal | 01, 09 |
| RF10 | Funciones administrativas mediante API | rutas protegidas por rol; script de aprovisionamiento | api.test (negación a cliente); validar con BD real |
| RNF01 | Sesión segura con token opaco y caducidad | cookie HttpOnly, Secure en HTTPS, SameSite, hash en BD | security.test, api.test |
| RNF02 | Control de origen / CSRF / CSP / SQL parametrizado | http-security.js, server.js | http-security.test, api.test |
| RNF03 | Límite de intentos de login y recuperación | limiter por IP y cuenta | api.test, reset.test |
| RNF04 | Integridad del inventario y precio en servidor | transacción, FOR UPDATE, lectura del precio del catálogo | functional.test (doble) |
| RNF05 | Presentación web adaptable | CSS original y mejoras | navegador, 09-10 |
| RNF06 | Instalación reproducible | package-lock, SQL, .env.example | manual técnico / npm ci |

Se conservó el frontend de clientes y la API administrativa. No se presenta un panel web administrativo independiente ni una pasarela de pagos; si la rúbrica lo exige, debe incorporarse como alcance adicional. La entrega no pretende certificar seguridad absoluta ni cumplimiento legal comercial.
