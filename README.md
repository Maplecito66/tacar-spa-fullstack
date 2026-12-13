# Manual de Usuario & Guía del Sistema — TACAR SpA

**Versión del Documento:** 1.0  
**Fecha de Creación:** 13/12/2026  

---

## 1. Introducción

### Propósito del documento
Este manual de usuario ofrece una guía práctica y organizada para operar, navegar y administrar la plataforma web full-stack **TACAR SpA** (enfocada en servicios de herrería, estructuras metálicas, corte láser, mobiliario y proyectos a medida). Está dirigido tanto a clientes finales como al equipo administrativo encargado de gestionar cotizaciones, servicios, categorías, órdenes, usuarios, auditoría y reportes.

### Descripción del sistema
El proyecto **TACAR SpA** es una aplicación full-stack dividida en dos módulos principales dentro del repositorio (`backend/` y `frontend/`):
- **Frontend (`frontend/`):** Construido con **React 19** y **Vite 8**, estilizado con **Bootstrap 5 / React-Bootstrap** y CSS modular. Las peticiones HTTP pasan por **`apiFetch`** (`VITE_API_URL` o `http://localhost:8080/api`), que añade `Content-Type: application/json` (salvo en envíos `FormData`) e inyecta `Authorization: Bearer <token>` desde `localStorage`. Si recibe `401 Unauthorized` en rutas distintas al login tradicional o Google, limpia `token` y `usuarioActivo` en `localStorage`. Incluye generación de comprobante/boleta en PDF (`jspdf`) y pruebas automatizadas con **Vitest** y **React Testing Library**.
- **Backend (`backend/`):** Desarrollado en **Java y Spring Boot** (`tacar-backend`), expuesto por defecto en `http://localhost:8080` (`${PORT:8080}`). Implementa autenticación sin estado (**STATELESS**) con **JWT**, inicio de sesión con **Google OAuth 2.0**, integración con **Transbank Webpay Plus** (ambiente de integración configurado en `application.properties`), envío de correos **SMTP** y documentación interactiva en **Swagger / OpenAPI**.
- **Base de Datos:** Base de datos en memoria **H2 en modo compatibilidad MySQL** (`jdbc:h2:mem:tacardb;MODE=MySQL;DB_CLOSE_DELAY=-1`) con `ddl-auto=create-drop`, inicialización automática desde `classpath:data.sql` y consola web habilitada en `/h2-console`.

### Cómo usar este manual
- Si vas a levantar el entorno local o correr pruebas, revisa las secciones **2. Requisitos del Sistema**, **3. Instalación y Configuración** y **7. Pruebas Automatizadas**.
- Para usar la tienda, solicitar cotizaciones o comprar, consulta **4. Comenzando** y **5. Uso del Software**.
- Para tareas de gestión interna y seguridad, revisa el **Panel de Administración** y la **Sección 8. Seguridad y Control de Acceso**.

---

## 2. Requisitos del Sistema

### Hardware necesario
- **Clientes / Usuarios finales:**
  - Procesador: Dual Core 1.5 GHz o superior.
  - Memoria RAM: 2 GB o superior.
  - Dispositivo: Escritorio, laptop, tablet o smartphone.
  - Conexión a Internet estable.
- **Entorno de desarrollo local:**
  - Procesador: Quad-Core 2.0 GHz o superior.
  - Memoria RAM: 4 GB mínimo (8 GB recomendado).
  - Almacenamiento disponible: al menos 1 GB libre para dependencias de Maven y Node.js.

### Software necesario
- **Navegador web:** Google Chrome, Mozilla Firefox, Microsoft Edge o Safari actualizados.
- **Backend (Spring Boot):**
  - **Java (JDK):** Versión 17 o superior.
  - **Maven:** Versión 3.8 o superior (o el wrapper incluido `./mvnw` / `mvnw.cmd`).
- **Frontend (React + Vite):**
  - **Node.js:** Versión 20.19+ o 22.12+ (compatible con Vite 8 y Vitest 5).
  - **npm:** Incluido con Node.js.
- **Control de versiones:** **Git**.

---

## 3. Instalación y Configuración

### Paso 1: Configurar y encender el Backend (Spring Boot)
1. Abre una terminal en la carpeta `backend/` del repositorio:
   ```bash
   cd backend
   ```
2. Revisa o ajusta las variables en `src/main/resources/application.properties` si necesitas cambiar puerto (`PORT`), secreto JWT (`JWT_SECRET`), Google Client ID (`GOOGLE_CLIENT_ID`), credenciales de correo (`MAIL_USERNAME`, `MAIL_PASSWORD`, `ADMIN_EMAIL`), ruta de adjuntos (`TACAR_UPLOAD_DIR`) o `FRONTEND_URL`.
3. Ejecuta la aplicación Spring Boot:
   ```bash
   ./mvnw spring-boot:run
   ```
   *(En Windows PowerShell / CMD puedes usar `.\mvnw.cmd spring-boot:run`).*

