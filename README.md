# Prueba técnica — Catálogo de productos UPC

Monorepo de la prueba. La carga inicial (HU-01) y el CRUD de productos (HU-02) están en el backend y en el frontend. Todavía no hay login, JWT, roles ni logout.

## Estructura

| Ruta | Qué es |
|---|---|
| `fe/` | Next.js, React y TypeScript (App Router). Listado, detalle y formulario de productos. |
| `be/` | NestJS y TypeScript. API del catálogo. |
| `data/productos.csv` | CSV entregado. Lo carga `npm run load`. |
| `docker-compose.yml` | PostgreSQL entregado, sin cambios. |
| `ia/` | Cómo se usó IA en el esqueleto, la carga y el CRUD. |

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

La API escucha en el puerto **3000** (`PORT`). `GET /` responde que está en línea.

Desde `fe/`:

```bash
npm install
npm run dev
```

El frontend queda en el puerto **3001**. La pantalla de inicio enlaza a `/productos`.

No hay login en este paso. Las credenciales de arriba son las de PostgreSQL.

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

## CRUD de productos

La API no exige `Authorization`. Crear, editar y borrar aceptan `token` en el body y no lo validan: el login llega en la siguiente historia. Si el token no viene, la petición igual se procesa. El borrado también acepta `?token=` porque un enlace no puede mandar body. Si el body no viene, igual borra. El frontend usa `fetch` (no un enlace) e intenta mandar `{ "token": "dev-token" }` en el body. Chrome rechaza un body en GET antes de enviar la petición, así que en ese caso reintenta el mismo `fetch` solo con `?token=`. Ese valor no se guarda como sesión.

CORS está abierto a cualquier origen.

Fechas de entrada y de salida van en UTC ISO 8601 (`2026-12-04T19:00:00.000Z`). Si una fecha no viene, se guarda NULL. Si viene y no tiene esa forma, la API responde 400.

El id de un alta lo asigna el servidor: `MAX(id) + 1`. El cliente no lo envía.

`upc_code` sigue siendo `bigint`. En el alta y en la edición el código debe traer 12 dígitos. Se guarda el entero, así que `012345678901` queda `12345678901`. La comparación de duplicados usa ese entero. Los productos ya cargados que no tienen 12 dígitos se quedan; para editarlos hay que mandar un código de 12 dígitos.

### Cómo probarlo

Con Postgres y la carga ya aplicada, y la API en el puerto 3000:

```bash
# Listado
curl -s http://localhost:3000/products

# Detalle
curl -s http://localhost:3000/products/1

# Id inexistente → 404
curl -s -i http://localhost:3000/products/999999

# Alta válida → 201
curl -s -i -X POST http://localhost:3000/products \
  -H 'Content-Type: application/json' \
  -d '{"token":"dev-token","upcCode":"999999999991","upcDescription":"Prueba CRUD","categoryCode":"BEB","subCategoryCode":"BEB-JUG","dateAdded":"2026-12-04T19:00:00.000Z","updatedDate":"2026-12-04T19:00:00.000Z","addedBy":"dev","modifiedBy":"dev"}'

# Sin un obligatorio → 400 e indica el campo
curl -s -i -X POST http://localhost:3000/products \
  -H 'Content-Type: application/json' \
  -d '{"token":"dev-token","categoryCode":"BEB","subCategoryCode":"BEB-JUG"}'

# UPC ya usado (ids 9 y 101) → 400
curl -s -i -X POST http://localhost:3000/products \
  -H 'Content-Type: application/json' \
  -d '{"token":"dev-token","upcCode":"731135748917","categoryCode":"BEB","subCategoryCode":"BEB-JUG"}'

# Subcategoría de otra categoría → 400
curl -s -i -X POST http://localhost:3000/products \
  -H 'Content-Type: application/json' \
  -d '{"token":"dev-token","upcCode":"999999999992","categoryCode":"BEB","subCategoryCode":"LAC-LEC"}'

# Edición (cambia el id por el que devolvió el alta)
curl -s -i -X PUT http://localhost:3000/products/119 \
  -H 'Content-Type: application/json' \
  -d '{"token":"dev-token","upcCode":"999999999991","upcDescription":"Prueba editada","categoryCode":"BEB","subCategoryCode":"BEB-JUG","dateAdded":"2026-12-04T19:00:00.000Z","updatedDate":"2026-12-04T19:05:00.000Z","addedBy":"dev","modifiedBy":"dev"}'

# Borrado. El front usa fetch, no un enlace, y manda el token en el body y en la query.
curl -s -i -X GET 'http://localhost:3000/products/119/delete?token=dev-token' \
  -H 'Content-Type: application/json' \
  -d '{"token":"dev-token"}'

# Categorías y subcategorías, solo lectura
curl -s http://localhost:3000/categories
curl -s http://localhost:3000/categories/BEB/subcategories
```

