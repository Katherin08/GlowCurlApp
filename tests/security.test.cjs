const test=require('node:test');
const assert=require('node:assert/strict');
const {hashPassword,verifyPassword,hashToken,newToken,validPassword,clientAllowed,isPublic,admin}=require('../backend/security');
test('Contraseñas: hash distinto con sal, acepta correcta y rechaza incorrecta o texto plano',async()=>{
 const a=await hashPassword('Prueba123!'), b=await hashPassword('Prueba123!');
 assert.notEqual(a,b);assert.notEqual(a,'Prueba123!');assert.equal(a.length,104);
 assert.equal(await verifyPassword('Prueba123!',a),true);assert.equal(await verifyPassword('incorrecta',a),false);assert.equal(await verifyPassword('Prueba123!','Prueba123!'),false);
});
test('Tokens aleatorios y huella irreversible',()=>{const a=newToken();assert.match(a,/^[a-f0-9]{64}$/);assert.notEqual(a,newToken());assert.notEqual(a,hashToken(a));});
test('Cliente puede consultar y editar únicamente sus datos',()=>{const u={id_usuario:7,rol:'cliente'};assert.equal(clientAllowed('GET','/perfil',u),true);assert.equal(clientAllowed('GET','/usuarios',u),false);assert.equal(clientAllowed('PUT','/usuarios/7',u),true);assert.equal(clientAllowed('PUT','/usuarios/8',u),false);assert.equal(clientAllowed('GET','/ventas/cliente/8',u),false);assert.equal(clientAllowed('GET','/citas/cliente/7',u),true);assert.equal(clientAllowed('DELETE','/productos/1',u),false);assert.equal(admin(u),false);});
test('Catálogo público, rutas administrativas privadas',()=>{assert.equal(isPublic('GET','/productos'),true);assert.equal(isPublic('POST','/productos'),false);assert.equal(isPublic('GET','/usuarios'),false);assert.equal(isPublic('POST','/login'),true);});
test('Contraseña nueva requiere mínimo quince caracteres',()=>{assert.equal(validPassword('12345678901234'),false);assert.equal(validPassword('123456789012345'),true);});
