# Prompt de proyecto: "En Camino" - App de recogida de pasajeros para choferes de bus

Resumen breve

Una aplicación móvil (Ionic React - última versión) para que un chofer de bus gestione y realice recogidas de pasajeros en paradas previamente geolocalizadas por él. Los pasajeros sólo pueden anunciar su posición en las paradas que el chofer ha habilitado. Cuando un pasajero solicita recogida en una parada habilitada, el chofer recibe una notificación que le permite agregar al pasajero al recorrido. El chofer tiene una vista de mapa (driving) con la ruta y la ubicación del bus en tiempo real (estilo UBER). Los pasajeros ven las paradas habilitadas y la posición del bus.

Tecnologías recomendadas

- Frontend: Ionic React (crear con `ionic start` - usar plantilla React + Capacitor), Axios para llamadas REST.
- Backend: Node.js + TypeScript, Express (REST API).
- Base de datos: MongoDB (Mongoose).
 - Notificaciones: sistema en tiempo real basado en WebSockets (Socket.IO) para notificaciones/solicitudes instantáneas entre pasajeros y choferes; se puede añadir notificaciones nativas como fallback.
 - Geolocalización y mapas: Google Maps SDK (Maps JavaScript SDK para web/Capacitor) y Google Directions API para rutas y navegación/driving. Google Maps se usará como proveedor principal.

Paleta y estilos

Colores pasteles con foco en tonos:
- Verde pastel (primario para acciones positivas y confirmaciones).
- Café suave (elementos secundarios, botones discretos, textos importantes).
- Beige (fondos, tarjetas, map overlays sutiles).
Tipografía: Sans-serif legible. UI: contraste suave, accesibilidad en botones y tamaños táctiles.

Estructura de negocio (propuesta)

- Producto: App B2C/B2B para rutas fijas de buses comunitarios / shuttles.
- Clientes principales: Empresas de transporte local, sindicatos de choferes, municipios pequeños, servicios de transporte compartido rural.
- Fuentes de ingreso:
  - Suscripción mensual a la plataforma (empresas/choferes) con capa gratuita limitada.
  - Por trayecto o por número de pasajeros registrados (modelo SaaS).
  - Integraciones pagadas (mapas premium, reportes avanzados).
- Métricas clave: pasajeros activos por ruta, tasa de aceptación de recogidas, puntualidad, tiempo hasta recogida.

Actores y roles

- Chofer (usuario principal): crea rutas, geolocaliza paradas, habilita/deshabilita paradas, recibe notificaciones de solicitudes, confirma recogidas, visualiza mapa y ubicación del bus.
- Pasajero: ve paradas habilitadas, pide recogida en una parada, recibe confirmación de que fue agregado al recorrido.
- Administrador (opcional): supervisa rutas, gestiona choferes y reportes.

Contrato mínimo (inputs/outputs)

- Inputs: coordenadas GPS (lat,long) para paradas y ubicación del bus, identidad básica (usuarioId, nombre), token de notificaciones.
- Outputs: lista de paradas por ruta, confirmaciones de recogida, notificaciones push para chofer.
- Errores: parada no válida, pasajero fuera de parada habilitada, token de push inválido, permisos de localización denegados.

Análisis básico del proyecto

Objetivo: construir una MVP que permita a un chofer crear una ruta (lista de paradas geolocalizadas), habilitar la ruta en su app, y recibir solicitudes de pasajeros desde la app cliente que correspondan sólo a paradas habilitadas.

Requisitos funcionales (MVP)

1. Registro/Autenticación básica para chofer y pasajeros (puede ser JWT simple con email/phone).
2. Chofer: crear/editar/eliminar rutas; geolocalizar paradas (punto por punto sobre el mapa); activar/desactivar paradas.
3. Chofer: ver mapa en tiempo real con: ruta, paradas habilitadas y posición del bus (actualizada por GPS del dispositivo del chofer).
4. Pasajero: ver paradas habilitadas en el mapa y solicitar recogida sólo en una parada habilitada.
5. Notificaciones en tiempo real al chofer cuando un pasajero solicita recogida (Socket.IO); el chofer puede aceptar/añadir al recorrido.
6. Seguimiento básico de estado: solicitado -> confirmado -> recogido.
7. Endpoints REST para todas las funcionalidades y conexión segura.

Requisitos no funcionales

- Latencia: actualizaciones de posición cada 2-5 segundos (configurable).
- Escalabilidad: diseño con separación frontend/backend, base de datos MongoDB.
- Seguridad: HTTPS, tokens JWT, validación de entradas, límites de uso de endpoints.

Modelos de datos (sugeridos - MongoDB)

- User (chofer o pasajero)
  - _id, role ("driver"|"passenger"), name, phone, email, passwordHash, pushToken, createdAt

