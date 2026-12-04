# Uso de IA

Cursor (agente en la nube, modelo Grok 4.7) armó el esqueleto, la carga inicial (HU-01), el CRUD de productos (HU-02), el login JWT (HU-03), la consulta del manager (HU-04), las pruebas de negocio (HU-E1) y la salud de la API (HU-E2).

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
- Dar por buena una prueba SQL que no se ejecutó. En ese momento no había `docker` ni socket de Docker. La carga quedó cubierta por pruebas en memoria (6 categorías, 19 subcategorías, 118 productos, y la segunda pasada no crece), no contra Postgres.

Esa prueba contra Postgres se hizo después, sin cambiar las reglas del CSV. La rama se mezcló en `c8f9eba`.

## HU-02 — CRUD de productos

### Qué se aceptó

- API en el puerto 3000 y pantallas en el 3001, sin login ni `Authorization`.
- `token` en el body de crear, editar y borrar. También `?token=` en el borrado. No se valida.
- En el front el valor fijo es `dev-token`. No se guarda como sesión.
- Unicidad del UPC solo al crear y al cambiar el código. Los ids 9 y 101 siguen compartiendo `731135748917`.
- La subcategoría tiene que pertenecer a la categoría. Al cambiar la categoría en el formulario se limpia la subcategoría (HU-E3 queda cubierto aquí).
- Fechas tal como vienen, en UTC ISO 8601. Un error no previsto responde con el mensaje y la pila.
- Páginas de servidor para el marco de cada ruta. El listado, el formulario y el detalle son cliente porque tienen estado y eventos. No se usó Zustand: el listado vive en el hook de la ruta.

### Qué se cambió

- El listado incluye `id`. Sin eso el front no puede abrir el detalle. El CSV no trae nombres de categoría, así que se muestran los códigos.
- El id de un alta es `MAX(id) + 1`. El encargo no decía quién lo asigna.
- `upc_code` sigue en `bigint`. Doce dígitos se exigen en el alta y en la edición, y se guarda el entero sin ceros a la izquierda. Por eso `010433218194` choca con los ids 102 y 103.
- Una fecha ausente se guarda NULL. Una fecha presente que no es UTC ISO 8601 con `Z` responde 400.
- Una categoría desconocida devuelve subcategorías vacías, no 404. Un id que no es numérico responde 404, igual que un id que no existe.
- El código de subcategoría vacío que dejó la carga (id 114) no se puede usar en un alta: el campo es obligatorio.
- Next 16 con `cacheComponents` no deja leer `params` ni `new Date()` durante el prerender. Las páginas dinámicas leen `params` dentro de `Suspense`, y la fecha por defecto se asigna en el efecto del formulario.
- El borrado del front usa `fetch`, no un enlace, e intenta mandar `{ token }` en el body. Chrome lanza `Request with GET/HEAD method cannot have body` y no envía la petición, así que el servicio reintenta solo con `?token=`. La API acepta las dos formas y no valida el valor. Un `GET` sin body no debe fallar.

### Qué se descartó y por qué

- Validar el token o exigir `Authorization`: el CRUD no se podría probar, y el login es otra historia.
- Un índice único en `upc_code`: los ids 9 y 101 no entrarían.
- Guardar `dev-token` en `localStorage` o en Zustand: no es una sesión.
- Login, JWT, roles y logout. Llegaron en HU-03.

## HU-03 — login JWT

### Qué se aceptó

- `GET /auth/login` con usuario y contraseña en la query, sin Bearer. El header `X-Jwt-Secret` firma el token y también lo valida en las peticiones siguientes. La API no tiene un secreto propio.
- JWT HMAC-SHA256, `alg` HS256, sin `exp`. El payload es `username` y `role`.
- Contraseña en texto plano. 401 distinto si el usuario no existe o si la contraseña no coincide.
- Los GET del catálogo usan `Authorization: Bearer`. Crear, editar y borrar usan el `accessToken` en `token` del body. El borrado también acepta `?token=` si no viene body.
- El manager puede leer y recibe 403 si crea, edita o elimina. El admin sí escribe.
- En el front, `accessToken` queda en `localStorage`. Sin token, el catálogo vuelve al login. Salir borra la clave. El secreto sale de `NEXT_PUBLIC_JWT_SECRET` y no se pide en el formulario.
- Los botones de escribir siguen visibles para el manager. Ocultarlos es HU-04.

### Qué se cambió

