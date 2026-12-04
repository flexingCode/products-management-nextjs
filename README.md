# Prueba técnica — Catálogo de productos UPC

Esqueleto del monorepo. La API y el frontend compilan y arrancan, pero las historias de usuario todavía no están implementadas: no hay carga del CSV, ni CRUD de productos, ni autenticación.

## Estructura

| Ruta | Qué es |
|---|---|
| `fe/` | Next.js, React y TypeScript (App Router). Esqueleto. |
| `be/` | NestJS y TypeScript. Esqueleto. |
| `data/productos.csv` | CSV entregado. Aún no se carga a la base. |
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

No hay usuarios de la aplicación en este paso. Las credenciales de arriba son solo las de PostgreSQL.
