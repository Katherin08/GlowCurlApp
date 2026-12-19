"""Prueba reproducible con Chromium/Playwright y un doble de MySQL.
No toca Railway ni envía correos reales. Ejecutar desde la raíz del proyecto:
python3 -m pip install playwright; python3 -m playwright install chromium
python3 tests/browser_smoke.py
Para usar un Chromium ya instalado: BROWSER_EXECUTABLE=/ruta/chrome
"""
import datetime, json, os, pathlib, subprocess, time, tempfile
from playwright.sync_api import sync_playwright, expect
ROOT=pathlib.Path(__file__).resolve().parents[1]
EVID=ROOT/'docs'/'evidencias';EVID.mkdir(parents=True,exist_ok=True)
BASE='http://127.0.0.1:3033'
def run():
    with tempfile.TemporaryDirectory() as temp:
        outbox=pathlib.Path(temp)/'outbox.json'
        fixture=subprocess.Popen(['node','tests/fixtures/serve-browser.cjs'],cwd=ROOT,env={**os.environ,'TEST_OUTBOX':str(outbox)},stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
        try:
            assert 'activo' in fixture.stdout.readline()+fixture.stdout.readline()
            with sync_playwright() as pw:
                options={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
                if os.getenv('BROWSER_EXECUTABLE'):options['executable_path']=os.environ['BROWSER_EXECUTABLE']
                browser=pw.chromium.launch(**options)
                context=browser.new_context(viewport={'width':1440,'height':900})
                context.add_init_script("window.alert = message => { window.__lastDemoAlert = String(message); }; window.confirm = message => { window.__lastDemoConfirm = String(message); return true; };")
                p=context.new_page();p.set_default_timeout(15000)
                errors=[];dialogs=[]
                p.on('pageerror',lambda e:errors.append(str(e)))
                p.on('console',lambda m:errors.append(m.text) if 'Content Security Policy' in m.text else None)
                def go(route):p.goto(BASE+route,wait_until='domcontentloaded')
                def saved(name):p.screenshot(path=str(EVID/name),animations='disabled')
                go('/')
                p.get_by_role('heading',name='Cookies y privacidad').wait_for()
                saved('01-inicio-cookies.png')
                p.get_by_role('button',name='Entendido').click()
                assert p.get_by_role('button',name='Cookies',exact=True).is_visible()
                go('/pages/cliente/perfilCliente.html')
                p.wait_for_url('**/auth/loginCliente.html')
                go('/pages/auth/registroCliente.html')
                p.fill('#nombre','Cliente')
                p.fill('#apellido','Demostración')
                p.fill('#correo','cliente@example.test')
                p.fill('#telefono','3000000000')
                p.select_option('#cabello','rizo')
                p.fill('#password','Clave de prueba segura 2026')
                p.fill('#confirmar','Clave de prueba segura 2026')
                p.check('#aceptaPrivacidad')
                # Captura sin contraseñas ni información real.
                p.locator('#password').fill('');p.locator('#confirmar').fill('')
                p.screenshot(path=str(EVID/'02-registro-consentimiento.png'),full_page=True,animations='disabled')
                p.fill('#password','Clave de prueba segura 2026')
                p.fill('#confirmar','Clave de prueba segura 2026')
                p.get_by_role('button',name='Registrarme').click()
                p.wait_for_url('**/auth/loginCliente.html')
                def login(password):
                    p.fill('#usuarioCliente','cliente@example.test')
                    p.fill('#passwordCliente',password)
                    p.get_by_role('button',name='Iniciar sesión').click()
                    p.wait_for_url('**/cliente/inicioCliente.html')
                login('Clave de prueba segura 2026')
                cookie=context.cookies()
                assert any(c['name']=='glow_session_dev' and c['httpOnly'] and c['sameSite']=='Strict' for c in cookie)
                assert 'glow_session_dev' not in p.evaluate('document.cookie')
                assert p.evaluate('sessionStorage.getItem("glow_token")') is None
                go('/pages/cliente/perfilCliente.html')
                expect(p.locator("#nombre")).to_have_value("Cliente")
                assert p.locator('#correo').get_attribute('readonly') is not None
                p.fill('#nombre','Demo')
                with p.expect_response(lambda r: '/api/usuarios/' in r.url and r.request.method=='PUT') as profile_result:
                    p.locator('#formPerfil button[type=submit]').click()
                assert profile_result.value.status==200
                expect(p.locator("#nombre")).to_have_value("Demo")
                go('/pages/cliente/productosCliente.html')
                p.get_by_text('Shampoo hidratante',exact=True).wait_for()
                saved('03-catalogo.png')
                p.get_by_role('button',name='Agregar al carrito').first.click()
                go('/pages/cliente/carritoCliente.html')
                p.get_by_text('Shampoo hidratante',exact=True).wait_for()
                saved('04-carrito.png')
                p.locator('[data-glow-click=comprar]').click()
                # Confirmar en servidor a través de la página de historial, no solo la alerta.
                expect(p.locator("#listaCarrito")).not_to_contain_text("Shampoo hidratante")
                go('/pages/cliente/comprasCliente.html')
                p.get_by_text('Shampoo hidratante',exact=True).wait_for()
                saved('05-compra-registrada.png')
                go('/pages/cliente/serviciosCliente.html')
                p.get_by_role('button',name='Reservar cita').first.wait_for()
                date=(datetime.date.today()+datetime.timedelta(days=14)).isoformat()
                p.locator('#fechaServicio0').fill(date);p.locator('#horaServicio0').select_option('10:00')
                with p.expect_response(lambda r: r.url.endswith('/api/citas') and r.request.method=='POST') as reserve_result:
                    p.get_by_role('button',name='Reservar cita').first.click()
                assert reserve_result.value.status==201
                go('/pages/cliente/citasCliente.html')
                p.get_by_text('Hidratación capilar',exact=True).wait_for()
                saved('06-cita-pendiente.png')
                with p.expect_response(lambda r: '/api/citas/' in r.url and r.request.method=='DELETE') as cancel_result:
                    p.get_by_role('button',name='Cancelar',exact=True).first.click()
                assert cancel_result.value.status==200
                go('/pages/cliente/historialCliente.html')
                p.get_by_text('Cancelada',exact=True).first.wait_for()
                saved('07-historial.png')
                go('/pages/auth/recuperar.html')
                p.fill('#correo','cliente@example.test')
                p.get_by_role('button',name='Enviar enlace').click()
                p.get_by_text('Si la cuenta existe',exact=False).wait_for()
                for _ in range(50):
                    if outbox.exists():break
                    time.sleep(.1)
                token=json.loads(outbox.read_text())['token']
                go('/pages/auth/restablecer.html#token='+token)
                assert not p.evaluate('location.hash')
                saved('08-restablecer.png')
                p.fill('#password','Nueva clave muy segura 2026')
                p.fill('#confirmar','Nueva clave muy segura 2026')
                p.get_by_role('button',name='Guardar contraseña').click()
                p.get_by_text('Contraseña actualizada.',exact=False).wait_for()
                assert not any(c['name']=='glow_session_dev' for c in context.cookies())
                go('/pages/auth/loginCliente.html');login('Nueva clave muy segura 2026')
                if p.locator('.menu-toggle').is_visible():p.locator('.menu-toggle').click()
                p.get_by_text('Cerrar sesión',exact=True).click()
                p.wait_for_url('**/auth/loginCliente.html')
                assert not any(c['name']=='glow_session_dev' for c in context.cookies())
                mobile=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,device_scale_factor=1,has_touch=True)
                mobile.goto(BASE,wait_until='domcontentloaded')
                mobile.get_by_role('heading',name='Cookies y privacidad').wait_for()
                mobile.screenshot(path=str(EVID/'09-movil-cookies.png'),animations='disabled')
                mobile.get_by_role('button',name='Entendido').click()
                mobile.goto(BASE+'/pages/auth/registroCliente.html',wait_until='domcontentloaded')
                mobile.get_by_text('Crear cuenta',exact=True).wait_for()
                mobile.screenshot(path=str(EVID/'10-movil-registro.png'),full_page=True,animations='disabled')
                assert not errors, errors
                print('APROBADO | Chromium: consentimiento, registro, sesión, perfil, carrito, compra, agenda, cancelación, historial, recuperación, cierre y vistas móviles.')
                browser.close()
        finally:
            fixture.terminate()
            fixture.wait(timeout=10)
if __name__=='__main__':run()
