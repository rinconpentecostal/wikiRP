import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

const CATEGORY_LABELS: Record<string, string> = {
  PASTOR: "Pastor",
  SEDE: "Sede Local",
  DISTRITO: "Distrito",
  MISION: "Misión",
  CANTANTE: "Cantante",
  AGRUPACION: "Agrupación",
  ALBUM: "Álbum",
  LIBRO: "Libro",
  EVENTO: "Evento",
  DOCTRINA: "Doctrina",
  ANCIANO: "Anciano",
  MISIONERO: "Misionero",
  DIRECTIVA: "Directiva",
  CONSISTORIO: "Consistorio",
  PERSONA: "Persona",
};

interface Props {
  article: {
    slug: string;
    title: string;
    excerpt?: string | null;
    category: string;
    updatedAt: Date | string;
    author?: { name: string | null } | null;
    coverImage?: string | null;
  };
}

export function ArticleCard({ article }: Props) {
  return (
    <Link href={`/wiki/${article.slug}`}>
      <Card className="h-full overflow-hidden transition-shadow hover:border-primary/30 hover:shadow-md">
        {article.coverImage && (
          <div className="relative h-36 w-full overflow-hidden">
            <Image
              src={article.coverImage}
              alt={article.title}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </div>
        )}
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <Badge variant="secondary" className="shrink-0 text-xs">
              {CATEGORY_LABELS[article.category] ?? article.category}
            </Badge>
          </div>
          <h3 className="mt-1 line-clamp-2 font-semibold leading-tight">{article.title}</h3>
        </CardHeader>
        <CardContent>
          {article.excerpt && (
            <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</p>
          )}
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>
              {new Date(article.updatedAt).toLocaleDateString("es-CO", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
            {article.author?.name && (
              <>
                <span>·</span>
                <span>{article.author.name}</span>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
