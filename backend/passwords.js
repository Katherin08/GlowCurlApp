
const bcrypt = require('bcryptjs');
const ROUNDS = 12;
async function hashPassword(password) {
    if (typeof password !== 'string' || !password.trim()) {
        throw new Error('La contraseña es obligatoria');
    }

    return await bcrypt.hash(password, ROUNDS);
}
async function verifyPassword(password, storedPassword) {
    if (
        typeof password !== 'string' ||
        typeof storedPassword !== 'string'
    ) {
        return {
            valid: false,
            needsRehash: false
        };
    }
    const esHash = /^\$2[aby]\$\d{2}\$/.test(storedPassword);

    if (esHash) {
        const valid = await bcrypt.compare(
            password,
            storedPassword
        );

        return {
            valid,
            needsRehash: false
        };
    }
    const valid = password === storedPassword;

    return {
        valid,
        needsRehash: valid
    };
}
module.exports = {
    hashPassword,
    verifyPassword
};
