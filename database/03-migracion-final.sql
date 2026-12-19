-- En BD existente: ejecutar solo después de respaldo y migración de seguridad previa.
-- No cambia ni borra tablas existentes; sin FK para admitir tipos de ID preexistentes.
-- La aplicación gestiona la invalidación; en BD nueva 01-esquema.sql tiene FK.
CREATE TABLE IF NOT EXISTS password_reset_glow (
 id_usuario BIGINT PRIMARY KEY,
 token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
  correo_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 expira DATETIME NOT NULL, INDEX(expira)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS autorizaciones_datos (
 id_autorizacion BIGINT AUTO_INCREMENT PRIMARY KEY,
 id_usuario BIGINT NOT NULL, version VARCHAR(30) NOT NULL,
 fecha DATETIME NOT NULL, INDEX (id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
