# Instrucciones seguidas — HU-04

Encargo posterior al login, ya en `main` (`99a9076`). El texto de abajo es el que se siguió.

---

Implementa solo HU-04. No hagas push ni empieces extras (tests, /health).

El 403 de la API para el manager ya existe. No lo reescribas salvo que una prueba falle.

## Front

El rol sale del payload del accessToken guardado en localStorage (`role`), no de un endpoint nuevo.

Con rol manager:
- Ve el listado (UpcDescription, UpcCode, Categoría, SubCategoría, alta, modificación) y el detalle completo.
- No ve ni puede pulsar crear, editar ni eliminar, ni en el listado ni en el detalle ni en ninguna otra pantalla. No dejes las acciones ocultas solo con CSS si siguen en el HTML accesible: no las renderices.

Con rol admin esas acciones siguen visibles y funcionando.
Si no hay token, se mantiene la redirección a /login.

## Prueba

API: manager POST /products → 403; manager GET /products y GET /products/:id → 200.

Front, Chrome headless, secreto `prueba-jwt-secret`:
- Login manager: listado con datos, abre un detalle, y en listado y detalle no existen controles de crear, editar ni eliminar.
- Logout, login admin: esas acciones sí están y un alta o una edición de prueba se puede deshacer para dejar el catálogo en 118.
- npm run build en fe y be.
