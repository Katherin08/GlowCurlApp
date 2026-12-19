'use strict';
const {newToken,hashToken,hashPassword,validPassword} = require('./security');
const {limiter,production,cookieName,cookieOptions} = require('./http-security');
const digest = token => hashToken('glow-reset-v1:' + token);
const tokenPattern = /^[a-f0-9]{64}$/;
const normalize = value => typeof value === 'string' && value.length<=254 ? value.trim().toLowerCase() : '';
const emailDigest = email => hashToken('glow-reset-email:' + normalize(email));
const emailValid = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

function configuredMailer(env=process.env, fetcher=fetch) {
    const key=env.RESEND_API_KEY, from=env.MAIL_FROM;
    let publicUrl;
    try {
        publicUrl=new URL(env.APP_PUBLIC_URL);
        const allowed=(env.ALLOWED_ORIGINS||'').split(',').map(v=>v.trim());
        if (publicUrl.protocol!=='https:' && (production || publicUrl.protocol!=='http:' || !['localhost','127.0.0.1'].includes(publicUrl.hostname))) return null;
        if (publicUrl.username || publicUrl.password || publicUrl.pathname!=='/' || publicUrl.search || publicUrl.hash || !allowed.includes(publicUrl.origin)) return null;
    } catch { return null; }
    if (!key || !from) return null;
    const send=async (to,subject,text)=>{
        const response=await fetcher('https://api.resend.com/emails',{
            method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
            headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
            body:JSON.stringify({from,to:[to],subject,text})
        });
        if(!response.ok) throw Error('Proveedor de correo no confirmó el envío');
    };
    return {
        sendReset(to,token) {
            const url=new URL('/pages/auth/restablecer.html',publicUrl.origin);
            url.hash='token='+token;
            return send(to,'Glow Curl | Restablecer contraseña',
                'Solicitaste recuperar el acceso a Glow Curl. Abre este enlace de un solo uso, válido durante 20 minutos:\n'+url.href+
                '\n\nSi no lo solicitaste, ignora este correo. No compartas el enlace con nadie.');
        },
        sendNotice(to) {return send(to,'Glow Curl | Contraseña actualizada',
            'Tu contraseña de Glow Curl ha cambiado y se cerraron las sesiones anteriores. Si no reconoces este cambio, contacta al responsable de la aplicación.');}
    };
}

function installPasswordReset(app,pool,mail=configuredMailer()) {
    const generic={ok:true,mensaje:'Si la cuenta existe y el correo está disponible, recibirás un enlace de recuperación. Revisa también correo no deseado.'};
    let jobs=0;
    const byIp=limiter({limit:8,windowMs:15*60000,key:req=>req.ip});
    const byAccount=limiter({limit:3,windowMs:60*60000,key:req=>hashToken(normalize(req.body.correo))});
    const confirmLimit=limiter({limit:15,windowMs:15*60000,key:req=>req.ip});
    async function issue(email) {
        let connection, hash;
        try {
            connection=await pool.getConnection();
            await connection.beginTransaction();
            const [users]=await connection.execute('SELECT id, correo, rol FROM usuarios WHERE correo=? FOR UPDATE',[email]);
            // Solo autoservicio de clientes; las cuentas administrativas requieren procedimiento verificable.
            if(!users.length || users[0].rol!=='cliente') {await connection.rollback();return;}
            const token=newToken();hash=digest(token);
            await connection.execute('DELETE FROM password_reset_glow WHERE expira<=UTC_TIMESTAMP() OR id_usuario=?',[users[0].id]);
            await connection.execute('INSERT INTO password_reset_glow (id_usuario,token_hash,correo_hash,expira) VALUES (?,?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 20 MINUTE))',[users[0].id,hash,emailDigest(users[0].correo)]);
            await connection.commit();
            connection.release();connection=null;
            await mail.sendReset(users[0].correo,token);
        } catch(error) {
            if(connection) {try{await connection.rollback();}catch{}}
            if(hash) {try{await pool.execute('DELETE FROM password_reset_glow WHERE token_hash=?',[hash]);}catch{}}
            // Ni direcciones, ni claves ni enlaces en logs.
            console.error('Recuperación: no se pudo completar una solicitud de correo.');
        } finally {if(connection)connection.release();}
    }
    app.post('/api/recuperar-password',byIp,byAccount,(req,res)=>{
        const email=normalize(req.body.correo);
        if(!emailValid(email))return res.status(400).json({ok:false,mensaje:'Ingresa un correo válido'});
        if(!mail)return res.status(503).json({ok:false,mensaje:'La recuperación por correo aún no está configurada. Contacta al responsable.'});
        if(jobs>=12)return res.status(429).set('Retry-After','30').json({ok:false,mensaje:'Servicio ocupado. Inténtalo más tarde.'});
        jobs++;
        res.status(202).json(generic);
        setImmediate(()=>issue(email).finally(()=>jobs--));
    });
    app.post('/api/restablecer-password',confirmLimit,async(req,res)=>{
        const {token,password,confirmar}=req.body;
        if(typeof token!=='string' || !tokenPattern.test(token) || !validPassword(password) || password!==confirmar)
            return res.status(400).json({ok:false,mensaje:'Enlace o contraseña no válida. Usa mínimo 15 caracteres y confirma la contraseña.'});
        const hash=digest(token);
        const invalid=()=>res.status(400).json({ok:false,mensaje:'El enlace no es válido, ya se usó o expiró.'});
        let conn, email;
        try {
            const [candidate]=await pool.execute('SELECT id_usuario FROM password_reset_glow WHERE token_hash=? AND expira>UTC_TIMESTAMP()',[hash]);
            if(!candidate.length)return invalid();
            const newPassword=await hashPassword(password);
            conn=await pool.getConnection();
            await conn.beginTransaction();
            const [user]=await conn.execute('SELECT id,correo,rol FROM usuarios WHERE id=? FOR UPDATE',[candidate[0].id_usuario]);
            const [valid]=await conn.execute('SELECT id_usuario,correo_hash FROM password_reset_glow WHERE token_hash=? AND id_usuario=? AND expira>UTC_TIMESTAMP() FOR UPDATE',[hash,candidate[0].id_usuario]);
            if(!user.length || user[0].rol!=='cliente' || !valid.length || valid[0].correo_hash!==emailDigest(user[0].correo)){await conn.rollback();return invalid();}
            email=user[0].correo;
            await conn.execute('UPDATE usuarios SET password=? WHERE id=?',[newPassword,user[0].id]);
            await conn.execute('DELETE FROM sesiones_glow WHERE id_usuario=?',[user[0].id]);
            await conn.execute('DELETE FROM password_reset_glow WHERE id_usuario=?',[user[0].id]);
            await conn.commit();
            res.clearCookie(cookieName,cookieOptions);
            res.json({ok:true,mensaje:'Contraseña actualizada. Inicia sesión nuevamente.'});
            if(mail) void mail.sendNotice(email).catch(()=>console.error('Recuperación: no se pudo emitir la notificación.'));
        } catch(error) {
            if(conn) {try{await conn.rollback();}catch{}}
            if(error.code==='PASSWORD_BUSY')return res.status(429).set('Retry-After','10').json({ok:false,mensaje:'Servicio ocupado. Inténtalo más tarde.'});
            console.error('Recuperación: error durante el restablecimiento.');
            return res.status(500).json({ok:false,mensaje:'No se pudo restablecer la contraseña. Inténtalo nuevamente.'});
        } finally {if(conn)conn.release();}
    });
}
module.exports={installPasswordReset,configuredMailer,digest};
