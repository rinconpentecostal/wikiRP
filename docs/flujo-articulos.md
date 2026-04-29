# Flujo de Artículos

## Diagrama de Estados

```
                    ┌─────────────────────────────┐
                    │                             │
              [Autor edita]               [Autor corrige]
                    │                             │
                    ▼                             │
 ┌──────────────────────────────────────────────────────────────────┐
 │                          DRAFT                                   │
 │  Visible solo para el autor y Editors/Admins                     │
 └──────────────────────────────────────────────────────────────────┘
                    │
          [Autor envía a revisión]
                    │
                    ▼
 ┌──────────────────────────────────────────────────────────────────┐
 │                        IN_REVIEW                                 │
 │  Aparece en la cola de revisión de Editors                       │
 └──────────────────────────────────────────────────────────────────┘
                    │
         ┌──────────┴──────────┐
         │                     │
 [Editor aprueba]      [Editor rechaza]
         │                     │
         ▼                     ▼
   PUBLISHED              REJECTED ──────► vuelve a DRAFT
   (público)              (notifica al autor)
         │
         │
 [Eliminación suave]
         │
         ▼
    ARCHIVED
  (no se borra de BD)
```

---

## Descripción de cada Estado

### DRAFT

- El autor crea o modifica el artículo libremente.
- Solo visible para el propio autor, Editors, Moderadores y Admins.
- El borrador puede guardarse parcialmente y continuar más tarde.
- El autor puede enviar a revisión cuando lo considere listo.

### IN_REVIEW

- El artículo está en espera de revisión editorial.
- Aparece en la **cola de revisión** del dashboard (visible para Editors+).
- El autor no puede editar el contenido mientras está en este estado.
- Un Editor puede aprobar, rechazar o devolver observaciones.

### PUBLISHED

- El artículo es visible públicamente en el wiki.
- Al publicarse se crea automáticamente un registro en `ArticleVersion` con el contenido aprobado.
- Cualquier edición posterior de un usuario no-Editor vuelve el artículo a `IN_REVIEW`.
- Un Editor puede editar y publicar directamente sin pasar por revisión.

### REJECTED

- El Editor rechazó el artículo con un motivo.
- Se notifica al autor.
- El artículo regresa al estado `DRAFT` para que el autor realice correcciones.

### ARCHIVED

- Eliminación suave: el artículo desaparece del wiki público pero permanece en la base de datos.
- Solo Editors y superiores pueden archivar artículos.
- Permite recuperación del contenido si es necesario.

---

## Versionado

Cada vez que un artículo se publica (o se revierte a una versión anterior) se genera un registro en `ArticleVersion` con:

- **`content`**: Contenido completo en formato TipTap JSON.
- **`snapshot`**: Snapshot de los campos estructurados del artículo en ese momento.
- **`editorId`**: Usuario que realizó la publicación o revert.
- **`comment`**: Nota opcional del editor sobre el cambio.

Los Editors pueden ver el historial completo de versiones desde el dashboard y revertir a cualquier versión anterior con un solo clic. El revert también genera una nueva `ArticleVersion`, manteniendo el historial íntegro.

---

## Notificaciones Generadas

| Evento                             | Destinatario                   |
| ---------------------------------- | ------------------------------ |
| Artículo aprobado                  | Autor                          |
| Artículo rechazado                 | Autor (con motivo del rechazo) |
| Nuevo artículo en cola de revisión | Editors (según configuración)  |
| Reporte resuelto                   | Usuario que reportó            |
