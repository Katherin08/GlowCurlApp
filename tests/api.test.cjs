const test=require('node:test');
const assert=require('node:assert/strict');
const {hashPassword,hashToken}=require('../backend/security');
// La base simulada evita conectarse a Railway o modificar datos reales.
test('API: acceso público, sesión, autorización por propietario y cierre de sesión',async()=>{
 const password=await hashPassword('Prueba123!');
 const sessions=new Set();
 let update, cancellation, appointment;
 const db={async query(sql,args=[]){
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
  const request=async(path,method='GET',token,body)=>fetch(base+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
  assert.equal((await request('/api/productos')).status,200);
  assert.equal((await request('/api/usuarios')).status,401);
  assert.equal((await request('/.env')).status,404);
  assert.equal((await request('/server.js')).status,404);
  assert.equal((await request('/api/login','POST',null,{correo:'prueba@example.com',password:'mala'})).status,401);
  const login=await request('/api/login','POST',null,{correo:'prueba@example.com',password:'Prueba123!'}); assert.equal(login.status,200);
  const data=await login.json(); const token=data.token; assert.equal(data.usuario.password,undefined);assert.equal(sessions.has(hashToken(token)),true);
  assert.equal((await request('/api/perfil','GET',token)).status,200);
  assert.equal((await request('/api/usuarios','GET',token)).status,403);
  assert.equal((await request('/api/ventas/cliente/8','GET',token)).status,403);
  assert.equal((await request('/api/productos/1','DELETE',token)).status,403);
  assert.equal((await request('/api/usuarios/8','PUT',token,{})).status,403);
  assert.equal((await request('/api/usuarios/7','PUT',token,{nombre:'A',apellido:'B',correo:'a@example.com',telefono:'123',cabello:'rizo',rol:'admin',password:'alteracion'})).status,200);
  assert.deepEqual(update,['A','B','a@example.com','123','rizo','cliente','7']);
  assert.equal((await request('/api/citas','POST',token,{id_cliente:99,id_usuario:99,id_servicio:1,fecha:'2027-01-01',hora:'10:00',estado:'Confirmada'})).status,201);
  assert.equal(appointment[0],11);assert.equal(appointment[4],'Pendiente');
  assert.equal((await request('/api/citas/999','DELETE',token)).status,404);assert.deepEqual(cancellation,['999',0,11]);
  assert.equal((await request('/api/logout','POST',token)).status,200);
  assert.equal((await request('/api/perfil','GET',token)).status,401);
 }finally{await new Promise(r=>server.close(r));}
});
