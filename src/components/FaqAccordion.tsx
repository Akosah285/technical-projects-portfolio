"use client";

import { useId, useState, type ReactNode } from "react";

export interface FaqItem {
  q: string;
  a: ReactNode;
}

interface FaqAccordionProps {
  items: FaqItem[];
  className?: string;
}

/**
 * Collapsible Q&A list. Single-open behaviour — opening one closes others.
 */
export function FaqAccordion({ items, className = "" }: FaqAccordionProps) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();

  return (
    <ul
      className={[
        "divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]",
        className,
      ].join(" ")}
    >
      {items.map((item, i) => {
        const isOpen = open === i;
        const questionId = `${id}-question-${i}`;
        const answerId = `${id}-answer-${i}`;
        return (
          <li key={item.q}>
            <button
              type="button"
              id={questionId}
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 ease-out hover:bg-white/[0.04]"
              aria-expanded={isOpen}
              aria-controls={answerId}
            >
              <span className="text-pretty text-base font-medium text-white sm:text-lg">
                {item.q}
              </span>
              <svg aria-hidden focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" className="size-5 shrink-0 text-white/60">
                <path d="M5 12h14" />
                <path d="M12 5v14" className={`origin-center transition-[scale,opacity] duration-150 ease-out motion-reduce:transition-none ${isOpen ? "scale-y-0 opacity-0" : "scale-y-100 opacity-100"}`} />
              </svg>
            </button>
            <div
              id={answerId}
              role="region"
              aria-labelledby={questionId}
              aria-hidden={!isOpen}
              inert={!isOpen}
              className={[
                "grid transition-[grid-template-rows,opacity] ease-out motion-reduce:transition-none",
                isOpen ? "grid-rows-[1fr] opacity-100 duration-200" : "grid-rows-[0fr] opacity-0 duration-150",
              ].join(" ")}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="px-5 pb-5 text-pretty text-sm leading-relaxed text-white/70">
                  {item.a}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
