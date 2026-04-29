# Convenciones y Estilo de Código

## TypeScript

- **Modo estricto** habilitado en `tsconfig.json` (`"strict": true`).
- Preferir `type` sobre `interface` para tipos de datos; usar `interface` para contratos de objetos que puedan extenderse.
- Los tipos compartidos entre múltiples archivos se definen en `src/types/`.
- Los esquemas de validación (Zod) se centralizan en `src/lib/validations/`.

---

## Importaciones

Se usa el alias `@/` para importaciones absolutas desde `src/`:

```typescript
// Correcto
import { cn } from "@/lib/utils";
import type { ArticleWithAuthor } from "@/types/article";

// Evitar
import { cn } from "../../lib/utils";
```

El alias está configurado en `tsconfig.json` y resuelto por Next.js automáticamente.

---

## Convenciones de Archivos y Carpetas

| Patrón           | Uso                                    |
| ---------------- | -------------------------------------- |
| `PascalCase.tsx` | Componentes React                      |
| `camelCase.ts`   | Utilidades, hooks, librerías           |
| `kebab-case/`    | Carpetas de rutas (Next.js App Router) |
| `page.tsx`       | Página de una ruta de Next.js          |
| `layout.tsx`     | Layout compartido de rutas anidadas    |
| `route.ts`       | API route handler                      |
| `loading.tsx`    | UI de carga (Suspense boundary)        |
| `error.tsx`      | UI de error de esa ruta                |

---

## Componentes React

- Los componentes de servidor (Server Components) no tienen la directiva `"use client"`. Son la opción predeterminada en el App Router de Next.js 14.
- Los componentes de cliente que necesitan interactividad (estado, eventos) incluyen `"use client"` al inicio del archivo.
- Los props se tipan con `type` en el mismo archivo si son simples, o en `src/types/` si son compartidos.

```tsx
// Componente de servidor (por defecto)
export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const article = await getArticle(params.slug);
  return <ArticleContent article={article} />;
}

// Componente de cliente
("use client");
export function LikeButton({ articleId }: { articleId: string }) {
  const [liked, setLiked] = useState(false);
  // ...
}
```

---

## Clases CSS con Tailwind

Se usa la función `cn()` de `src/lib/utils.ts` (combina `clsx` y `tailwind-merge`) para aplicar clases condicionalmente y resolver conflictos de Tailwind:

```tsx
import { cn } from "@/lib/utils";

<div className={cn("px-4 py-2", isActive && "bg-blue-500", className)} />;
```

El plugin de Prettier para Tailwind ordena automáticamente las clases al guardar.

---

## API Routes

Cada handler sigue el mismo patrón:

```typescript
export async function POST(request: Request) {
  try {
    // 1. Autenticación / autorización
    const user = await requireRole("EDITOR");

    // 2. Validación de entrada
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    // 3. Lógica de negocio con Prisma
    const result = await prisma.article.update({ ... });

    // 4. Respuesta
    return NextResponse.json(result);
  } catch (error) {
    if (error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (error.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
```

---

## Slugs

La función `slugify()` en `src/lib/slugify.ts`:

1. Convierte el título a minúsculas.
2. Reemplaza acentos y caracteres especiales.
3. Reemplaza espacios por guiones.
4. Verifica en la base de datos que el slug no existe.
5. Si existe, agrega un sufijo numérico (`-2`, `-3`, etc.).

---

## Commits

No hay una convención de commits estrictamente definida, pero se recomienda usar el formato:

```
tipo: descripción breve en imperativo

feat: agregar historial de versiones
fix: corregir redirección tras login
refactor: extraer lógica de slugify a lib
docs: actualizar guía de instalación
```

---

## Formato de Código

- **Prettier** formatea automáticamente al hacer commit (vía Husky + lint-staged).
- Configuración en `.prettierrc`: usar las opciones del proyecto (semi, singleQuote, etc.).
- **ESLint** con el preset de Next.js detecta errores comunes de React y accesibilidad.

Para formatear manualmente antes de un commit:

```bash
npx prettier --write .
npx eslint . --fix
```