- Route
  - _id, driverId, name, description, stops: [Stop], active (boolean), createdAt

- Stop
  - stopId, name, coords: { lat, lng }, order (index), enabled (boolean)

- Request (solicitud de recogida)
  - _id, passengerId, stopId, routeId, status ("requested"|"accepted"|"picked"|"cancelled"), createdAt, acceptedBy (driverId)

- BusLocation (opcional, o bien cache en memoria con Redis)
  - driverId, coords, heading, speed, updatedAt

Endpoints REST propuestos (resumen)

- POST /auth/register, POST /auth/login
- GET /drivers/:id/routes, POST /drivers/:id/routes
- PUT /routes/:routeId/stops (crear/actualizar paradas)
- GET /routes/:routeId/stops
- POST /routes/:routeId/requests (pasajero solicita recogida)
- GET /drivers/:id/requests (ver solicitudes)
- POST /drivers/:id/requests/:reqId/accept
- POST /drivers/:id/location (actualiza ubicación del bus)

Arquitectura propuesta (actualizada para WebSockets)

- Cliente móvil (Ionic React): UI + map view (Google Maps), envío de ubicación (chofer) por REST o Socket.IO, peticiones REST a backend, y conexión Socket.IO para recibir/emitir eventos en tiempo real.
- Backend (Node.js + TypeScript + Express): API REST, autenticación JWT, lógica de rutas/solicitudes, servidor Socket.IO integrado para notificaciones/solicitudes en tiempo real, persistencia en MongoDB.
- Base de datos (MongoDB Atlas o self-host): colecciones Users, Routes, Requests.
- Redis (opcional): cache de ubicación en memoria y coordinación de sockets en clusters (Socket.IO adapter redis) para escalado.
- Comunicación en tiempo real: Socket.IO (server + client) como canal principal de notificaciones; REST para operaciones CRUD y persistencia.

Flujo en tiempo real (Socket.IO) y aceptación (simplificado)

1. Chofer define paradas y activa la ruta.
2. Pasajero abre la app, ve paradas y pulsa "Solicitar" en una parada habilitada.
3. Frontend crea una Request via POST /routes/:routeId/requests (persistencia) y/o emite un evento WebSocket "request:create" con los datos.
4. Backend valida que la parada está habilitada y almacena la request con estado "requested".
5. Backend emite un evento Socket.IO al namespace/room del chofer (por ejemplo room:driver:{driverId}) con la nueva solicitud.
6. El chofer recibe la notificación instantánea en la app (evento Socket.IO) y puede aceptar desde la UI (emite "request:accept" o llama al endpoint POST /drivers/:id/requests/:reqId/accept).
7. Backend actualiza el estado a "accepted" y emite eventos a las partes interesadas (chofer y pasajero) para sincronizar el estado. También se puede enviar una notificación nativa como fallback si el chofer está offline.

Estilo de la UI / UX (notas)

- MapView principal para chofer: barra superior con ruta activa, botón flotante para centrar la vista en bus, lista colapsable de paradas (habilitadas/inhabilitadas), botón para comenzar/terminar servicio.
- Pasajero: vista de mapa con pines para paradas; cada pin muestra nombre y botón "Solicitar".
- Microinteracciones suaves y uso de colores pasteles para estados: verde pastel = confirmado/activo; café = acciones secundarias; beige = fondo.

Pasos generales de implementación (alto nivel, actualizados)

1. Scaffold frontend con Ionic React:
  - Crear app: `ionic start frontend tabs --type=react` (o plantilla que prefieras).
  - Añadir Capacitor si se necesita acceso nativo (geolocalización, notificaciones nativas como fallback).
  - Instalar Axios, `@react-google-maps/api` para Google Maps, plugins de geolocalización y `socket.io-client` para tiempo real.

2. Scaffold backend con Node + TypeScript:
  - `npm init -y` + TypeScript config (`tsconfig.json`), instalar Express, Mongoose, dotenv, cors, jsonwebtoken, bcrypt, nodemon (dev).
  - Estructura de carpetas: src/controllers, src/models, src/routes, src/services, src/utils.
  - Implementar endpoints de auth, rutas, paradas, requests y ubicación.
  - Integrar Socket.IO (servidor) para eventos en tiempo real; usar Redis adapter si se requiere escalado.

3. Database:
   - Diseñar modelos Mongoose y migraciones simples.
   - Conectar a MongoDB Atlas para ambiente de pruebas.

4. Integración móvil:
   - Lógica de permisos de ubicación (chofer), envío periódico de ubicación.
   - Visualización de paradas y ubicación de bus en mapa.
   - Manejo de notificaciones entrantes para abrir detalle de solicitud.

5. QA y pruebas:
   - Unit tests backend (jest + supertest) para endpoints críticos.
   - Tests básicos de UI y flujo manual con emulador.

