import Link from "next/link";
import { AlertTriangle } from "lucide-react";

interface Props {
  articleId: string;
}

export function StubBanner({ articleId }: Props) {
  return (
    <div className="mb-6 flex items-start gap-3 rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-yellow-800 dark:border-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-300">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="text-sm">
        Este artículo es un <strong>esbozo</strong>. Puedes ayudar a Rincón Pentecostal{" "}
        <Link
          href={`/editor/${articleId}`}
          className="underline underline-offset-4 hover:no-underline"
        >
          expandiendo su contenido
        </Link>
        .
      </p>
    </div>
  );
}
