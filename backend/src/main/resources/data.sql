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
('CANCELADO'),
('PAGO_RECHAZADO');

INSERT INTO estado_reporte (nombre_estado) VALUES
('PENDIENTE'),
('REVISADO'),
('RESUELTO');

-- ==========================================
-- 3. SERVICIOS Y PRODUCTOS DE CATÁLOGO (14 ÍTEMS /PUBLIC)
-- Precios ajustados para ambiente de pruebas Transbank Webpay Plus
-- ==========================================
INSERT INTO servicios_herreria (nombre, descripcion, precio_base, unidad_cobro, es_cotizable, imagen, id_categoria) VALUES
-- Categoría 1: Portones Corte Láser
('Portón Baranda Residencial', 'Portón vehicular fabricado en bastidor de acero estructural perfil 100x50x2 mm con barrotes verticales equidistantes de alta resistencia. Incluye tratamiento anticorrosivo epóxico, pintura electrostática negro mate y preparación estructural para automatización con motor corredera o batiente.', 19990, 'Unidad a medida', true, '/Porton_barranda.jpg', 1),
('Portón Corte Láser CNC Diseño Geométrico', 'Portón metálico de alta estética arquitectónica con plancha de acero negro de 3 mm calada mediante tecnología láser CNC de precisión. Proporciona privacidad parcial, resistencia estructural superior y acabado con pintura poliéster electrostática horneada resistente a rayos UV y corrosión.', 24990, 'Unidad a medida', true, '/Porton_corte_laser.jpg', 1),
('Portón Estándar Estructural', 'Portón metálico tradicional fabricado con perfiles tubulares de acero laminado en caliente, refuerzos diagonales anti-torsión y cierre con cerradura de seguridad embutida. Ideal para accesos vehiculares residenciales o parcelas que requieren robustez y bajo mantenimiento.', 15990, 'Unidad a medida', true, '/Porton_estandar.jpg', 1),

-- Categoría 2: Escaleras y barandas
('Baranda de Escalera en Corte Láser', 'Baranda interior o exterior con paneles metálicos calados en láser CNC sobre pasamanos tubular continuo. Combina seguridad normativa con diseño contemporáneo para escaleras de doble altura, terrazas y balcones residenciales.', 8990, 'Metro lineal', true, '/baranda_escalera_corte_laser.jpg', 2),
('Baranda de Escalera Metálica Minimalista', 'Baranda fabricada en perfiles rectangulares y barrotes de acero negro mate con soldadura MIG pulida y anclaje químico de alta fijación. Diseñada para brindar estabilidad estructural y estética limpia en espacios interiores o exteriores.', 6990, 'Metro lineal', true, '/baranda_escalera.jpg', 2),
('Armazón Estructural de Escalera a Medida', 'Estructura metálica autoportante para escalera recta, en L o descanso intermedio, fabricada en vigas de acero de alto espesor con soportes listos para peldaños de madera nativa o plancha diamantada. Calculada para máxima rigidez sin vibraciones.', 29990, 'Proyecto completo', true, '/armazon_escalera.jpg', 2),

-- Categoría 3: Muebles Rack
('Banca y Pedestal Industrial para Maquinaria', 'Soporte y mesa de trabajo industrial de alta carga fabricada en perfil estructural grueso con uniones soldadas de penetración completa y base niveladora. Diseñada para soportar maquinaria de taller, equipos pesados o estaciones de trabajo intensivo.', 9990, 'Unidad', false, '/banca_pedestal_maquinaria.jpeg', 3),
('Mueble Rack Estantería Industrial', 'Estantería multifuncional estilo industrial fabricada en estructura de acero negro mate con repisas de madera natural sellada y vitrificada. Producto terminado listo para despacho, ideal para organizar libros, decoración o equipamiento en hogar y oficina.', 12990, 'Unidad', false, '/Mueble_rack_estanteria.jpg', 3),
('Mueble Rack TV Living Fierro y Madera', 'Mueble rack para televisor de hasta 75 pulgadas con estructura perimetral en fierro tubular 30x30 mm, compartimentos abiertos y cubiertas en madera nativa tratada. Producto terminado listo para entrega directa con alta resistencia estructural.', 11990, 'Unidad', false, '/Mueble_rack_TV_Living.jpg', 3),

