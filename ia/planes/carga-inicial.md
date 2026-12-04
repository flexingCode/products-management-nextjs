# Plan — HU-01 carga inicial

Solo esta historia. No diseña CRUD, login ni pantallas.

1. Modelo de dominio: categoría, subcategoría, producto y, en un commit aparte, usuario. Sin Nest ni TypeORM.
2. Migraciones TypeORM en `infrastructure`: tablas normalizadas. `upc_code` es `bigint` y no es único. `users.password` es texto plano.
3. Caso de uso que lee un puerto de filas, deduplica por id y hace upsert en orden categoría → subcategoría → producto.
4. Otro caso de uso siembra `admin@prueba.local` y `manager@prueba.local`.
5. El comando Nest solo une esos casos, lee `data/productos.csv` e imprime el resumen.
6. Probar dos veces contra el Postgres del compose y revisar con SQL que no hay duplicados, que los ids 9 y 101 comparten UPC, que cada producto tiene subcategoría y categoría, y que las contraseñas se leen.

Esa prueba SQL no se pudo correr aquí: no hay Docker. Por eso la rama no entra a `main`.

## Fuera de este plan

HU-02, HU-03 y HU-04 quedan para después. La unicidad del UPC al crear un producto es de HU-02; esta carga no la aplica.
