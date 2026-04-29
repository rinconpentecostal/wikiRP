-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'EDITOR', 'MODERATOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "ArticleStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'PUBLISHED', 'REJECTED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ArticleCategory" AS ENUM ('PASTOR', 'SEDE', 'DISTRITO', 'MISION', 'CANTANTE', 'AGRUPACION', 'ALBUM', 'LIBRO', 'EVENTO', 'DOCTRINA', 'ANCIANO', 'MISIONERO', 'DIRECTIVA', 'CONSISTORIO', 'PERSONA');

-- CreateEnum
CREATE TYPE "EstadoAsignacion" AS ENUM ('ACTIVO', 'HISTORICO');

-- CreateEnum
CREATE TYPE "DirectivaTipo" AS ENUM ('JOVENES', 'DORCAS', 'OBRA_SOCIAL', 'ESCUELA_DOMINICAL', 'INSTITUTO_BIBLICO', 'EVANGELISMO', 'MISIONES');

-- CreateEnum
CREATE TYPE "NivelOrganizacional" AS ENUM ('NACIONAL', 'DISTRITAL', 'LOCAL');

-- CreateEnum
CREATE TYPE "TipoSede" AS ENUM ('SEDE_LOCAL', 'MISION', 'IGLESIA_INTERNACIONAL');

-- CreateEnum
CREATE TYPE "TipoAgrupacion" AS ENUM ('BANDA', 'CORO_DISTRITAL', 'CORO_LOCAL', 'GRUPO_VOCAL');

-- CreateEnum
CREATE TYPE "TipoMusico" AS ENUM ('SOLISTA', 'MUSICO_INSTRUMENTAL', 'DIRECTOR');

