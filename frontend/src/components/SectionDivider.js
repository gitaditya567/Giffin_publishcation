import { BookOpen, Feather, PenTool, Bookmark, Library } from "lucide-react";

const ICONS = { book: BookOpen, quill: Feather, pen: PenTool, bookmark: Bookmark, library: Library };

/**
 * Ornamental break placed between two sections: gold rules with a small
 * book-themed seal in the middle. Takes no height, so it sits on the seam.
 */
export default function SectionDivider({ icon = "book" }) {
  const Icon = ICONS[icon] || BookOpen;
  return (
    <div className="sec-divider reveal" aria-hidden="true">
      <i className="rule" />
      <span className="dot" />
      <span className="seal">
        <Icon size={18} strokeWidth={1.6} />
      </span>
      <span className="dot" />
      <i className="rule" />
    </div>
  );
}
