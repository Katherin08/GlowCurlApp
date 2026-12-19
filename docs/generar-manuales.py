"""Generador de los PDF de entrega (ReportLab). Ejecutar desde cualquier ruta."""
from pathlib import Path
from xml.sax.saxutils import escape
from PIL import Image as PImage
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT,TA_CENTER
from reportlab.lib.pagesizes import A4,landscape,A3
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,Table,TableStyle,Image,PageBreak,KeepTogether
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
import tempfile

D=Path(__file__).resolve().parent;E=D/'evidencias';ROOT=D.parent
FONT='/usr/share/fonts/truetype/dejavu/'
for name,file in [('DV','DejaVuSans.ttf'),('DV-Bold','DejaVuSans-Bold.ttf'),('DV-Mono','DejaVuSansMono.ttf')]:
    pdfmetrics.registerFont(TTFont(name,FONT+file))
pdfmetrics.registerFontFamily('DV',normal='DV',bold='DV-Bold',italic='DV',boldItalic='DV-Bold')
INK='#352b29';ACC='#9a4e64';BROWN='#744a3a';MUTED='#746660';PALE='#fff2ef';LINE='#e8d7d1';GREEN='#28734e'
def color(a):return colors.HexColor(a)
style={
 'kicker':ParagraphStyle('kicker',fontName='DV-Bold',fontSize=10,leading=13,textColor=color(ACC),spaceAfter=8),
 'title':ParagraphStyle('title',fontName='DV-Bold',fontSize=25,leading=30,textColor=color(INK),spaceAfter=14),
 'sub':ParagraphStyle('sub',fontName='DV',fontSize=11,leading=16,textColor=color(MUTED),spaceAfter=13),
 'h':ParagraphStyle('h',fontName='DV-Bold',fontSize=14,leading=18,textColor=color(BROWN),spaceBefore=12,spaceAfter=6),
 'body':ParagraphStyle('body',fontName='DV',fontSize=10.4,leading=15.3,textColor=color(INK),spaceAfter=7),
 'small':ParagraphStyle('small',fontName='DV',fontSize=9,leading=12.5,textColor=color(MUTED),spaceAfter=6),
 'caption':ParagraphStyle('caption',fontName='DV',fontSize=8.4,leading=12,textColor=color(MUTED),spaceBefore=4,spaceAfter=11),
 'table':ParagraphStyle('table',fontName='DV',fontSize=9,leading=12.5,textColor=color(INK)),
 'tablehead':ParagraphStyle('tablehead',fontName='DV-Bold',fontSize=9,leading=12.5,textColor=colors.white),
 'mono':ParagraphStyle('mono',fontName='DV-Mono',fontSize=9,leading=13,textColor=color(INK),spaceAfter=2)
}
def p(t,k='body'):return Paragraph(t,style[k])
def heading(title,desc='',kicker='GLOW CURL APP · ENTREGA ACADÉMICA'):
 return [p(kicker,'kicker'),p(title,'title')]+([p(desc,'sub')] if desc else [])
def sec(title,body):return [p(title,'h'),p(body)]
def listnum(items):
 return [p(f'<b>{i+1:02d}.</b> {t}') for i,t in enumerate(items)]
def note(t):
 a=Table([[p(t)]],colWidths=[491]);a.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),color(PALE)),('BOX',(0,0),(-1,-1),.65,color(LINE)),('LEFTPADDING',(0,0),(-1,-1),11),('RIGHTPADDING',(0,0),(-1,-1),11),('TOPPADDING',(0,0),(-1,-1),9),('BOTTOMPADDING',(0,0),(-1,-1),3)]))
 return a
def table(rows,widths):
 data=[[p(escape(str(x)),'tablehead' if i==0 else 'table') for x in row] for i,row in enumerate(rows)]
 t=Table(data,colWidths=widths,repeatRows=1,hAlign='LEFT')
 t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),color(BROWN)),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,color('#fcf7f5')]),('GRID',(0,0),(-1,-1),.35,color(LINE)),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),7),('RIGHTPADDING',(0,0),(-1,-1),7),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7)]))
 return t
def shot(name,maxw=491,maxh=270,cap='',crop=None):
 src=E/name
 if crop:
  im=PImage.open(src);im=im.crop(crop);target=Path(tempfile.gettempdir())/('glow-crop-'+name);im.save(target);src=target
 im=PImage.open(src)
 factor=min(maxw/im.width,maxh/im.height)
 pic=Image(str(src),width=im.width*factor,height=im.height*factor,hAlign='CENTER')
 return [pic]+([p(cap,'caption')] if cap else [])
