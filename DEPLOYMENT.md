# Despliegue en Render con Neon

El Blueprint de [render.yaml](./render.yaml) crea una API Spring Boot como
servicio Docker y el frontend como sitio estático. Para desplegarlos, conecta
el repositorio en Render y selecciona **New + > Blueprint**.

Al crear el servicio, configura estas variables en `velvetique-api`:

- `DB_URL`: URL JDBC de Neon, por ejemplo
  `jdbc:postgresql://<host>/<database>?sslmode=require`.
- `DB_USERNAME`: usuario de la base Neon.
- `DB_PASSWORD`: contraseña de la base Neon.
- `JWT_SECRET`: clave aleatoria codificada en Base64 con al menos 32 bytes
  (por ejemplo, generar con `openssl rand -base64 32`).
- `ADMIN_BOOTSTRAP_EMAIL` y `ADMIN_BOOTSTRAP_PASSWORD`: correo y contraseña
  iniciales para crear el primer administrador. Usa una contraseña de 12 a 72
  caracteres. El usuario se crea una sola vez; cambiar estas variables no
  restablece su contraseña.
- `JWT_EXPIRATION_MINUTES` es el tiempo de vida del token (60 minutos por
  defecto).
- `CORS_ALLOWED_ORIGINS` se configura en el Blueprint con el origen del sitio
  `https://velvetique-frontend.onrender.com`.

El frontend usa `VITE_API_BASE_URL` para llamar a la API; el Blueprint lo fija a
`https://velvetique-api.onrender.com/api`. Para desarrollo local, copia
`frontend/.env.example` a `frontend/.env.local` y asegúrate de iniciar la API en
el puerto `10000`.

No guardes credenciales en el repositorio. Render proporciona `PORT` al
contenedor y Spring Boot ya lo utiliza; la aplicación escucha en `10000` si no
se define.

El catálogo y el formulario de contacto consumen la API. Registro e inicio de
sesión usan JWT; el primer administrador se inicializa mediante las variables
de bootstrap anteriores. La API calcula el total y descuenta stock al registrar
una compra. El procesamiento del pago no está conectado a una pasarela.
