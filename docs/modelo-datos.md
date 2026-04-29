# Modelo de Datos

Definido en `prisma/schema.prisma`. La base de datos es PostgreSQL alojada en Supabase.

---

## Usuarios

### `User`

Usuarios del sistema. El campo `id` es un UUID sincronizado con Supabase Auth.

| Campo           | Tipo           | Descripción                          |
| --------------- | -------------- | ------------------------------------ |
| `id`            | String (UUID)  | PK, sincronizado con Supabase Auth   |
| `email`         | String (único) | Correo electrónico                   |
| `name`          | String         | Nombre de usuario                    |
| `avatarUrl`     | String?        | URL del avatar en Supabase Storage   |
| `role`          | `Role`         | Enum: USER, EDITOR, MODERATOR, ADMIN |
| `isBlocked`     | Boolean        | Si el usuario está bloqueado         |
| `approvedEdits` | Int            | Contador de ediciones aprobadas      |
| `createdAt`     | DateTime       | Fecha de registro                    |

---

## Entidades Estructurales de la IPUC

### `Persona`

Entidad transversal central. Representa cualquier persona relevante: pastores, músicos, misioneros, ancianos, autores.

| Campo             | Tipo    | Descripción                              |
| ----------------- | ------- | ---------------------------------------- |
| `nombre`          | String  | Nombre completo                          |
| `nombreArtistico` | String? | Nombre artístico (cantantes)             |
| `foto`            | String? | URL de foto                              |
| `biografia`       | String? | Texto biográfico                         |
| `fuentes`         | String  | Referencias bibliográficas (obligatorio) |
| `conyugeId`       | String? | Auto-relación para registrar cónyuge     |

**Relaciones:** AsignacionSede, AsignacionDistrito, AsignacionDirectiva, AsignacionConsistorio, AsignacionAgrupacion, AsignacionMision.

---

### `Sede`

Iglesia local, misión o iglesia internacional.

| Campo           | Tipo       | Descripción                                 |
| --------------- | ---------- | ------------------------------------------- |
| `nombreOficial` | String     | Nombre oficial de la sede                   |
| `tipo`          | `TipoSede` | SEDE_LOCAL / MISION / IGLESIA_INTERNACIONAL |
| `distritoId`    | String     | FK a Distrito                               |
| `pais`          | String     | País                                        |
| `ciudad`        | String     | Ciudad                                      |
| `anioFundacion` | Int?       | Año de fundación                            |
| `historia`      | String?    | Texto histórico                             |

---

### `Distrito`

Distrito regional de la IPUC.

| Campo                    | Tipo     | Descripción            |
| ------------------------ | -------- | ---------------------- |
| `nombre`                 | String   | Nombre del distrito    |
| `departamentosCubiertos` | String[] | Lista de departamentos |
| `historia`               | String?  | Historia del distrito  |

---

### `ObraInternacional`

Trabajo misionero internacional.

| Campo        | Tipo           | Descripción                 |
| ------------ | -------------- | --------------------------- |
| `pais`       | String         | País de la obra             |
| `anioInicio` | Int            | Año de inicio               |
| `estado`     | `EstadoMision` | EN_DESARROLLO / CONSOLIDADA |

---

### `Directiva`

Comité u organización interna de la iglesia.

| Campo   | Tipo                  | Descripción                                                                                     |
| ------- | --------------------- | ----------------------------------------------------------------------------------------------- |
| `tipo`  | `DirectivaTipo`       | JOVENES / DORCAS / OBRA_SOCIAL / ESCUELA_DOMINICAL / INSTITUTO_BIBLICO / EVANGELISMO / MISIONES |
| `nivel` | `NivelOrganizacional` | NACIONAL / DISTRITAL / LOCAL                                                                    |

---

### `Consistorio`

Concilio de ancianos.

| Campo   | Tipo                  | Descripción                  |
| ------- | --------------------- | ---------------------------- |
| `nivel` | `NivelOrganizacional` | NACIONAL / DISTRITAL / LOCAL |

