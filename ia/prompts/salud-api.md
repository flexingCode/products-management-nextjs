# Instrucciones seguidas — HU-E2

Encargo posterior a las pruebas de negocio, ya en `main` (`7d9800f`). El texto de abajo es el que se siguió.

---

Implementa solo HU-E2. No hagas push.

## Endpoint

GET /health sin token y sin X-Jwt-Secret. Respuesta JSON que diga por separado el estado de la API y el de la conexión a PostgreSQL. Si la base responde, ambos quedan bien. Si la base no responde, la API igual responde (no un crash sin cuerpo) e indica que la base está mal. Código 200 cuando los dos están bien y 503 cuando la base no lo está. No protejas /health con JWT. El resto de endpoints no cambia.

## docker-compose

Puedes extender el archivo entregado. No cambies el servicio db ni su healthcheck. Agrega el servicio de la API (puerto 3000) con un healthcheck que llame a GET /health. La imagen debe construir el backend. Depende de db healthy. No hace falta meter el front en este paso.

## Prueba

Con Postgres arriba, curl /health: API bien y base bien. `npm test` y `npm run build` en be siguen en 0. Si se puede, construir y levantar el servicio api y esperar a que el healthcheck quede healthy. Si la imagen no construye, no mezclar y reportar el error.
