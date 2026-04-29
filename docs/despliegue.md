# Despliegue en Producción

## Vercel (recomendado)

Vercel es la plataforma de despliegue nativa de Next.js y la recomendada para este proyecto.

### Pasos

1. Conectar el repositorio de GitHub en el [dashboard de Vercel](https://vercel.com/new).
2. En **Environment Variables**, agregar todas las variables de `.env.example` con sus valores de producción.
3. Asegurarse de que `DATABASE_URL` usa la URL de pgBouncer (modo transacción), no la directa. Esto es necesario para el entorno serverless.
4. Hacer deploy. Vercel detecta automáticamente que es un proyecto Next.js.

### Redeploy automático

Vercel hace un nuevo despliegue automáticamente con cada push a la rama principal (main/master).

### Variables de entorno por entorno

Vercel permite configurar variables distintas para **Production**, **Preview** y **Development**. Usar `NEXT_PUBLIC_APP_URL` con el dominio de producción en el entorno Production.

---

## Supabase — Configuraciones Requeridas

### Auth → URL Configuration

En **Supabase Dashboard → Authentication → URL Configuration**:

- **Site URL**: URL del dominio de producción (ej. `https://rinconpentecostal.com`).
- **Redirect URLs**: Agregar `https://rinconpentecostal.com/api/auth/callback` para el callback de OAuth.

### Auth → Email Templates

Personalizar los templates de:

- Confirmación de email de registro.
- Restablecimiento de contraseña.

Usar el nombre de la aplicación (`Rincón Pentecostal`) y colores de marca en los templates.

### Auth → Providers → Google

1. En Google Cloud Console, crear credenciales OAuth 2.0.
2. URI de redirección autorizado: `https://[project-ref].supabase.co/auth/v1/callback`.
3. Pegar **Client ID** y **Client Secret** en Supabase → Authentication → Providers → Google → Enable.

### Storage — Buckets

Crear los siguientes buckets en **Supabase Dashboard → Storage**:

| Bucket           | Acceso            | Uso                              |
| ---------------- | ----------------- | -------------------------------- |
| `avatars`        | Público (lectura) | Fotos de perfil de usuarios      |
| `article-images` | Público (lectura) | Imágenes de artículos y portadas |

Configurar políticas RLS para permitir escritura solo a usuarios autenticados y lectura pública.

### Base de Datos — Migraciones

Aplicar las migraciones al crear el proyecto por primera vez:

**Opción A** — Desde el SQL editor de Supabase:

1. Abrir **Supabase Dashboard → SQL Editor**.
2. Pegar el contenido de `migration.sql` y ejecutar.

**Opción B** — Con Prisma Migrate:

```bash
# Requiere DIRECT_URL configurada en .env.local
npx prisma migrate deploy
```

---

## Dominio Personalizado

1. En **Vercel → Project → Settings → Domains**: agregar el dominio.
2. Configurar los registros DNS según las instrucciones de Vercel (normalmente un CNAME o A record).
3. Actualizar `NEXT_PUBLIC_APP_URL` y la **Site URL** de Supabase con el dominio final.
4. Actualizar el **Redirect URI** en Google Cloud Console con el nuevo dominio.

---

## Checklist de Despliegue

- [ ] Variables de entorno de producción configuradas en Vercel
- [ ] `DATABASE_URL` apunta a pgBouncer (puerto 6543)
- [ ] Site URL y Redirect URLs actualizados en Supabase Auth
- [ ] Google OAuth configurado con URI de producción
- [ ] Buckets de Storage creados con políticas correctas
- [ ] Migración de base de datos aplicada
- [ ] Dominio personalizado apuntando a Vercel
- [ ] SSL habilitado (automático en Vercel)
- [ ] Primer usuario Admin configurado
