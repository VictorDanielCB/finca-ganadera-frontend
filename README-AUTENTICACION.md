# Integración de autenticación – Finca Ganadera

## Configuración confirmada

- URL base: `https://apifincaganadera.runasp.net`
- URL base configurada en Axios: `https://apifincaganadera.runasp.net/api`
- Inicio de sesión: `POST /Auth/login` (ruta completa: `/api/Auth/login`)
- Cuerpo JSON: `{ "correo": "...", "password": "..." }`
- Respuesta: datos del usuario y token JWT.

La configuración está en `.env` y `.env.example`. Si cambian la ruta o los nombres de campos, se actualizan allí.

## Flujo implementado

1. El usuario escribe correo y contraseña en `src/pages/Login.jsx`.
2. `src/api/auth.js` envía las credenciales al endpoint.
3. `src/context/AuthContext.jsx` extrae el JWT de la respuesta, identifica el rol (incluido el claim estándar de ASP.NET) y guarda el token de sesión.
4. `src/api/axios.js` agrega `Authorization: Bearer <token>` a las solicitudes posteriores.
5. Al recibir un `401`, se limpia la sesión y se vuelve a mostrar el login. También se comprueba la fecha `exp` al recuperar una sesión guardada.
6. Cerrar sesión elimina token y datos del usuario.

## Roles y permisos

La interfaz reconoce el rol `Administrador` y muestra controles de gestión solo para ese rol; `Empleado` queda en modo consulta. Esto solo es una ayuda visual: la API debe validar los permisos de cada endpoint y responder `403` cuando corresponda.

## Respuestas HTTP

- `200`: operación exitosa.
- `401`: credenciales incorrectas, token ausente, inválido o vencido. El frontend limpia la sesión cuando el `401` ocurre en una solicitud autenticada.
- `403`: usuario autenticado sin permiso para la operación.

## Seguridad

No se incluyen tokens JWT de prueba ni credenciales fijas en el código. Cada usuario debe iniciar sesión para recibir su propio token. Se usa `sessionStorage`, que se limpia al cerrar sesión o cerrar la pestaña. Para producción, es preferible que el backend gestione una cookie `HttpOnly`, `Secure` y `SameSite` cuando la arquitectura lo permita.

## Verificación pendiente

La estructura exacta de la respuesta del endpoint debe confirmarse con una respuesta real de login. El frontend contempla las propiedades habituales `token`, `accessToken`, `access_token` o `jwt`, y objetos de usuario en `usuario` o `user`. Si la API usa otros nombres o niveles, hay que ajustar `findToken` y `findUser` en `src/context/AuthContext.jsx`.
