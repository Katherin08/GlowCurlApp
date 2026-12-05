const crypto = require('node:crypto');
const { promisify } = require('node:util');
const scrypt = promisify(crypto.scrypt);
const params = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const format = /^scrypt\$([a-f0-9]{32})\$([a-f0-9]{64})$/;
async function hashPassword(value) {
    if (typeof value !== 'string' || !value.length || Buffer.byteLength(value) > 1024) throw new Error('Contraseña inválida');
    const salt = crypto.randomBytes(16).toString('hex');
    const digest = await scrypt(value, salt, 32, params);
    return `scrypt$${salt}$${digest.toString('hex')}`;
}
async function verifyPassword(value, stored) {
    const match = typeof stored === 'string' && stored.match(format);
    if (!match || typeof value !== 'string' || Buffer.byteLength(value) > 1024) return false;
    const digest = await scrypt(value, match[1], 32, params);
    return crypto.timingSafeEqual(digest, Buffer.from(match[2], 'hex'));
}
const hashToken = token => crypto.createHash('sha256').update(token).digest('hex');
const newToken = () => crypto.randomBytes(32).toString('hex');
const validPassword = value => typeof value === 'string' && value.length >= 8 && Buffer.byteLength(value) <= 1024;
const admin = user => ['admin', 'administrador'].includes(user.rol);
const sameId = (a,b) => /^\d+$/.test(String(a)) && Number(a) > 0 && Number(a) === Number(b);
const isPublic = (method, path) => (method === 'GET' || method === 'HEAD') && ['/productos','/servicios'].includes(path) || method === 'POST' && ['/login','/clientes'].includes(path);
function clientAllowed(method, path, user) {
    if (method === 'POST' && ['/logout','/citas','/ventas'].includes(path)) return true;
    if (method === 'GET' && path === '/perfil') return true;
    let match = path.match(/^\/usuarios\/(\d+)$/);
    if (method === 'PUT' && match) return sameId(match[1], user.id_usuario);
    match = path.match(/^\/(?:citas|ventas)\/cliente\/(\d+)$/);
    if (method === 'GET' && match) return sameId(match[1], user.id_usuario);
    return method === 'DELETE' && /^\/citas\/\d+$/.test(path);
}
module.exports = {hashPassword, verifyPassword, hashToken, newToken, validPassword, admin, sameId, isPublic, clientAllowed, format};
