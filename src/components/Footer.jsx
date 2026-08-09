import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { BRAND, FOOTER_COLUMNS } from "../data/site";
import { useLenis } from "./motion/lenisContext";
import Reveal from "./motion/Reveal";

export default function Footer() {
  const lenis = useLenis();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <div className="shell pb-10 pt-section">
        <div className="grid gap-16 lg:grid-cols-12">
          {/* Newsletter */}
          <div className="lg:col-span-5">
            <Reveal>
              <p className="eyebrow text-paper/40">Keep in touch</p>
              <h2 className="mt-6 max-w-prose font-serif text-[clamp(2rem,3.6vw,3.25rem)]
                font-normal leading-[1.05] tracking-tight text-paper">
                One letter a month. New pieces, restocks, nothing else.
              </h2>

              <form
                onSubmit={(event) => event.preventDefault()}
                className="mt-8 flex max-w-md items-center gap-3 border-b border-paper/20 pb-3"
              >
                <input
                  type="email"
                  required
                  placeholder="your@email.com"
                  aria-label="Email address"
                  className="w-full bg-transparent text-base text-paper outline-none
                    placeholder:text-paper/35"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="shrink-0 rounded-full border border-paper/25 p-2.5 transition-colors
                    duration-300 hover:bg-paper hover:text-ink"
                >
                  <ArrowUpRight size={16} strokeWidth={1.5} />
                </button>
              </form>
            </Reveal>
          </div>

          {/* Link columns */}
          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="eyebrow text-paper/40">{column.title}</p>
                <ul className="mt-6 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link to={link.to} className="link-wipe text-sm text-paper/70 hover:text-paper">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Oversized wordmark */}
        <div className="mt-24 select-none border-t border-paper/10 pt-10">
          <p
            className="text-center font-sans text-[clamp(4rem,19vw,17rem)] font-medium leading-[0.8]
              tracking-[-0.05em] text-paper/95"
          >
            {BRAND.name}
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-paper/10 pt-6 text-xs
          text-paper/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {BRAND.name}. {BRAND.address}.
          </p>
          <div className="flex items-center gap-6">
            <a href={`mailto:${BRAND.email}`} className="link-wipe">
              {BRAND.email}
            </a>
            <button
              type="button"
              onClick={() => lenis?.scrollTo(0, { duration: 1.4 })}
              className="link-wipe"
            >
              Back to top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
