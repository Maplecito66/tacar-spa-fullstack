-- ==========================================
-- 1. CATEGORÍAS DE HERRERÍA Y METALURGIA
-- ==========================================
INSERT INTO categorias (nombre_categoria) VALUES
('Portones Corte Láser'),
('Escaleras y barandas'),
('Muebles Rack'),
('Puertas y rejas');

-- ==========================================
-- 2. ESTADOS DE ÓRDENES Y REPORTES
-- ==========================================
INSERT INTO estado_orden (nombre_estado) VALUES
('PENDIENTE_PAGO'),
('PAGADO'),
('EN_FABRICACION'),
('LISTO_ENTREGA'),
('ENTREGADO'),
('CANCELADO');

INSERT INTO estado_reporte (nombre_estado) VALUES
('PENDIENTE'),
('REVISADO'),
('RESUELTO');

-- ==========================================
-- 3. SERVICIOS Y PRODUCTOS DE CATÁLOGO (14 ÍTEMS /PUBLIC)
-- ==========================================
INSERT INTO servicios_herreria (nombre, descripcion, precio_base, unidad_cobro, es_cotizable, imagen, id_categoria) VALUES
-- Categoría 1: Portones Corte Láser
('Portón Baranda Residencial', 'Portón vehicular fabricado en bastidor de acero estructural perfil 100x50x2 mm con barrotes verticales equidistantes de alta resistencia. Incluye tratamiento anticorrosivo epóxico, pintura electrostática negro mate y preparación estructural para automatización con motor corredera o batiente.', 690000, 'Unidad a medida', true, '/Porton_barranda.jpg', 1),
('Portón Corte Láser CNC Diseño Geométrico', 'Portón metálico de alta estética arquitectónica con plancha de acero negro de 3 mm calada mediante tecnología láser CNC de precisión. Proporciona privacidad parcial, resistencia estructural superior y acabado con pintura poliéster electrostática horneada resistente a rayos UV y corrosión.', 890000, 'Unidad a medida', true, '/Porton_corte_laser.jpg', 1),
('Portón Estándar Estructural', 'Portón metálico tradicional fabricado con perfiles tubulares de acero laminado en caliente, refuerzos diagonales anti-torsión y cierre con cerradura de seguridad embutida. Ideal para accesos vehiculares residenciales o parcelas que requieren robustez y bajo mantenimiento.', 540000, 'Unidad a medida', true, '/Porton_estandar.jpg', 1),

-- Categoría 2: Escaleras y barandas
('Baranda de Escalera en Corte Láser', 'Baranda interior o exterior con paneles metálicos calados en láser CNC sobre pasamanos tubular continuo. Combina seguridad normativa con diseño contemporáneo para escaleras de doble altura, terrazas y balcones residenciales.', 125000, 'Metro lineal', true, '/baranda_escalera_corte_laser.jpg', 2),
('Baranda de Escalera Metálica Minimalista', 'Baranda fabricada en perfiles rectangulares y barrotes de acero negro mate con soldadura MIG pulida y anclaje químico de alta fijación. Diseñada para brindar estabilidad estructural y estética limpia en espacios interiores o exteriores.', 95000, 'Metro lineal', true, '/baranda_escalera.jpg', 2),
('Armazón Estructural de Escalera a Medida', 'Estructura metálica autoportante para escalera recta, en L o descanso intermedio, fabricada en vigas de acero de alto espesor con soportes listos para peldaños de madera nativa o plancha diamantada. Calculada para máxima rigidez sin vibraciones.', 1150000, 'Proyecto completo', true, '/armazon_escalera.jpg', 2),