---

### `Agrupacion`

Grupo musical o coral.

| Campo    | Tipo             | Descripción                                    |
| -------- | ---------------- | ---------------------------------------------- |
| `nombre` | String           | Nombre del grupo                               |
| `tipo`   | `TipoAgrupacion` | CORO / BANDA / GRUPO_VOCAL / MINISTERIO_MUSICA |

---

### `Album`

Álbum musical publicado.

| Campo             | Tipo    | Descripción                    |
| ----------------- | ------- | ------------------------------ |
| `titulo`          | String  | Título del álbum               |
| `anioLanzamiento` | Int?    | Año de lanzamiento             |
| `personaId`       | String? | FK a Persona (artista solista) |
| `agrupacionId`    | String? | FK a Agrupacion (grupo)        |

---

### `Libro`

Libro publicado por una persona de la IPUC.

| Campo             | Tipo    | Descripción        |
| ----------------- | ------- | ------------------ |
| `titulo`          | String  | Título             |
| `anioPublicacion` | Int?    | Año de publicación |
| `editorial`       | String? | Editorial          |
| `autorId`         | String  | FK a Persona       |

---

### `Evento`

Evento o congreso institucional.

| Campo         | Tipo      | Descripción       |
| ------------- | --------- | ----------------- |
| `nombre`      | String    | Nombre del evento |
| `fechaInicio` | DateTime  | Fecha de inicio   |
| `fechaFin`    | DateTime? | Fecha de fin      |
| `lugar`       | String?   | Lugar             |

---

### `Doctrina`

Tema doctrinal con definición oficial.

| Campo                 | Tipo     | Descripción                  |
| --------------------- | -------- | ---------------------------- |
| `titulo`              | String   | Título de la doctrina        |
| `descripcionOficial`  | String   | Texto oficial                |
| `referenciasBiblicas` | String[] | Citas bíblicas de referencia |

---

## Patrón de Asignaciones Temporales

Las seis tablas de asignación implementan el mismo patrón para registrar el historial de cargos de cada persona:

| Tabla                   | Relación                                 |
| ----------------------- | ---------------------------------------- |
| `AsignacionSede`        | Persona ↔ Sede (pastores)                |
| `AsignacionDistrito`    | Persona ↔ Distrito (presbíteros)         |
| `AsignacionDirectiva`   | Persona ↔ Directiva                      |
| `AsignacionConsistorio` | Persona ↔ Consistorio (ancianos)         |
| `AsignacionAgrupacion`  | Persona ↔ Agrupacion (músicos)           |
| `AsignacionMision`      | Persona ↔ ObraInternacional (misioneros) |

Campos comunes a todas:

| Campo         | Tipo               | Descripción                                |
| ------------- | ------------------ | ------------------------------------------ |
| `personaId`   | String             | FK a Persona                               |
| `[entidadId]` | String             | FK a la entidad correspondiente            |
| `cargo`       | String             | Cargo o rol en la asignación               |
| `fechaInicio` | DateTime           | Fecha de inicio                            |
| `fechaFin`    | DateTime?          | Fecha de fin (`null` = activo actualmente) |
| `estado`      | `EstadoAsignacion` | ACTIVO / HISTORICO                         |

---

## Wiki y Gestión de Contenido

### `Article`

Artículo principal de la wiki.

| Campo                   | Tipo              | Descripción                             |
| ----------------------- | ----------------- | --------------------------------------- |
| `slug`                  | String (único)    | URL amigable (generado desde el título) |
| `title`                 | String            | Título del artículo                     |
| `excerpt`               | String?           | Resumen breve para listados             |
| `category`              | `ArticleCategory` | Categoría (ver enum abajo)              |
| `status`                | `ArticleStatus`   | Estado en el flujo editorial            |
| `featured`              | Boolean           | Si es artículo destacado en la portada  |
| `isStub`                | Boolean           | Si el artículo está incompleto          |
| `coverImageUrl`         | String?           | URL de la imagen de portada             |
| `viewCount`             | Int               | Contador de visitas                     |
| `fuentes`               | String            | Referencias obligatorias                |
| `authorId`              | String            | FK a User                               |
| `personaId`             | String?           | FK opcional a entidad representada      |
| `sedeId`                | String?           | —                                       |
| `distritoId`            | String?           | —                                       |
| _(otros FK opcionales)_ | String?           | Según la categoría del artículo         |

