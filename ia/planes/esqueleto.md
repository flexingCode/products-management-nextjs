# Plan — solo el esqueleto

Este plan cubre la base del repositorio. No diseña el código de las historias.

1. Copiar `docker-compose.yml` y `data/productos.csv` sin modificarlos.
2. Dejar `.env` y `.env.example` commiteados, con los valores por defecto de Postgres y `PORT=3000`.
3. Crear `be/` con NestJS y carpetas de arquitectura limpia, sin ORM y sin reglas de negocio. `GET /` indica que la API está en línea. Puerto 3000.
4. Crear `fe/` con Next.js (App Router, TypeScript, Tailwind, `src/`). Un botón compartido, un cliente HTTP, un store de Zustand y el puerto 3001. La página de inicio sigue siendo un Server Component.
5. Agregar skills, gitignore e `ia/`.
6. Verificar `npm run build` en `fe/` y en `be/`.
7. Integrar la rama en `main` en local, sin remoto.

## Incrementos posteriores

HU-01, HU-02, HU-03 y HU-04 se harán después, cada una en su rama, cuando este esqueleto ya esté en `main`. Este plan no define su diseño, sus endpoints ni su modelo de datos.
