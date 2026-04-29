"use client";

import { useEffect, useState } from "react";

interface Heading {
  id: string;
  text: string;
  level: number;
}

function extractHeadings(content: object): Heading[] {
  const headings: Heading[] = [];
  function walk(node: Record<string, unknown>) {
    if (node.type === "heading" && typeof node.attrs === "object" && node.attrs !== null) {
      const level = (node.attrs as Record<string, unknown>).level as number;
      const children = (node.content as Record<string, unknown>[] | undefined) ?? [];
      const text = children
        .filter((c) => c.type === "text")
        .map((c) => c.text as string)
        .join("");
      if (text) {
        const id = text
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9-]/g, "");
        headings.push({ id, text, level });
      }
    }
    const children = node.content as Record<string, unknown>[] | undefined;
    if (Array.isArray(children)) children.forEach(walk);
  }
  walk(content as Record<string, unknown>);
  return headings;
}

interface Props {
  content: object;
}

export function TableOfContents({ content }: Props) {
  const headings = extractHeadings(content);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "0px 0px -60% 0px" }
    );
    headings.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 3) return null;

  return (
    <nav className="sticky top-20 hidden w-52 shrink-0 xl:block print:hidden">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Contenido
      </p>
      <ul className="space-y-1">
        {headings.map((h) => (
          <li key={h.id} style={{ paddingLeft: `${(h.level - 1) * 12}px` }}>
            <a
              href={`#${h.id}`}
              className={`block truncate text-xs leading-5 transition-colors hover:text-foreground ${
                activeId === h.id ? "font-medium text-foreground" : "text-muted-foreground"
              }`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
