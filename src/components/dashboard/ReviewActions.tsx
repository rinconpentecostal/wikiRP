"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Check, X } from "lucide-react";

export function ReviewActions({ articleId }: { articleId: string }) {
  const router = useRouter();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  async function approve() {
    setLoading(true);
    await fetch(`/api/articles/${articleId}/approve`, { method: "POST" });
    router.refresh();
    setLoading(false);
  }

  async function reject() {
    if (!comment.trim()) return;
    setLoading(true);
    await fetch(`/api/articles/${articleId}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ comment }),
    });
    setRejectOpen(false);
    setComment("");
    router.refresh();
    setLoading(false);
  }

  return (
    <>
      <Button
        size="sm"
        variant="outline"
        className="border-green-600 text-green-600 hover:bg-green-50"
        onClick={approve}
        disabled={loading}
      >
        <Check className="mr-1 h-4 w-4" /> Aprobar
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="border-red-600 text-red-600 hover:bg-red-50"
        onClick={() => setRejectOpen(true)}
        disabled={loading}
      >
        <X className="mr-1 h-4 w-4" /> Rechazar
      </Button>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rechazar artículo</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <Textarea
              placeholder="Motivo del rechazo (visible para el autor)..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={reject} disabled={!comment.trim() || loading}>
              Confirmar rechazo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
