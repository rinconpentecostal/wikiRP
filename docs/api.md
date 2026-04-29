# API — Referencia de Endpoints

Todos los endpoints residen bajo `/api/`. Los que requieren autenticación validan la sesión con `requireAuth()` o `requireRole()` antes de ejecutar cualquier lógica.

**Niveles de acceso usados en esta referencia:**

- `Público` — sin autenticación
- `USER+` — cualquier usuario registrado
- `EDITOR+` — Editor, Moderador o Admin
- `MODERATOR+` — Moderador o Admin
- `ADMIN` — solo Administradores

---

## Artículos

| Método   | Ruta                                    | Acceso  | Descripción                                                                            |
| -------- | --------------------------------------- | ------- | -------------------------------------------------------------------------------------- |
| `GET`    | `/api/articles`                         | Público | Listar artículos. Soporta filtros por `status`, `category`, `authorId`, paginación.    |
| `POST`   | `/api/articles`                         | USER+   | Crear un artículo en estado `DRAFT`.                                                   |
| `GET`    | `/api/articles/[id]`                    | Público | Obtener un artículo por ID.                                                            |
| `PUT`    | `/api/articles/[id]`                    | USER+   | Actualizar campos del artículo (solo el autor o Editor+).                              |
| `DELETE` | `/api/articles/[id]`                    | USER+   | Archivar el artículo (soft delete).                                                    |
| `POST`   | `/api/articles/[id]/submit`             | USER+   | Enviar el artículo a revisión (`DRAFT` → `IN_REVIEW`).                                 |
| `POST`   | `/api/articles/[id]/approve`            | EDITOR+ | Aprobar y publicar el artículo (`IN_REVIEW` → `PUBLISHED`). Crea una `ArticleVersion`. |
| `POST`   | `/api/articles/[id]/reject`             | EDITOR+ | Rechazar el artículo (`IN_REVIEW` → `REJECTED`). Requiere motivo en el body.           |
| `GET`    | `/api/articles/[id]/versions`           | EDITOR+ | Historial de versiones del artículo.                                                   |
| `POST`   | `/api/articles/[id]/revert/[versionId]` | EDITOR+ | Revertir el artículo a una versión anterior. Genera una nueva `ArticleVersion`.        |
| `GET`    | `/api/articles/[id]/comments`           | Público | Comentarios del artículo.                                                              |
| `POST`   | `/api/articles/[id]/comments`           | USER+   | Crear un comentario.                                                                   |
| `POST`   | `/api/articles/[id]/images`             | USER+   | Subir una imagen vinculada al artículo a Supabase Storage.                             |
| `POST`   | `/api/articles/[id]/relations`          | EDITOR+ | Crear o eliminar relaciones entre artículos.                                           |
| `POST`   | `/api/articles/[id]/featured`           | EDITOR+ | Marcar o desmarcar el artículo como destacado.                                         |
| `POST`   | `/api/articles/[id]/stub`               | EDITOR+ | Marcar o desmarcar el artículo como stub (incompleto).                                 |
| `GET`    | `/api/articles/[id]/view`               | Público | Incrementar el contador de visitas (`viewCount`).                                      |

---

## Búsqueda

| Método | Ruta                    | Acceso  | Descripción                                                                |
| ------ | ----------------------- | ------- | -------------------------------------------------------------------------- |
| `GET`  | `/api/search?q=[query]` | Público | Búsqueda de texto completo en títulos y contenido de artículos publicados. |

---

## Usuarios

| Método | Ruta                    | Acceso     | Descripción                                                      |
| ------ | ----------------------- | ---------- | ---------------------------------------------------------------- | -------- | ----------- | ----------- |
| `GET`  | `/api/users`            | ADMIN      | Listar todos los usuarios con paginación.                        |
| `POST` | `/api/users/[id]/role`  | ADMIN      | Cambiar el rol de un usuario. Body: `{ role: "USER"              | "EDITOR" | "MODERATOR" | "ADMIN" }`. |
| `POST` | `/api/users/[id]/block` | MODERATOR+ | Bloquear o desbloquear un usuario. Body: `{ blocked: boolean }`. |
| `GET`  | `/api/perfil`           | USER+      | Obtener el perfil del usuario autenticado.                       |
| `POST` | `/api/perfil`           | USER+      | Actualizar nombre y/o avatar.                                    |

---

## Moderación

| Método | Ruta                | Acceso     | Descripción                                                  |
| ------ | ------------------- | ---------- | ------------------------------------------------------------ |
| `GET`  | `/api/reports`      | MODERATOR+ | Listar reportes. Filtrable por `status`.                     |
| `POST` | `/api/reports`      | USER+      | Crear un reporte sobre un artículo.                          |
| `GET`  | `/api/reports/[id]` | MODERATOR+ | Ver detalle de un reporte.                                   |
| `POST` | `/api/reports/[id]` | MODERATOR+ | Resolver (`RESOLVED`) o desestimar (`DISMISSED`) un reporte. |

---

## Dashboard

| Método | Ruta                     | Acceso     | Descripción                                                         |
| ------ | ------------------------ | ---------- | ------------------------------------------------------------------- |
| `GET`  | `/api/dashboard/queue`   | EDITOR+    | Artículos en estado `IN_REVIEW` para la cola de revisión.           |
| `GET`  | `/api/dashboard/reports` | MODERATOR+ | Resumen de reportes pendientes.                                     |
| `GET`  | `/api/dashboard/stats`   | ADMIN      | Estadísticas globales: total de artículos, usuarios, reportes, etc. |

---

## Notificaciones

| Método | Ruta                          | Acceso | Descripción                                  |
| ------ | ----------------------------- | ------ | -------------------------------------------- |
| `GET`  | `/api/notifications`          | USER+  | Notificaciones del usuario autenticado.      |
| `POST` | `/api/notifications/read-all` | USER+  | Marcar todas las notificaciones como leídas. |

---

## Comentarios

| Método   | Ruta                 | Acceso | Descripción                                                           |
| -------- | -------------------- | ------ | --------------------------------------------------------------------- |
| `PUT`    | `/api/comments/[id]` | USER+  | Editar el propio comentario.                                          |
| `DELETE` | `/api/comments/[id]` | USER+  | Eliminar el propio comentario (o cualquier comentario si es EDITOR+). |

---

## Archivos

| Método | Ruta          | Acceso | Descripción                                                                                                |
| ------ | ------------- | ------ | ---------------------------------------------------------------------------------------------------------- |
| `POST` | `/api/upload` | USER+  | Subir una imagen a Supabase Storage. Retorna la URL pública del archivo. Valida tipo MIME y tamaño máximo. |

---

## Auth

| Método | Ruta                 | Acceso | Descripción                                                                                                                     |
| ------ | -------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `GET`  | `/api/auth/callback` | —      | Callback de OAuth. Supabase redirige aquí tras el login con Google. Intercambia el code por una sesión y redirige al dashboard. |

---

## Formato de Respuestas

Las respuestas de error siguen la estructura:

```json
{
  "error": "Mensaje descriptivo del error"
}
```

Los códigos HTTP utilizados:

| Código | Significado                               |
| ------ | ----------------------------------------- |
| `200`  | OK                                        |
| `201`  | Recurso creado                            |
| `400`  | Datos inválidos (falla de validación Zod) |
| `401`  | No autenticado                            |
| `403`  | Sin permisos suficientes                  |
| `404`  | Recurso no encontrado                     |
| `500`  | Error interno del servidor                |
