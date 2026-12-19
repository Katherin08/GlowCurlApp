'use strict';
const SESSION_MS = 8 * 60 * 60 * 1000;
const production = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';
const cookieName = production ? '__Host-glow_session' : 'glow_session_dev';
const cookieOptions = Object.freeze({httpOnly:true, secure:production, sameSite:'strict', path:'/'});
const tokenPattern = /^[a-f0-9]{64}$/;

function sessionToken(header = '') {
    const matches = header.split(';').map(v => v.trim()).filter(v => v.startsWith(cookieName + '='));
    if (matches.length !== 1) return null;
    const value = matches[0].slice(cookieName.length + 1);
    return tokenPattern.test(value) ? value : null;
}
const CSP = "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; connect-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com";
function headers(req, res, next) {
    res.set({
        'Content-Security-Policy': CSP,
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
        'Cross-Origin-Opener-Policy': 'same-origin'
    });
    if (production) res.set('Strict-Transport-Security','max-age=31536000');
    next();
}
function csrfProtection(origins) {
    return (req,res,next) => {
        if (['GET','HEAD','OPTIONS'].includes(req.method)) return next();
        // La interfaz y la API comparten origen. Un formulario externo no puede enviar este encabezado.
        if (!origins.has(req.get('origin')) || req.get('x-glow-request') !== '1' || req.get('sec-fetch-site') === 'cross-site') {
            return res.status(403).json({ok:false,mensaje:'Solicitud de origen no autorizado'});
        }
        if (req.method !== 'DELETE' && !req.is('application/json')) {
            return res.status(415).json({ok:false,mensaje:'Se requiere application/json'});
        }
        next();
    };
}
function scalar(value) {
    return value === null || typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value)) || typeof value === 'boolean';
}
function validateBody(req,res,next) {
    if (req.body === undefined) req.body = {};
    const body = req.body;
    const record = v => v && typeof v === 'object' && !Array.isArray(v);
    const valid = record(body) && Object.entries(body).every(([key, value]) =>
        !['__proto__','constructor','prototype'].includes(key) && (scalar(value) ||
        (key === 'productos' && req.method === 'POST' && /^\/ventas\/?$/i.test(req.path) &&
            Array.isArray(value) && value.length <= 100 &&
            value.every(item => record(item) && Object.keys(item).every(k => ['id_producto','cantidad'].includes(k)) && scalar(item.id_producto) && scalar(item.cantidad)))));
    if (!valid) return res.status(400).json({ok:false,mensaje:'Formato de datos no válido'});
    return next();
}
// Límites de memoria y una ventana fija de intentos. Compartir contadores en Redis si hay varias instancias.
function limiter({limit, windowMs, key, maxKeys=10000}) {
    const buckets = new Map();
    return (req,res,next) => {
        const now = Date.now();
        const id = key(req);
        if (id == null) return next();
        let bucket = buckets.get(id);
        if (!bucket || bucket.until <= now) {
            if (buckets.size >= maxKeys) {
                for (const [k,v] of buckets) if (v.until <= now) buckets.delete(k);
                if (buckets.size >= maxKeys && !buckets.has(id)) {
                    return res.status(429).set('Retry-After',String(Math.ceil(windowMs/1000))).json({ok:false,mensaje:'Demasiadas solicitudes. Intenta más tarde.'});
                }
            }
            bucket = {count:0, until:now+windowMs};
            buckets.set(id,bucket);
        }
        if (++bucket.count > limit) {
            return res.status(429).set('Retry-After',String(Math.max(1,Math.ceil((bucket.until-now)/1000)))).json({ok:false,mensaje:'Demasiadas solicitudes. Intenta más tarde.'});
        }
        next();
    };
}
module.exports = {production, cookieName, cookieOptions, sessionToken, SESSION_MS, CSP, headers, csrfProtection, validateBody, limiter};
