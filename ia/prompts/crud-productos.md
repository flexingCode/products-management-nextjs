# Instrucciones seguidas — HU-02

Encargo posterior a la carga inicial, ya en `main` (`c8f9eba`). El texto de abajo es el que se siguió.

---

Implementa solo HU-02: CRUD de productos en API y Front. No implementes login, JWT, roles ni logout (eso es HU-03 y HU-04). No hagas push.

Repo: /agent/prueba-goes. Postgres del compose ya está healthy (prueba/prueba123/productos_upc). Sigue /agent/prueba-goes/.cursor/skills/.

## Rama

Desde main: `feature/crud-productos`.
Commits `feature - <detalle en español>`, varios, no uno solo.
Merge --no-ff a main y borra la rama solo si las pruebas pasan. Si fallan, no mezcles.

## API (Nest, clean architecture, puerto 3000)

- GET /products lista todos. Cada item incluye upcDescription, upcCode, categoryCode, subCategoryCode (y nombres de código), dateAdded, updatedDate.
- GET /products/:id detalle completo. Id inexistente: 404 con mensaje claro.
- POST /products crea. PUT /products/:id actualiza.
- GET /products/:id/delete elimina. El front lo llama con fetch (no un <a> crudo) y manda `{ token }` en el body. Acepta también `?token=` por si el enlace no puede mandar body.
- GET /categories y GET /categories/:categoryCode/subcategories solo lectura.
- CORS abierto a cualquier origen.
- Fechas de entrada y salida en UTC ISO 8601.
- Obligatorios al crear y editar: upcCode, categoryCode, subCategoryCode. Si faltan: 400 indicando el campo.
- upcCode único en el catálogo para el alta y para un cambio de código. Los duplicados ya cargados (ids 9 y 101) se quedan. Editar un producto conservando su propio código no choca consigo mismo. Duplicado: mensaje claro de que el código ya existe.
- La subcategoría debe pertenecer a la categoría. Si no: 400.
- Guarda dateAdded, addedBy, updatedDate y modifiedBy tal como vienen en el body.
- El body de crear, editar y eliminar incluye `token`. Por ahora acéptalo y no lo valides. No exijas Authorization.
- Un error inesperado debe responder con el mensaje técnico completo, incluido el detalle.
- UpcCode numérico. En alta/edición exige 12 dígitos.

## Front (Next, puerto 3001)

- Compartidos en src/components, src/hooks, src/services, src/store. Lo exclusivo de una página, en la carpeta de esa ruta.
- Listado, detalle y formulario crear/editar.
- Categoría y subcategoría salen de la API. Al cambiar la categoría, la subcategoría solo ofrece las de esa categoría y se limpia la selección anterior (cubre HU-E3).
- Antes de enviar, el front baja el listado y, si el upcCode ya está en otro producto, no envía.
- Validación de obligatorios también en el front.
- El formulario muestra y envía dateAdded, addedBy, updatedDate y modifiedBy. Fechas por defecto: ahora en UTC ISO.
- Eliminar pide confirmación y desaparece del listado.
- Token fijo documentado (`dev-token`) en el body. No es una sesión.
- Server Components donde no haya estado ni eventos. Tailwind. Zustand solo si hace falta persistir algo del cliente.

## Prueba antes de mezclar

Lista, detalle, 404, alta válida, alta sin obligatorios, UPC repetido, subcategoría de otra categoría, edición, borrado, segunda lectura del listado, `npm run build` en fe y be, y un recorrido del front si hay navegador.
