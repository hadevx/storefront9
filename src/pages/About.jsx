import { Link } from "react-router-dom";

import Transition from "../components/Transition";
import PageHeader from "../components/PageHeader";
import Parallax from "../components/motion/Parallax";
import Reveal, { RevealGroup, RevealItem } from "../components/motion/Reveal";
import SplitHeading from "../components/motion/SplitHeading";
import Marquee from "../components/Marquee";
import ServicePoints from "../components/home/ServicePoints";
import { MANIFESTO, MARQUEE_WORDS } from "../data/site";

const NUMBERS = [
  ["2019", "First run of 40 pieces"],
  ["6", "Materials we work with"],
  ["12k", "Orders shipped"],
  ["94%", "Customers who return"],
];

export default function About() {
  return (
    <Transition>
      <main>
        <PageHeader
          eyebrow="Our story"
          title="We started with one hoodie we could not buy anywhere."
          lead="Everything on the shelf was either thin and cheap or heavy and absurd. So we made
            one ourselves, ordered forty of them, and sold out in a weekend."
        />

        <section className="shell">
          <Parallax
            src="/about/about-banner.jpg"
            alt="The workshop floor"
            className="aspect-[16/9] rounded-card"
            speed={0.16}
            priority
          />
        </section>

        <div className="mt-20 border-y border-ink-line py-5">
          <Marquee
            items={MARQUEE_WORDS}
            className="text-ink-muted"
            itemClassName="whitespace-nowrap font-mono text-micro uppercase"
          />
        </div>

        {/* Story */}
        <section className="section shell grid gap-12 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-5">
            <SplitHeading className="text-title font-medium">
              Six years, one short list.
            </SplitHeading>
          </div>
          <div className="space-y-6 text-pretty leading-relaxed text-ink-muted lg:col-span-6 lg:col-start-7">
            <Reveal as="p">
              We are a small team in Kuwait City who spend most of the year arguing about seams.
              We do not run seasons in the fashion sense — we run corrections. A piece comes back
              because the shoulder sat half a centimetre wrong, and it goes out again next year with
              the shoulder fixed.
            </Reveal>
            <Reveal as="p" delay={0.08}>
              The result is a catalogue that grows slowly. Six families of garment, each built on a
              fabric we have used long enough to know how it behaves after fifty washes rather than
              five.
            </Reveal>
            <Reveal as="p" delay={0.16}>
              We sell direct, in small batches, and we repair anything we made for two years after
              you bought it. That is the whole business model.
            </Reveal>
          </div>
        </section>

        {/* Numbers */}
        <section className="shell">
          <RevealGroup className="grid gap-px overflow-hidden rounded-card bg-ink-line sm:grid-cols-2 lg:grid-cols-4">
            {NUMBERS.map(([value, label]) => (
              <RevealItem key={label} className="bg-paper p-8">
                <p className="text-[clamp(2rem,3.4vw,3rem)] font-medium leading-none tracking-tight">
                  {value}
                </p>
                <p className="mt-4 font-mono text-micro uppercase text-ink-faint">{label}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </section>

        {/* Principles over a sticky image */}
        <section className="section shell grid gap-16 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-6">
            <Reveal as="p" className="eyebrow" duration={0.6}>
              How we work
            </Reveal>
            <div className="mt-10 border-t border-ink-line">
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

          <div className="grid grid-cols-2 gap-4 lg:col-span-5 lg:col-start-8">
            <Parallax src="/about/tool-1.jpg" alt="" className="aspect-[3/4] rounded-card" speed={0.12} />
            <Parallax
              src="/about/tool-4.jpg"
              alt=""
              className="mt-14 aspect-[3/4] rounded-card"
              speed={0.2}
            />
            <Parallax
              src="/about/tool-6.jpg"
              alt=""
              className="col-span-2 aspect-[16/10] rounded-card"
              speed={0.1}
            />
          </div>
        </section>

        <ServicePoints />

        {/* Closing CTA */}
        <section className="section shell">
          <div className="relative overflow-hidden rounded-card bg-ink px-gutter py-20 text-paper">
            <div className="relative z-10 mx-auto max-w-2xl text-center">
              <SplitHeading className="text-title font-medium text-paper">
                Start with one piece.
              </SplitHeading>
              <Reveal delay={0.15} className="mx-auto mt-6 max-w-md text-pretty text-paper/60">
                Order it, wear it for a fortnight, and send it back for free if it is not the best
                thing in your wardrobe.
              </Reveal>
              <Reveal delay={0.25} className="mt-10">
                <Link to="/shop" className="btn btn-light">
                  <span>Shop the collection</span>
                </Link>
              </Reveal>
            </div>
          </div>
        </section>
      </main>
    </Transition>
  );
}