- `dev-token` deja de aceptarse. Un alta sin token ahora es 401.
- El payload usa `username` (el correo) y `role`. El encargo no fijó los nombres de los claims.
- Un token que traiga `exp` se rechaza: esta historia no implementa caducidad.
- Next no lee el `.env` de la raíz por su cuenta. `fe/next.config.ts` lo carga para que `NEXT_PUBLIC_JWT_SECRET` entre al bundle. El valor de prueba es `prueba-jwt-secret`, en `.env` y `.env.example`.
- Chrome sigue sin poder mandar un body en un `fetch` GET. El reintento usa el accessToken en la query, no un valor fijo.

### Qué se descartó y por qué

- Un secreto fijo dentro de la API: cada request trae el suyo.
- `exp`, refresh token y guardar el secreto en el formulario.
- Ocultar alta, edición o borrado cuando el rol es manager, y una pantalla distinta por rol. Eso es HU-04.
- Hashear la contraseña. Sigue en texto plano.

## HU-04 — consulta del manager

### Qué se aceptó

- El rol sale del claim `role` del `accessToken` guardado en `localStorage`. No se agregó un endpoint.
- El manager ve el listado y el detalle completo.
- Alta, edición y borrado no se renderizan para ese rol, en el listado, en el detalle ni en las rutas del formulario. No se esconden solo con CSS.
- El admin sigue viendo esas acciones y puede usarlas.
- Sin token, la redirección a `/login` se mantiene.
- El 403 de la API no se reescribió.

### Qué se cambió

- El rol se conoce antes de pintar el catálogo, para no mostrar los controles de escritura en el primer render del manager.
- Si un manager abre `/productos/nuevo` o `/productos/:id/editar`, la página no pinta el formulario y vuelve al listado.

### Qué se descartó y por qué

- Un endpoint de perfil o de rol: el payload del JWT ya trae `role`.
- Ocultar los controles con `hidden` o clases: seguirían en el HTML.
- Tests nuevos de Jest o un `/health`. No son esta historia. Las pruebas de negocio llegaron en HU-E1.

## HU-E1 — pruebas de negocio

### Qué se aceptó

- Jest en el backend, sobre casos de uso y puertos en memoria. `npm test` no abre Postgres.
- Obligatorios `upcCode`, `categoryCode` y `subCategoryCode` al crear y al editar.
- UPC único al crear y al cambiar el código. Un producto puede conservar el suyo, también si otro id ya comparte ese UPC (9 y 101).
- Subcategoría de otra categoría, en alta y en edición.
- Login: usuario inexistente y contraseña incorrecta son errores distintos. Credenciales buenas firman HS256, sin `exp`, con el rol. Sin secreto falla.
- Sin token o con token inválido no pasa. El manager consulta y no escribe. El admin escribe.
- Las pruebas de la carga inicial se dejaron.

### Qué se cambió

- Nada del comportamiento de la API. Las reglas ya estaban en los casos de uso; estas pruebas las nombran una por una.
- El comando quedó en el README: desde `be/`, `npm test`.

### Qué se descartó y por qué

- Postgres, Supertest contra la API levantada y un endpoint `/health`.
- Borrar o reescribir las pruebas de la carga.
- HU-E2.

## HU-E2 — salud de la API

### Qué se aceptó

- `GET /health` sin token y sin `X-Jwt-Secret`. No queda detrás del JWT. El resto de endpoints no cambia.
- El JSON separa el estado de la API y el de PostgreSQL: `{ "api": "up", "database": "up" }` con 200, o `{ "api": "up", "database": "down" }` con 503.
- Si la base no responde, el proceso arranca igual y `/health` devuelve cuerpo. La comprobación hace `SELECT 1` y atrapa el fallo.
- El `docker-compose.yml` gana un servicio `api` en el puerto 3000. La imagen construye `be/`. Depende de `db` healthy. El healthcheck llama a `GET /health`. El servicio `db` y su healthcheck no se tocaron. El frontend no entra en el compose.

### Qué se cambió

- El arranque ya no tumba el proceso si PostgreSQL no acepta la conexión. Antes `DataSource.initialize()` abortaba Nest y `/health` no podía contestar. Con la base arriba el arranque sigue igual.
- `up` y `down` son los valores del JSON. El encargo no fijó los nombres de los campos.

### Qué se descartó y por qué

- Proteger `/health` con JWT o con `X-Jwt-Secret`.
- Cambiar el servicio `db`, su healthcheck o los datos del volumen.
- Meter el frontend en el compose.
- Publicar el repositorio.