-- Categoría 3: Muebles Rack
('Banca y Pedestal Industrial para Maquinaria', 'Soporte y mesa de trabajo industrial de alta carga fabricada en perfil estructural grueso con uniones soldadas de penetración completa y base niveladora. Diseñada para soportar maquinaria de taller, equipos pesados o estaciones de trabajo intensivo.', 145000, 'Unidad', false, '/banca_pedestal_maquinaria.jpeg', 3),
('Mueble Rack Estantería Industrial', 'Estantería multifuncional estilo industrial fabricada en estructura de acero negro mate con repisas de madera natural sellada y vitrificada. Producto terminado listo para despacho, ideal para organizar libros, decoración o equipamiento en hogar y oficina.', 195000, 'Unidad', false, '/Mueble_rack_estanteria.jpg', 3),
('Mueble Rack TV Living Fierro y Madera', 'Mueble rack para televisor de hasta 75 pulgadas con estructura perimetral en fierro tubular 30x30 mm, compartimentos abiertos y cubiertas en madera nativa tratada. Producto terminado listo para entrega directa con alta resistencia estructural.', 175000, 'Unidad', false, '/Mueble_rack_TV_Living.jpg', 3),

-- Categoría 4: Puertas y rejas
('Puerta de Protección en Corte Láser', 'Puerta peatonal de seguridad con bastidor reforzado en acero y panel decorativo calado en láser CNC. Incluye marco metálico, bisagras tipo pomel de alta carga y alojamiento para cerradura de seguridad, uniendo protección perimetral y fachada moderna.', 390000, 'Unidad', true, '/puerta_proteccion_corte_laser.jpg', 4),
('Puerta de Seguridad y Protección Reforzada', 'Puerta metálica de protección para accesos principales o logias, construida con perfiles cerrados de acero, barrotes macizos y placa protectora en zona de chapa para evitar manipulación externa. Acabado anticorrosivo de larga duración.', 340000, 'Unidad', true, '/puerta_seguridad_proteccion.jpg', 4),
('Puertas de Seguridad Doble Hoja / Acceso', 'Fabricación de puertas metálicas de alta seguridad con estructura perimetral reforzada, pasadores interiores superior e inferior y pintura electrostática al horno. Diseñada para viviendas, bodegas y locales comerciales.', 420000, 'Unidad', true, '/puertas_seguridad.jpg', 4),
('Reja Perimetral en Corte Láser', 'Paños de reja perimetral fabricados en plancha de acero de 3 mm con diseño calado láser CNC, pilares estructurales de anclaje y terminación en pintura electrostática. Ofrece privacidad hacia el exterior sin perder ventilación ni luminosidad.', 115000, 'Metro lineal', true, '/Reja_corte_laser.jpeg', 4),
('Reja de Jardín y Antepecho Metálico', 'Reja metálica residencial para antejardines, divisiones de patio y cierres perimetrales bajos. Fabricada con perfiles de acero protegidos contra la humedad y soldadura continua para máxima durabilidad a la intemperie.', 85000, 'Metro lineal', true, '/Reja_jardin.jpg', 4);

-- ==========================================
-- 4. USUARIOS ADMINISTRADORES TACAR SPA
-- (Clave para ambos: Admin1234)
-- ==========================================
INSERT INTO usuarios (nombre, email, password, direccion, region, comuna, telefono, esadmin) VALUES
('Administrador Tacar SpA', 'gestiondigital.tacar@gmail.com', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'Taller Central TACAR SpA', 'Región Metropolitana de Santiago', 'Las Condes', '+56932147684', true),
('Admin Estructuras Tacar', 'admin@estructurastacar.cl', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'Taller Central TACAR SpA', 'Región Metropolitana de Santiago', 'Las Condes', '+56932147684', true);
-- ==========================================
-- 5. REGIONES Y COMUNAS DE COBERTURA
-- ==========================================
INSERT INTO regiones (id_region, nombre_region) VALUES
(13, 'Región Metropolitana de Santiago');

INSERT INTO comunas (nombre_comuna, id_region) VALUES
('Las Condes', 13),
('La Florida', 13),
('Puente Alto', 13),
('Santiago Centro', 13),
('Providencia', 13),
('Ñuñoa', 13),
('La Reina', 13),
('Peñalolén', 13),
('Macul', 13),
('San Bernardo', 13),
('Maipú', 13);