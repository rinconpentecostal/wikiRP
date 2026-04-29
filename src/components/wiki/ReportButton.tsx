"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Flag } from "lucide-react";

export function ReportButton({ articleId }: { articleId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (reason.trim().length < 10) {
      setError("El motivo debe tener al menos 10 caracteres.");
      return;
    }
    setLoading(true);
    setError("");
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ articleId, reason }),
    });
    setLoading(false);
    if (res.ok) {
      setDone(true);
    } else {
      const data = await res.json();
      setError(data.error ?? "Error al enviar el reporte.");
    }
  }

  function handleOpenChange(v: boolean) {
    if (!v) {
      setReason("");
      setError("");
      setDone(false);
    }
    setOpen(v);
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <Flag className="mr-1.5 h-3.5 w-3.5" />
        Reportar
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reportar artículo</DialogTitle>
          </DialogHeader>
          {done ? (
            <div className="py-4 text-center">
              <p className="text-sm text-muted-foreground">
                Tu reporte fue enviado. Lo revisaremos pronto.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2 py-2">
                <p className="text-sm text-muted-foreground">
                  Describe el problema con este artículo (información incorrecta, contenido
                  inapropiado, etc.).
                </p>
                <Textarea
                  placeholder="Motivo del reporte..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                />
                {error && <p className="text-sm text-destructive">{error}</p>}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={submit} disabled={loading}>
                  {loading ? "Enviando…" : "Enviar reporte"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
