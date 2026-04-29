# Hoja de Ruta

## MVP — Completado

Funcionalidades implementadas en la versión inicial:

- [x] Autenticación con Supabase (email + Google OAuth)
- [x] Verificación de email al registrarse
- [x] CRUD de artículos con editor TipTap enriquecido
- [x] Categorías de artículos (15 categorías IPUC)
- [x] Flujo editorial: DRAFT → IN_REVIEW → PUBLISHED / REJECTED
- [x] Historial de versiones de artículos
- [x] Reversión a versión anterior
- [x] Sistema de roles: USER, EDITOR, MODERATOR, ADMIN
- [x] Dashboard diferenciado por rol
- [x] Cola de revisión para Editors
- [x] Sistema de reportes de contenido
- [x] Gestión de reportes (Moderadores)
- [x] Bloqueo de usuarios (Moderadores)
- [x] Gestión de roles (Admin)
- [x] Búsqueda de artículos
- [x] Gestión de imágenes (portada + galería en artículo)
- [x] Notificaciones internas
- [x] Perfiles de usuario con avatar
- [x] Relaciones entre artículos
- [x] Contador de visitas en artículos
- [x] Artículos destacados
- [x] Modo oscuro / claro
- [x] Cabeceras de seguridad HTTP
- [x] Auditoría de acciones administrativas (AuditLog)

---

## Fase 2 — Próximas Funcionalidades

Mejoras planificadas para la siguiente fase de desarrollo:

- [ ] **Insignias de contribuidores** — sistema de gamificación para incentivar la participación (ej. "10 artículos aprobados").
- [ ] **Etiqueta visual de stub** — indicador prominente en artículos marcados como incompletos con llamada a la acción para editarlos.
- [ ] **Mapa interactivo de sedes** — visualización geográfica de sedes y distritos de la IPUC en Colombia.
- [ ] **Dashboard de estadísticas avanzado** — gráficas de actividad, artículos más visitados, contribuidores más activos.
- [ ] **Tabla de contenidos en artículos largos** — índice de navegación flotante generado desde los encabezados.
- [ ] **Página de estructura organizacional** — árbol jerárquico interactivo de distritos, sedes y pastores.
- [ ] **Exportar artículo a PDF** — generación de PDF listo para imprimir.

---

## Fase 3 — Visión a Largo Plazo

- [ ] **API pública** — endpoints de solo lectura con autenticación por API key, documentados con OpenAPI/Swagger. Para que terceros puedan integrar el contenido.
- [ ] **Progressive Web App (PWA)** — soporte offline y experiencia móvil mejorada.
- [ ] **Soporte multiidioma** — inglés y portugués como primeras lenguas adicionales (comunidades de la IPUC internacional).
- [ ] **Open Graph enriquecido** — previsualizaciones al compartir artículos en redes sociales (imagen dinámica con título y categoría).
- [ ] **Panel de donaciones** — integración con pasarela de pago para apoyar el mantenimiento de la plataforma.
- [ ] **Comentarios enriquecidos** — respuestas anidadas, reacciones, menciones a usuarios.
- [ ] **Búsqueda avanzada** — filtros por categoría, fecha, autor, con índice de texto completo en PostgreSQL (`pg_search`).

---

## Deuda Técnica Conocida

- Migrar de `prisma db push` a migraciones formales (`prisma migrate`) para mayor control en producción.
- Añadir tests unitarios para las utilidades de `src/lib/`.
- Añadir tests de integración para los endpoints críticos de la API.
- Implementar rate limiting en los endpoints de la API para prevenir abuso.
- Agregar índices de base de datos en campos frecuentemente buscados (`slug`, `status`, `category`).
