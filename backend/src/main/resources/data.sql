-- ==========================================
-- 1. CATEGORÍAS DE HERRERÍA Y METALURGIA
-- ==========================================
INSERT INTO categorias (nombre_categoria) VALUES
('Portones Corte Láser'),
('Escaleras a Medida'),
('Muebles Industriales'),
('Estructuras y Cierres');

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
-- 3. SERVICIOS Y PRODUCTOS DE CATÁLOGO
-- ==========================================
INSERT INTO servicios_herreria (nombre, descripcion, precio_base, unidad_cobro, es_cotizable, imagen, id_categoria) VALUES
('Portón Corredera Corte Láser Modelo Geométrico', 'Portón corredera automatizable de 3.5m x 2.0m con panel calado CNC y pintura electrostática.', 850000, 'Unidad instalada', true, 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80', 1),
('Puerta Peatonal Corte Láser Seguridad', 'Puerta de acceso peatonal 1.0m x 2.1m con chapa de seguridad y diseño calado a elección.', 380000, 'Unidad', true, 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80', 1),
('Portón Batiente Doble Hoja Corte Láser', 'Portón residencial de dos hojas con marco en perfil 100x50mm y plancha calada 3mm. Precio referencial.', 920000, 'Unidad', true, 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80', 1),
('Escalera Estructural Viga Central Madera', 'Escalera recta o en L con estructura de acero negro mate y peldaños de madera nativa vitrificada.', 1250000, 'Proyecto completo', true, 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80', 2),
('Escalera Caracol Metálica Compacta', 'Ideal para terrazas, mansardas o espacios reducidos. Peldaños diamantados antideslizantes y pasamanos continuo.', 790000, 'Unidad', true, 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80', 2),
('Escritorio Industrial Fierro y Roble 160x70', 'Producto terminado listo para despacho. Perfil tubular 40x40 negro mate y cubierta de madera natural.', 185000, 'Unidad', false, 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80', 3),
('Mesa de Centro Industrial Doble Nivel', 'Producto terminado en fierro estructural y madera rústica sellada.', 120000, 'Unidad', false, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80', 3),
('Rack TV Industrial Fierro y Madera 180cm', 'Producto terminado listo para entrega. Estructura acero negro electrostático y repisas en pino oregón.', 165000, 'Unidad', false, 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=900&q=80', 3),
('Estantería Biblioteca Industrial 5 Niveles', 'Producto terminado de 200x90x35 cm en fierro tubular y madera vitrificada. Alta capacidad de carga.', 210000, 'Unidad', false, 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80', 3),
('Baranda Metálica Minimalista por Metro Lineal', 'Fabricación e instalación de barandas interiores o exteriores con anclaje químico.', 95000, 'Metro lineal', true, 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=80', 4),
('Cobertizo Metálico Terraza o Estacionamiento', 'Estructura en vigas de acero con cubierta de policarbonato alveolar o zincalum. Cotización según metros cuadrados.', 0, 'Metro cuadrado', true, 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=900&q=80', 4),
('Reja Perimetral Antiescalada con Punta Lanza', 'Cierre perimetral de alta seguridad por metro lineal, incluye pilares, soldadura MIG y anticorrosivo.', 85000, 'Metro lineal', true, 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=80', 4);

-- ==========================================
-- 4. USUARIO ADMINISTRADOR TACAR SPA
-- (Email: gestiondigital.tacar@gmail.com | Pass: 123456)
-- ==========================================
INSERT INTO usuarios (nombre, email, password, direccion, region, comuna, telefono, esadmin) VALUES
('Administrador Tacar SpA', 'gestiondigital.tacar@gmail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Taller Central TACAR SpA', 'Región Metropolitana de Santiago', 'Las Condes', '+56932147684', true);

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