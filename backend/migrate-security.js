// Ejecutar exclusivamente sobre la BD de pruebas primero, con copia de seguridad.
require('dotenv').config();
const pool = require('./db');
const {hashPassword, format} = require('./security');
(async () => {
    let conn;
    try {
        const [cols] = await pool.query("SELECT CHARACTER_MAXIMUM_LENGTH AS longitud FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='usuarios' AND COLUMN_NAME='password'");
        if (!cols[0] || Number(cols[0].longitud) < 104) throw new Error('La columna usuarios.password debe admitir al menos 104 caracteres. Revisar esquema antes de ampliar a VARCHAR(255).');
        await pool.query(`CREATE TABLE IF NOT EXISTS sesiones_glow (token_hash CHAR(64) PRIMARY KEY, id_usuario BIGINT NOT NULL, expira DATETIME NOT NULL, INDEX (id_usuario), INDEX (expira))`);
        conn = await pool.getConnection();
        await conn.beginTransaction();
        const [rows] = await conn.query('SELECT id,password FROM usuarios FOR UPDATE');
        let count=0;
        for (const row of rows) {
            if (typeof row.password === 'string' && format.test(row.password)) continue;
            if (typeof row.password !== 'string' || !row.password.length || /^\$2[aby]\$/.test(row.password)) throw new Error('Formato inesperado de contraseña; revisar sin mostrar su contenido.');
            await conn.query('UPDATE usuarios SET password=? WHERE id=?',[await hashPassword(row.password),row.id]);
            count++;
        }
        await conn.query('DELETE FROM sesiones_glow');
        await conn.commit();
        console.log(`Migración finalizada: ${count} contraseñas convertidas; sesiones invalidadas.`);
    } catch(e) {
        if (conn) await conn.rollback();
        console.error('Migración no completada:', e.code || (e.message.startsWith('La columna') || e.message.startsWith('Formato inesperado') ? e.message : e.name)); process.exitCode=1;
    } finally { if(conn) conn.release(); await pool.end(); }
})();
