# Prueba técnica — Catálogo de productos UPC

Monorepo de la prueba. La carga inicial (HU-01), el CRUD (HU-02), el login JWT (HU-03) y la consulta del manager (HU-04) están en el backend y en el frontend. Las pruebas de negocio (HU-E1) y la salud de la API (HU-E2) están en el backend.

## Estructura

| Ruta | Qué es |
|---|---|
| `fe/` | Next.js, React y TypeScript (App Router). Login, listado, detalle y formulario de productos. |
| `be/` | NestJS y TypeScript. API del catálogo. |
| `data/productos.csv` | CSV entregado. Lo carga `npm run load`. |
| `docker-compose.yml` | PostgreSQL entregado. El servicio `db` no cambia. El servicio `api` construye el backend. |
| `ia/` | Cómo se usó IA en el esqueleto, la carga, el CRUD, el login, la consulta, las pruebas y la salud. |

## Base de datos

PostgreSQL usa el `docker-compose.yml` entregado. Credenciales: usuario `prueba`, contraseña `prueba123`, base `productos_upc`, puerto `5432`.

```bash
docker compose up -d
docker compose ps
```

El servicio `db` debe quedar `healthy`. Cadena de conexión:

`postgresql://prueba:prueba123@localhost:5432/productos_upc`

Adminer es opcional: `docker compose --profile tools up -d` y abrir http://localhost:8080 (servidor `db`, mismas credenciales).

Para borrar los datos: `docker compose down -v`.

## API y frontend

Desde `be/`:

```bash
npm install
npm run start:dev
```

La API escucha en el puerto **3000** (`PORT`). `GET /` responde que está en línea. `GET /health` no pide token: dice por separado si la API y PostgreSQL están bien. El detalle está en la sección de salud.

No ocupes el puerto 3000 con `npm run start:dev` y con el servicio `api` del compose a la vez.

Las pruebas de negocio no necesitan Postgres. Desde `be/`:

```bash
npm test
```

Desde `fe/`:

```bash
npm install
npm run dev
```

El frontend queda en el puerto **3001**. La pantalla de inicio enlaza a `/login`. Este paso no mete el frontend en el compose.

## Salud de la API

`GET /health` no lleva token ni `X-Jwt-Secret`. No está protegido con JWT. El resto de endpoints no cambia.

La respuesta separa el estado de la API y el de la conexión a PostgreSQL. Si la base responde, los dos quedan bien y el código es 200:

```json
{ "api": "up", "database": "up" }
```

Si la base no responde, el proceso sigue en pie y contesta un JSON (no se cae sin cuerpo). La API queda `up` y la base `down`. El código es 503:

```json
{ "api": "up", "database": "down" }
```

```bash
curl -s -D - http://localhost:3000/health
```

El servicio `api` publica el puerto 3000, construye `be/Dockerfile` y espera a que `db` esté healthy. Su healthcheck llama a `GET /health` dentro del contenedor: 200 lo deja healthy y 503 no. El servicio `db` y su healthcheck no cambian. Dentro del contenedor la cadena usa el host `db`, no `localhost`.

```bash
docker compose up -d --build api
docker inspect --format '{{.State.Health.Status}}' prueba-upc-api
```

Las credenciales de arriba son las de PostgreSQL. Las de la aplicación están en la sección de login. El secreto de prueba es `NEXT_PUBLIC_JWT_SECRET` en el `.env` de la raíz (`prueba-jwt-secret`). Next lo lee desde ahí al compilar.

## Carga inicial

Con Postgres en marcha, desde `be/`:

```bash
npm install
npm run migration:run
npm run load
```

`npm run load` lee `data/productos.csv`, hace upsert del catálogo y deja los dos usuarios de acceso. Se puede ejecutar otra vez: no duplica filas. Imprime:

```text
Categorías: 6
Subcategorías: 19
Productos: 118
```

## Login

`GET /auth/login?username=&password=` no lleva `Authorization`. El header `X-Jwt-Secret` es obligatorio: con ese valor se firma el token y, en cada petición siguiente, se valida. La API no guarda un secreto propio. Si el header falta, responde 401.

La respuesta es exactamente `{ "accessToken" }`. El JWT es HMAC-SHA256 (`alg` HS256), sin `exp`. El payload trae `username` y `role` (`admin` o `manager`).

La contraseña se compara en texto plano con la de la base. Un usuario que no existe y una contraseña incorrecta responden 401 con mensajes distintos: `El usuario no existe` y `La contraseña es incorrecta`.

```bash
curl -sG "http://localhost:3000/auth/login" \
  --data-urlencode "username=admin@prueba.local" \
  --data-urlencode "password=Admin123!" \
  -H "X-Jwt-Secret: prueba-jwt-secret"
```

El otro usuario es `manager@prueba.local` / `Manager123!`.

Los GET del catálogo (`/products`, `/products/:id`, `/categories`, `/categories/:categoryCode/subcategories`) exigen `Authorization: Bearer` y `X-Jwt-Secret`. Sin token, con un token malformado o firmado con otro secreto: 401. El manager puede leer. `GET /products` sin query sigue devolviendo todos los productos. Con `page` o `limit` responde `{ items, page, limit, total, totalPages }`.