def code(lines):
 t=Table([[p(escape(line),'mono')] for line in lines],colWidths=[491])
 t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),color('#f6f3f0')),('LEFTPADDING',(0,0),(-1,-1),10),('TOPPADDING',(0,0),(-1,0),8),('BOTTOMPADDING',(0,-1),(-1,-1),7)]))
 return t
def footer(c,doc):
 w,h=A4;c.saveState()
 c.setStrokeColor(color(LINE));c.line(52,42,w-52,42)
 c.setFont('DV',8);c.setFillColor(color(MUTED));c.drawString(52,27,'Glow Curl App  •  ADSO / SENA  •  Diciembre 2026')
 c.drawRightString(w-52,27,f'{doc.page}')
 c.restoreState()
def make(name,story):
 d=SimpleDocTemplate(str(D/name),pagesize=A4,rightMargin=52,leftMargin=52,topMargin=44,bottomMargin=58,title=name.replace('.pdf',''),author='Glow Curl App - Proyecto académico ADSO')
 d.build(story,onFirstPage=footer,onLaterPages=footer)
def page(story,parts):story.extend(parts);story.append(PageBreak())

# Manual de usuario: pasos de uso y capturas reales, sin datos personales.
u=[]
page(u,heading('Manual de usuario','Guía para aprender a usar el sistema de clientes. Edición académica, versión 2026-12-v1.')+
 [note('<b>Modo de demostración.</b> Usa datos ficticios. Las compras son registros de prueba, no pagos en línea; las citas quedan pendientes de gestión.')]+
 sec('1. Entrar a Glow Curl','Abre la dirección de tu instalación. En modo local con MySQL, utiliza <b>http://localhost:3000</b>. En la página de inicio puedes explorar productos y servicios, entrar a tu cuenta o registrarte.')+
 shot('01-inicio-cookies.png',maxh=295,cap='Pantalla inicial real con el aviso informativo de cookies.')+
 sec('2. Cookies y privacidad','Lee el aviso, consulta Privacidad y Términos de uso si lo deseas y selecciona Entendido. El botón Cookies te permite volver a abrirlo.'))
page(u,heading('Crear cuenta y entrar','Registro, autorización e inicio de sesión.')+
 listnum(['Selecciona <b>Crear cuenta</b>.','Completa nombre, apellido, correo, teléfono y tipo de cabello.','Elige una contraseña de mínimo 15 caracteres y confírmala.','Consulta y marca la autorización de datos y términos; pulsa Registrarme.','En la pantalla de ingreso, escribe tu correo y contraseña y selecciona Iniciar sesión.'])+
 shot('02-registro-consentimiento.png',maxw=285,maxh=420,crop=(468,35,974,1106),cap='Registro de prueba. Los campos de contraseña se dejaron vacíos en la evidencia.')+
 [p('En caso de correo duplicado o campos inválidos, corrige la información según el mensaje mostrado.','small')])
page(u,heading('Productos y compras','Consulta el catálogo, utiliza el carrito y registra una compra.')+
 listnum(['En Productos y ofertas, revisa descripción, precio y disponibilidad. Pulsa <b>Agregar al carrito</b>.','En Carrito, ajusta cantidades o elimina artículos. Confirma con Finalizar compra.','En Mis compras, comprueba el producto, cantidad, fecha y subtotal.'])+
 shot('03-catalogo.png',maxh=225,cap='Catálogo de productos con datos de ejemplo.')+
 shot('05-compra-registrada.png',maxh=225,cap='Historial de compra registrada durante la prueba automatizada.')+
 [p('El total y las existencias se calculan en el servidor. No se solicita tarjeta ni pago electrónico.','small')])
page(u,heading('Servicios y citas','Solicita una cita y consulta el estado de tus reservas.')+
 listnum(['En Servicios, elige el servicio; selecciona una fecha futura y una hora. Pulsa Reservar cita.','En Mis citas, verifica el registro y su estado Pendiente.','Si necesitas cancelarla, pulsa Cancelar y confirma; el historial conserva la cita cancelada.'])+
 shot('06-cita-pendiente.png',maxh=225,cap='Cita de demostración registrada como Pendiente.')+
 shot('07-historial.png',maxh=225,cap='Historial después de cancelar la cita.')+
 [p('La aplicación valida fechas futuras en el servidor. La cita registrada es una solicitud, no garantiza disponibilidad del personal.','small')])
