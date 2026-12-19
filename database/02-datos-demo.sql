-- Únicamente datos de catálogo ficticios, para la base nueva de demostración.
-- Idempotente: no sobrescribe registros actuales con códigos ya existentes.
INSERT IGNORE INTO productos (codigo,nombre,descripcion,precio,stock) VALUES
('GC-P01','Shampoo hidratante','Limpieza suave para cabello ondulado y rizado.',28000,20),
('GC-P02','Crema para definir rizos','Ayuda a definir y peinar los rizos.',32000,15),
('GC-P03','Mascarilla nutritiva','Tratamiento capilar de demostración.',38000,12),
('GC-P04','Aceite capilar','Acabado de brillo y suavidad.',25000,10);
INSERT IGNORE INTO inventario (id_producto,cantidad,ubicacion)
 SELECT id_producto,stock,'Estante de demostración' FROM productos WHERE codigo IN ('GC-P01','GC-P02','GC-P03','GC-P04');
INSERT IGNORE INTO servicios (codigo,nombre,descripcion,precio,duracion_minutos) VALUES
('GC-S01','Hidratación capilar','Tratamiento de demostración para cuidado capilar.',55000,60),
('GC-S02','Definición de rizos','Peinado y definición.',45000,45),
('GC-S03','Asesoría capilar','Orientación para una rutina de cuidado.',30000,30);
