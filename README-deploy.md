# Recuperar historial de despliegues — guía rápida

Este documento contiene pasos prácticos para intentar recuperar historial de despliegues o, si no es posible, dejar un rastro reproducible de futuras ejecuciones.

1) Estado actual del repo
  - En este repositorio no hay workflows de despliegue previos ni archivos Docker/Procfile (se agregó un workflow CI que sube artifacts).
  - Cambios locales frecuentes: `package.json` raíz y un workflow en `.github/workflows/ci.yml` (build + artifacts).

2) Revisar el origen del repositorio (remote)
  - Mostrar remotos:
    ```powershell
    git remote -v
    ```
  - Si el remoto apunta a GitHub, ir a la página del repo -> Actions -> Runs para ver ejecuciones históricas, logs y artefactos.

3) Buscar tags o releases en el remoto
  - Localmente:
    ```powershell
    git fetch --tags
    git tag --list
    git log --oneline --decorate --graph --all | head -n 50
    ```
  - Si el repo tiene releases en GitHub, verlos en: https://github.com/<owner>/<repo>/releases

4) Proveedores comunes (si se usaron)
  - Heroku (si el app fue deployado allí):
    ```powershell
    heroku apps --json
    heroku releases -a <app-name>
    heroku logs --tail -a <app-name>
    ```
  - Vercel:
    - Revisa https://vercel.com/<org>/projects para el proyecto; allí hay historial de despliegues.
    - Con CLI: `vercel projects ls` y `vercel inspect <deployment-id>` (requiere auth).
  - Azure App Service:
    ```powershell
    az webapp deployment list --name <app-name> --resource-group <rg>
    az webapp log tail --name <app-name> --resource-group <rg>
    ```

5) Si necesitas un historial dentro del repo (opcional)
  - El workflow añadido a `.github/workflows/ci.yml` sube los `dist` de frontend/backend y un pequeño log con metadata (`deploy-logs/<sha>.txt`) como artifact. Para conservar un historial en el repo, podemos generar un archivo `DEPLOY_HISTORY.md` y actualizarlo en cada merge hacia `main` con la info de la ejecución.

6) Cómo descargar artifacts de una ejecución de GitHub Actions
  - En la UI de Actions, abrir la ejecución y descargar los artifacts (backend-dist-<sha>, frontend-dist-<sha>, deploy-logs-<sha>).
  - Con `gh` (GitHub CLI):
    ```bash
    gh run download <run-id> --dir artifacts
    ```

7) Siguientes pasos recomendados (priorizados)
  - (1) Push de los cambios actuales (workflow + corrección package.json) a una rama en remoto para disparar el workflow y generar artifacts.
  - (2) Revisar Actions run y descargar artifacts si existen — esto dará un rastro verificable del build.
  - (3) Si el despliegue activo fue con un proveedor (Heroku/Vercel/Azure), pedir acceso a la cuenta o credenciales de ese proveedor y ejecutar los comandos de la sección 4.
  - (4) Opcional: agregar un job de `deploy` al workflow que, tras aprobar manualmente, actualice `DEPLOY_HISTORY.md` en la rama `main` con la metadata del despliegue.

Si quieres que empiece por el Paso (1) hago el commit (ya hice los cambios locales) y te explico cómo hacer el push, o si prefieres puedo intentar crear el commit y push desde aquí (requiere autorización/credenciales del entorno). ¿Cómo prefieres proceder?
