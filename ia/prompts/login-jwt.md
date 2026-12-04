# Instrucciones seguidas — HU-03

Encargo posterior al CRUD, ya en `main` (`d09259b`). El texto de abajo es el que se siguió.

---

Implementa solo HU-03, login JWT. No ocultes botones del manager ni hagas la pantalla especial de HU-04. Sí aplica el 403 de la API cuando un manager crea, edita o elimina. No hagas push.

## API

- GET /auth/login?username=&password= sin Bearer. X-Jwt-Secret es obligatorio y firma el token. Respuesta exacta: { accessToken }.
- JWT HMAC-SHA256 (HS256), sin exp. El payload incluye el rol y el usuario.
- La API no tiene un secreto propio: firma y valida con el X-Jwt-Secret de cada request. Si falta, 401.
- Credenciales inválidas: 401 con un mensaje que distinga usuario inexistente y contraseña incorrecta. Contraseña en texto plano.
- Usuarios: admin@prueba.local / Admin123! (admin), manager@prueba.local / Manager123! (manager).
- Los GET de productos y categorías exigen Authorization Bearer. Sin token, firma mala, otro secreto o malformado: 401.
- POST, PUT y el GET de borrado leen token del body. El borrado también acepta ?token= si no viene body. Esos métodos no usan Bearer. Sin token o inválido: 401.
- Rol manager al crear, editar o eliminar: 403. El admin sí puede. El manager sí puede hacer los GET.
- Ya no se aceptan altas sin token. dev-token deja de servir.
- CORS abierto. Fechas igual que ahora.

## Front

- Pantalla de login. Guarda accessToken en localStorage y entra al catálogo.
- Logout borra el token y vuelve al login.
- Sin token, las pantallas de productos redirigen al login.
- NEXT_PUBLIC_JWT_SECRET en .env y .env.example. Se envía en X-Jwt-Secret en todas las peticiones.
- GET con Authorization Bearer. Crear, editar y eliminar mandan el accessToken en token. El reintento de delete usa ese mismo token en la query.
- El secreto no se pide en el formulario.
