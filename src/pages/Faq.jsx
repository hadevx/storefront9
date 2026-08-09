import { Link } from "react-router-dom";

import Transition from "../components/Transition";
import PageHeader from "../components/PageHeader";
import Accordion from "../components/Accordion";
import Reveal from "../components/motion/Reveal";
import ServicePoints from "../components/home/ServicePoints";
import { FAQS } from "../data/site";

export default function Faq() {
  return (
    <Transition>
      <main>
        <PageHeader
          eyebrow="Help"
          title="Questions, answered plainly."
          lead="If what you need is not here, write to us — a person on the team will reply, usually
            the same working day."
        />

        <section className="shell pb-section">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-gutter">
            <div className="lg:col-span-8">
              <Accordion items={FAQS} defaultOpen={0} />
            </div>

            <Reveal className="lg:col-span-3 lg:col-start-10">
              <div className="rounded-card bg-paper-deep p-8 lg:sticky lg:top-[calc(var(--nav-h)+2.5rem)]">
                <p className="font-serif text-2xl italic">Still stuck?</p>
                <p className="mt-4 text-sm text-ink-muted">
                  Send us the order number and what went wrong. We will sort it out.
                </p>
                <Link to="/contact" className="btn btn-primary mt-6 w-full">
                  <span>Contact us</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        <ServicePoints className="pb-section pt-0" />
      </main>
    </Transition>
  );
}
