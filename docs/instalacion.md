# Instalación y Desarrollo Local

## Requisitos Previos

- **Node.js** >= 18
- **npm** >= 9 (incluido con Node.js)
- Una cuenta y proyecto activo en [Supabase](https://supabase.com)

---

## Pasos de Instalación

```bash
# 1. Clonar el repositorio
git clone <url-del-repo>
cd rincon-pentecostal

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con los valores del proyecto Supabase
# Ver docs/configuracion.md para obtener cada valor

# 4. Generar el cliente de Prisma
npx prisma generate

# 5. Aplicar el esquema a la base de datos
npx prisma db push
# Alternativa: ejecutar migration.sql directamente en el SQL editor de Supabase

# 6. Iniciar el servidor de desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`.

---

## Scripts Disponibles

| Script                      | Descripción                                                               |
| --------------------------- | ------------------------------------------------------------------------- |
| `npm run dev`               | Servidor de desarrollo con hot-reload en `localhost:3000`                 |
| `npm run build`             | Build de producción optimizado                                            |
| `npm run start`             | Inicia el servidor de producción (requiere build previo)                  |
| `npm run lint`              | Ejecuta ESLint sobre el código fuente                                     |
| `npx prisma studio`         | Abre la interfaz visual de la base de datos en `localhost:5555`           |
| `npx prisma generate`       | Regenera el cliente Prisma tras cambios en `schema.prisma`                |
| `npx prisma db push`        | Sincroniza el schema con la base de datos sin crear archivos de migración |
| `npx prisma migrate dev`    | Crea y aplica una nueva migración (entorno de desarrollo)                 |
| `npx prisma migrate deploy` | Aplica migraciones pendientes (entorno de producción)                     |

---

## Flujo de Trabajo Habitual

### Modificar el schema de base de datos

1. Editar `prisma/schema.prisma`.
2. Ejecutar `npx prisma db push` en desarrollo (refleja el cambio directamente).
3. Ejecutar `npx prisma generate` para actualizar el cliente.
4. En producción, crear una migración formal con `npx prisma migrate dev --name descripcion`.

### Añadir un componente de shadcn/ui

```bash
npx shadcn@latest add [nombre-componente]
# Ejemplo: npx shadcn@latest add dialog
```

El componente se genera en `src/components/ui/`.

### Pre-commit Hooks

Husky ejecuta automáticamente `lint-staged` antes de cada commit, que corre:

- ESLint con auto-fix sobre los archivos `.ts` y `.tsx` modificados.
- Prettier sobre todos los archivos modificados.

Si el pre-commit falla, corregir los errores indicados antes de volver a hacer commit.

---

## Primer Usuario Admin

Tras crear el primer usuario mediante registro normal, su rol por defecto es `USER`. Para promoverlo a Admin:

1. Abrir Prisma Studio: `npx prisma studio`.
2. Ir a la tabla `User`.
3. Localizar el usuario y cambiar el campo `role` a `ADMIN`.
4. Guardar los cambios.

A partir de ahí, el Admin puede cambiar roles de otros usuarios desde el dashboard en `/dashboard/usuarios`.