page(u,heading('Perfil, acceso y privacidad','Mantén tu información actualizada y protege tu sesión.')+
 sec('Mi perfil capilar','En el menú selecciona Mi perfil capilar. Actualiza el nombre, apellido, teléfono y tipo de cabello. Guarda los cambios. El correo de recuperación es de solo lectura por seguridad; una corrección debe tramitarse con el responsable.')+
 sec('Olvidé mi contraseña','En el ingreso pulsa ¿Olvidaste tu contraseña? Escribe tu correo. Si la cuenta existe y el correo está configurado, recibirás un enlace de un solo uso de 20 minutos. Abre el enlace, escribe y confirma una nueva contraseña de 15 caracteres. Vuelve a iniciar sesión.')+
 shot('08-restablecer.png',maxw=440,maxh=237,cap='Pantalla de restablecimiento con enlace de prueba simulado, sin token visible.')+
 sec('Cerrar sesión','Pulsa Cerrar sesión en el menú. Si utilizas un equipo compartido, no guardes claves y elimina el almacenamiento local del navegador cuando corresponda.')+
 [note('La entrega incluye recuperación funcional con un doble de correo. Para recibir mensajes reales se requiere configurar el proveedor de correo en el servidor.')])
u+=heading('Uso desde el celular','El sistema se adapta a pantallas pequeñas. Abre el menú con el botón de tres líneas.')+[
  Table([[*([Image(str(E/'09-movil-cookies.png'),width=179,height=387),Image(str(E/'10-movil-registro.png'),width=135,height=398)])]],colWidths=[245,245],style=[('VALIGN',(0,0),(-1,-1),'TOP'),('ALIGN',(0,0),(-1,-1),'CENTER')]),
  p('Vista móvil: inicio y registro. Capturas tomadas en Chromium con resolución 390 px.','caption'),
  p('<b>Solución rápida:</b> si la página no carga, revisa conexión y dirección; si el catálogo está vacío, consulta al administrador de la base de pruebas; si la sesión venció, vuelve a iniciar sesión.'),
  p('No compartas contraseñas, enlaces de recuperación ni códigos de sesión.','small')]
make('Manual-usuario-GlowCurl.pdf',u)

# Manual técnico con páginas organizadas por tema.
t=[]
page(t,heading('Manual técnico','Instalación, estructura, base de datos, seguridad, despliegue y mantenimiento de la aplicación.')+
 [note('<b>Alcance:</b> frontend de clientes y API REST administrativa existente. La aplicación no incluye pasarela de pagos ni panel web administrativo independiente.')]+
 sec('1. Arquitectura','Navegador HTML, CSS y JavaScript → API REST Express/Node.js → MySQL. En despliegue, Netlify sirve archivos estáticos y reenvía /api al backend Render; Railway puede alojar MySQL. Resend envía correo por HTTPS si se configura.')+
 [table([['Componente','Responsabilidad'],['Frontend','Registro, sesión, catálogo, perfil, carrito, citas, historial y recuperación.'],['server.js','Autorización, rutas REST, validación y transacciones.'],['backend/','Conexión MySQL, hash, sesiones, recuperación, migraciones.'],['database/','Esquema de 15 tablas, datos de catálogo y migración de tablas nuevas.'],['tests/','Pruebas de API y navegador con dobles de MySQL/correo.'],['docs/','Manuales, evidencias, modelo y requisitos.']],[139,352])]+
 sec('Requisitos de entorno','Node.js 22 o superior, MySQL 8.0 o superior, npm y navegador actualizado. Para pruebas visuales automatizadas, Python, Playwright y Chromium.'))
