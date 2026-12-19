-- Glow Curl | MySQL 8.0+ | esquema nuevo, derivado del contrato SQL de server.js.
-- Ejecutar sobre una base VACÍA seleccionada en MySQL Workbench/CLI.
-- No ejecutar sobre la base real de Railway ni reemplazar sus datos.
SET NAMES utf8mb4;
CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  apellido VARCHAR(120) NOT NULL,
  correo VARCHAR(254) NOT NULL UNIQUE,
  telefono VARCHAR(30) NOT NULL,
  cabello VARCHAR(20) NOT NULL,
  password VARCHAR(255) NOT NULL,
  rol VARCHAR(30) NOT NULL DEFAULT 'cliente',
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK(cabello IN ('ondulado','rizo','afro')),
  CHECK(rol IN ('cliente','admin','administrador'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS clientes (
  id_cliente BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  documento VARCHAR(40) UNIQUE,
  id_usuario BIGINT NOT NULL UNIQUE,
  FOREIGN KEY(id_usuario) REFERENCES usuarios(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS empleados (
  id_empleado BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  documento VARCHAR(40) NOT NULL UNIQUE,
  nombre VARCHAR(120) NOT NULL,
  apellido VARCHAR(120) NOT NULL,
  correo VARCHAR(254) NOT NULL UNIQUE,
  telefono VARCHAR(30) NOT NULL,
  cargo VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS productos (
  id_producto BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL UNIQUE,
  nombre VARCHAR(160) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(14,2) NOT NULL CHECK(precio>0),
  stock INT NOT NULL DEFAULT 0 CHECK(stock>=0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS inventario (
  id_inventario BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_producto BIGINT NOT NULL UNIQUE,
  cantidad INT NOT NULL DEFAULT 0 CHECK(cantidad>=0),
  ubicacion VARCHAR(160),
  FOREIGN KEY(id_producto) REFERENCES productos(id_producto) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS servicios (
  id_servicio BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL UNIQUE,
  nombre VARCHAR(160) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(14,2) NOT NULL CHECK(precio>0),
  duracion_minutos INT NOT NULL CHECK(duracion_minutos>0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS citas (
  id_cita BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_cliente BIGINT NOT NULL,
  id_servicio BIGINT NOT NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'Pendiente',
  INDEX (id_cliente,fecha,hora),
  FOREIGN KEY(id_cliente) REFERENCES clientes(id_cliente) ON DELETE RESTRICT,
  FOREIGN KEY(id_servicio) REFERENCES servicios(id_servicio) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS proveedores (
  id_proveedor BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(160) NOT NULL,
  contacto VARCHAR(160),
  telefono VARCHAR(30),
  correo VARCHAR(254)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS compras (
  id_compra BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_proveedor BIGINT,
  fecha DATE NOT NULL,
  total DECIMAL(16,2) NOT NULL CHECK(total>=0),
  FOREIGN KEY(id_proveedor) REFERENCES proveedores(id_proveedor) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS detalle_compras (
  id_detalle_compra BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_compra BIGINT NOT NULL,
  id_producto BIGINT NOT NULL,
  cantidad INT NOT NULL CHECK(cantidad>0),
  precio_unitario DECIMAL(14,2) NOT NULL CHECK(precio_unitario>0),
  FOREIGN KEY(id_compra) REFERENCES compras(id_compra) ON DELETE RESTRICT,
  FOREIGN KEY(id_producto) REFERENCES productos(id_producto) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS ventas (
  id_venta BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_cliente BIGINT NOT NULL,
  fecha DATE NOT NULL,
  total DECIMAL(16,2) NOT NULL CHECK(total>=0),
  FOREIGN KEY(id_cliente) REFERENCES clientes(id_cliente) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS detalle_ventas (
  id_detalle_venta BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_venta BIGINT NOT NULL,
  id_producto BIGINT NOT NULL,
  cantidad INT NOT NULL CHECK(cantidad>0),
  precio_unitario DECIMAL(14,2) NOT NULL CHECK(precio_unitario>0),
  FOREIGN KEY(id_venta) REFERENCES ventas(id_venta) ON DELETE RESTRICT,
  FOREIGN KEY(id_producto) REFERENCES productos(id_producto) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS sesiones_glow (
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  id_usuario BIGINT NOT NULL,
  expira DATETIME NOT NULL,
  INDEX(id_usuario), INDEX(expira),
  FOREIGN KEY(id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS password_reset_glow (
  id_usuario BIGINT PRIMARY KEY,
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
  correo_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  expira DATETIME NOT NULL,
  INDEX(expira),
  FOREIGN KEY(id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS autorizaciones_datos (
  id_autorizacion BIGINT AUTO_INCREMENT PRIMARY KEY,
  id_usuario BIGINT NOT NULL,
  version VARCHAR(30) NOT NULL,
  fecha DATETIME NOT NULL,
  INDEX (id_usuario),
  FOREIGN KEY(id_usuario) REFERENCES usuarios(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
