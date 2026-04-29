# Seguridad

## Cabeceras HTTP

Configuradas en `next.config.mjs` y aplicadas en cada respuesta del servidor:

| Cabecera                  | Valor                                      | Propósito                                |
| ------------------------- | ------------------------------------------ | ---------------------------------------- |
| `Content-Security-Policy` | Ver detalle abajo                          | Previene XSS y ataques de inyección      |
| `X-Frame-Options`         | `DENY`                                     | Previene clickjacking                    |
| `X-Content-Type-Options`  | `nosniff`                                  | Previene MIME type sniffing              |
| `Referrer-Policy`         | `strict-origin-when-cross-origin`          | Limita información enviada en el Referer |
| `Permissions-Policy`      | `camera=(), microphone=(), geolocation=()` | Deshabilita acceso a hardware sensible   |

### Content-Security-Policy

La CSP permite:

- Scripts desde el mismo origen y Google (para OAuth).
- Estilos desde el mismo origen.
- Imágenes desde el mismo origen y Supabase Storage.
- Frames y form actions solo desde el mismo origen.

Cualquier recurso externo que se añada a la aplicación debe ser incluido explícitamente en la CSP.

---

## Validación de Entrada

Toda entrada de usuario pasa por un esquema **Zod** antes de procesarse en la API:

```typescript
// Ejemplo de validación en un API route
const body = await request.json();
const parsed = articleSchema.safeParse(body);

if (!parsed.success) {
  return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
}
```

Los esquemas se centralizan en `src/lib/validations/`. Esto garantiza:

- Tipos correctos (string, number, enum).
- Longitudes máximas y mínimas.
- Campos requeridos vs. opcionales.
- Formatos válidos (URLs, emails, slugs).

---

## Autorización

Cada endpoint valida el rol del usuario antes de ejecutar cualquier operación:

```typescript
// Requiere autenticación
const user = await requireAuth();

// Requiere rol mínimo de Editor
const editor = await requireRole("EDITOR");

// Requiere ser el autor del artículo o tener rol Editor+
if (article.authorId !== user.id && user.role === "USER") {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
```

La validación de sesión se basa en el JWT de Supabase verificado en el servidor, no en datos del cliente.

---

## Protección de Rutas (Middleware)

`src/middleware.ts` intercepta todos los requests antes de que lleguen a las páginas o API routes. Esto garantiza que, incluso si un usuario intenta acceder directamente a una URL protegida, sea redirigido sin ejecutar ningún código de la página.

---

## Gestión de Imágenes

Las imágenes subidas por usuarios pasan por las siguientes validaciones antes de almacenarse en Supabase Storage:

- **Tipo MIME**: Solo se aceptan `image/jpeg`, `image/png`, `image/webp`, `image/gif`.
- **Tamaño máximo**: Definido en el endpoint `/api/upload`.
- **Nombre de archivo**: Se genera un nombre aleatorio (UUID) en el servidor; el nombre original del usuario nunca llega al storage, evitando path traversal.

---

## Service Role Key

La `SUPABASE_SERVICE_ROLE_KEY` bypasea las políticas RLS de Supabase y tiene acceso completo a la base de datos. Se utiliza exclusivamente en:

- API routes del servidor.
- Server Components de Next.js.

Nunca debe aparecer en código que se ejecute en el navegador ni en variables con el prefijo `NEXT_PUBLIC_`.

---

## Usuarios Bloqueados

El bloqueo de usuarios se aplica a nivel de middleware: cualquier usuario con `isBlocked = true` es redirigido a `/bloqueado` antes de que su request llegue a ninguna ruta protegida. Esto impide que un usuario bloqueado interactúe con la API aunque tenga una sesión JWT válida.

---

## Auditoría

Todas las acciones de moderación y administración quedan registradas en la tabla `AuditLog` con:

- El usuario que realizó la acción.
- El tipo de acción.
- La entidad afectada.
- Un timestamp.

Esto permite rastrear quién aprobó, rechazó, bloqueó o cambió roles en la plataforma.
