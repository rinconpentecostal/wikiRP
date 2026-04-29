import { z } from "zod";

export const createArticleSchema = z.object({
  title: z.string().min(3, "El título debe tener al menos 3 caracteres").max(200),
  category: z.enum([
    "PASTOR",
    "SEDE",
    "DISTRITO",
    "MISION",
    "CANTANTE",
    "AGRUPACION",
    "ALBUM",
    "LIBRO",
    "EVENTO",
    "DOCTRINA",
    "ANCIANO",
    "MISIONERO",
    "DIRECTIVA",
    "CONSISTORIO",
    "PERSONA",
  ]),
  content: z.any(),
  fuentes: z.string().min(1, "Debes incluir al menos una fuente o referencia"),
  excerpt: z.string().max(300).optional(),
  coverImage: z.string().url().optional().or(z.literal("")),
});

export const updateArticleSchema = createArticleSchema.partial().extend({
  comment: z.string().optional(),
});

export const rejectArticleSchema = z.object({
  comment: z.string().min(10, "Escribe un comentario explicando el rechazo"),
});

export type CreateArticleInput = z.infer<typeof createArticleSchema>;
export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;
