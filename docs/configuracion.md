# Configuración del Entorno

## Archivo `.env.local`

Copia `.env.example` a `.env.local` y completa los valores con los datos de tu proyecto en Supabase.

```env
# ── Base de datos ──────────────────────────────────────────────────────────────
# Conexión vía pgBouncer en modo transacción.
# Obligatoria para Prisma en entornos serverless (Vercel).
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"

# Conexión directa en modo sesión.
# Requerida por Prisma para ejecutar migraciones (prisma migrate / db push).
DIRECT_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"

# ── Supabase ───────────────────────────────────────────────────────────────────
# URL pública del proyecto Supabase.
NEXT_PUBLIC_SUPABASE_URL="https://[project-ref].supabase.co"

# Clave anónima (segura para exponer al cliente).
NEXT_PUBLIC_SUPABASE_ANON_KEY="[anon-key]"

# Clave de servicio con permisos de administrador.
# Solo se usa en el servidor. NUNCA exponerla en el cliente.
SUPABASE_SERVICE_ROLE_KEY="[service-role-key]"

# ── Aplicación ─────────────────────────────────────────────────────────────────
# URL base de la aplicación. Usada para generar links en emails y callbacks OAuth.
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Nombre de la aplicación mostrado en la UI.
NEXT_PUBLIC_APP_NAME="Rincón Pentecostal"
```

---

## Variables por Contexto

| Variable                        | Servidor | Cliente | Descripción                             |
| ------------------------------- | :------: | :-----: | --------------------------------------- |
| `DATABASE_URL`                  |    ✅    |   ❌    | Conexión pgBouncer para Prisma          |
| `DIRECT_URL`                    |    ✅    |   ❌    | Conexión directa para migraciones       |
| `NEXT_PUBLIC_SUPABASE_URL`      |    ✅    |   ✅    | URL del proyecto Supabase               |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` |    ✅    |   ✅    | Clave pública de Supabase Auth          |
| `SUPABASE_SERVICE_ROLE_KEY`     |    ✅    |   ❌    | Clave admin de Supabase (solo servidor) |
| `NEXT_PUBLIC_APP_URL`           |    ✅    |   ✅    | URL base de la app                      |
| `NEXT_PUBLIC_APP_NAME`          |    ✅    |   ✅    | Nombre de la app                        |

> Las variables con el prefijo `NEXT_PUBLIC_` son incluidas en el bundle del cliente por Next.js. Las demás son exclusivas del servidor.

---

## Dónde obtener los valores

### Supabase

1. Ir a [supabase.com](https://supabase.com) → proyecto → **Settings** → **API**.
2. Copiar **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`.
3. Copiar **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Copiar **service_role secret** → `SUPABASE_SERVICE_ROLE_KEY`.
5. Ir a **Settings** → **Database** → **Connection string** → copiar la URI de pgBouncer y la directa.

### Google OAuth (para login con Google)

1. Ir a [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials.
2. Crear credenciales OAuth 2.0 de tipo "Web application".
3. Agregar el URI de redirección: `https://[project-ref].supabase.co/auth/v1/callback`.
4. En Supabase → **Authentication** → **Providers** → **Google**: pegar Client ID y Client Secret.
