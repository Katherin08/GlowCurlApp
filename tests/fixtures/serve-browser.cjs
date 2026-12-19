// Servidor exclusivo para pruebas locales. Nunca configurar como comando de Render.
const fs=require('node:fs');
const path=require('node:path');
const mock=require('./memory-db.cjs')();
process.env.NODE_ENV='development';
process.env.RENDER='false';
process.env.ALLOWED_ORIGINS='http://127.0.0.1:3033';
const dbPath=require.resolve('../../backend/db');
require.cache[dbPath]={id:dbPath,filename:dbPath,loaded:true,exports:mock};
const reset=require('../../backend/password-reset');
const install=reset.installPasswordReset;
reset.installPasswordReset=(app,pool)=>install(app,pool,{
 async sendReset(to,token){if(process.env.TEST_OUTBOX)fs.writeFileSync(process.env.TEST_OUTBOX,JSON.stringify({to,token}),{mode:0o600});},
 async sendNotice(){}
});
require('../../server').listen(3033,'127.0.0.1',()=>console.log('Doble de prueba local activo; no usa MySQL ni correo real.'));
