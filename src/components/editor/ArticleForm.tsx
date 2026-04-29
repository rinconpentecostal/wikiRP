"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createArticleSchema, type CreateArticleInput } from "@/lib/validations/article";
import { ArticleEditor } from "./ArticleEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Send, Save, ImagePlus, X } from "lucide-react";
import Image from "next/image";

const CATEGORIES = [
  { value: "PERSONA", label: "Persona" },
  { value: "PASTOR", label: "Pastor / Líder" },
  { value: "ANCIANO", label: "Anciano" },
  { value: "MISIONERO", label: "Misionero" },
  { value: "SEDE", label: "Sede Local" },
  { value: "DISTRITO", label: "Distrito" },
  { value: "MISION", label: "Obra Internacional" },
  { value: "DIRECTIVA", label: "Directiva" },
  { value: "CONSISTORIO", label: "Consistorio" },
  { value: "CANTANTE", label: "Cantante / Músico" },
  { value: "AGRUPACION", label: "Agrupación Musical" },
  { value: "ALBUM", label: "Álbum" },
  { value: "LIBRO", label: "Libro / Literatura" },
  { value: "EVENTO", label: "Evento / Congreso" },
  { value: "DOCTRINA", label: "Doctrina" },
] as const;

interface Props {
  articleId?: string;
  initialData?: Partial<CreateArticleInput> & { status?: string; coverImage?: string | null };
}

export function ArticleForm({ articleId, initialData }: Props) {
  const router = useRouter();
  const [content, setContent] = useState<object>(initialData?.content ?? {});
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [coverImage, setCoverImage] = useState<string>(initialData?.coverImage ?? "");
  const [coverUploading, setCoverUploading] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateArticleInput>({
    resolver: zodResolver(createArticleSchema),
    defaultValues: {
      title: initialData?.title ?? "",
      category: initialData?.category,
      fuentes: initialData?.fuentes ?? "",
      excerpt: initialData?.excerpt ?? "",
      coverImage: initialData?.coverImage ?? "",
    },
  });

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    if (res.ok) {
      const { url } = await res.json();
      setCoverImage(url);
      setValue("coverImage", url);
    }
    setCoverUploading(false);
    e.target.value = "";
  }

  const status = initialData?.status ?? "DRAFT";
  const isEditing = !!articleId;

  async function save(submitForReview = false) {
    const valid = await new Promise<CreateArticleInput | null>((resolve) => {
      handleSubmit(
        (data) => resolve(data),
        () => resolve(null)
      )();
    });
    if (!valid) return;

    const payload = { ...valid, content, coverImage: coverImage || undefined };
    const fn = submitForReview ? setSubmitting : setSaving;
    fn(true);

    try {
      let id = articleId;

      if (!isEditing) {
        const res = await fetch("/api/articles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Error al crear el artículo");
        const created = await res.json();
        id = created.id;
      } else {
        const res = await fetch(`/api/articles/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Error al guardar");
      }

      if (submitForReview && id) {
        const res = await fetch(`/api/articles/${id}/submit`, { method: "POST" });
        if (!res.ok) throw new Error("Error al enviar a revisión");
        router.push("/dashboard/editor?submitted=1");
      } else {
        router.push(id ? `/editor/${id}?saved=1` : "/");
      }
    } finally {
      fn(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">{isEditing ? "Editar artículo" : "Nuevo artículo"}</h1>
          <Badge variant={status === "PUBLISHED" ? "default" : "secondary"}>
            {{
              DRAFT: "Borrador",
              IN_REVIEW: "En revisión",
              PUBLISHED: "Publicado",
              REJECTED: "Rechazado",
              ARCHIVED: "Archivado",
            }[status] ?? status}
          </Badge>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => save(false)} disabled={saving || submitting}>
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Guardar borrador
          </Button>
          {["DRAFT", "REJECTED"].includes(status) && (
            <Button onClick={() => save(true)} disabled={saving || submitting}>
              {submitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              Enviar a revisión
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="title">Título *</Label>
          <Input id="title" placeholder="Ej: Pastor Rodrigo García" {...register("title")} />
          {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
        </div>
        <div className="space-y-2">
          <Label>Categoría *</Label>
          <Select
            defaultValue={initialData?.category}
            onValueChange={(v) => setValue("category", v as never)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar..." />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.category && <p className="text-sm text-destructive">{errors.category.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="excerpt">Resumen corto (opcional)</Label>
        <Textarea
          id="excerpt"
          placeholder="Una o dos frases que describan el artículo..."
          rows={2}
          {...register("excerpt")}
        />
      </div>

      {/* Cover image */}
      <div className="space-y-2">
        <Label>Imagen de portada (opcional)</Label>
        {coverImage ? (
          <div className="relative overflow-hidden rounded-lg border">
            <Image
              src={coverImage}
              alt="Portada"
              width={1200}
              height={300}
              className="h-48 w-full object-cover"
            />
            <button
              type="button"
              onClick={() => {
                setCoverImage("");
                setValue("coverImage", "");
              }}
              className="absolute right-2 top-2 rounded-full bg-background/80 p-1 text-foreground hover:bg-background"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => coverInputRef.current?.click()}
            disabled={coverUploading}
            className="flex h-32 w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:opacity-50"
          >
            <ImagePlus className="h-5 w-5" />
            {coverUploading ? "Subiendo..." : "Subir imagen de portada"}
          </button>
        )}
        <input
          ref={coverInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleCoverUpload}
        />
      </div>

      <div className="space-y-2">
        <Label>Contenido *</Label>
        <ArticleEditor content={content as never} onChange={setContent} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="fuentes">Fuentes y referencias *</Label>
        <Textarea
          id="fuentes"
          placeholder="Ejemplo: Testimonio de Juan Pérez (miembro fundador), Archivo fotográfico de la sede, Libro 'Historia de la IPUC' pág. 45..."
          rows={3}
          {...register("fuentes")}
        />
        {errors.fuentes && <p className="text-sm text-destructive">{errors.fuentes.message}</p>}
        <p className="text-xs text-muted-foreground">
          Citar fuentes es obligatorio para garantizar la veracidad de la información.
        </p>
      </div>
    </div>
  );
}
