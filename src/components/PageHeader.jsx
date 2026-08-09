import SplitHeading from "./motion/SplitHeading";
import Reveal from "./motion/Reveal";

/**
 * The masthead every inner page opens with: an eyebrow, an oversized title,
 * and an optional standfirst. Keeps the vertical rhythm identical page to page.
 */
export default function PageHeader({ eyebrow, title, lead, children, className = "" }) {
  return (
    <header className={`shell pb-14 pt-[calc(var(--nav-h)+clamp(3.5rem,9vw,7rem))] ${className}`}>
      {eyebrow ? (
        <Reveal as="p" className="eyebrow" duration={0.6}>
          {eyebrow}
        </Reveal>
      ) : null}

      <SplitHeading
        as="h1"
        animateOnScroll={false}
        delay={0.15}
        className="mt-6 max-w-[16ch] text-hero font-medium"
      >
        {title}
      </SplitHeading>

      {lead ? (
        <Reveal delay={0.35} className="mt-8 max-w-prose text-pretty text-lead text-ink-muted">
          {lead}
        </Reveal>
      ) : null}

      {children}
    </header>
  );
}
