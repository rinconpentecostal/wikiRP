# Autenticación y Roles

## Proveedor

La autenticación es gestionada por **Supabase Auth**. Las sesiones se mantienen mediante cookies JWT validadas en el servidor con `@supabase/ssr`.

**Métodos de inicio de sesión disponibles:**

- Email + Contraseña (con verificación de correo obligatoria)
- Google OAuth

---

## Clientes de Supabase

| Archivo                      | Contexto  | Uso                                       |
| ---------------------------- | --------- | ----------------------------------------- |
| `src/lib/supabase/client.ts` | Navegador | Componentes Client (`"use client"`)       |
| `src/lib/supabase/server.ts` | Servidor  | Server Components, API routes, middleware |

El cliente de servidor lee y escribe cookies de sesión en cada request.

---

## Utilidades de Auth

Definidas en `src/lib/auth/getUser.ts`:

```typescript
// Retorna el User de Prisma para la sesión activa, o null si no hay sesión
getAuthUser(): Promise<User | null>

// Lanza un error "UNAUTHORIZED" si no hay sesión activa
requireAuth(): Promise<User>

// Lanza "UNAUTHORIZED" sin sesión o "FORBIDDEN" si el rol es insuficiente
requireRole(minRole: "USER" | "EDITOR" | "MODERATOR" | "ADMIN"): Promise<User>
```

Uso típico en una API route:

```typescript
// Solo requiere estar autenticado
const user = await requireAuth();

// Requiere ser Editor o superior
const editor = await requireRole("EDITOR");
```

---

## Middleware

`src/middleware.ts` se ejecuta antes de cada request y aplica las siguientes reglas:

| Condición                                | Acción                  |
| ---------------------------------------- | ----------------------- |
| Sin sesión + ruta `/dashboard/**`        | Redirige a `/login`     |
| Sin sesión + ruta `/editor/**`           | Redirige a `/login`     |
| Con sesión + ruta `/login` o `/register` | Redirige a `/dashboard` |
| `user.isBlocked = true`                  | Redirige a `/bloqueado` |

---

## Jerarquía de Roles

```
ADMIN (3)
  └── MODERADOR (2)
        └── EDITOR (1)
              └── USER (0)
```

Cada rol incluye todos los permisos de los roles inferiores. `requireRole("EDITOR")` acepta a Editors, Moderadores y Admins.

---

## Matriz de Permisos

| Acción                          | Visitante | Usuario | Editor | Moderador | Admin |
| ------------------------------- | :-------: | :-----: | :----: | :-------: | :---: |
| Leer artículos publicados       |    ✅     |   ✅    |   ✅   |    ✅     |  ✅   |
| Crear borrador                  |    ❌     |   ✅    |   ✅   |    ✅     |  ✅   |
| Enviar artículo a revisión      |    ❌     |   ✅    |   ✅   |    ✅     |  ✅   |
| Publicar sin revisión previa    |    ❌     |   ❌    |   ✅   |    ✅     |  ✅   |
| Aprobar / Rechazar ediciones    |    ❌     |   ❌    |   ✅   |    ✅     |  ✅   |
| Revertir a versión anterior     |    ❌     |   ❌    |   ✅   |    ✅     |  ✅   |
| Marcar artículo como destacado  |    ❌     |   ❌    |   ✅   |    ✅     |  ✅   |
| Marcar artículo como stub       |    ❌     |   ❌    |   ✅   |    ✅     |  ✅   |
| Reportar contenido              |    ❌     |   ✅    |   ✅   |    ✅     |  ✅   |
| Gestionar reportes              |    ❌     |   ❌    |   ❌   |    ✅     |  ✅   |
| Bloquear / desbloquear usuarios |    ❌     |   ❌    |   ❌   |    ✅     |  ✅   |
| Asignar roles a usuarios        |    ❌     |   ❌    |   ❌   |    ❌     |  ✅   |
| Ver estadísticas del sistema    |    ❌     |   ❌    |   ❌   |    ❌     |  ✅   |

---

## Service Role Key

La `SUPABASE_SERVICE_ROLE_KEY` otorga acceso administrativo completo a la base de datos, saltando las políticas RLS de Supabase. Solo se utiliza en el servidor (API routes, Server Components) y **nunca** debe exponerse al cliente. No tiene el prefijo `NEXT_PUBLIC_`.
