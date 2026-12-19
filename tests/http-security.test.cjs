const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {cookieName,cookieOptions,sessionToken,validateBody,CSP}=require('../backend/http-security');
test('Cookie: solo acepta un token hexadecimal de 64 caracteres',()=>{
 const valid='a'.repeat(64);
 assert.equal(sessionToken('otra=1; '+cookieName+'='+valid),valid);
 assert.equal(sessionToken(cookieName+'='+valid+'; '+cookieName+'='+valid),null);
 assert.equal(sessionToken(cookieName+'=no-valido'),null);
 assert.equal(sessionToken(''),null);
 assert.equal(cookieOptions.httpOnly,true);
 assert.equal(cookieOptions.sameSite,'strict');
 assert.equal(cookieOptions.path,'/');
});
test('Validación: no permite objetos SQL ni listas arbitrarias',()=>{
 const check=(body,route='/login')=>{
  let status;
  const res={status(n){status=n;return this},json(){return this}};
  validateBody({body,path:route,method:'POST'},res,()=>status=200);
  return status;
 };
 assert.equal(check({correo:{valor:1}}),400);
 assert.equal(check({correo:['a','b']}),400);
 assert.equal(check(JSON.parse('{"__proto__":{"admin":true}}')),400);
 assert.equal(check({productos:[{id_producto:1,cantidad:2}]},'/ventas'),200);
 assert.equal(check({productos:[{id_producto:{id:1},cantidad:2}]},'/ventas'),400);
 assert.equal(check({productos:Array(101).fill({id_producto:1,cantidad:1})},'/ventas'),400);
});
test('Frontend: todos los scripts y manejadores HTML son compatibles con CSP estricta',()=>{
 const root=path.resolve(__dirname,'..');
 const files=[path.join(root,'index.html'),...['auth','cliente'].flatMap(dir=>fs.readdirSync(path.join(root,'pages',dir)).filter(x=>x.endsWith('.html')).map(file=>path.join(root,'pages',dir,file)))];
 assert.match(CSP,/script-src 'self';/);
 assert.match(fs.readFileSync(path.join(root,'netlify.toml'),'utf8'),/script-src 'self';/);
 for(const file of files){
  const html=fs.readFileSync(file,'utf8');
  assert.doesNotMatch(html,/<script\s*>/i,file);
  assert.doesNotMatch(html,/\son(?:click|change|submit|error)\s*=/i,file);
  assert.match(html,/js\/ui-security\.js/);
  for(const m of html.matchAll(/<script\s+src="([^"]+)"/g)) assert.ok(fs.existsSync(path.resolve(path.dirname(file),m[1])),m[1]);
 }
});
