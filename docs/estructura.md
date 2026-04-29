# Estructura del Proyecto

```
rincon-pentecostal/
├── prisma/
│   └── schema.prisma          # Modelo de datos completo (Prisma)
│
├── public/                    # Assets estáticos
│
├── docs/                      # Documentación técnica
│
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── (auth)/            # Rutas públicas de autenticación
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── verify-email/
│   │   │
│   │   ├── (wiki)/            # Rutas públicas del wiki
│   │   │   ├── page.tsx           # Página de inicio
│   │   │   ├── [slug]/            # Artículo individual
│   │   │   ├── categoria/[cat]/   # Artículos por categoría
│   │   │   └── buscar/            # Resultados de búsqueda
│   │   │
│   │   ├── dashboard/         # Panel protegido (requiere sesión)
│   │   │   ├── page.tsx           # Inicio del dashboard
│   │   │   ├── articulos/         # Gestión de artículos propios
│   │   │   ├── cola-revision/     # Cola de revisión (Editor+)
│   │   │   ├── reportes/          # Gestión de reportes (Moderador+)
│   │   │   └── usuarios/          # Gestión de usuarios (Admin)
│   │   │
│   │   ├── api/               # Endpoints de la API REST
│   │   │   ├── articles/
│   │   │   ├── users/
│   │   │   ├── reports/
│   │   │   ├── notifications/
│   │   │   ├── search/
│   │   │   ├── upload/
│   │   │   ├── perfil/
│   │   │   ├── comments/
│   │   │   ├── dashboard/
│   │   │   └── auth/callback/
│   │   │
│   │   ├── bloqueado/         # Página para usuarios bloqueados
│   │   └── layout.tsx         # Layout raíz (providers, fuentes)
│   │
│   ├── components/
│   │   ├── ui/                # Componentes shadcn/ui primitivos
│   │   ├── editor/            # Editor TipTap y barra de herramientas
│   │   ├── dashboard/         # Componentes del panel admin
│   │   ├── wiki/              # Componentes de visualización de artículos
│   │   ├── layout/            # Header, Navbar, ThemeToggle
│   │   └── perfil/            # Perfil de usuario
│   │
│   ├── hooks/                 # Custom React hooks reutilizables
│   │
│   ├── lib/
│   │   ├── auth/
│   │   │   └── getUser.ts     # getAuthUser, requireAuth, requireRole
│   │   ├── supabase/
│   │   │   ├── client.ts      # Cliente Supabase (navegador)
│   │   │   └── server.ts      # Cliente Supabase (servidor / SSR)
│   │   ├── validations/       # Esquemas Zod por entidad
│   │   ├── prisma.ts          # Singleton del cliente Prisma
│   │   ├── slugify.ts         # Generación de slugs únicos
│   │   └── utils.ts           # Utilidad cn() para clases CSS
│   │
│   ├── types/                 # Definiciones TypeScript compartidas
│   └── middleware.ts          # Protección de rutas y redirecciones
│
├── .env.example               # Plantilla de variables de entorno
├── next.config.mjs            # Configuración de Next.js y cabeceras de seguridad
├── tailwind.config.ts         # Configuración de Tailwind CSS
├── tsconfig.json              # Configuración de TypeScript
└── package.json               # Dependencias y scripts
```

## Grupos de rutas

Next.js App Router usa **route groups** con paréntesis para agrupar rutas sin afectar la URL:

- `(auth)` — páginas de login, registro y verificación de email. Comparten un layout propio sin el header del wiki.
- `(wiki)` — páginas públicas. Comparten el layout con header y navbar del wiki.

## Convención de archivos especiales

| Archivo         | Propósito                              |
| --------------- | -------------------------------------- |
| `page.tsx`      | Página renderizable de una ruta        |
| `layout.tsx`    | Layout compartido por rutas anidadas   |
| `route.ts`      | API route handler (GET, POST, etc.)    |
| `loading.tsx`   | Skeleton mostrado durante la carga     |
| `error.tsx`     | UI de error para esa ruta              |
| `middleware.ts` | Lógica ejecutada antes de cada request |
