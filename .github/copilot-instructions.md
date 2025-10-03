## Instrucciones rápidas para agentes AI — repo "en-camino"

Este archivo documenta lo imprescindible para que un agente sea productivo en este repositorio.

- Arquitectura general
  - Monorepo ligero con frontend (Ionic React / Vite) y backend (Node.js + TypeScript + Express + Socket.IO).
  - Backend expone API REST bajo `/api/*` y usa Socket.IO para notificaciones en tiempo real.

- Estructura y archivos clave
  - `backend/src/index.ts` — arranque del servidor, conexión a MongoDB y creación de `io`.
  - `backend/src/routes/routeRoutes.ts` — rutas públicas para Routes/Requests.
  - `backend/src/controllers/routeController.ts` — controladores del layer HTTP (errores simples, status 500 por excepción).
  - `backend/src/services/routeService.ts` — lógica de negocio (accede a modelos y emite eventos Socket.IO).
  - `backend/src/models/{User,Route,Request}.ts` — esquemas Mongoose y shape de datos.

- Convenciones importantes (detalladas y reproducibles)
  - Patrón: controladores delgados -> servicios con lógica. Los servicios reciben `app` cuando necesitan acceso a `io`.
  - `io` se adjunta a `app.locals.io` en `index.ts`. Servicios usan `const io = (app as any).locals.io`.
  - Socket rooms:
    - Drivers: `driver:{driverId}` (nuevo request se emite a `driver:${route.driverId}`).
    - Passengers: `passenger:{passengerId}` (al aceptar una request se emite a `passenger:${passengerId}`).

- Modelos y shapes relevantes (resumido)
  - Route: { driverId, name, description?, stops: [{name, coords:{lat,lng}, order, enabled}], active }
  - Request: { passengerId, stopId, routeId, status: 'requested'|'accepted'|'picked'|'cancelled', acceptedBy? }
  - User: { role: 'driver'|'passenger', name, phone?, email? }

- Comandos para desarrollo (PowerShell)
  - Backend: 
    ```powershell
    cd backend; npm install; npm run dev
    ```
  - Frontend (Ionic/Vite):
    ```powershell
    cd frontend; npm install; npm run dev
    ```
  - Nota: el `package.json` raíz actualmente usa `cd client` en scripts; en este repo la carpeta es `frontend` — corregir `package.json` raíz o renombrar carpeta.

- Endpoints útiles y ejemplos JSON
  - Crear route: POST /api/routes  -> body: Route (driverId, name, stops...)
  - Obtener paradas: GET /api/routes/:routeId/stops
  - Crear request (pasajero): POST /api/routes/:routeId/requests  -> body: { passengerId, stopId }
  - Aceptar request (chofer): POST /api/routes/:routeId/requests/:reqId/accept -> body: { driverId }

- Observaciones sobre despliegue / historial de implementación
  - No hay workflows de GitHub Actions, ni archivos de despliegue (Dockerfile, Procfile, vercel/netlify config) en el repo. No es posible recuperar historial de despliegues desde aquí.
  - Para recuperar historial: revisar proveedor de hosting (Heroku/Azure/Vercel) o el remoto Git (tags/releases) fuera del repo.

- Puntos de mejora y checklist para agentes
  - Corregir inconsistencia del script raíz (usar `frontend` en lugar de `client`).
  - Añadir CI workflow que registre despliegues (ej. GitHub Actions build + deploy) si se requiere auditoría histórica.
  - Añadir tests backend (jest + supertest) y scripts en `backend/package.json` si se desea CI.

Si quieres que redacte la corrección del `package.json` raíz, un workflow de GitHub Actions mínimo, o un README de despliegue con pasos para revisar el proveedor de hosting, dime cuál quieres que genere primero.
