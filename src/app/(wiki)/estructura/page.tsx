export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { IPUCTree } from "@/components/wiki/IPUCTree";
import { Separator } from "@/components/ui/separator";
import { BookOpen } from "lucide-react";

export const metadata: Metadata = {
  title: "Estructura de la IPUC",
  description:
    "Árbol jerárquico de la Iglesia Pentecostal Unida de Colombia: distritos, sedes y obras internacionales.",
};

async function getEstructura() {
  const [distritosRaw, obrasRaw] = await Promise.all([
    prisma.distrito.findMany({
      orderBy: { nombre: "asc" },
      include: {
        sedes: {
          where: { tipo: { in: ["SEDE_LOCAL", "MISION"] } },
          orderBy: { nombreOficial: "asc" },
          select: {
            id: true,
            nombreOficial: true,
            ciudad: true,
            tipo: true,
            asignacionesPastor: {
              where: { estado: "ACTIVO" },
              take: 1,
              include: { persona: { select: { nombreCompleto: true } } },
            },
            article: {
              where: { status: "PUBLISHED" },
              take: 1,
              select: { slug: true },
            },
          },
        },
        asignacionesPresbitero: {
          where: { estado: "ACTIVO" },
          take: 1,
          include: { persona: { select: { nombreCompleto: true } } },
        },
        article: {
          where: { status: "PUBLISHED" },
          take: 1,
          select: { slug: true },
        },
      },
    }),
    prisma.obraInternacional.findMany({
      orderBy: { pais: "asc" },
      include: {
        asignacionesMisioneros: {
          where: { estado: "ACTIVO" },
          include: { persona: { select: { nombreCompleto: true } } },
        },
        article: {
          where: { status: "PUBLISHED" },
          take: 1,
          select: { slug: true },
        },
      },
    }),
  ]);

  const distritos = distritosRaw.map((d) => ({
    id: d.id,
    slug: d.article[0]?.slug ?? null,
    nombre: d.nombre,
    presbítero: d.asignacionesPresbitero[0]?.persona.nombreCompleto ?? null,
    sedes: d.sedes.map((s) => ({
      id: s.id,
      slug: s.article[0]?.slug ?? null,
      nombreOficial: s.nombreOficial,
      ciudad: s.ciudad,
      tipo: s.tipo,
      pastorActual: s.asignacionesPastor[0]?.persona.nombreCompleto ?? null,
    })),
  }));

  const obrasInternacionales = obrasRaw.map((o) => ({
    id: o.id,
    slug: o.article[0]?.slug ?? null,
    pais: o.pais,
    estado: o.estado,
    misioneros: o.asignacionesMisioneros.map((a) => a.persona.nombreCompleto),
  }));

  return { distritos, obrasInternacionales };
}

export default async function EstructuraPage() {
  const { distritos, obrasInternacionales } = await getEstructura();

  return (
    <main className="container max-w-screen-lg px-4 py-8">
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-primary" />
          <h1 className="text-3xl font-bold">Estructura de la IPUC</h1>
        </div>
        <p className="max-w-2xl text-muted-foreground">
          Árbol jerárquico de la Iglesia Pentecostal Unida de Colombia: distritos regionales, sedes
          locales y obras internacionales. Haz clic en un distrito para expandir sus sedes.
        </p>
      </div>

      <Separator className="mb-8" />

      <IPUCTree distritos={distritos} obrasInternacionales={obrasInternacionales} />
    </main>
  );
}