-- Categoría 4: Puertas y rejas
('Puerta de Protección en Corte Láser', 'Puerta peatonal de seguridad con bastidor reforzado en acero y panel decorativo calado en láser CNC. Incluye marco metálico, bisagras tipo pomel de alta carga y alojamiento para cerradura de seguridad, uniendo protección perimetral y fachada moderna.', 14990, 'Unidad', true, '/puerta_proteccion_corte_laser.jpg', 4),
('Puerta de Seguridad y Protección Reforzada', 'Puerta metálica de protección para accesos principales o logias, construida con perfiles cerrados de acero, barrotes macizos y placa protectora en zona de chapa para evitar manipulación externa. Acabado anticorrosivo de larga duración.', 13990, 'Unidad', true, '/puerta_seguridad_proteccion.jpg', 4),
('Puertas de Seguridad Doble Hoja / Acceso', 'Fabricación de puertas metálicas de alta seguridad con estructura perimetral reforzada, pasadores interiores superior e inferior y pintura electrostática al horno. Diseñada para viviendas, bodegas y locales comerciales.', 17990, 'Unidad', true, '/puertas_seguridad.jpg', 4),
('Reja Perimetral en Corte Láser', 'Paños de reja perimetral fabricados en plancha de acero de 3 mm con diseño calado láser CNC, pilares estructurales de anclaje y terminación en pintura electrostática. Ofrece privacidad hacia el exterior sin perder ventilación ni luminosidad.', 7990, 'Metro lineal', true, '/Reja_corte_laser.jpeg', 4),
('Reja de Jardín y Antepecho Metálico', 'Reja metálica residencial para antejardines, divisiones de patio y cierres perimetrales bajos. Fabricada con perfiles de acero protegidos contra la humedad y soldadura continua para máxima durabilidad a la intemperie.', 4990, 'Metro lineal', true, '/Reja_jardin.jpg', 4);

-- ==========================================
-- 4. USUARIOS ADMINISTRADORES Y CLIENTES DE PRUEBA
-- (Clave para todos: Admin1234)
-- ==========================================
INSERT INTO usuarios (nombre, email, password, direccion, region, comuna, telefono, esadmin) VALUES
('Administrador Tacar SpA', 'gestiondigital.tacar@gmail.com', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'Taller Central TACAR SpA', 'Región Metropolitana de Santiago', 'Las Condes', '+56932147684', true),
('Admin Estructuras Tacar', 'admin@estructurastacar.cl', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'Taller Central TACAR SpA', 'Región Metropolitana de Santiago', 'Las Condes', '+56932147684', true),
('Carlos Muñoz Valdés', 'carlos.munoz@cliente.cl', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'Av. Apoquindo 4500, Depto 302', 'Región Metropolitana de Santiago', 'Las Condes', '+56987654321', false),
('Camila Rojas Fuentes', 'camila.rojas@cliente.cl', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'Av. Vicuña Mackenna 7210', 'Región Metropolitana de Santiago', 'La Florida', '+56976543210', false),
('Constructora Los Robles Ltda.', 'adquisiciones@losrobles.cl', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'Av. Providencia 1890, Of. 405', 'Región Metropolitana de Santiago', 'Providencia', '+56965432109', false),
('Felipe Soto Contreras', 'felipe.soto@cliente.cl', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'Irarrázaval 3420', 'Región Metropolitana de Santiago', 'Ñuñoa', '+56954321098', false);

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

-- ==========================================
-- 6. COTIZACIONES DE PRUEBA PARA EL PANEL ADMIN
-- ==========================================
INSERT INTO cotizaciones (usuario_id, servicio_id, nombre_contacto, telefono_contacto, email_contacto, comuna, tipo_proyecto, ancho_metros, alto_metros, direccion_obra, detalle_cliente, respuesta_admin, monto_cotizado, estado, fecha_solicitud) VALUES
(3, 2, 'Carlos Muñoz Valdés', '+56987654321', 'carlos.munoz@cliente.cl', 'Las Condes', 'Portón Corte Láser', 3.8, 2.2, 'Av. Apoquindo 4500', 'Necesito portón corredera corte láser diseño geométrico con preparación para motor eléctrico.', 'Incluye bastidor reforzado 100x50x2mm, plancha 3mm calada CNC, pintura electrostática e instalación en obra.', 24990, 'COTIZADA', DATEADD('DAY', -5, CURRENT_TIMESTAMP)),
(4, 4, 'Camila Rojas Fuentes', '+56976543210', 'camila.rojas@cliente.cl', 'La Florida', 'Escalera a Medida', 6.5, 1.0, 'Av. Vicuña Mackenna 7210', 'Baranda en corte láser para escalera interior de 2 tramos y descanso de 1.5m.', 'Cotización aprobada con anclaje químico oculto y pasamanos continuo negro mate.', 17980, 'PAGADA', DATEADD('DAY', -3, CURRENT_TIMESTAMP)),
(5, 13, 'Constructora Los Robles Ltda.', '+56965432109', 'adquisiciones@losrobles.cl', 'Providencia', 'Portón Corte Láser', 12.0, 2.1, 'Av. Providencia 1890', 'Reja perimetral frontal en corte láser para edificio residencial, 12 metros lineales.', NULL, NULL, 'PENDIENTE_REVISION', DATEADD('DAY', -1, CURRENT_TIMESTAMP)),
(6, 6, 'Felipe Soto Contreras', '+56954321098', 'felipe.soto@cliente.cl', 'Ñuñoa', 'Escalera a Medida', 1.1, 2.85, 'Irarrázaval 3420', 'Armazón metálico para escalera en L hacia mansarda, peldaños para madera nativa.', 'Factibilidad técnica confirmada tras visita. Lista para pasar a fabricación.', 29990, 'COTIZADA', DATEADD('HOUR', -12, CURRENT_TIMESTAMP)),
(NULL, 10, 'Daniela Herrera', '+56991234567', 'daniela.herrera@gmail.com', 'La Reina', 'Puerta de Protección', 0.95, 2.1, 'Av. Larraín 6120', 'Puerta de seguridad corte láser para acceso principal con chapa eléctrica.', NULL, NULL, 'PENDIENTE_REVISION', DATEADD('HOUR', -3, CURRENT_TIMESTAMP));

