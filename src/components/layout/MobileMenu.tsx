"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Menu,
  X,
  BookOpen,
  Users,
  Church,
  MapPin,
  AlertTriangle,
  History,
  PenLine,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const NAV_LINKS = [
  { href: "/estructura", label: "Estructura IPUC", icon: BookOpen },
  { href: "/categoria/pastor", label: "Pastores", icon: Users },
  { href: "/categoria/sede", label: "Sedes", icon: Church },
  { href: "/categoria/distrito", label: "Distritos", icon: MapPin },
  { href: "/stub", label: "Esbozos", icon: AlertTriangle },
  { href: "/recientes", label: "Cambios recientes", icon: History },
];

interface Props {
  isLoggedIn: boolean;
}

export function MobileMenu({ isLoggedIn }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="inline-flex h-9 w-9 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:hidden">
        <Menu className="h-5 w-5" />
        <span className="sr-only">Menú</span>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0">
        <div className="flex h-14 items-center gap-2 border-b px-4">
          <BookOpen className="h-5 w-5 text-primary" />
          <span className="font-bold">Rincón Pentecostal</span>
          <button
            className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground"
            onClick={() => setOpen(false)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex flex-col gap-1 p-4">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
            >
              <Icon className="h-4 w-4 text-muted-foreground" />
              {label}
            </Link>
          ))}

          {isLoggedIn && (
            <>
              <div className="my-2 border-t" />
              <Link
                href="/editor/nuevo"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <PenLine className="h-4 w-4" />
                Nuevo artículo
              </Link>
            </>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
