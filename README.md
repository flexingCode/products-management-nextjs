# Prueba técnica — Catálogo de productos UPC

Monorepo de la prueba. La carga inicial del CSV (HU-01) está en el backend. Todavía no hay CRUD de productos, login ni pantallas.

## Estructura

| Ruta | Qué es |
|---|---|
| `fe/` | Next.js, React y TypeScript (App Router). Esqueleto. |
| `be/` | NestJS y TypeScript. Esqueleto. |
| `data/productos.csv` | CSV entregado. Lo carga `npm run load`. |
| `docker-compose.yml` | PostgreSQL entregado, sin cambios. |
| `ia/` | Cómo se usó IA en este esqueleto. |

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

La API escucha en el puerto **3000** (`PORT`). `GET /` responde que está en línea. No hay otros recursos.

Desde `fe/`:

```bash
npm install
npm run dev
```

El frontend queda en el puerto **3001**.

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

## Supuestos

- El UPC no es único. Los ids 9 y 101 comparten el UPC `731135748917` y los dos quedan guardados. La unicidad del UPC se aplicará al crear productos en HU-02, no en esta carga.
- El upsert es por `id`. El id 2 está repetido con la misma fila y queda una vez. El id 50 está repetido con dos productos distintos; queda el último del archivo (Té Helado Limón 500ml).
- `upc_code` es `bigint`, así que no conserva ceros a la izquierda. El id 102 trae `010433218194` y se guarda como `10433218194` (el mismo número que el id 103, que ya venía con 11 dígitos). Siguen siendo dos productos.
- `4.24E+11` (id 104) se guarda como el entero `424000000000`. En `32871O122691` (id 105) la letra O se tomó como cero para poder guardarlo en `bigint`: queda `328710122691`.
- La descripción del id 118 trae una coma sin comillas (`Cereal Maíz Azucarado 500g, Pack 2`). Se reconstruye esa descripción para no perder el UPC `930103105183`. La coma entre comillas del id 109 se respeta.
- `2026-02-30` (id 115) no existe: `date_added` queda NULL. `15/03/2026 10:00` (id 116) se guarda como `2026-03-15T10:00:00Z`. El resto de fechas válidas se guardan en UTC.
- Si la misma subcategoría aparece con categorías distintas, queda la última categoría no vacía. `LAC-LEC` queda en `LAC`. El id 114 no trae subcategoría: se guarda con código vacío, dentro de `SNK`. `lac` y `lac-yog` no se convierten a mayúsculas.
- La contraseña de los usuarios queda en texto plano, porque el enunciado pide poder leerla en la base. No hay login en este paso.

## Usuarios de acceso

Los crea la misma carga:

| Correo | Contraseña | Rol |
|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin |
| `manager@prueba.local` | `Manager123!` | manager |

