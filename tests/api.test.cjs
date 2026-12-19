const test=require('node:test');
const assert=require('node:assert/strict');
const {hashPassword,hashToken,hashSessionToken}=require('../backend/security');
process.env.NODE_ENV='production';
process.env.ALLOWED_ORIGINS='https://glowcurlapp.netlify.app';
const {cookieName}=require('../backend/http-security');
// La base simulada evita conectarse a Railway o modificar datos reales.
test('API: acceso público, sesión, autorización por propietario y cierre de sesión',async()=>{
 const password=await hashPassword('Prueba123!');
 const sessions=new Set();
 let update, cancellation, appointment;
 const db={async execute(sql,args=[]){
  if(sql.includes('FROM sesiones_glow s')) return [sessions.has(args[0])?[{id_usuario:7,rol:'cliente',id_cliente:11}]:[]];
  if(sql.includes('FROM usuarios') && sql.includes('WHERE correo = ?')) return [[{id_usuario:7,rol:'cliente',password,nombre:'Prueba'}]];
  if(sql.includes('SELECT id_cliente FROM clientes')) return [[{id_cliente:11}]];
  if(sql.includes('INSERT INTO sesiones_glow')) {sessions.add(args[0]);return [{affectedRows:1}];}
  if(sql.includes('DELETE FROM sesiones_glow WHERE expira')) return [{affectedRows:0}];
  if(sql.includes('DELETE FROM sesiones_glow WHERE token_hash')) {sessions.delete(args[0]);return [{affectedRows:1}];}
  if(sql.includes('FROM productos')) return [[{id_producto:1,nombre:'Producto prueba'}]];
  if(sql.includes('FROM usuarios u LEFT JOIN clientes')) return [[{id_usuario:7,rol:'cliente',id_cliente:11}]];
  if(sql.includes('UPDATE usuarios')) {update=args;return [{affectedRows:1}];}
  if(sql.includes('UPDATE citas')) {cancellation=args;return [{affectedRows:0}];}
  if(sql.includes('INSERT INTO citas')) {appointment=args;return [{insertId:1}];}
  throw Error('Consulta inesperada en prueba simulada');
 }};
 const dbpath=require.resolve('../backend/db'); require.cache[dbpath]={id:dbpath,filename:dbpath,loaded:true,exports:db};
 const app=require('../server');
 const server=app.listen(0,'127.0.0.1');
 try {
  await new Promise(r=>server.once('listening',r));
  const base=`http://127.0.0.1:${server.address().port}`;
  const request=async(path,method='GET',token,body,extra={})=>fetch(base+path,{method,headers:{Origin:'https://glowcurlapp.netlify.app','X-Glow-Request':'1',...(token?{Cookie:cookieName+'='+token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{}),...extra},...(body!==undefined?{body:JSON.stringify(body)}:{})});
  const publicResponse=await request('/api/productos');
  assert.equal(publicResponse.status,200);
  assert.match(publicResponse.headers.get('content-security-policy'),/script-src 'self';/);
  assert.equal(publicResponse.headers.get('x-frame-options'),'DENY');
  assert.equal(publicResponse.headers.get('x-content-type-options'),'nosniff');
  assert.equal(publicResponse.headers.get('strict-transport-security'),'max-age=31536000');
  assert.match(publicResponse.headers.get('cache-control'),/no-store/);
  assert.equal(publicResponse.headers.get('access-control-allow-origin'),null);
  assert.equal((await request('/api/login','POST',null,{correo:'prueba@example.com',password:'Prueba123!'},{Origin:'https://otro.example'})).status,403);
  assert.equal((await request('/api/login','POST',null,{correo:'prueba@example.com',password:'Prueba123!'},{'X-Glow-Request':''})).status,403);
  assert.equal((await request('/api/login','POST',null,{correo:{id:7},password:'Prueba123!'})).status,400);

  assert.equal((await request('/api/usuarios')).status,401);
  assert.equal((await request('/.env')).status,404);
  assert.equal((await request('/server.js')).status,404);
  assert.equal((await request('/api/login','POST',null,{correo:'prueba@example.com',password:'mala'})).status,401);
  const login=await request('/api/login','POST',null,{correo:'prueba@example.com',password:'Prueba123!'}); assert.equal(login.status,200);
  const data=await login.json();
  const cookie=login.headers.get('set-cookie');
  assert.match(cookie,/^__Host-glow_session=[a-f0-9]{64};/);
  for(const attribute of ['HttpOnly','Secure','SameSite=Strict','Path=/','Max-Age=28800']) assert.ok(cookie.includes(attribute));
  assert.ok(!cookie.includes('Domain='));
  const token=cookie.split(';')[0].split('=')[1];
  assert.equal(data.token,undefined);
  assert.equal(data.usuario.password,undefined);assert.equal(sessions.has(hashSessionToken(token)),true);
  assert.equal((await request('/api/perfil','GET',null,undefined,{Authorization:'Bearer '+token})).status,401);
  assert.equal((await request('/api/perfil','GET',null,undefined,{Cookie:cookieName+'='+token+'; '+cookieName+'='+token})).status,401);
  assert.equal((await request('/api/usuarios/7','PUT',token,{nombre:'A'},{Origin:'https://otro.example'})).status,403);
  assert.equal((await request('/api/usuarios/7','PUT',token,{nombre:{id:7}})).status,400);
  const legacyToken='e'.repeat(64);
  sessions.add(hashToken(legacyToken));
  assert.equal((await request('/api/perfil','GET',legacyToken)).status,401);
  assert.equal((await request('/api/perfil','GET',token)).status,200);
  assert.equal((await request('/api/usuarios','GET',token)).status,403);
  assert.equal((await request('/api/ventas/cliente/8','GET',token)).status,403);
  assert.equal((await request('/api/productos/1','DELETE',token)).status,403);
  assert.equal((await request('/api/usuarios/8','PUT',token,{})).status,403);
  assert.equal((await request('/api/usuarios/7','PUT',token,{nombre:'A',apellido:'B',correo:'a@example.com',telefono:'123',cabello:'rizo',rol:'admin',password:'alteracion'})).status,200);
  assert.deepEqual(update,['A','B','123','rizo','7']);
  assert.equal((await request('/api/citas','POST',token,{id_cliente:99,id_usuario:99,id_servicio:1,fecha:'2027-01-01',hora:'10:00',estado:'Confirmada'})).status,201);
  assert.equal(appointment[0],11);assert.equal(appointment[4],'Pendiente');
  assert.equal((await request('/api/citas/999','DELETE',token)).status,404);assert.deepEqual(cancellation,['999',0,11]);
  const logout=await request('/api/logout','POST',token,{});
  assert.equal(logout.status,200);
  assert.match(logout.headers.get('set-cookie'),/Expires=Thu, 01 Jan 1970/);
  assert.equal((await request('/api/perfil','GET',token)).status,401);
  const login2=await request('/api/login','POST',null,{correo:'prueba@example.com',password:'Prueba123!'});
  const token2=login2.headers.get('set-cookie').split(';')[0].split('=')[1];
  const login3=await request('/api/login','POST',token2,{correo:'prueba@example.com',password:'Prueba123!'});
  assert.equal(login3.status,200);
  assert.equal((await request('/api/perfil','GET',token2)).status,401);
  // Use a malformed password to exercise the account limit without repeated expensive scrypt calls.
  let limited;
  for(let i=0;i<12;i++) {limited=await request('/api/login','POST',null,{correo:'prueba@example.com',password:''});if(limited.status===429)break;}
  assert.equal(limited.status,429);
  assert.ok(limited.headers.get('retry-after'));
 }finally{await new Promise(r=>server.close(r));}
});
