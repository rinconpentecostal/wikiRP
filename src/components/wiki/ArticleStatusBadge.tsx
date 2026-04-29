import { Badge } from "@/components/ui/badge";
import type { ArticleStatus } from "@/types";

const STATUS_CONFIG: Record<
  ArticleStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  DRAFT: { label: "Borrador", variant: "secondary" },
  IN_REVIEW: { label: "En revisión", variant: "outline" },
  PUBLISHED: { label: "Publicado", variant: "default" },
  REJECTED: { label: "Rechazado", variant: "destructive" },
  ARCHIVED: { label: "Archivado", variant: "secondary" },
};

export function ArticleStatusBadge({ status }: { status: ArticleStatus }) {
  const config = STATUS_CONFIG[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
