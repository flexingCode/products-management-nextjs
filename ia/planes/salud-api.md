# Plan — HU-E2 salud de la API

Solo `GET /health` y el servicio `api` del compose. No cambia el contrato de los demás endpoints.

1. Caso de uso que pregunta un puerto `ping()` y siempre devuelve el estado de la API y el de la base por separado. Si el ping falla o lanza, la API queda `up` y la base `down`.
2. El adaptador TypeORM ejecuta `SELECT 1`. Un fallo de conexión devuelve falso, no tumba el proceso.
3. `GET /health` no llama al caso de uso de autorización. 200 si la base está `up`, 503 si está `down`, siempre con JSON.
4. El arranque atrapa un `initialize()` fallido para que `/health` pueda contestar cuando Postgres no responde.
5. `be/Dockerfile` construye el backend. El servicio `api` publica 3000, depende de `db` healthy y su healthcheck llama a `GET /health`. El bloque `db` no se edita.
6. Mezclar con `--no-ff` solo si el curl con la base arriba, `npm test`, `npm run build` y el healthcheck del contenedor salen bien. Si la imagen no construye, no mezclar.

## Fuera de este plan

El frontend no entra en el compose. No se publica el repositorio.
