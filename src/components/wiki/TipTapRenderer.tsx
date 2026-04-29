import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import { Image } from "@tiptap/extension-image";
import { Link } from "@tiptap/extension-link";

interface Props {
  content: object;
}

function addHeadingIds(html: string): string {
  return html.replace(/<(h[2-3])>(.*?)<\/\1>/g, (_match, tag, inner) => {
    const text = inner.replace(/<[^>]+>/g, "");
    const id = text
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
    return `<${tag} id="${id}">${inner}</${tag}>`;
  });
}

export function TipTapRenderer({ content }: Props) {
  let html = "";
  try {
    html = generateHTML(content as never, [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Image,
      Link,
    ]);
    html = addHeadingIds(html);
  } catch {
    html = "<p>Error al renderizar el contenido.</p>";
  }

  return (
    <div
      className="prose prose-sm dark:prose-invert max-w-none"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