6. Despliegue:
   - Backend en servicio como Heroku / Fly / Azure App Service / VPS.
   - MongoDB Atlas.
   - Opcional: CI/CD con GitHub Actions.

Casos límite y riesgos

- GPS inexacto: validar distancias y permitir tolerancias (por ejemplo 30m) para aceptar que pasajero esté en la parada.
- Permisos denegados: UX para guiar a usuario a activar permisos.
 - Permisos denegados: UX para guiar a usuario a activar permisos.
 - Notificaciones fallidas: fallback a polling (el chofer puede hacer pull de solicitudes). La intención primaria es usar Socket.IO para entrega en tiempo real y sincronización inmediata.
- Seguridad: proteger endpoints y validar roles.

Tareas inmediatas para la próxima iteración (detallar implementación)

- Generar estructura del monorepo (or separate repos) y comandos exactos de scaffold.
- Crear modelos Mongoose iniciales y endpoints CRUD para Route y Stop.
- Implementar autenticación básica y pruebas unitarias.
- Crear prototipo de pantalla mapa en Ionic (mock data) y demo de solicitudes.

Comandos iniciales sugeridos (PowerShell)

```powershell
# Frontend - Ionic React
npm i -g @ionic/cli
ionic start frontend tabs --type=react
cd frontend
npm install axios @react-google-maps/api socket.io-client

# Backend - Node + TypeScript (en carpeta backend)
cd ..
mkdir backend; cd backend
npm init -y
npm install express mongoose dotenv cors bcrypt jsonwebtoken socket.io
npm install -D typescript ts-node-dev @types/express @types/node @types/jsonwebtoken jest ts-jest @types/jest supertest @types/supertest @types/socket.io
npx tsc --init
```

Notas y supuestos

- Asumo que el proyecto debe iniciar como dos carpetas separadas (`frontend` y `backend`). También propongo un `package.json` raíz (monorepo ligero) que use `concurrently` para arrancar ambos en desarrollo.
- Notificaciones en tiempo real están basadas en Socket.IO (WebSockets) — se puede añadir notificación nativa como fallback si la app está en background o el dispositivo está offline.
- Google Maps será el proveedor de mapas y rutas (Directions API) en esta versión.

## Estructura de carpetas propuesta

Diagrama ASCII sugerido para el repo "en-camino":

```
en-camino/                  # raíz del repo
├─ package.json              # (opcional) scripts raíz y devDependencies como concurrently
├─ PROMPT.md                 # este archivo
├─ README.md                 # instrucciones del proyecto
├─ frontend/                 # Ionic React app
│  ├─ package.json
│  ├─ ionic.config.json
│  ├─ src/
│  │  ├─ index.tsx
│  │  ├─ App.tsx
│  │  ├─ pages/
│  │  │  ├─ DriverMap.tsx
│  │  │  ├─ PassengerMap.tsx
│  │  │  └─ AuthPages.tsx
│  │  ├─ components/
│  │  │  ├─ StopList.tsx
│  │  │  └─ BusMarker.tsx
│  │  ├─ services/
│  │  │  ├─ api.ts        # axios instance
│  │  │  └─ socket.ts     # socket.io-client wrapper
│  │  └─ styles/
│  └─ public/
│
├─ backend/                  # Node + TypeScript API
│  ├─ package.json
│  ├─ tsconfig.json
│  ├─ src/
│  │  ├─ index.ts           # arranque de express + socket.io
│  │  ├─ controllers/
│  │  ├─ models/
│  │  ├─ routes/
│  │  ├─ services/
│  │  └─ utils/
│  └─ tests/
└─ .gitignore
```

### Ejemplo `package.json` raíz (arranque con concurrently)

Ejemplo mínimo para arrancar frontend y backend con un solo comando en desarrollo:

```json
{
  "name": "en-camino",
  "private": true,
  "scripts": {
    "start": "concurrently \"npm:dev:frontend\" \"npm:dev:backend\"",
    "dev:frontend": "cd frontend && npm run start",
    "dev:backend": "cd backend && npm run dev"
  },
  "devDependencies": {
    "concurrently": "^7.6.0"
  }
}
```

Siguientes pasos que puedo hacer ahora

- Generar el scaffold inicial (comandos y estructura de carpetas) y crear el boilerplate del backend en TypeScript con los modelos y endpoints básicos.
- Crear las pantallas iniciales en Ionic con mapas y mock data (prototipo interactivo).

Si quieres que continúe, dime si prefieres: (A) que genere el scaffold completo y código inicial en el repo, (B) que genere solo el backend inicial con modelos y endpoints, o (C) que genere solo el frontend Ionic con pantallas y mock data. También dime si prefieres Mapbox o Google Maps y si quieres dividir en monorepo o dos repos separados.

---

Fecha de creación del prompt: 2025-10-02
