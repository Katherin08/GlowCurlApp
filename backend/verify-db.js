require('dotenv').config();
const pool=require('./db');
const expected={
 usuarios:'id nombre apellido correo telefono cabello password rol fecha_creacion',clientes:'id_cliente id_usuario documento',
 empleados:'id_empleado documento nombre apellido correo telefono cargo',productos:'id_producto codigo nombre descripcion precio stock',
 inventario:'id_inventario id_producto cantidad ubicacion',servicios:'id_servicio codigo nombre descripcion precio duracion_minutos',
 citas:'id_cita id_cliente id_servicio fecha hora estado',proveedores:'id_proveedor nombre contacto telefono correo',
 compras:'id_compra id_proveedor fecha total',detalle_compras:'id_compra id_producto cantidad precio_unitario',
 ventas:'id_venta id_cliente fecha total',detalle_ventas:'id_venta id_producto cantidad precio_unitario',
 sesiones_glow:'token_hash id_usuario expira',password_reset_glow:'id_usuario token_hash correo_hash expira',autorizaciones_datos:'id_autorizacion id_usuario version fecha'
};
(async()=>{
 try{
  const [rows]=await pool.query('SELECT TABLE_NAME AS tabla,COLUMN_NAME AS columna FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE()');
  const missing=[];
  for(const [table,list] of Object.entries(expected))for(const col of list.split(' '))if(!rows.some(r=>r.tabla===table&&r.columna===col))missing.push(table+'.'+col);
  if(missing.length){console.error('Columnas faltantes:',missing.join(', '));process.exitCode=1;}else console.log('Las columnas requeridas por la API están presentes. Verificar restricciones y pruebas funcionales aparte.');
 }catch(e){console.error('No se pudo verificar estructura:',e.code||e.name);process.exitCode=1;}finally{await pool.end();}
})();
