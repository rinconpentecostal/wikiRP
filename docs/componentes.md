# Componentes Principales

## Editor TipTap (`src/components/editor/`)

Editor WYSIWYG basado en [TipTap](https://tiptap.dev/) para la creación y edición de artículos.

**Extensiones activas:**

| Extensión        | Funcionalidad                                                          |
| ---------------- | ---------------------------------------------------------------------- |
| `StarterKit`     | Negritas, itálicas, listas, encabezados H1-H6, citas, línea horizontal |
| `Image`          | Inserción y alineación de imágenes                                     |
| `Link`           | Hipervínculos con detección automática                                 |
| `CharacterCount` | Contador de caracteres y palabras                                      |
| `Placeholder`    | Texto de ayuda cuando el editor está vacío                             |

El contenido se almacena en formato **TipTap JSON**, que es serializable, versionable y se puede renderizar tanto en el servidor como en el cliente.

**Componentes del editor:**

- `Editor.tsx` — instancia principal del editor TipTap con configuración.
- `Toolbar.tsx` — barra de herramientas de formato (negritas, listas, links, etc.).
- `ImageUpload.tsx` — diálogo para subir imágenes al artículo via `/api/articles/[id]/images`.

---

## Wiki (`src/components/wiki/`)

Componentes para la visualización pública de artículos y navegación.

| Componente        | Descripción                                                                           |
| ----------------- | ------------------------------------------------------------------------------------- |
| `ArticleCard`     | Tarjeta de previsualización para listados (título, imagen, categoría, excerpt).       |
| `ArticleContent`  | Renderiza el contenido TipTap JSON a HTML usando el renderer de TipTap sin el editor. |
| `ArticleHeader`   | Cabecera del artículo: título, categoría, autor, fecha de última edición.             |
| `RelatedArticles` | Sección lateral o inferior con artículos relacionados.                                |
| `TableOfContents` | Índice de navegación generado dinámicamente desde los encabezados del artículo.       |
| `PrintButton`     | Botón que llama a `window.print()` con estilos de impresión aplicados.                |

---

## Dashboard (`src/components/dashboard/`)

Componentes del panel administrativo. Solo accesibles para usuarios autenticados con el rol correspondiente.

| Componente       | Acceso mínimo | Descripción                                                                                                    |
| ---------------- | ------------- | -------------------------------------------------------------------------------------------------------------- |
| `Sidebar`        | USER          | Navegación lateral del dashboard, con ítems filtrados por rol del usuario.                                     |
| `ArticleEditor`  | USER          | Formulario completo para crear y editar artículos: campos estructurados + editor TipTap + gestión de imágenes. |
| `ReviewQueue`    | EDITOR        | Lista de artículos en `IN_REVIEW` con acciones de aprobar/rechazar.                                            |
| `VersionHistory` | EDITOR        | Historial de versiones de un artículo con opción de revert.                                                    |
| `ReportList`     | MODERATOR     | Lista de reportes de contenido con filtros por estado y acciones de resolución.                                |
| `UserTable`      | ADMIN         | Tabla de usuarios con cambio de rol y bloqueo.                                                                 |
| `StatsOverview`  | ADMIN         | Tarjetas de estadísticas globales del sistema.                                                                 |

---

## Layout (`src/components/layout/`)

Componentes estructurales compartidos por el wiki público.

| Componente    | Descripción                                                                           |
| ------------- | ------------------------------------------------------------------------------------- |
| `Header`      | Barra superior con logo, búsqueda, ThemeToggle y menú de usuario (avatar + dropdown). |
| `Navbar`      | Menú de navegación principal con categorías del wiki.                                 |
| `ThemeToggle` | Botón para alternar entre modo oscuro y claro. Usa `next-themes`.                     |

---

## Perfil (`src/components/perfil/`)

| Componente         | Descripción                                                         |
| ------------------ | ------------------------------------------------------------------- |
| `ProfileForm`      | Formulario para actualizar nombre y avatar del usuario autenticado. |
| `ContributionList` | Lista de artículos en los que el usuario ha colaborado.             |

---

## UI (`src/components/ui/`)

Componentes primitivos de [shadcn/ui](https://ui.shadcn.com/). Son componentes accesibles construidos sobre Radix UI y estilizados con Tailwind CSS. Se usan directamente en los demás componentes de la aplicación.

Incluye: `Button`, `Input`, `Textarea`, `Select`, `Dialog`, `Sheet`, `Tabs`, `Badge`, `Avatar`, `Tooltip`, `DropdownMenu`, `Card`, `Skeleton`, entre otros.

---

## Hooks (`src/hooks/`)

Custom hooks reutilizables en componentes cliente.

| Hook       | Descripción                                                                |
| ---------- | -------------------------------------------------------------------------- |
| `useUser`  | Retorna el usuario autenticado actual desde el contexto de sesión.         |
| `useToast` | Wrapper sobre Sonner para disparar notificaciones toast de forma sencilla. |