page(t,heading('Instalación reproducible','Base nueva de demostración y puesta en marcha local.')+
 listnum(['Crea y selecciona una base vacía, por ejemplo glowcurl_demo, en MySQL.','Importa database/01-esquema.sql y 02-datos-demo.sql en ese orden.','Copia .env.example a .env y completa DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME y ALLOWED_ORIGINS. No compartas secretos.','Ejecuta los comandos desde la raíz del proyecto.'])+
 [code(['npm ci','npm run verify:db','npm test','npm run build','npm start'])]+
 sec('Acceso','Abre http://localhost:3000. Registra una cuenta de prueba. Para una cuenta admin, establece ADMIN_EMAIL y ADMIN_PASSWORD (mínimo 15 caracteres) de manera privada y ejecuta npm run create:admin; elimina la variable sensible después.')+
 sec('Base existente','No importes el esquema nuevo sobre los datos de Railway. Respalda y revisa compatibilidad, columna de contraseña, claves únicas y restricciones. Ejecuta migrate:security solo si corresponde, en pruebas; luego npm run migrate:final. El comando verify:db solo consulta columnas esperadas.')+
 [note('El esquema fue reconstruido a partir de las consultas del backend. No se tuvo acceso al esquema ni a los datos reales de Railway; valida el DDL en MySQL antes de producción.')])
page(t,heading('Modelo de datos','Relaciones e integridad del esquema de referencia.')+
 [Image(str(D/'modelo-er.png'),width=491,height=212),p('Modelo lógico simplificado. El diagrama ampliado y editable está incluido como modelo-er.png y modelo-er.dot. PK: primaria; FK: foránea; UQ: única; N: múltiples.','caption'),
 table([['Área','Entidades relevantes'],['Identidad','usuarios, clientes, empleados; un usuario puede estar asociado a un cliente.'],['Seguridad','sesiones_glow, password_reset_glow, autorizaciones_datos.'],['Agenda','citas vincula cliente y servicio.'],['Comercio','ventas, detalle_ventas, productos, inventario.'],['Abastecimiento','proveedores, compras, detalle_compras.']],[118,373])]+
 sec('Reglas de integridad','Claves únicas para correos y códigos, referencias entre tablas InnoDB, cantidades y precios positivos, stock no negativo. Las operaciones de venta leen precio/stock y bloquean filas de producto durante la transacción. En una base existente la migración final crea tablas nuevas sin añadir FK a tablas antiguas de tipo desconocido.'))
page(t,heading('API y controles de seguridad','Rutas principales y restricciones de acceso.')+
 [table([['Ruta / método','Acceso y propósito'],['POST /api/clientes','Público; registro y autorización.'],['POST /api/login; POST /api/logout','Login público; salida revoca cookie.'],['GET /api/productos; /api/servicios','Catálogo público.'],['GET /api/perfil; PUT /api/usuarios/:id','Sesión; edición de perfil propio salvo correo.'],['POST /api/ventas; GET /api/ventas/cliente/:id','Sesión cliente; cálculo de venta e historial propio.'],['POST /api/citas; DELETE /api/citas/:id','Sesión cliente; agenda y cancelación propia.'],['GET /api/citas/cliente/:id','Sesión; citas propias.'],['POST /api/recuperar-password; /api/restablecer-password','Público con control CSRF y límites; recuperación cliente.'],['Otras rutas administrativas','Admin/administrador; catálogo, inventario, empleados, clientes, proveedores, citas y ventas.']],[198,293])]+
 sec('Controles','Cookie HttpOnly, Secure en producción y SameSite Strict; sesión opaca con hash y expiración de ocho horas. Scrypt con sal para contraseñas, consultas preparadas, comprobación de propietario/rol, CSP, origen explícito y encabezado personalizado para mutaciones, límites de cuerpo e intentos.'))
page(t,heading('Recuperación y configuración de correo','Integración HTTPS con el proveedor de correo transaccional Resend.')+
 sec('Flujo','El usuario solicita recuperación. La respuesta es neutral para cuentas existentes o inexistentes. Se envía un token aleatorio de 256 bits, solo se guarda su hash y vínculo al correo emitido. El token expira tras 20 minutos y se consume una sola vez en una transacción que cambia la clave y revoca sesiones.')+
 sec('Variables privadas','Crear una cuenta en el proveedor, verificar el dominio remitente y generar una clave limitada a envíos. En el entorno backend configurar:')+
 [code(['APP_PUBLIC_URL=https://glowcurlapp.netlify.app','RESEND_API_KEY=REEMPLAZAR_CON_CLAVE_PRIVADA','MAIL_FROM=Glow Curl <cuentas@dominio-verificado>'])]+
 sec('Comprobaciones','APP_PUBLIC_URL debe coincidir exactamente con un origen permitido en ALLOWED_ORIGINS. Los enlaces usan el fragmento de URL para no enviar el token en la solicitud GET. El navegador lo elimina de la barra. No se exponen tokens en respuestas o logs.')+
 sec('Sin proveedor configurado','La ruta avisa que el envío aún no está disponible. No se usa un correo falso en producción ni se promete entrega sin confirmación. En la prueba automatizada se utiliza un doble de correo sin mensajes externos.')+
 [note('Render gratuito restringe ciertas conexiones SMTP. Por eso esta solución usa la API HTTPS del proveedor; no requiere SMTP.')])
