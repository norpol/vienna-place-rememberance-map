import { ArrowRight, BookOpen } from "lucide-react";
import type { Place } from "./atlas";

export const issues =
  "https://github.com/norpol/vienna-place-rememberance-map/issues";
export function EditorialNote({ de }: { de: boolean }) {
  return (
    <p className="editorial-note">
      {de
        ? "Die Texte wurden mit KI erstellt und können Fehler enthalten. Wir freuen uns über Hinweise, Quellen und Korrekturen "
        : "These texts were generated with AI and may contain errors. We welcome additional sources, local knowledge and corrections "}
      <a href={issues} target="_blank" rel="noreferrer">
        {de ? "auf GitHub" : "on GitHub"}
      </a>
      .
    </p>
  );
}

export function StoryLink({ p, de }: { p: Place; de: boolean }) {
  if (!p.story) return null;
  return (
    <a
      className="story-link"
      href={`./geschichten/${p.story.slug}/${de ? "" : "en/"}`}
    >
      <BookOpen />
      <span>
        <small>{de ? "Ortsgeschichte lesen" : "Read the full story"}</small>
        {p.story[de ? "de" : "en"]}
      </span>
      <ArrowRight />
    </a>
  );
}
