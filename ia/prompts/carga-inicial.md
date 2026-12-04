# Instrucciones seguidas — HU-01

Encargo posterior al esqueleto. El texto de abajo es el que se siguió.

---

La base ya está en main. Implementa solo HU-01 (carga inicial). No hagas CRUD, login, pantallas ni endpoints de productos.

Repo: /agent/prueba-goes. Sigue las skills en .cursor/skills/. No hagas push ni agregues remoto.

## Rama y commits

Desde main, rama corta `feature/carga-inicial`.
Commits incrementales, formato exacto: `feature - <detalle en español>`.
Varios commits (modelo, migración, carga, usuarios), no uno solo.
Merge a main con --no-ff solo cuando la carga esté probada contra PostgreSQL. Luego borra la rama local. Si la prueba falla, no mezcles: deja la rama y reporta el fallo.

## Reglas de esta historia

- PostgreSQL del docker-compose ya copiado. Levántalo con docker compose en la raíz.
- Modelo normalizado y reproducible con migraciones (TypeORM en infrastructure; el dominio no importa Nest ni TypeORM):
  - categories: code (PK). El CSV no trae nombre.
  - subcategories: code (PK), category_code (FK). Una subcategoría pertenece a una categoría.
  - products: id (PK, el Id del CSV), upc_code (bigint, 12 dígitos, NO único), upc_description, subcategory_code (FK), date_added, updated_date, added_by, modified_by. Un producto pertenece a una sola subcategoría. La categoría se obtiene por la subcategoría.
  - users: email (PK), password en texto plano, role.
- Decisión ya tomada: el CSV trae dos productos distintos con el mismo UPC 731135748917 (ids 9 y 101) y el id 2 repetido. La carga guarda cada Id distinto (upsert por id). El UPC no es llave única. La unicidad del UPC se aplicará en HU-02.
- La carga se puede correr varias veces sin duplicar.
- Debe cargar todas las filas distintas del CSV.
- Al terminar existen admin@prueba.local / Admin123! (rol admin) y manager@prueba.local / Manager123! (rol manager).
- Fechas UTC ISO 8601.
- Comando documentado desde be: `npm run load`, leyendo ../data/productos.csv. No hace falta POST /load.
- Al final imprime un resumen: categorías, subcategorías y productos cargados.
- Clean architecture y SOLID: caso de uso en application, puertos en domain, TypeORM y lector CSV en infrastructure, el comando Nest solo orquesta.

## Prueba antes de mezclar

1. docker compose up -d y esperar healthy.
2. Correr migraciones y la carga.
3. Correr la carga una segunda vez.
4. Confirmar con SQL que la segunda corrida no aumenta filas, que el id 2 existe una vez, que los ids 9 y 101 existen ambos con el mismo upc, que cada producto apunta a una subcategoría y esa subcategoría a su categoría, y que los dos usuarios existen con la contraseña legible.
5. Recién entonces merge a main.

Actualizar ia/README.md, un prompt en ia/prompts/ y el plan en ia/planes/. README raíz: cómo ejecutar la carga, el resumen esperado, la decisión del UPC duplicado y las credenciales de los dos usuarios.

Si Docker no está disponible, no inventar la prueba: decirlo y no mezclar a main.
