# Uso de IA

Cursor (agente en la nube, modelo Grok 4.7) armó el esqueleto y, después, la carga inicial (HU-01).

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

## HU-01 — carga inicial

### Qué se aceptó

- El modelo pedido: categorías, subcategorías, productos y usuarios, con TypeORM solo en `infrastructure`.
- Upsert por id. El UPC no es único. Los ids 9 y 101 se conservan.
- Contraseñas en texto plano y los dos usuarios del enunciado.
- Comando `npm run load`, sin `POST /load`.
- La rama `feature/carga-inicial` no se mezcló a `main`: en esta máquina no hay Docker, y la prueba contra PostgreSQL era la condición para el merge.

### Qué se cambió

- El CSV trae más suciedad que el id 2 y el UPC repetido. Para no perder ids y aun así usar `bigint` y `timestamptz`, el lector normaliza antes de llegar al dominio. El detalle está en los supuestos del README.
- El id 50 también está repetido, con dos productos distintos. Gana la última fila, por la misma regla de upsert.
- `date_added` admite NULL solo para el 30 de febrero del id 115.

### Qué se descartó y por qué

- Un índice único en `upc_code`: borraría una fila oficial.
- Hashear las contraseñas: el enunciado pide leerlas en la base.
- Omitir filas sucias o inventar el 2 de marzo para el 30 de febrero.
- CRUD, login, pantallas y endpoints de productos: no son esta historia.
- Dar por buena una prueba SQL que no se ejecutó. No hay `docker` ni socket de Docker. La carga quedó cubierta por pruebas en memoria (6 categorías, 19 subcategorías, 118 productos, y la segunda pasada no crece), no contra Postgres.