page(t,heading('Despliegue y operación','Preparación de infraestructura y controles antes de publicar.')+
 listnum(['Railway/MySQL: respalda, revisa estructura y aplica migración final en pruebas. Configura una cuenta de mínimo privilegio y TLS con certificados válidos.','Render: instala con npm ci --omit=dev, inicia con npm start, configura NODE_ENV=production, DB_*, orígenes exactos y correo; no publiques variables.','Netlify: npm run build, publicar dist. El netlify.toml reenvía /api a Render. Ajusta el destino si cambia el dominio.','Despliega ambos juntos. Comprueba en HTTPS el cookie Secure, la entrega de Set-Cookie y ausencia de caché en respuestas privadas.','Prueba registros, compras, citas, recuperación real, logout y errores; documenta resultados con datos de prueba.'])+
 sec('Mantenimiento','Analiza dependencias con npm audit; verifica respaldos, revisa logs sin secretos y certificados; rota credenciales expuestas; limita permisos. Redis, MFA administrativo, WAF y monitoreo son recomendaciones para producción de mayor alcance.')+
 sec('Privacidad y alcance','La política y términos son académicos, sin responsable comercial confirmado. Usar datos ficticios. Antes de operar comercialmente, completar responsable y canal, política de tratamiento, procesos de supresión/retención y revisión jurídica. No se ha publicado esta versión.'))
t+=heading('Reproducción de pruebas','Cómo comprobar y sustentar la solución.')+[
 code(['npm test','npm run test:security','npm audit','npm run build','python3 -m pip install playwright','python3 -m playwright install chromium','python3 tests/browser_smoke.py']),
 p('El comando de navegador inicia un servidor local con datos simulados y guarda capturas en docs/evidencias. Este doble no utiliza MySQL ni correo real. No debe ejecutarse en Render.'),
 p('<b>Integración pendiente:</b> ejecutar el script SQL en MySQL 8, validar las consultas con datos ficticios, comprobar correo con un destinatario autorizado y verificar el proxy HTTPS real.'),
 p('Consulta el reporte de pruebas y la matriz de requisitos para resultados y criterios.','small'),
 p('Referencias técnicas:','h')]
for title,url in [
 ('OWASP – Forgot Password Cheat Sheet','https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html'),
 ('OWASP – Session Management','https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html'),
 ('SIC – Ley 1581 de 2012','https://sedeelectronica.sic.gov.co/sites/default/files/normatividad/Ley_1581_2012.pdf'),
 ('Netlify – Rewrites and proxies','https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/'),
 ('Render – Correo desde servicios gratuitos','https://render.com/articles/can-i-send-email-over-smtp-from-render'),
 ('Resend – API de envío de correo','https://resend.com/docs/api-reference/emails/send-email')]:
 t.append(p(f'<link href="{escape(url)}" color="{ACC}">{escape(title)}</link>','small'))
make('Manual-tecnico-GlowCurl.pdf',t)

r=[]
page(r,heading('Reporte de pruebas','Versión de entrega académica · ejecución local, diciembre de 2026.')+
 [table([['Verificación','Resultado','Alcance'],['Pruebas automatizadas (Node Test)','16/16 aprobadas','Unitarias y API con doble MySQL/correo.'],['Prueba de navegador Chromium','Aprobada','Flujo integrado de cliente con doble. Incluye vistas móvil/escritorio.'],['npm audit','0 hallazgos conocidos','Árbol de dependencias al momento de la consulta.'],['npm run build','Aprobado','Generación de dist; sin archivos privados.'],['MySQL / Railway real','Pendiente','Esquema inferido; requiere importar y validar en BD de pruebas.'],['Correo y proxy publicados','Pendiente','Requiere variables reales y destinatario de prueba.']],[162,107,222])]+
 sec('Metodología','Se usaron clientes, precios, servicios y direcciones de prueba. El navegador se ejecutó contra Express real, con doble de persistencia y correo. Se comprobaron respuestas HTTP, contenido de pantalla, sesión y navegación. Las capturas corresponden a esa ejecución, no a un sitio de producción.')+
 [note('Los resultados no certifican cumplimiento total, ausencia de fallos o seguridad absoluta. No se realizó prueba de penetración contra servicios externos ni se modificaron datos reales.')])
