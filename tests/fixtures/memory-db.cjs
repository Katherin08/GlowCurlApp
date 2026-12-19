// Doble de MySQL para probar la aplicación sin tocar datos reales.
// No es un reemplazo de MySQL y JAMÁS se activa desde npm start.
module.exports=function memoryDb(){
 const state={users:[],clients:[],consents:[],sessions:new Map(),resets:new Map(),appointments:[],sales:[],details:[],products:[
  {id_producto:1,codigo:'GC-P01',nombre:'Shampoo hidratante',descripcion:'Limpieza suave para cabello rizado.',precio:28000,stock:20},
  {id_producto:2,codigo:'GC-P02',nombre:'Crema para definir rizos',descripcion:'Definición y cuidado.',precio:32000,stock:15},
  {id_producto:3,codigo:'GC-P03',nombre:'Mascarilla nutritiva',descripcion:'Tratamiento capilar.',precio:38000,stock:12},
  {id_producto:4,codigo:'GC-P04',nombre:'Aceite capilar',descripcion:'Brillo y suavidad.',precio:25000,stock:10}],
  services:[{id_servicio:1,codigo:'GC-S01',nombre:'Hidratación capilar',descripcion:'Tratamiento para el cuidado capilar.',precio:55000,duracion_minutos:60},{id_servicio:2,codigo:'GC-S02',nombre:'Definición de rizos',descripcion:'Peinado y definición.',precio:45000,duracion_minutos:45}]
 };
 const row=(table,id,key='id')=>table.find(r=>Number(r[key])===Number(id));
 const result=(affectedRows=1,insertId)=>[{affectedRows,insertId}];
 const publicUser=u=>({...u,id_usuario:u.id,tipo_cabello:u.cabello,id_cliente:state.clients.find(c=>c.id_usuario===u.id)?.id_cliente});
 const validReset=(hash,id)=>[...state.resets.values()].find(r=>r.token_hash===hash&&r.expira>Date.now()&&(!id||Number(r.id_usuario)===Number(id)));
 const pool={state,async getConnection(){return {execute:pool.execute,beginTransaction:async()=>{},commit:async()=>{},rollback:async()=>{},release(){}}}, async execute(statement,args=[]){
  const s=statement.replace(/\s+/g,' ').trim(); const [a,b,c,d,e,f,g]=args;
  if(s.includes('FROM sesiones_glow s')){const u=row(state.users,state.sessions.get(a));return [u?[publicUser(u)]:[]];}
  if(s.includes('FROM usuarios u LEFT JOIN clientes')){const u=row(state.users,a);if(!u)return [[]];const r=publicUser(u);delete r.password;return [[r]];}
  if(s.startsWith('SELECT id, correo, rol FROM usuarios WHERE correo=')){return [state.users.filter(u=>u.correo===a)];}
  if(s.startsWith('SELECT id,correo,rol FROM usuarios WHERE id=')){return [state.users.filter(u=>u.id===Number(a))];}
  if(s.includes('FROM usuarios')&&s.includes('WHERE correo = ?'))return [state.users.filter(u=>u.correo===a).map(publicUser)];
  if(s.startsWith('INSERT INTO usuarios')){const u={id:state.users.length+1,nombre:a,apellido:b,correo:c,telefono:d,cabello:e,password:f,rol:'cliente'};state.users.push(u);return result(1,u.id);}
  if(s.startsWith('INSERT INTO autorizaciones_datos')){state.consents.push({id_usuario:a,version:b});return result();}
  if(s.startsWith('INSERT INTO clientes')){const cl={id_cliente:state.clients.length+1,id_usuario:a};state.clients.push(cl);return result(1,cl.id_cliente);}
  if(s.startsWith('SELECT id_cliente FROM clientes'))return [state.clients.filter(cl=>cl.id_usuario===Number(a))];
  if(s.startsWith('INSERT INTO sesiones_glow')){const u=row(state.users,b);if(!u||u.password!==c)return result(0);state.sessions.set(a,b);return result();}
  if(s.startsWith('DELETE FROM sesiones_glow WHERE token_hash')){state.sessions.delete(a);return result();}
  if(s.startsWith('DELETE FROM sesiones_glow WHERE id_usuario')){for(const [k,v] of state.sessions)if(Number(v)===Number(a))state.sessions.delete(k);return result();}
  if(s.startsWith('DELETE FROM sesiones_glow WHERE expira'))return result();
  if(s.startsWith('DELETE FROM password_reset_glow WHERE expira')){for(const [k,v] of state.resets)if(v.expira<=Date.now()||Number(k)===Number(a))state.resets.delete(k);return result();}
  if(s.startsWith('DELETE FROM password_reset_glow WHERE id_usuario')){state.resets.delete(Number(a));return result();}
  if(s.startsWith('DELETE FROM password_reset_glow WHERE token_hash')){for(const [k,v] of state.resets)if(v.token_hash===a)state.resets.delete(k);return result();}
  if(s.startsWith('INSERT INTO password_reset_glow')){state.resets.set(Number(a),{id_usuario:a,token_hash:b,correo_hash:c,expira:Date.now()+20*60000});return result();}
  if((s.startsWith('SELECT id_usuario FROM password_reset_glow')||s.startsWith('SELECT id_usuario,correo_hash FROM password_reset_glow'))){const r=validReset(a,b);return [r?[r]:[]];}
  if(s.startsWith('UPDATE usuarios SET password=')){row(state.users,b).password=a;return result();}
  if(s.startsWith('UPDATE usuarios SET nombre=?,apellido=?,telefono=?,cabello=')){Object.assign(row(state.users,e),{nombre:a,apellido:b,telefono:c,cabello:d});return result();}
  if(s.includes('FROM productos')&&s.includes('FOR UPDATE'))return [state.products.filter(p=>p.id_producto===Number(a))];
  if(s.includes('FROM productos'))return [state.products.map(p=>({...p,cantidad:p.stock}))];
  if(s.startsWith('SELECT id_servicio FROM servicios WHERE nombre'))return [state.services.filter(s=>s.nombre===a)];
  if(s.includes('FROM servicios'))return [state.services.map(s=>({...s,duracion:s.duracion_minutos}))];
  if(s.startsWith('INSERT INTO citas')){const r={id_cita:state.appointments.length+1,id_cliente:Number(a),id_servicio:Number(b),fecha:c,hora:d,estado:e,servicio:row(state.services,b,'id_servicio')?.nombre};state.appointments.push(r);return result(1,r.id_cita);}
  if(s.startsWith('UPDATE citas SET estado')){const r=row(state.appointments,a,'id_cita');if(!r||(!b&&r.id_cliente!==Number(c)))return result(0);r.estado='Cancelada';return result();}
  if(s.includes('FROM citas c')&&s.includes('cl.id_usuario = ?'))return [state.appointments.filter(r=>state.clients.find(c=>c.id_cliente===r.id_cliente)?.id_usuario===Number(a))];
  if(s.startsWith('INSERT INTO ventas')){const r={id_venta:state.sales.length+1,id_cliente:Number(a),total:b,fecha:new Date().toISOString().slice(0,10)};state.sales.push(r);return result(1,r.id_venta);}
  if(s.startsWith('INSERT INTO detalle_ventas')){state.details.push({id_venta:a,id_producto:b,cantidad:c,precio:d});return result();}
  if(s.startsWith('UPDATE productos SET stock = stock -')){row(state.products,b,'id_producto').stock-=a;return result();}
  if(s.startsWith('UPDATE inventario SET cantidad = GREATEST'))return result();
  if(s.includes('FROM ventas v')&&s.includes('c.id_usuario = ?'))return [state.details.map(d=>({...d,...row(state.sales,d.id_venta,'id_venta'),producto:row(state.products,d.id_producto,'id_producto').nombre,subtotal:d.cantidad*d.precio})).filter(r=>state.clients.find(c=>c.id_cliente===r.id_cliente)?.id_usuario===Number(a))];
  throw Error('Consulta no prevista en doble de prueba: '+s);
 }};
 return pool;
};
