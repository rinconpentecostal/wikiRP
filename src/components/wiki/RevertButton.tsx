"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RotateCcw, Loader2 } from "lucide-react";

interface Props {
  articleId: string;
  versionId: string;
  slug: string;
}

export function RevertButton({ articleId, versionId, slug }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleRevert() {
    setLoading(true);
    try {
      const res = await fetch(`/api/articles/${articleId}/revert/${versionId}`, {
        method: "POST",
      });
      if (res.ok) {
        setOpen(false);
        router.push(`/wiki/${slug}/history`);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Revertir
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>¿Revertir a esta versión?</DialogTitle>
          <DialogDescription>
            Se creará una nueva versión del artículo con el contenido de esta versión. El historial
            anterior no se perderá.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={handleRevert} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