page(r,heading('Casos automatizados','Resumen de los casos ejecutados en npm test.')+
 [table([['Grupo','Pruebas verificadas'],['API y flujo funcional (2)','Público/privado; CSRF; propietario; sesión y logout; consentimiento; duplicado; stock y total; cita futura; cancelación; cambio de perfil.'],['Seguridad HTTP (3)','Cookie válida y duplicada; entradas estructuradas; CSP y recursos HTML.'],['Validación original (4)','Nombre y campo no vacío; correo válido/inválido.'],['Recuperación (2)','Respuesta neutral, hash, uso único, vencimiento, revocación, URL permitida y transporte HTTPS.'],['Seguridad de identidad (5)','Hash salado, aleatoriedad, autorización por propietario, rutas públicas y mínimo de 15 caracteres.']],[158,333])]+
 sec('Criterios de aceptación','Los resultados esperados se verificaron mediante aserciones. Los dobles de persistencia no certifican restricciones de la base, serialización concurrente ni transacciones MySQL. La validación de esquema y despliegue se debe repetir en entorno de pruebas.')+
 shot('01-inicio-cookies.png',maxh=248,cap='E01. Aviso de cookies visible al entrar por primera vez.'))
page(r,heading('Evidencias funcionales','Imágenes obtenidas del navegador automatizado y datos de demostración.')+
 shot('04-carrito.png',maxh=272,cap='E04. Artículo y total mostrados en el carrito antes de finalizar.')+
 shot('05-compra-registrada.png',maxh=272,cap='E05. El producto aparece en el historial de compras tras registrar la venta.'))
page(r,heading('Evidencias de agenda','Registro, consulta y cancelación de una cita en la misma ejecución.')+
 shot('06-cita-pendiente.png',maxh=272,cap='E06. Cita futura registrada como Pendiente.')+
 shot('07-historial.png',maxh=272,cap='E07. Registro cancelado conservado en el historial.'))
r+=heading('Evidencias de privacidad y móvil','Recuperación por enlace de prueba y adaptación de la interfaz.')+shot('08-restablecer.png',maxh=220,cap='E08. Formulario de nueva clave. El token no aparece en la URL ni en la captura.')+[
 Table([[Image(str(E/'09-movil-cookies.png'),width=132,height=286),Image(str(E/'10-movil-registro.png'),width=98,height=293)]],colWidths=[245,245],style=[('VALIGN',(0,0),(-1,-1),'TOP'),('ALIGN',(0,0),(-1,-1),'CENTER')]),
 p('E09 y E10. Pantallas móviles reales: inicio con aviso y registro. Ancho 390 px.','caption'),
 p('<b>Pendientes al desplegar:</b> realizar prueba de MySQL y envío de correo verdadero, confirmar atributos de cookie y proxy en HTTPS, y comprobar el sitio publicado con datos ficticios.')]
make('Reporte-pruebas-GlowCurl.pdf',r)

# ER amplio como PDF independiente, A3 apaisado para facilitar lectura de las relaciones.
w,h=landscape(A3);c=canvas.Canvas(str(D/'Modelo-ER-GlowCurl.pdf'),pagesize=(w,h))
c.setTitle('Glow Curl App - Modelo entidad relación')
c.setFillColor(color(ACC));c.setFont('DV-Bold',12);c.drawString(42,h-39,'GLOW CURL APP · MODELO LÓGICO')
c.setFont('DV-Bold',25);c.setFillColor(color(INK));c.drawString(42,h-72,'Base de datos de referencia')
src=D/'modelo-er.png';im=PImage.open(src);scale=min((w-84)/im.width,(h-170)/im.height)
c.drawImage(ImageReader(im),42+(w-84-im.width*scale)/2,(h-170-im.height*scale)/2+70,im.width*scale,im.height*scale)
c.setFont('DV',11);c.setFillColor(color(MUTED));c.drawString(42,42,'PK primaria · FK foránea · UQ única · 1:N uno a muchos · Esquema reconstruido a partir de la API, validar antes de migrar.')
c.save()