Crear, editar y borrar no usan Bearer. Leen `token` del body. El borrado también acepta `?token=` cuando no viene body. Ese token es el `accessToken`, no un valor fijo. Sin token o con un token inválido: 401. El rol `manager` en crear, editar o borrar: 403. El admin sí puede. `dev-token` ya no sirve.

En el frontend el secreto no se pide en el formulario: sale de `NEXT_PUBLIC_JWT_SECRET` y viaja en `X-Jwt-Secret` en todas las peticiones, incluido el login. Al entrar, `accessToken` se guarda en `localStorage`. Salir lo borra y vuelve a `/login`. Sin token, las pantallas de productos redirigen al login.

## Consulta del manager

El rol se lee del claim `role` del `accessToken` que ya está en `localStorage`. No hay un endpoint nuevo para eso.

Con rol `manager` el listado muestra descripción, UPC, categoría, subcategoría, alta y modificación, y el detalle muestra todos los campos. No se renderizan alta, edición ni borrado: ni el enlace Nuevo, ni Editar, ni Eliminar, ni el formulario si se abre la ruta a mano. No quedan ocultos con CSS.

Con rol `admin` esas acciones siguen en la pantalla y funcionan. La API sigue respondiendo 403 si un manager intenta escribir.

## CRUD de productos

El borrado usa `fetch`, no un enlace. Intenta mandar `{ "token": "<accessToken>" }` en el body. Chrome rechaza un body en GET antes de enviar la petición, así que reintenta el mismo `fetch` solo con `?token=` y ese mismo accessToken.

CORS está abierto a cualquier origen.

Fechas de entrada y de salida van en UTC ISO 8601 (`2026-12-04T19:00:00.000Z`). Si una fecha no viene, se guarda NULL. Si viene y no tiene esa forma, la API responde 400.

El id de un alta lo asigna el servidor: `MAX(id) + 1`. El cliente no lo envía.

`upc_code` sigue siendo `bigint`. En el alta y en la edición el código debe traer 12 dígitos. Se guarda el entero, así que `012345678901` queda `12345678901`. La comparación de duplicados usa ese entero. Los productos ya cargados que no tienen 12 dígitos se quedan; para editarlos hay que mandar un código de 12 dígitos.

### Cómo probarlo

Con Postgres y la carga ya aplicada, y la API en el puerto 3000:

```bash
TOKEN=$(curl -sG "http://localhost:3000/auth/login" \
  --data-urlencode "username=admin@prueba.local" \
  --data-urlencode "password=Admin123!" \
  -H "X-Jwt-Secret: prueba-jwt-secret" | python3 -c 'import json,sys; print(json.load(sys.stdin)["accessToken"])')

# Listado completo. El formulario lo usa para revisar el UPC.
curl -s http://localhost:3000/products \
  -H "X-Jwt-Secret: prueba-jwt-secret" \
  -H "Authorization: Bearer $TOKEN"

# Listado paginado. page empieza en 1. limit por defecto es 20 y no pasa de 100.
curl -s "http://localhost:3000/products?page=1&limit=20" \
  -H "X-Jwt-Secret: prueba-jwt-secret" \
  -H "Authorization: Bearer $TOKEN"

# Detalle
curl -s http://localhost:3000/products/1 \
  -H "X-Jwt-Secret: prueba-jwt-secret" \
  -H "Authorization: Bearer $TOKEN"

# Id inexistente → 404
curl -s -i http://localhost:3000/products/999999 \
  -H "X-Jwt-Secret: prueba-jwt-secret" \
  -H "Authorization: Bearer $TOKEN"

# Alta válida → 201. $TOKEN es el accessToken del admin.
curl -s -i -X POST http://localhost:3000/products \
  -H 'Content-Type: application/json' \
  -H "X-Jwt-Secret: prueba-jwt-secret" \
  -d "{\"token\":\"$TOKEN\",\"upcCode\":\"999999999991\",\"upcDescription\":\"Prueba CRUD\",\"categoryCode\":\"BEB\",\"subCategoryCode\":\"BEB-JUG\",\"dateAdded\":\"2026-12-04T19:00:00.000Z\",\"updatedDate\":\"2026-12-04T19:00:00.000Z\",\"addedBy\":\"dev\",\"modifiedBy\":\"dev\"}"

# Sin un obligatorio → 400 e indica el campo
curl -s -i -X POST http://localhost:3000/products \
  -H 'Content-Type: application/json' \
  -H "X-Jwt-Secret: prueba-jwt-secret" \
  -d "{\"token\":\"$TOKEN\",\"categoryCode\":\"BEB\",\"subCategoryCode\":\"BEB-JUG\"}"

# UPC ya usado (ids 9 y 101) → 400
curl -s -i -X POST http://localhost:3000/products \
  -H 'Content-Type: application/json' \
  -H "X-Jwt-Secret: prueba-jwt-secret" \
  -d "{\"token\":\"$TOKEN\",\"upcCode\":\"731135748917\",\"categoryCode\":\"BEB\",\"subCategoryCode\":\"BEB-JUG\"}"

# Subcategoría de otra categoría → 400
curl -s -i -X POST http://localhost:3000/products \
  -H 'Content-Type: application/json' \
  -H "X-Jwt-Secret: prueba-jwt-secret" \
  -d "{\"token\":\"$TOKEN\",\"upcCode\":\"999999999992\",\"categoryCode\":\"BEB\",\"subCategoryCode\":\"LAC-LEC\"}"

# Edición (cambia el id por el que devolvió el alta)
curl -s -i -X PUT http://localhost:3000/products/119 \
  -H 'Content-Type: application/json' \
  -H "X-Jwt-Secret: prueba-jwt-secret" \
  -d "{\"token\":\"$TOKEN\",\"upcCode\":\"999999999991\",\"upcDescription\":\"Prueba editada\",\"categoryCode\":\"BEB\",\"subCategoryCode\":\"BEB-JUG\",\"dateAdded\":\"2026-12-04T19:00:00.000Z\",\"updatedDate\":\"2026-12-04T19:05:00.000Z\",\"addedBy\":\"dev\",\"modifiedBy\":\"dev\"}"

# Borrado. El front usa fetch, no un enlace, y manda el accessToken en el body y en la query.
curl -s -i -X GET "http://localhost:3000/products/119/delete?token=$TOKEN" \
  -H 'Content-Type: application/json' \
  -H "X-Jwt-Secret: prueba-jwt-secret" \
  -d "{\"token\":\"$TOKEN\"}"

# Categorías y subcategorías, solo lectura
curl -s http://localhost:3000/categories \
  -H "X-Jwt-Secret: prueba-jwt-secret" \
  -H "Authorization: Bearer $TOKEN"
curl -s http://localhost:3000/categories/BEB/subcategories \
  -H "X-Jwt-Secret: prueba-jwt-secret" \
  -H "Authorization: Bearer $TOKEN"
```

