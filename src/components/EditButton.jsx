import { PencilLine } from "lucide-react";

/** Quiet affordance that turns a `DetailList` back into its form. */
export default function EditButton({ onClick, label = "Edit", className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex shrink-0 items-center gap-2 text-sm text-ink-muted ${className}`}
    >
      <PencilLine size={14} strokeWidth={1.5} />
      <span className="link-wipe">{label}</span>
    </button>
  );
}
