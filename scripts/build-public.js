const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const dist = path.join(root,'dist');
fs.rmSync(dist,{recursive:true,force:true});
fs.mkdirSync(path.join(dist,'js'),{recursive:true});
for(const dir of ['css','img','pages']) fs.cpSync(path.join(root,dir),path.join(dist,dir),{recursive:true});
for(const file of ['index.html','js/clientes.js','js/menu.js','js/ui-security.js','js/inicio-publico.js','js/inicioCliente.js','js/serviciosCliente.js','js/citasCliente.js','js/historialCliente.js','js/recuperacion.js']) fs.copyFileSync(path.join(root,file),path.join(dist,file));
console.log('Frontend listo en dist/; backend y archivos privados excluidos.');