Una segunda lectura de `GET /products` debe mostrar el alta y, después del borrado, ya no debe incluirlo. Editar el producto 9 conservando `731135748917` no choca con el 101. Cambiar otro producto a ese código sí responde 400.

En el frontend (`http://localhost:3001/productos`): el listado muestra descripción, UPC, categoría, subcategoría y las dos fechas, de 20 en 20. Anterior y Siguiente cambian de página. El formulario pide categoría y subcategoría a la API; al cambiar la categoría se limpia la subcategoría y solo ofrece las de esa categoría. Antes de enviar baja el listado completo y, si el UPC ya está en otro producto, no llama a la API. Eliminar pide confirmación y la fila desaparece.

Un error no previsto responde 500 con `message` (el mensaje técnico) y `detail` (la pila).

## Supuestos

- El UPC no es único en la carga. Los ids 9 y 101 comparten el UPC `731135748917` y los dos quedan guardados. Al crear, y al editar cambiando el código, ese UPC ya no se puede repetir. Conservar el código del propio producto no choca consigo mismo, aunque otro id lo tenga.
- El upsert de la carga es por `id`. El id 2 está repetido con la misma fila y queda una vez. El id 50 está repetido con dos productos distintos; queda el último del archivo (Té Helado Limón 500ml).
- `upc_code` es `bigint`, así que no conserva ceros a la izquierda. El id 102 trae `010433218194` y se guarda como `10433218194` (el mismo número que el id 103, que ya venía con 11 dígitos). Siguen siendo dos productos. Un alta con `010433218194` choca con esos dos, porque el entero ya existe.
- `4.24E+11` (id 104) se guarda como el entero `424000000000`. En `32871O122691` (id 105) la letra O se tomó como cero para poder guardarlo en `bigint`: queda `328710122691`.
- La descripción del id 118 trae una coma sin comillas (`Cereal Maíz Azucarado 500g, Pack 2`). Se reconstruye esa descripción para no perder el UPC `930103105183`. La coma entre comillas del id 109 se respeta.
- `2026-02-30` (id 115) no existe: `date_added` queda NULL. `15/03/2026 10:00` (id 116) se guarda como `2026-03-15T10:00:00Z`. El resto de fechas válidas se guardan en UTC.
- Si la misma subcategoría aparece con categorías distintas, queda la última categoría no vacía. `LAC-LEC` queda en `LAC`. El id 114 no trae subcategoría: se guarda con código vacío, dentro de `SNK`. `lac` y `lac-yog` no se convierten a mayúsculas. Un alta o una edición no aceptan ese código vacío: `subCategoryCode` es obligatorio.
- La contraseña de los usuarios queda en texto plano, porque el enunciado pide poder leerla en la base. El login compara esa cadena tal cual.
- El listado incluye `id` además de los campos pedidos, para poder abrir el detalle desde el frontend. La categoría y la subcategoría se muestran por su código: el CSV no trae nombres.

## Usuarios de acceso

Los crea la misma carga. El login los usa así.

| Correo | Contraseña | Rol |
|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin |
| `manager@prueba.local` | `Manager123!` | manager |
