import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import { Image } from "@tiptap/extension-image";
import { Link } from "@tiptap/extension-link";

interface Props {
  content: object;
}

export function TipTapRenderer({ content }: Props) {
  let html = "";
  try {
    html = generateHTML(content as never, [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Image,
      Link,
    ]);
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
