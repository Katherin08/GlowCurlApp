require('dotenv').config();
const fs=require('node:fs'), path=require('node:path'), pool=require('./db');
(async()=>{
 try {
  const [tables]=await pool.query("SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('usuarios','sesiones_glow')");
  if(tables.length!==2) throw new Error('Ejecuta primero el esquema/migración de seguridad y verifica la BD.');
  const [cols]=await pool.query("SELECT CHARACTER_MAXIMUM_LENGTH AS longitud FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='usuarios' AND COLUMN_NAME='password'");
  if(!cols.length || Number(cols[0].longitud)<104) throw new Error('La columna usuarios.password requiere al menos 104 caracteres.');
  const file=fs.readFileSync(path.join(__dirname,'../database/03-migracion-final.sql'),'utf8');
  for(const stmt of file.replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean)) await pool.query(stmt);
  console.log('Tablas de recuperación y autorización listas (sin registrar consentimientos históricos).');
 } catch(e) {console.error('Migración no completada:',e.code||e.message);process.exitCode=1;}
 finally {await pool.end();}
})();
