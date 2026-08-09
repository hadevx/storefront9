import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1];

/**
 * Single-open accordion. `items` is `[{ q, a }]` or `[{ title, body }]`.
 */
export default function Accordion({ items = [], defaultOpen = -1, className = "" }) {
  const [openIndex, setOpenIndex] = useState(defaultOpen);

  return (
    <div className={`border-t border-ink-line ${className}`}>
      {items.map((item, index) => {
        const question = item.q ?? item.title;
        const answer = item.a ?? item.body;
        const isOpen = openIndex === index;

        return (
          <div key={question} className="border-b border-ink-line">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-6 py-6 text-left"
            >
              <span className="text-lg tracking-tight sm:text-xl">{question}</span>
              <motion.span
                animate={{ rotate: isOpen ? 45 : 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="shrink-0 text-ink-muted"
              >
                <Plus size={20} strokeWidth={1.25} />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="overflow-hidden"
                >
                  <p className="max-w-prose pb-7 text-pretty text-sm leading-relaxed text-ink-muted">
                    {answer}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
