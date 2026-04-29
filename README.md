# Rincón Pentecostal

Wiki institucional colaborativa de la Iglesia Pentecostal Unida de Colombia (IPUC).

Plataforma para documentar pastores, sedes, distritos, doctrina, música y eventos de la organización, con flujo editorial, versionado de artículos y sistema de roles.

## Documentación

La documentación técnica completa está en la carpeta [`docs/`](docs/index.md):

| Archivo                                       | Contenido                              |
| --------------------------------------------- | -------------------------------------- |
| [stack.md](docs/stack.md)                     | Tecnologías y frameworks               |
| [estructura.md](docs/estructura.md)           | Árbol de directorios                   |
| [modelo-datos.md](docs/modelo-datos.md)       | Entidades de Prisma y relaciones       |
| [autenticacion.md](docs/autenticacion.md)     | Supabase Auth, roles y permisos        |
| [flujo-articulos.md](docs/flujo-articulos.md) | Estados del artículo y flujo editorial |
| [api.md](docs/api.md)                         | Referencia de endpoints                |
| [componentes.md](docs/componentes.md)         | Componentes React principales          |
| [configuracion.md](docs/configuracion.md)     | Variables de entorno                   |
| [instalacion.md](docs/instalacion.md)         | Setup local y scripts                  |
| [despliegue.md](docs/despliegue.md)           | Despliegue en Vercel y Supabase        |
| [seguridad.md](docs/seguridad.md)             | Cabeceras HTTP y autorización          |
| [convenciones.md](docs/convenciones.md)       | Estilo de código                       |
| [hoja-de-ruta.md](docs/hoja-de-ruta.md)       | Estado actual y roadmap                |

## Inicio Rápido

```bash
npm install
cp .env.example .env.local   # completar con valores de Supabase
npx prisma generate
npx prisma db push
npm run dev
```

Ver [docs/instalacion.md](docs/instalacion.md) para instrucciones detalladas.
