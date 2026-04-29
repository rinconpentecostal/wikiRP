import { Trophy, Star, Zap, BookOpen, Award } from "lucide-react";

interface BadgeDef {
  id: string;
  label: string;
  description: string;
  threshold: number;
  icon: React.ReactNode;
  className: string;
}

const BADGES: BadgeDef[] = [
  {
    id: "first",
    label: "Primera contribución",
    description: "Primera edición aprobada",
    threshold: 1,
    icon: <Zap className="h-3.5 w-3.5" />,
    className:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-800",
  },
  {
    id: "editor",
    label: "Colaborador",
    description: "10 ediciones aprobadas",
    threshold: 10,
    icon: <BookOpen className="h-3.5 w-3.5" />,
    className:
      "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-300 dark:border-green-800",
  },
  {
    id: "contributor",
    label: "Contribuidor activo",
    description: "25 ediciones aprobadas",
    threshold: 25,
    icon: <Star className="h-3.5 w-3.5" />,
    className:
      "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950/30 dark:text-yellow-300 dark:border-yellow-800",
  },
  {
    id: "veteran",
    label: "Veterano",
    description: "50 ediciones aprobadas",
    threshold: 50,
    icon: <Award className="h-3.5 w-3.5" />,
    className:
      "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-300 dark:border-purple-800",
  },
  {
    id: "master",
    label: "Maestro de la wiki",
    description: "100 ediciones aprobadas",
    threshold: 100,
    icon: <Trophy className="h-3.5 w-3.5" />,
    className:
      "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-300 dark:border-orange-800",
  },
];

interface Props {
  approvedEdits: number;
}

export function ContributionBadges({ approvedEdits }: Props) {
  const earned = BADGES.filter((b) => approvedEdits >= b.threshold);
  if (earned.length === 0) return null;

  return (
    <div className="mt-3">
      <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Insignias
      </p>
      <div className="flex flex-wrap gap-2">
        {earned.map((b) => (
          <span
            key={b.id}
            title={b.description}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${b.className}`}
          >
            {b.icon}
            {b.label}
          </span>
        ))}
      </div>
    </div>
  );
}
