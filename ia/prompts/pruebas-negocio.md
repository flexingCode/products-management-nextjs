# Instrucciones seguidas — HU-E1

Encargo posterior a la consulta del manager, ya en `main` (`e81a6da`). El texto de abajo es el que se siguió.

---

Implementa solo HU-E1: pruebas automatizadas. No hagas /health, no cambies el comportamiento de la API salvo que una prueba destape un bug real, y no hagas push.

## Qué cubrir (Jest, en el backend)

Pruebas de las reglas de negocio, no solo del controlador. Al menos:

- Campos obligatorios de producto (upcCode, categoryCode, subCategoryCode) rechazados.
- UPC único al crear y al cambiar el código; un producto puede conservar el suyo; los duplicados ya cargados no se rompen en la regla de "otro producto".
- Subcategoría que no pertenece a la categoría.
- Login: usuario inexistente y contraseña incorrecta son errores distintos; credenciales buenas devuelven un JWT HS256 sin exp y con el rol; sin X-Jwt-Secret falla.
- Permisos: sin token o token inválido no pasa; manager no puede crear, editar ni eliminar; admin sí; manager sí puede consultar.

Se pueden usar mocks de los puertos. `npm test` no exige Postgres. No borrar las pruebas de la carga.

Documentar el comando en el README (desde be: `npm test`). Actualizar ia/.
