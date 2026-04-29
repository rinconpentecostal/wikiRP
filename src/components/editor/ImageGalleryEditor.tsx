"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Label } from "@/components/ui/label";
import { ImagePlus, Trash2, Loader2 } from "lucide-react";

interface Props {
  articleId: string;
  initialImages: string[];
}

export function ImageGalleryEditor({ articleId, initialImages }: Props) {
  const [images, setImages] = useState<string[]>(initialImages);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
      if (!uploadRes.ok) continue;
      const { url } = await uploadRes.json();
      const addRes = await fetch(`/api/articles/${articleId}/images`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      if (addRes.ok) {
        const data = await addRes.json();
        setImages(data.images);
      }
    }
    setUploading(false);
    e.target.value = "";
  }

  async function remove(url: string) {
    const res = await fetch(`/api/articles/${articleId}/images`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    if (res.ok) {
      const data = await res.json();
      setImages(data.images);
    }
  }

  return (
    <div className="space-y-2">
      <Label>Galería de imágenes (opcional)</Label>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {images.map((src, idx) => (
          <div key={idx} className="group relative overflow-hidden rounded-lg border">
            <Image
              src={src}
              alt={`Imagen ${idx + 1}`}
              width={200}
              height={150}
              className="h-24 w-full object-cover"
            />
            <button
              type="button"
              onClick={() => remove(src)}
              className="absolute right-1 top-1 hidden rounded-full bg-destructive/80 p-1 text-white group-hover:flex"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex h-24 items-center justify-center rounded-lg border-2 border-dashed text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <ImagePlus className="h-5 w-5" />
          )}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleUpload}
      />
    </div>
  );
}
