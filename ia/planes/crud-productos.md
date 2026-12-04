# Plan — HU-02 CRUD de productos

Solo esta historia. No diseña login, JWT, roles ni logout.

1. Errores y reglas de alta y edición en dominio y aplicación: obligatorios, 12 dígitos, subcategoría de la categoría, UPC único salvo el propio código y los duplicados ya cargados.
2. Repositorio TypeORM de productos y consulta de categorías, sin índice único en `upc_code`.
3. Endpoints, CORS y el filtro que traduce esos errores. El token se acepta y no se valida. No hay `Authorization`.
4. Pantallas en `fe/src/app/productos`: listado, detalle, alta y edición. El formulario depende de la categoría. El token fijo `dev-token` viaja en el body.
5. Documentar cómo probar el CRUD y que el token todavía no se valida.
6. Probar la API contra el Postgres ya cargado, compilar `fe` y `be`, y mezclar con `--no-ff` solo si eso pasa.

## Fuera de este plan

HU-03 y HU-04 quedan para después. La carga del CSV no se toca.
