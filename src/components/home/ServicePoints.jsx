import { RevealGroup, RevealItem } from "../motion/Reveal";
import { SERVICE_POINTS } from "../../data/site";

export default function ServicePoints({ className = "" }) {
  return (
    <section className={`shell py-20 ${className}`}>
      <RevealGroup className="grid gap-px overflow-hidden rounded-card bg-ink-line sm:grid-cols-3">
        {SERVICE_POINTS.map((point, index) => (
          <RevealItem key={point.title} className="bg-paper p-8">
            <span className="font-mono text-micro text-ink-faint">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-6 text-lg font-medium tracking-tight">{point.title}</h3>
            <p className="mt-3 text-pretty text-sm leading-relaxed text-ink-muted">{point.copy}</p>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
