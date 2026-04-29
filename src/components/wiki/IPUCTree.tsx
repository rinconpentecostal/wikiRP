"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, ChevronDown, Church, MapPin, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Sede {
  id: string;
  slug: string | null;
  nombreOficial: string;
  ciudad: string;
  tipo: string;
  pastorActual?: string | null;
}

interface Distrito {
  id: string;
  slug: string | null;
  nombre: string;
  presbítero?: string | null;
  sedes: Sede[];
}

interface ObraInternacional {
  id: string;
  slug: string | null;
  pais: string;
  estado: string;
  misioneros: string[];
}

interface Props {
  distritos: Distrito[];
  obrasInternacionales: ObraInternacional[];
}

function SedeItem({ sede }: { sede: Sede }) {
  const href = sede.slug ? `/wiki/${sede.slug}` : "#";
  return (
    <div className="flex items-start gap-2 py-1.5 pl-8">
      <Church className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      <div>
        <Link href={href} className="text-sm font-medium hover:text-primary hover:underline">
          {sede.nombreOficial}
        </Link>
        <p className="text-xs text-muted-foreground">{sede.ciudad}</p>
        {sede.pastorActual && (
          <p className="text-xs text-muted-foreground">Pastor: {sede.pastorActual}</p>
        )}
      </div>
    </div>
  );
}

function DistritoItem({ distrito }: { distrito: Distrito }) {
  const [open, setOpen] = useState(false);
  const href = distrito.slug ? `/wiki/${distrito.slug}` : "#";

  return (
    <div className="overflow-hidden rounded-md border">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-2 px-4 py-3 text-left transition-colors hover:bg-muted/50"
      >
        {open ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        )}
        <MapPin className="h-4 w-4 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <Link
            href={href}
            onClick={(e) => e.stopPropagation()}
            className="font-medium hover:underline"
          >
            {distrito.nombre}
          </Link>
          {distrito.presbítero && (
            <span className="ml-2 text-xs text-muted-foreground">
              · Presbítero: {distrito.presbítero}
            </span>
          )}
        </div>
        <Badge variant="secondary" className="shrink-0 text-xs">
          {distrito.sedes.length} sede{distrito.sedes.length !== 1 ? "s" : ""}
        </Badge>
      </button>

      {open && distrito.sedes.length > 0 && (
        <div className="border-t bg-muted/20 py-1">
          {distrito.sedes.map((s) => (
            <SedeItem key={s.id} sede={s} />
          ))}
        </div>
      )}
    </div>
  );
}

export function IPUCTree({ distritos, obrasInternacionales }: Props) {
  const [showObras, setShowObras] = useState(false);

  return (
    <div className="space-y-6">
      {/* Distritos nacionales */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <MapPin className="h-5 w-5 text-primary" />
          Distritos de Colombia
          <Badge variant="outline">{distritos.length}</Badge>
        </h2>
        {distritos.length > 0 ? (
          <div className="space-y-2">
            {distritos.map((d) => (
              <DistritoItem key={d.id} distrito={d} />
            ))}
          </div>
        ) : (
          <p className="text-sm italic text-muted-foreground">
            Aún no hay distritos registrados.{" "}
            <Link href="/editor/nuevo" className="text-primary hover:underline">
              ¿Puedes contribuir?
            </Link>
          </p>
        )}
      </section>

      {/* Obras internacionales */}
      <section>
        <button
          onClick={() => setShowObras(!showObras)}
          className="mb-3 flex w-full items-center gap-2 text-left text-lg font-semibold"
        >
          {showObras ? (
            <ChevronDown className="h-5 w-5 text-primary" />
          ) : (
            <ChevronRight className="h-5 w-5 text-primary" />
          )}
          <Globe className="h-5 w-5 text-primary" />
          Obras Internacionales
          <Badge variant="outline">{obrasInternacionales.length}</Badge>
        </button>

        {showObras && (
          <div className="space-y-2 pl-4">
            {obrasInternacionales.length > 0 ? (
              obrasInternacionales.map((o) => (
                <div key={o.id} className="flex items-start gap-3 rounded-md border px-4 py-3">
                  <Globe className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div>
                    <Link
                      href={o.slug ? `/wiki/${o.slug}` : "#"}
                      className="text-sm font-medium hover:text-primary hover:underline"
                    >
                      {o.pais}
                    </Link>
                    <div className="mt-0.5 flex items-center gap-2">
                      <Badge
                        variant={o.estado === "CONSOLIDADA" ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {o.estado === "CONSOLIDADA" ? "Consolidada" : "En desarrollo"}
                      </Badge>
                      {o.misioneros.length > 0 && (
                        <span className="text-xs text-muted-foreground">
                          {o.misioneros.join(", ")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm italic text-muted-foreground">
                Aún no hay obras internacionales registradas.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