-- CreateEnum
CREATE TYPE "EstadoMision" AS ENUM ('EN_DESARROLLO', 'CONSOLIDADA');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('PENDING', 'RESOLVED', 'DISMISSED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "avatarUrl" TEXT,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "approvedEdits" INTEGER NOT NULL DEFAULT 0,
    "blocked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "personas" (
    "id" TEXT NOT NULL,
    "nombreCompleto" TEXT NOT NULL,
    "nombreArtistico" TEXT,
    "fotoUrl" TEXT,
    "fechaNacimiento" TIMESTAMP(3),
    "ciudadOrigen" TEXT,
    "biografia" JSONB,
    "fuentes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "conyugeId" TEXT,

    CONSTRAINT "personas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "distritos" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "departamentosAbarca" TEXT NOT NULL,
    "historia" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "distritos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sedes" (
    "id" TEXT NOT NULL,
    "nombreOficial" TEXT NOT NULL,
    "distritoId" TEXT NOT NULL,
    "obraInternacionalId" TEXT,
    "pais" TEXT NOT NULL DEFAULT 'Colombia',
    "departamento" TEXT,
    "ciudad" TEXT NOT NULL,
    "tipo" "TipoSede" NOT NULL DEFAULT 'SEDE_LOCAL',
    "anoFundacion" INTEGER,
    "historia" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sedes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "obras_internacionales" (
    "id" TEXT NOT NULL,
    "pais" TEXT NOT NULL,
    "anoInicio" INTEGER,
    "estado" "EstadoMision" NOT NULL DEFAULT 'EN_DESARROLLO',
    "historia" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "obras_internacionales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "directivas" (
    "id" TEXT NOT NULL,
    "tipo" "DirectivaTipo" NOT NULL,
    "nivel" "NivelOrganizacional" NOT NULL,
    "sedeId" TEXT,
    "distritoId" TEXT,
    "historia" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "directivas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consistorios" (
    "id" TEXT NOT NULL,
    "nivel" "NivelOrganizacional" NOT NULL,
    "sedeId" TEXT,
    "distritoId" TEXT,
    "historia" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "consistorios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agrupaciones" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" "TipoAgrupacion" NOT NULL,
    "sedeId" TEXT,
    "distritoId" TEXT,
    "anoFundacion" INTEGER,
    "descripcion" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agrupaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "albums" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "anoLanzamiento" INTEGER,
    "portadaUrl" TEXT,
    "canciones" TEXT[],
    "descripcion" JSONB,
    "personaId" TEXT,
    "agrupacionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "albums_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "libros" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "anoPublicacion" INTEGER,
    "editorial" TEXT,
    "portadaUrl" TEXT,
    "categoria" TEXT,
    "resumen" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "libros_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "eventos" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaFin" TIMESTAMP(3),
    "descripcion" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "eventos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "doctrinas" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "descripcionOficial" JSONB NOT NULL,
    "referenciasBiblicas" TEXT[],
    "fuentesOficiales" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "doctrinas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asignaciones_sede" (
    "id" TEXT NOT NULL,
    "personaId" TEXT NOT NULL,
    "sedeId" TEXT NOT NULL,
    "cargo" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaFin" TIMESTAMP(3),
    "estado" "EstadoAsignacion" NOT NULL DEFAULT 'ACTIVO',
    "notas" TEXT,

    CONSTRAINT "asignaciones_sede_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asignaciones_distrito" (
    "id" TEXT NOT NULL,
    "personaId" TEXT NOT NULL,
    "distritoId" TEXT NOT NULL,
    "cargo" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaFin" TIMESTAMP(3),
    "estado" "EstadoAsignacion" NOT NULL DEFAULT 'ACTIVO',
    "notas" TEXT,

    CONSTRAINT "asignaciones_distrito_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asignaciones_directiva" (
    "id" TEXT NOT NULL,
    "personaId" TEXT NOT NULL,
    "directivaId" TEXT NOT NULL,
    "cargo" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaFin" TIMESTAMP(3),
    "estado" "EstadoAsignacion" NOT NULL DEFAULT 'ACTIVO',
    "notas" TEXT,

    CONSTRAINT "asignaciones_directiva_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asignaciones_consistorio" (
    "id" TEXT NOT NULL,
    "personaId" TEXT NOT NULL,
    "consistorioId" TEXT NOT NULL,
    "cargo" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaFin" TIMESTAMP(3),
    "estado" "EstadoAsignacion" NOT NULL DEFAULT 'ACTIVO',
    "notas" TEXT,

    CONSTRAINT "asignaciones_consistorio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asignaciones_agrupacion" (
    "id" TEXT NOT NULL,
    "personaId" TEXT NOT NULL,
    "agrupacionId" TEXT NOT NULL,
    "cargo" TEXT NOT NULL,
    "instrumento" TEXT,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaFin" TIMESTAMP(3),
    "estado" "EstadoAsignacion" NOT NULL DEFAULT 'ACTIVO',
    "notas" TEXT,

    CONSTRAINT "asignaciones_agrupacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asignaciones_mision" (
    "id" TEXT NOT NULL,
    "personaId" TEXT NOT NULL,
    "obraInternacionalId" TEXT,
    "sedeId" TEXT,
    "cargo" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaFin" TIMESTAMP(3),
    "estado" "EstadoAsignacion" NOT NULL DEFAULT 'ACTIVO',
    "notas" TEXT,

    CONSTRAINT "asignaciones_mision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "articles" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT,
    "category" "ArticleCategory" NOT NULL,
    "status" "ArticleStatus" NOT NULL DEFAULT 'DRAFT',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "authorId" TEXT NOT NULL,
    "fuentes" TEXT,
    "personaId" TEXT,
    "sedeId" TEXT,
    "distritoId" TEXT,
    "obraInternacionalId" TEXT,
    "directivaId" TEXT,
    "consistorioId" TEXT,
    "agrupacionId" TEXT,
    "albumId" TEXT,
    "libroId" TEXT,
    "eventoId" TEXT,
    "docTrinaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "article_versions" (
    "id" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "snapshot" JSONB,
    "editorId" TEXT NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "article_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "article_relations" (
    "id" TEXT NOT NULL,
    "fromId" TEXT NOT NULL,
    "toId" TEXT NOT NULL,
    "relationType" TEXT NOT NULL DEFAULT 'related',

    CONSTRAINT "article_relations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reports" (
    "id" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "reportedById" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "ReportStatus" NOT NULL DEFAULT 'PENDING',
    "handledById" TEXT,
    "handledAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "targetId" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "link" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "distritos_nombre_key" ON "distritos"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "obras_internacionales_pais_key" ON "obras_internacionales"("pais");

-- CreateIndex
CREATE UNIQUE INDEX "doctrinas_titulo_key" ON "doctrinas"("titulo");

-- CreateIndex
CREATE UNIQUE INDEX "articles_slug_key" ON "articles"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "article_relations_fromId_toId_key" ON "article_relations"("fromId", "toId");

-- AddForeignKey
ALTER TABLE "personas" ADD CONSTRAINT "personas_conyugeId_fkey" FOREIGN KEY ("conyugeId") REFERENCES "personas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sedes" ADD CONSTRAINT "sedes_distritoId_fkey" FOREIGN KEY ("distritoId") REFERENCES "distritos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sedes" ADD CONSTRAINT "sedes_obraInternacionalId_fkey" FOREIGN KEY ("obraInternacionalId") REFERENCES "obras_internacionales"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "directivas" ADD CONSTRAINT "directivas_sedeId_fkey" FOREIGN KEY ("sedeId") REFERENCES "sedes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "directivas" ADD CONSTRAINT "directivas_distritoId_fkey" FOREIGN KEY ("distritoId") REFERENCES "distritos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consistorios" ADD CONSTRAINT "consistorios_sedeId_fkey" FOREIGN KEY ("sedeId") REFERENCES "sedes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consistorios" ADD CONSTRAINT "consistorios_distritoId_fkey" FOREIGN KEY ("distritoId") REFERENCES "distritos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agrupaciones" ADD CONSTRAINT "agrupaciones_sedeId_fkey" FOREIGN KEY ("sedeId") REFERENCES "sedes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "albums" ADD CONSTRAINT "albums_personaId_fkey" FOREIGN KEY ("personaId") REFERENCES "personas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "albums" ADD CONSTRAINT "albums_agrupacionId_fkey" FOREIGN KEY ("agrupacionId") REFERENCES "agrupaciones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "libros" ADD CONSTRAINT "libros_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "personas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_sede" ADD CONSTRAINT "asignaciones_sede_personaId_fkey" FOREIGN KEY ("personaId") REFERENCES "personas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_sede" ADD CONSTRAINT "asignaciones_sede_sedeId_fkey" FOREIGN KEY ("sedeId") REFERENCES "sedes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_distrito" ADD CONSTRAINT "asignaciones_distrito_personaId_fkey" FOREIGN KEY ("personaId") REFERENCES "personas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_distrito" ADD CONSTRAINT "asignaciones_distrito_distritoId_fkey" FOREIGN KEY ("distritoId") REFERENCES "distritos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_directiva" ADD CONSTRAINT "asignaciones_directiva_personaId_fkey" FOREIGN KEY ("personaId") REFERENCES "personas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_directiva" ADD CONSTRAINT "asignaciones_directiva_directivaId_fkey" FOREIGN KEY ("directivaId") REFERENCES "directivas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_consistorio" ADD CONSTRAINT "asignaciones_consistorio_personaId_fkey" FOREIGN KEY ("personaId") REFERENCES "personas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_consistorio" ADD CONSTRAINT "asignaciones_consistorio_consistorioId_fkey" FOREIGN KEY ("consistorioId") REFERENCES "consistorios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_agrupacion" ADD CONSTRAINT "asignaciones_agrupacion_personaId_fkey" FOREIGN KEY ("personaId") REFERENCES "personas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_agrupacion" ADD CONSTRAINT "asignaciones_agrupacion_agrupacionId_fkey" FOREIGN KEY ("agrupacionId") REFERENCES "agrupaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_mision" ADD CONSTRAINT "asignaciones_mision_personaId_fkey" FOREIGN KEY ("personaId") REFERENCES "personas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_mision" ADD CONSTRAINT "asignaciones_mision_obraInternacionalId_fkey" FOREIGN KEY ("obraInternacionalId") REFERENCES "obras_internacionales"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_mision" ADD CONSTRAINT "asignaciones_mision_sedeId_fkey" FOREIGN KEY ("sedeId") REFERENCES "sedes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_personaId_fkey" FOREIGN KEY ("personaId") REFERENCES "personas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_sedeId_fkey" FOREIGN KEY ("sedeId") REFERENCES "sedes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_distritoId_fkey" FOREIGN KEY ("distritoId") REFERENCES "distritos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_obraInternacionalId_fkey" FOREIGN KEY ("obraInternacionalId") REFERENCES "obras_internacionales"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_directivaId_fkey" FOREIGN KEY ("directivaId") REFERENCES "directivas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_consistorioId_fkey" FOREIGN KEY ("consistorioId") REFERENCES "consistorios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_agrupacionId_fkey" FOREIGN KEY ("agrupacionId") REFERENCES "agrupaciones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_albumId_fkey" FOREIGN KEY ("albumId") REFERENCES "albums"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_libroId_fkey" FOREIGN KEY ("libroId") REFERENCES "libros"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_eventoId_fkey" FOREIGN KEY ("eventoId") REFERENCES "eventos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_docTrinaId_fkey" FOREIGN KEY ("docTrinaId") REFERENCES "doctrinas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_versions" ADD CONSTRAINT "article_versions_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_versions" ADD CONSTRAINT "article_versions_editorId_fkey" FOREIGN KEY ("editorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_relations" ADD CONSTRAINT "article_relations_fromId_fkey" FOREIGN KEY ("fromId") REFERENCES "articles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_relations" ADD CONSTRAINT "article_relations_toId_fkey" FOREIGN KEY ("toId") REFERENCES "articles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_handledById_fkey" FOREIGN KEY ("handledById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

