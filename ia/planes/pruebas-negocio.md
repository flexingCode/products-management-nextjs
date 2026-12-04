# Plan — HU-E1 pruebas de negocio

Solo Jest en `be/`. No cambia la API y no abre Postgres.

1. Ampliar las pruebas de alta y edición: cada obligatorio, el UPC repetido al crear y al cambiar el código, conservar el propio (aunque lo comparta otro id) y la subcategoría de otra categoría.
2. Dejar explícitos el login (errores distintos, HS256 sin `exp` y con rol, secreto ausente) y los permisos (sin token, token inválido, manager solo consulta, admin escribe).
3. No tocar las pruebas de la carga.
4. Documentar `npm test` y mezclar con `--no-ff` solo si ese comando sale 0.

## Fuera de este plan

HU-E2 y `/health` quedan fuera.