Una segunda lectura de `GET /products` debe mostrar el alta y, después del borrado, ya no debe incluirlo. Editar el producto 9 conservando `731135748917` no choca con el 101. Cambiar otro producto a ese código sí responde 400.

En el frontend (`http://localhost:3001/productos`): el listado muestra descripción, UPC, categoría, subcategoría y las dos fechas. El formulario pide categoría y subcategoría a la API; al cambiar la categoría se limpia la subcategoría y solo ofrece las de esa categoría. Antes de enviar baja el listado y, si el UPC ya está en otro producto, no llama a la API. Eliminar pide confirmación y la fila desaparece.

Un error no previsto responde 500 con `message` (el mensaje técnico) y `detail` (la pila).

## Supuestos

- El UPC no es único en la carga. Los ids 9 y 101 comparten el UPC `731135748917` y los dos quedan guardados. Al crear, y al editar cambiando el código, ese UPC ya no se puede repetir. Conservar el código del propio producto no choca consigo mismo, aunque otro id lo tenga.
- El upsert de la carga es por `id`. El id 2 está repetido con la misma fila y queda una vez. El id 50 está repetido con dos productos distintos; queda el último del archivo (Té Helado Limón 500ml).
- `upc_code` es `bigint`, así que no conserva ceros a la izquierda. El id 102 trae `010433218194` y se guarda como `10433218194` (el mismo número que el id 103, que ya venía con 11 dígitos). Siguen siendo dos productos. Un alta con `010433218194` choca con esos dos, porque el entero ya existe.
- `4.24E+11` (id 104) se guarda como el entero `424000000000`. En `32871O122691` (id 105) la letra O se tomó como cero para poder guardarlo en `bigint`: queda `328710122691`.
- La descripción del id 118 trae una coma sin comillas (`Cereal Maíz Azucarado 500g, Pack 2`). Se reconstruye esa descripción para no perder el UPC `930103105183`. La coma entre comillas del id 109 se respeta.
- `2026-02-30` (id 115) no existe: `date_added` queda NULL. `15/03/2026 10:00` (id 116) se guarda como `2026-03-15T10:00:00Z`. El resto de fechas válidas se guardan en UTC.
- Si la misma subcategoría aparece con categorías distintas, queda la última categoría no vacía. `LAC-LEC` queda en `LAC`. El id 114 no trae subcategoría: se guarda con código vacío, dentro de `SNK`. `lac` y `lac-yog` no se convierten a mayúsculas. Un alta o una edición no aceptan ese código vacío: `subCategoryCode` es obligatorio.
- La contraseña de los usuarios queda en texto plano, porque el enunciado pide poder leerla en la base. No hay login en este paso.
- El listado incluye `id` además de los campos pedidos, para poder abrir el detalle desde el frontend. La categoría y la subcategoría se muestran por su código: el CSV no trae nombres.

## Usuarios de acceso

Los crea la misma carga. Esta historia no inicia sesión con ellos.

| Correo | Contraseña | Rol |
|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin |
| `manager@prueba.local` | `Manager123!` | manager |
