import Parallax from "../motion/Parallax";
import SplitHeading from "../motion/SplitHeading";
import Reveal from "../motion/Reveal";
import { MANIFESTO } from "../../data/site";

export default function Manifesto() {
  return (
    <section className="section bg-paper-deep">
      <div className="shell grid gap-16 lg:grid-cols-12 lg:gap-gutter">
        {/* Sticky image column — stays with the reader through all three points. */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+3rem)]">
            <Parallax
              src="/about/about-hero.jpg"
              alt="Cutting table in the atelier"
              className="aspect-[4/5] rounded-card"
              speed={0.12}
            />
            <Reveal delay={0.15} className="mt-6 max-w-xs font-mono text-micro uppercase text-ink-faint">
              Our atelier — Kuwait City
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal as="p" className="eyebrow" duration={0.6}>
            What we believe
          </Reveal>
          <SplitHeading className="mt-6 text-title font-medium">
            Three rules we have not broken yet.
          </SplitHeading>

          <div className="mt-14 border-t border-ink-line">
            {MANIFESTO.map((entry, index) => (
              <Reveal
                key={entry.year}
                delay={index * 0.06}
                className="grid grid-cols-12 gap-6 border-b border-ink-line py-10"
              >
                <span className="col-span-2 font-mono text-micro text-ink-faint">{entry.year}</span>
                <div className="col-span-10">
                  <h3 className="text-2xl font-medium tracking-tight">{entry.title}</h3>
                  <p className="mt-4 max-w-prose text-pretty leading-relaxed text-ink-muted">
                    {entry.copy}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
