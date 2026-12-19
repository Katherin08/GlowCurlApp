require('dotenv').config();
const pool=require('./db');
const {hashPassword,validPassword}=require('./security');
(async()=>{
  try{
    const {ADMIN_EMAIL,ADMIN_PASSWORD,ADMIN_NAME='Administración',ADMIN_LASTNAME='Glow Curl'}=process.env;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ADMIN_EMAIL||'')||!validPassword(ADMIN_PASSWORD))throw Error('Configura ADMIN_EMAIL y ADMIN_PASSWORD (mínimo 15 caracteres), solo en entorno privado.');
    const [rows]=await pool.execute('SELECT id FROM usuarios WHERE correo=?',[ADMIN_EMAIL.toLowerCase()]);
    if(rows.length)throw Error('Ya existe un usuario con ese correo. No se modifica.');
    await pool.execute("INSERT INTO usuarios (nombre,apellido,correo,telefono,cabello,password,rol) VALUES (?,?,?,?,?,?,?)",[ADMIN_NAME,ADMIN_LASTNAME,ADMIN_EMAIL.toLowerCase(),'No aplica','rizo',await hashPassword(ADMIN_PASSWORD),'admin']);
    console.log('Cuenta administrativa creada. Retira ADMIN_PASSWORD de las variables después de usarla.');
  }catch(e){console.error('No se creó la cuenta:',e.code||e.message);process.exitCode=1;}finally{await pool.end();}
})();