Una vez iniciado, el backend queda disponible en:
- **API REST:** `http://localhost:8080/api`
- **Consola H2:** `http://localhost:8080/h2-console` (`jdbc:h2:mem:tacardb;MODE=MySQL;DB_CLOSE_DELAY=-1`, usuario `sa`, contraseña vacía)
- **Swagger UI:** `http://localhost:8080/swagger-ui/index.html`

### Paso 2: Instalar y encender el Frontend (React + Vite)
1. En otra terminal, entra a la carpeta `frontend/`:
   ```bash
   cd frontend
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. *(Opcional)* Si deseas apuntar el frontend a una URL de API distinta a `http://localhost:8080/api`, define `VITE_API_URL` en un archivo `.env` dentro de `frontend/`.
4. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   El frontend quedará disponible en `http://localhost:5173`.

### Verificación inicial
Mantén ambos servicios ejecutándose en paralelo:
- Backend en `http://localhost:8080`
- Frontend en `http://localhost:5173`

---

## 4. Comenzando

### Crear una cuenta e iniciar sesión

#### Registro de cuenta
1. Dirígete a **Registro** (`/registro`).
2. Completa los campos del formulario (nombre, correo electrónico, contraseña, dirección, región, comuna y teléfono).
3. Al enviar el formulario, el frontend envía `POST /api/usuarios` y, si el registro es exitoso, inicia sesión automáticamente (`POST /api/usuarios/login`).
   - *Regla de rol en registro:* En el frontend, los correos terminados en `@estructurastacar.cl` o iguales a `gestiondigital.tacar@gmail.com` se marcan con `esadmin: true`; en el backend (`UsuarioController`), los correos terminados en `@profesor.duoc.cl` también reciben `esadmin = true` al crear el usuario.

#### Inicio de sesión
1. Entra a **Login** (`/login`).
2. Puedes autenticarte con:
   - **Correo y contraseña:** Envía credenciales a `POST /api/usuarios/login`, recibe el token **JWT** y los datos del usuario, y los guarda en `localStorage` (`token` y `usuarioActivo`).
   - **Google:** Envía la credencial de Google a `POST /api/auth/google`, verifica el token en el backend y devuelve el **JWT** y el usuario autenticado.
3. Si tu cuenta tiene privilegios de administrador, podrás acceder a la sección administrativa en `/admin`.

---

## 5. Uso del Software

### Flujos para clientes

#### 1. Explorar inicio, catálogo, detalle de servicio y blog
- **Inicio (`/`)**: Presenta la propuesta de valor, servicio destacado y líneas de taller cargadas desde el backend.
- **Catálogo (`/catalogo`)** y **Detalle de Servicio (`/catalogo/:id`)**: Permiten consultar servicios disponibles, filtrar por categoría y revisar especificaciones, precio base o modalidad cotizable.
- **Nosotros (`/nosotros`)**, **Blog (`/blog`)**, **Detalle de Blog (`/blog/:slug`)** y **Contacto (`/contacto`)**: Muestran información institucional, artículos técnicos y canales de contacto.

#### 2. Solicitar cotizaciones
- **Cotizador (`/cotizador`)**: Permite configurar proyectos personalizados (tipo de proyecto, medidas, comuna, dirección de obra, detalle y, cuando corresponda, adjuntos de referencia).
- El backend soporta solicitudes públicas (`POST /api/cotizaciones/publica` y `POST /api/cotizaciones/publica/adjuntos` con `multipart/form-data`) así como solicitudes vinculadas a un usuario autenticado (`/api/cotizaciones/usuario/**`), programando notificación por correo cuando el servicio de correo está activo.

#### 3. Carrito, compra y retorno de Webpay Plus
1. **Carrito (`/carrito`)**: Requiere sesión iniciada para sincronizar los ítems con `/api/carrito` (`CartContext`). Permite ajustar cantidades, eliminar productos o vaciar el carrito.
2. **Comprar (`/comprar`)**: Completa los datos de entrega (dirección, comuna, teléfono, notas) y genera la orden en `/api/ordenes` para iniciar el flujo de pago con **Webpay Plus** (`/api/webpay/**`).
3. **Retorno Webpay (`/retorno-webpay`)**: Recibe el retorno desde Transbank (`token_ws` o `TBK_TOKEN`), confirma la transacción en `POST /api/webpay/confirmar` y, si corresponde, limpia el carrito y permite descargar el comprobante en PDF (`generarBoletaPdf.js`).

