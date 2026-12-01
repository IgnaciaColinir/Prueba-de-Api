# Despliegue en Render con Neon

El Blueprint de [render.yaml](./render.yaml) crea dos servicios independientes:
- **velvetique-api**: API Spring Boot empaquetada en Docker.
- **velvetique-frontend**: aplicación React/Vite publicada como sitio estático.

## 1. Preparar Neon

La base de datos debe ser PostgreSQL. En Neon copia el host, nombre de base de datos, usuario y contraseña desde el panel de conexión. No guardes la cadena real ni credenciales en Git.

En Render configura en el servicio `velvetique-api`:

- `DB_URL`: URL JDBC, por ejemplo `jdbc:postgresql://<host>/<database>?sslmode=require`.
- `DB_USERNAME`: usuario de Neon.
- `DB_PASSWORD`: contraseña de Neon.
- `JWT_SECRET`: clave aleatoria Base64 de al menos 32 bytes. Genera una con `openssl rand -base64 32`.
- `ADMIN_BOOTSTRAP_EMAIL`: correo del primer administrador (opcional).
- `ADMIN_BOOTSTRAP_PASSWORD`: contraseña inicial de 12 a 72 caracteres (opcional; debe configurarse junto con el correo).
- `JWT_EXPIRATION_MINUTES`: duración del token (60 por defecto).
- `CORS_ALLOWED_ORIGINS`: origen exacto del frontend desplegado, sin barra final.

Las variables sensibles se configuran en el panel de Render y no deben tener valores reales en `render.yaml`.

## 2. Desplegar

1. En Render selecciona **New + > Blueprint**.
2. Conecta `kennortega-debug/velvetique_api` y selecciona la rama que quieras desplegar.
3. Render leerá `render.yaml` y propondrá crear la API y el sitio estático.
4. Completa las variables secretas de la API con los valores de Neon y la clave JWT.
5. Comprueba que `CORS_ALLOWED_ORIGINS` coincide con el dominio real del frontend.
6. Despliega ambos servicios.

El contenedor escucha en `0.0.0.0` y utiliza el puerto que Render entrega mediante `PORT` (10000 como valor local por defecto).

## 3. Frontend

El sitio estático usa `VITE_API_BASE_URL` para llamar a la API. Debe apuntar a la URL pública del backend y terminar en `/api`. En desarrollo local, copia `frontend/.env.example` a `frontend/.env.local` y usa `http://localhost:10000/api`.

## 4. Comprobaciones

- Comprueba que el despliegue del backend termine correctamente.
- Consulta `/api/productos` en la URL pública de la API.
- Prueba registro, inicio de sesión y acceso de administrador.
- Comprueba catálogo, imágenes y formulario de contacto desde el frontend.
- Revisa los logs de Render si falla la conexión a Neon.

## 5. Seguridad y persistencia

- Nunca subas archivos `.env`, contraseñas, tokens ni cadenas JDBC con credenciales.
- Si una credencial llegó a publicarse en Git, rota/revoca esa credencial en Neon; borrar el valor del último commit no elimina el historial.
- La configuración actual usa `spring.jpa.hibernate.ddl-auto=update`. Para un entorno productivo estable, planifica migraciones versionadas (por ejemplo, Flyway) y cambia a `validate` después de incorporar y probar las migraciones.
- El pago no está integrado con una pasarela; no consideres el flujo de compra como procesamiento de pagos real.

## 6. Verificación local

Backend (requiere Java 21 y Maven):
```bash
mvn -B clean verify
```

Frontend (requiere Node.js 22):
```bash
cd frontend
npm ci
npm run build
```
