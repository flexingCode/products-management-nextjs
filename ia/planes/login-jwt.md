# Plan — HU-03 login JWT

Solo esta historia. No oculta botones ni arma la pantalla de HU-04.

1. Puerto de token en el dominio y firma HMAC-SHA256 en infrastructure. El secreto entra en cada llamada. El payload lleva `username` y `role`, sin `exp`.
2. Caso de uso de login que compara la contraseña en texto plano y distingue usuario inexistente de contraseña incorrecta. Otro caso autoriza la lectura a ambos roles y la escritura solo al admin.
3. `GET /auth/login` y el filtro que responde 401 o 403. Los GET del catálogo leen Bearer. Crear, editar y borrar leen `token` del body, y el borrado también la query.
4. Pantalla de login, `localStorage` y el header `X-Jwt-Secret` desde `NEXT_PUBLIC_JWT_SECRET`.
5. Probar contra el Postgres ya cargado, recorrer el front y mezclar con `--no-ff` solo si eso pasa.

## Fuera de este plan

HU-04 queda para después. La carga del CSV y las reglas del UPC no se tocan.
