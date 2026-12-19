const test = require('node:test');
const assert = require('node:assert/strict');
const {validarNombre, validarCampo, validarCorreo} = require('../js/pruebas');
test('Debe aceptar un nombre válido', () => assert.equal(validarNombre('Katherin'),true));
test('Debe rechazar un campo vacío', () => assert.equal(validarCampo(''),false));
test('Debe aceptar un correo válido', () => assert.equal(validarCorreo('correo@example.test'),true));
test('Debe rechazar un correo inválido', () => assert.equal(validarCorreo('correo'),false));