### Panel de Administración (`/admin`)
Protegido por `RutaAdministrador` en el frontend y por validación de autoridad `ADMIN` / `ROLE_ADMIN` en Spring Security:
- **Dashboard (`/admin`)**: Vista general de gestión del sistema.
- **Cotizaciones (`/admin/cotizaciones`)**: Revisión de cotizaciones, consulta/descarga de adjuntos (`/api/cotizaciones/{id}/adjuntos`) y asignación de presupuesto, respuesta y estado (`PUT /api/cotizaciones/{id}/tasar`).
- **Órdenes (`/admin/ordenes`)**: Seguimiento de órdenes, actualización de estados y gestión de pedidos (`/api/ordenes/**`).
- **Servicios (`/admin/servicios`)** y **Categorías (`/admin/categorias`)**: Creación, edición y eliminación de servicios y categorías del catálogo.
- **Usuarios (`/admin/usuarios`)**: Consulta, actualización y eliminación de cuentas de usuario.
- **Reportes (`/admin/reportes`)** y **Auditoría** (disponible en el panel administrativo): Consulta de registros, reportes y auditoría del sistema.
- **Perfil Admin (`/admin/perfil`)**: Gestión de la cuenta administrativa activa.

---

## 6. Navegación por el Software

- **Layout Cliente (`/`):** Incluye encabezado de navegación, contenido principal de cada ruta hija y pie de página.
- **Rutas Cliente disponibles:** `/`, `/catalogo`, `/catalogo/:id`, `/cotizador`, `/nosotros`, `/blog`, `/blog/:slug`, `/contacto`, `/carrito`, `/comprar`, `/retorno-webpay`, `/login`, `/registro`.
- **Rutas Administrativas disponibles:** `/admin`, `/admin/cotizaciones`, `/admin/ordenes`, `/admin/servicios`, `/admin/categorias`, `/admin/usuarios`, `/admin/reportes`, `/admin/perfil`.
- Cualquier ruta no reconocida redirige a `/admin` (si estás dentro de `/admin/*`) o a `/` en el resto de la aplicación.

---

## 7. Pruebas Automatizadas

El frontend cuenta con pruebas configuradas en **Vitest** (`frontend/vite.config.js` y `frontend/src/test/setupTests.js`):
- **Pruebas unitarias de páginas cliente (`frontend/src/test/cliente/*.test.jsx`):** Cubren `Inicio`, `Nosotros`, `Catalogo`, `DetalleServicio`, `CotizadorRapido`, `Carrito`, `Comprar`, `RetornoWebpay`, `Login`, `Registro`, `Contacto`, `Blogs` y `DetalleBlog`.
- **Pruebas de integración de backend (`frontend/src/test/cliente/BackendIntegration.test.js`):** Verifican endpoints reales contra el backend en ejecución.

Para ejecutar las pruebas desde `frontend/`:
```bash
npx vitest run
```
*(O `npm test` para ejecutar en modo interactivo/observador).*

---

## 8. Seguridad y Control de Acceso (Spring Security + JWT)

El backend utiliza `SessionCreationPolicy.STATELESS`, contraseñas codificadas con **BCrypt** (`BCryptPasswordEncoder`) y autenticación mediante **JWT** (`JwtUtils` + `JwtAuthFilter`):
- **`JwtUtils`:** Firma y valida tokens con HMAC-SHA256 usando `JWT_SECRET`, guardando el correo en el `subject`, el `rol` (`ADMIN` o `CLIENTE`) en los claims y una expiración de 24 horas (`86400000` ms).
- **`JwtAuthFilter`:** Lee el encabezado `Authorization: Bearer <token>` en cada petición, valida el token y registra en el `SecurityContextHolder` las autoridades sin prefijo y con prefijo `ROLE_` (por ejemplo, `ADMIN` y `ROLE_ADMIN`).
- **`SecurityConfig`:** Configura CORS para `http://localhost:5173` y `FRONTEND_URL`, deshabilita CSRF (por uso de JWT stateless) y deshabilita `frameOptions` para permitir `/h2-console`.

### Matriz de Permisos por Rol

| Nivel de Acceso | Rutas / Endpoints Permitidos |
| :--- | :--- |
| **Público (`permitAll`)** | `OPTIONS /**`, `/error`, `/h2-console/**`, `/swagger-ui/**`, `/v3/api-docs/**`, `/api/auth/**`, `POST /api/usuarios/login`, `POST /api/usuarios`, `GET /api/servicios/**`, `GET /api/categorias/**`, `GET /api/regiones/**`, `GET /api/comunas/**`, `POST /api/cotizaciones/publica`, `POST /api/cotizaciones/publica/adjuntos` y `/api/webpay/confirmar`. |
| **Cliente y Admin (`CLIENTE`, `ADMIN`)** | `/api/carrito` y `/api/carrito/**`, `/api/cotizaciones/usuario/**`, `/api/webpay/**`, `POST /api/ordenes/**`, `POST /api/detalle-ordenes/**`, `GET /api/ordenes/usuario/**` y `POST /api/reportes/**`. |
| **Solo Administrador (`ADMIN`)** | `/api/admin/**`, `GET /api/usuarios` y `/api/usuarios/**`, `PUT` y `DELETE /api/usuarios/**`, `POST` / `PUT` / `DELETE` en `/api/servicios/**` y `/api/categorias/**`, gestión de `/api/cotizaciones/**`, `/api/ordenes/**`, `/api/detalle-ordenes/**` y `/api/reportes/**`. |
