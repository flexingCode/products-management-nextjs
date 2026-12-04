# Uso de IA — esqueleto

Cursor (agente en la nube, modelo Grok 4.7) armó este esqueleto. No implementó historias de usuario.

## Qué se aceptó

- La estructura pedida: `fe/`, `be/`, `data/`, `ia/`, `.cursor/skills/` y los `.gitignore`.
- `create-next-app` con TypeScript, Tailwind, App Router, carpeta `src/`, ESLint y npm.
- El CLI de NestJS como proyecto TypeScript, y después las carpetas de arquitectura limpia.
- `docker-compose.yml` y `data/productos.csv` copiados sin editarlos.
- La plantilla de Next.js 16.5 dejó `cacheComponents` y `partialPrefetching` en `fe/next.config.ts`. Se conservaron: la página de inicio sigue siendo un Server Component y `npm run build` termina bien.

## Qué se cambió

- El backend generado se repartió en `domain/`, `application/`, `infrastructure/` y `presentation/`. `main.ts` solo arranca el proceso y lee `PORT`.
- El caso de uso no importa Nest. El módulo lo registra con `useFactory`.
- `GET /` devuelve `{ "message": "API is up" }`. Se actualizaron las pruebas que el CLI generó para “Hello World”, porque apuntaban a archivos borrados.
- El script `dev` del frontend usa el puerto 3001. También `start`, para que el modo producción no choque con la API en el 3000.
- Se quitó la página de demostración de Next.js, los SVG de marketing y la fuente Geist (se descarga de Google al compilar).
- Los `.gitignore` de la plantilla de Next ignoran `.env*`. Se reemplazaron por la lista pedida, así `.env` sí entra al repositorio.
- `nest new --skip-git` no creó `be/.gitignore`. Se escribió con las mismas reglas que la raíz.
- El PDF de la prueba sugiere Conventional Commits. Estas instrucciones piden `chore - …` en español. Se usó ese formato.
- Se agregó `PORT=3000` al `.env`. La lista de variables del encargo no lo traía, y la API lo necesita para arrancar sin configuración extra.
- Hizo falta un commit vacío `chore - inicia el repositorio` en `main` para poder mezclar la rama con `--no-ff`.

## Qué se descartó y por qué

- Historias de usuario, autenticación, CRUD de productos, carga del CSV, ORM y un endpoint `/health`: este paso es solo el esqueleto.
- Pages Router, CSS modules y styled-components: no son el estándar del proyecto.
- Un repositorio git dentro de `fe/` o `be/`: el historial es uno solo, en la raíz.
- Subir la rama o agregar un remoto: las instrucciones lo prohíben.
- `AGENTS.md` de create-next-app: las reglas de este repo viven en `.cursor/skills/`.