**Enum `ArticleCategory`:**
`PASTOR`, `SEDE`, `DISTRITO`, `MISION`, `CANTANTE`, `AGRUPACION`, `ALBUM`, `LIBRO`, `EVENTO`, `DOCTRINA`, `ANCIANO`, `MISIONERO`, `DIRECTIVA`, `CONSISTORIO`, `PERSONA`

**Enum `ArticleStatus`:**
`DRAFT`, `IN_REVIEW`, `PUBLISHED`, `REJECTED`, `ARCHIVED`

---

### `ArticleVersion`

Versión histórica de un artículo. Se crea en cada publicación o revert.

| Campo       | Tipo     | Descripción                                   |
| ----------- | -------- | --------------------------------------------- |
| `articleId` | String   | FK a Article                                  |
| `content`   | Json     | Contenido completo en formato TipTap JSON     |
| `snapshot`  | Json     | Snapshot de campos estructurados del artículo |
| `editorId`  | String   | FK a User (editor que creó la versión)        |
| `comment`   | String?  | Nota sobre el cambio                          |
| `createdAt` | DateTime | Timestamp de la versión                       |

---

### `ArticleRelation`

Relación explícita entre dos artículos.

| Campo      | Tipo    | Descripción                       |
| ---------- | ------- | --------------------------------- |
| `sourceId` | String  | FK al artículo origen             |
| `targetId` | String  | FK al artículo destino            |
| `label`    | String? | Tipo o descripción de la relación |

---

## Moderación y Auditoría

### `Report`

Reporte de contenido inapropiado enviado por un usuario.

| Campo        | Tipo           | Descripción                        |
| ------------ | -------------- | ---------------------------------- |
| `articleId`  | String         | FK a Article                       |
| `reason`     | String         | Motivo del reporte                 |
| `status`     | `ReportStatus` | PENDING / RESOLVED / DISMISSED     |
| `reporterId` | String         | FK a User (quien reporta)          |
| `handlerId`  | String?        | FK a User (moderador que resuelve) |
| `notes`      | String?        | Notas del moderador                |

---

### `AuditLog`

Registro de todas las acciones administrativas y de moderación.

| Campo       | Tipo     | Descripción                             |
| ----------- | -------- | --------------------------------------- |
| `userId`    | String   | FK al usuario que realizó la acción     |
| `action`    | String   | Tipo de acción (ej. `ARTICLE_APPROVED`) |
| `target`    | String   | Entidad afectada (ej. ID del artículo)  |
| `metadata`  | Json?    | Detalles adicionales en JSON            |
| `createdAt` | DateTime | Timestamp                               |

---

### `Comment`

Comentario de un usuario en un artículo.

| Campo       | Tipo     | Descripción          |
| ----------- | -------- | -------------------- |
| `articleId` | String   | FK a Article         |
| `authorId`  | String   | FK a User            |
| `body`      | String   | Texto del comentario |
| `createdAt` | DateTime | Timestamp            |

---

### `Notification`

Notificación interna para un usuario.

| Campo       | Tipo     | Descripción                   |
| ----------- | -------- | ----------------------------- |
| `userId`    | String   | FK a User destinatario        |
| `message`   | String   | Texto de la notificación      |
| `read`      | Boolean  | Si fue leída                  |
| `link`      | String?  | URL a donde navegar al leerla |
| `createdAt` | DateTime | Timestamp                     |