-- ==========================================
-- 7. ÓRDENES DE COMPRA Y DETALLES DE PRUEBA
-- ==========================================
INSERT INTO ordenes (usuario_id, total, id_estado, direccion_entrega, fecha) VALUES
(3, 24990.00, 5, 'Av. Apoquindo 4500, Depto 302, Las Condes | Tel: +56987654321', DATEADD('DAY', -10, CURRENT_TIMESTAMP)),
(4, 24980.00, 3, 'Av. Vicuña Mackenna 7210, La Florida | Tel: +56976543210', DATEADD('DAY', -4, CURRENT_TIMESTAMP)),
(5, 35980.00, 2, 'Av. Providencia 1890, Of. 405, Providencia | Tel: +56965432109', DATEADD('DAY', -2, CURRENT_TIMESTAMP)),
(6, 14990.00, 4, 'Irarrázaval 3420, Ñuñoa | Tel: +56954321098 | Notas: Entregar en conserjería', DATEADD('DAY', -1, CURRENT_TIMESTAMP)),
(3, 19990.00, 1, 'Av. Apoquindo 4500, Depto 302, Las Condes | Tel: +56987654321', DATEADD('HOUR', -2, CURRENT_TIMESTAMP));

INSERT INTO detalle_ordenes (orden_id, servicio_id, cantidad, precio_unitario) VALUES
(1, 2, 1, 24990.00),
(2, 8, 1, 12990.00),
(2, 9, 1, 11990.00),
(3, 12, 2, 17990.00),
(4, 10, 1, 14990.00),
(5, 1, 1, 19990.00);

-- ==========================================
-- 8. PAGOS WEBPAY PLUS REGISTRADOS
-- ==========================================
INSERT INTO pagos_transferencia (buy_order, token_ws, orden_id, cotizacion_id, monto, estado, codigo_autorizacion, ultimos_digitos_tarjeta, correo_enviado, fecha_creacion, fecha_confirmacion) VALUES
('ORD-1-1001', '01ab23cd45ef67890123456789abcdef01', 1, NULL, 24990, 'APROBADO', '1213', '4905', true, DATEADD('DAY', -10, CURRENT_TIMESTAMP), DATEADD('DAY', -10, CURRENT_TIMESTAMP)),
('ORD-2-1002', '01ab23cd45ef67890123456789abcdef02', 2, NULL, 24980, 'APROBADO', '1458', '0011', true, DATEADD('DAY', -4, CURRENT_TIMESTAMP), DATEADD('DAY', -4, CURRENT_TIMESTAMP)),
('ORD-3-1003', '01ab23cd45ef67890123456789abcdef03', 3, NULL, 35980, 'APROBADO', '1892', '4905', true, DATEADD('DAY', -2, CURRENT_TIMESTAMP), DATEADD('DAY', -2, CURRENT_TIMESTAMP)),
('ORD-4-1004', '01ab23cd45ef67890123456789abcdef04', 4, NULL, 14990, 'APROBADO', '2044', '0017', true, DATEADD('DAY', -1, CURRENT_TIMESTAMP), DATEADD('DAY', -1, CURRENT_TIMESTAMP)),
('COT-2-1005', '01ab23cd45ef67890123456789abcdef05', NULL, 2, 17980, 'APROBADO', '2310', '4905', true, DATEADD('DAY', -3, CURRENT_TIMESTAMP), DATEADD('DAY', -3, CURRENT_TIMESTAMP));

-- ==========================================
-- 9. REPORTES Y AUDITORÍA OPERATIVA DEL TALLER
-- ==========================================
INSERT INTO reportes (tipo_reporte, especialidad, descripcion, id_estado, fecha) VALUES
('Orden', 'Nuevo', 'Se registró la orden #1 por un total de $24990.00 - Portón Corte Láser CNC Diseño Geométrico.', 3, DATEADD('DAY', -10, CURRENT_TIMESTAMP)),
('Fabricación', 'Corte Láser', 'Corte de planchas acero negro 3mm completado en mesa CNC para Orden #1 y Orden #2.', 3, DATEADD('DAY', -7, CURRENT_TIMESTAMP)),
('Orden', 'Editar', 'Se actualizó la orden #1 al estado ENTREGADO tras recepción conforme en Las Condes.', 3, DATEADD('DAY', -5, CURRENT_TIMESTAMP)),
('Cotización', 'Nuevo', 'Nueva solicitud de cotización #3 de Constructora Los Robles Ltda. (12m Reja Perimetral CNC).', 1, DATEADD('DAY', -1, CURRENT_TIMESTAMP)),
('Control Calidad', 'Soldadura MIG', 'Inspección de cordones de soldadura y pintura electrostática aprobada para Orden #4.', 2, DATEADD('HOUR', -6, CURRENT_TIMESTAMP));