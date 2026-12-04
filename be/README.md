# API

Esqueleto NestJS. No hay productos, autenticación ni carga del CSV.

```bash
npm install
npm run start:dev
```

Escucha en el puerto **3000** (`PORT` en el `.env` de la raíz). `GET /` responde `{ "message": "API is up" }`.

Carga inicial, con Postgres arriba:

```bash
npm run migration:run
npm run load
```

El detalle y el resumen esperado están en el README de la raíz.
