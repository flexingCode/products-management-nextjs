# Plan — HU-04 consulta del manager

Solo el front. El 403 de la API no se toca.

1. Leer `role` del payload del `accessToken` que ya está en `localStorage`.
2. No pintar alta, edición ni borrado cuando el rol es manager. El admin los sigue viendo.
3. Si el manager entra a la ruta de alta o de edición, no pintar el formulario.
4. Dejar la redirección a `/login` cuando no hay token.
5. Probar la regresión corta de la API, recorrer el front y mezclar con `--no-ff` solo si eso pasa.

## Fuera de este plan

No hay otra historia, ni tests de más, ni `/health`.
