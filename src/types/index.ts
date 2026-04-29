export type Role = "VISITOR" | "USER" | "EDITOR" | "MODERATOR" | "ADMIN";

export type ArticleStatus = "DRAFT" | "IN_REVIEW" | "PUBLISHED" | "REJECTED" | "ARCHIVED";

export type ArticleCategory =
  | "PASTOR"
  | "SEDE"
  | "DISTRITO"
  | "MISION"
  | "CANTANTE"
  | "AGRUPACION"
  | "ALBUM"
  | "LIBRO"
  | "EVENTO"
  | "DOCTRINA"
  | "ANCIANO"
  | "MISIONERO"
  | "DIRECTIVA"
  | "CONSISTORIO";

export type EstadoAsignacion = "ACTIVO" | "HISTORICO";

export type DirectivaTipo =
  | "JOVENES"
  | "DORCAS"
  | "OBRA_SOCIAL"
  | "ESCUELA_DOMINICAL"
  | "INSTITUTO_BIBLICO"
  | "EVANGELISMO"
  | "MISIONES";

export type NivelOrganizacional = "NACIONAL" | "DISTRITAL" | "LOCAL";

export type ReportStatus = "PENDING" | "RESOLVED" | "DISMISSED";

export interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: Role;
  approvedEdits: number;
  createdAt: Date;
}
