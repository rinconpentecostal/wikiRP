"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Trash2 } from "lucide-react";

interface CommentData {
  id: string;
  body: string;
  createdAt: string;
  author: { id: string; name: string | null; avatarUrl: string | null };
}

interface Props {
  articleId: string;
  initialComments: CommentData[];
  currentUserId?: string;
  currentUserRole?: string;
  currentUserName?: string | null;
  currentUserAvatar?: string | null;
}

const ROLE_HIERARCHY: Record<string, number> = { USER: 0, EDITOR: 1, MODERATOR: 2, ADMIN: 3 };

export function CommentsSection({
  articleId,
  initialComments,
  currentUserId,
  currentUserRole,
  currentUserName,
  currentUserAvatar,
}: Props) {
  const [comments, setComments] = useState<CommentData[]>(initialComments);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const canMod = currentUserRole
    ? ROLE_HIERARCHY[currentUserRole] >= ROLE_HIERARCHY["MODERATOR"]
    : false;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    setError("");
    const res = await fetch(`/api/articles/${articleId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: body.trim() }),
    });
    if (res.ok) {
      const newComment = await res.json();
      setComments((prev) => [...prev, newComment]);
      setBody("");
    } else {
      setError("No se pudo publicar el comentario.");
    }
    setSubmitting(false);
  }

  async function deleteComment(id: string) {
    const res = await fetch(`/api/comments/${id}`, { method: "DELETE" });
    if (res.ok) setComments((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <section className="print:hidden">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Comentarios ({comments.length})
      </h2>

      <div className="space-y-4">
        {comments.map((c) => (
          <div key={c.id} className="flex gap-3">
            <Avatar className="mt-0.5 h-7 w-7 shrink-0">
              <AvatarImage src={c.author.avatarUrl ?? ""} />
              <AvatarFallback className="text-xs">
                {c.author.name?.[0]?.toUpperCase() ?? "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 rounded-lg border bg-muted/30 px-3 py-2">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-xs font-medium">{c.author.name ?? "Usuario"}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {new Date(c.createdAt).toLocaleDateString("es-CO", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  {(c.author.id === currentUserId || canMod) && (
                    <button
                      onClick={() => deleteComment(c.id)}
                      className="text-muted-foreground hover:text-destructive"
                      title="Eliminar comentario"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <p className="whitespace-pre-line text-sm">{c.body}</p>
            </div>
          </div>
        ))}

        {comments.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Aún no hay comentarios. ¡Sé el primero en comentar!
          </p>
        )}
      </div>

      {currentUserId ? (
        <form onSubmit={submit} className="mt-6 flex gap-3">
          <Avatar className="mt-1 h-7 w-7 shrink-0">
            <AvatarImage src={currentUserAvatar ?? ""} />
            <AvatarFallback className="text-xs">
              {currentUserName?.[0]?.toUpperCase() ?? "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Escribe un comentario..."
              rows={3}
              maxLength={2000}
              className="resize-none text-sm"
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{body.length}/2000</span>
              <Button type="submit" size="sm" disabled={submitting || !body.trim()}>
                {submitting ? "Publicando..." : "Comentar"}
              </Button>
            </div>
          </div>
        </form>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          <a href="/login" className="text-primary underline underline-offset-4">
            Inicia sesión
          </a>{" "}
          para dejar un comentario.
        </p>
      )}
    </section>
  );
}
