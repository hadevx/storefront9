import { useState } from "react";
import { toast } from "react-toastify";
import { Mail, MapPin, Phone } from "lucide-react";

import Transition from "../components/Transition";
import PageHeader from "../components/PageHeader";
import Accordion from "../components/Accordion";
import Reveal from "../components/motion/Reveal";
import SplitHeading from "../components/motion/SplitHeading";
import Parallax from "../components/motion/Parallax";
import { BRAND, FAQS } from "../data/site";

const SUBJECTS = ["An order", "Sizing", "Returns", "Something else"];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: SUBJECTS[0], message: "" });
  const [sent, setSent] = useState(false);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email and message");
      return;
    }

    // There is no contact endpoint on the backend, so this hands off to the
    // customer's mail client rather than silently dropping the message.
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
    window.location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent(
      form.subject,
    )}&body=${body}`;
    setSent(true);
  };

  return (
    <Transition>
      <main>
        <PageHeader
          eyebrow="Contact"
          title="Talk to a person."
          lead="No ticket numbers and no bots. Write to us and someone on the team answers, usually
            the same working day."
        />

        <section className="shell grid gap-16 pb-section lg:grid-cols-12 lg:gap-gutter">
          {/* Form */}
          <div className="lg:col-span-7">
            <form onSubmit={submit} className="border-t border-ink-line pt-10">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="field-label">
                    Your name
                  </label>
                  <input id="name" value={form.name} onChange={set("name")} className="field" />
                </div>
                <div>
                  <label htmlFor="email" className="field-label">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={set("email")}
                    className="field"
                  />
                </div>
              </div>

              <div className="mt-6">
                <p className="field-label">What is it about?</p>
                <div className="flex flex-wrap gap-2">
                  {SUBJECTS.map((subject) => (
                    <button
                      key={subject}
                      type="button"
                      onClick={() => setForm((current) => ({ ...current, subject }))}
                      className={`rounded-pill border px-4 py-2 text-xs transition-colors duration-300 ${
                        form.subject === subject
                          ? "border-ink bg-ink text-paper"
                          : "border-ink-line text-ink-muted hover:border-ink hover:text-ink"
                      }`}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <label htmlFor="message" className="field-label">
                  Message
                </label>
                <textarea
                  id="message"
                  rows={6}
                  value={form.message}
                  onChange={set("message")}
                  placeholder="Tell us what you need…"
                  className="field resize-none"
                />
              </div>

              <button type="submit" className="btn btn-primary mt-8">
                <span>{sent ? "Opening your mail app…" : "Send message"}</span>
              </button>
            </form>
          </div>

          {/* Details */}
          <div className="lg:col-span-4 lg:col-start-9">
            <Reveal className="border-t border-ink-line pt-10">
              <ul className="space-y-8">
                {[
                  { Icon: Mail, label: "Email", value: BRAND.email, href: `mailto:${BRAND.email}` },
                  {
                    Icon: Phone,
                    label: "Phone",
                    value: BRAND.phone,
                    href: `tel:${BRAND.phone.replace(/\s/g, "")}`,
                  },
                  { Icon: MapPin, label: "Studio", value: BRAND.address },
                ].map(({ Icon, label, value, href }) => (
                  <li key={label}>
                    <p className="flex items-center gap-2 font-mono text-micro uppercase text-ink-faint">
                      <Icon size={13} strokeWidth={1.5} /> {label}
                    </p>
                    {href ? (
                      <a href={href} className="link-wipe mt-2 inline-block text-sm">
                        {value}
                      </a>
                    ) : (
                      <p className="mt-2 text-sm">{value}</p>
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.15} className="mt-10">
              <Parallax
                src="/about/services-banner.jpg"
                alt="The studio in Kuwait City"
                className="aspect-[4/3] rounded-card"
                speed={0.12}
              />
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section className="section bg-paper-deep">
          <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-gutter">
            <div className="lg:col-span-4">
              <Reveal as="p" className="eyebrow" duration={0.6}>
                Before you write
              </Reveal>
              <SplitHeading className="mt-6 text-title font-medium">
                Most answers live here.
              </SplitHeading>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <Accordion items={FAQS} defaultOpen={0} />
            </div>
          </div>
        </section>
      </main>
    </Transition>
  );
}
