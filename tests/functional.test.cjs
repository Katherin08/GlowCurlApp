const test=require('node:test');const assert=require('node:assert/strict');
const db=require('./fixtures/memory-db.cjs')();
const path=require.resolve('../backend/db');require.cache[path]={id:path,filename:path,loaded:true,exports:db};
process.env.NODE_ENV='development';process.env.RENDER='false';process.env.ALLOWED_ORIGINS='http://localhost:3000';
const app=require('../server');
test('Flujo cliente: consentimiento, registro, login, catálogo, compra, agenda y perfil',async()=>{
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 const base='http://127.0.0.1:'+server.address().port;let cookie='';
 const request=async(route,method='GET',body)=>fetch(base+'/api'+route,{method,headers:{origin:'http://localhost:3000','x-glow-request':'1',...(cookie?{cookie}:{}),...(body!==undefined?{'content-type':'application/json'}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
 try{
  const data={nombre:'Cliente',apellido:'Demo',correo:'cliente@example.test',telefono:'3000000000',cabello:'rizo',password:'Clave de prueba larga 2026'};
  assert.equal((await request('/clientes','POST',data)).status,400);
  assert.equal((await request('/clientes','POST',{...data,acepta_privacidad:true})).status,201);
  assert.equal(db.state.consents[0].version,'2026-12-v1');
  assert.equal((await request('/clientes','POST',{...data,acepta_privacidad:true})).status,409);
  const login=await request('/login','POST',{correo:data.correo,password:data.password});assert.equal(login.status,200);cookie=login.headers.get('set-cookie').split(';')[0];
  assert.equal((await request('/productos')).status,200);
  assert.equal((await request('/ventas','POST',{productos:[{id_producto:1,cantidad:999}]})).status,400);
  assert.equal((await request('/ventas','POST',{id_cliente:999,productos:[{id_producto:1,cantidad:2}]})).status,201);
  assert.equal(db.state.products[0].stock,18);assert.equal(db.state.sales[0].total,56000);assert.equal(db.state.sales[0].id_cliente,1);
  assert.equal((await request('/ventas/cliente/1')).status,200);
  assert.equal((await request('/citas','POST',{id_servicio:1,fecha:'2025-01-01',hora:'10:00'})).status,400);
  assert.equal((await request('/citas','POST',{id_servicio:1,fecha:'2027-02-30',hora:'10:00'})).status,400);
  const future=new Date(Date.now()+86400000*7).toISOString().slice(0,10);
  assert.equal((await request('/citas','POST',{id_servicio:1,fecha:future,hora:'10:00'})).status,201);
  assert.equal((await request('/citas/1','DELETE')).status,200);
  assert.equal(db.state.appointments[0].estado,'Cancelada');
  assert.equal((await request('/usuarios/1','PUT',{...data,nombre:'Cliente editado',correo:'intruso@example.test'})).status,200);
  assert.equal(db.state.users[0].correo,data.correo);assert.equal(db.state.users[0].nombre,'Cliente editado');
  assert.equal((await request('/logout','POST',{})).status,200);assert.equal((await request('/perfil')).status,401);
 }finally{await new Promise(r=>server.close(r));}
});
