import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useState } from 'react';
import type { ReactNode } from 'react';
import { PageHeader, fastSpring, rise, stagger } from "@/components/app-shell";
import { Switch } from "@/components/ui/switch";
import { useApp } from "@/lib/app-store";
import { pageHead } from "@/lib/page-head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => pageHead("Settings & Help", "Choose your preferences and learn how SmartRAG-HN works."),
  component: SettingsPage,
});

const FAQ = [
  { q: "What is SmartRAG-HN?", a: "An assistant that answers questions using your documents, and checks its answers against them before replying." },
  { q: "What is RAG?", a: "A way of answering where the assistant first finds the most relevant passages in your documents, then writes an answer from them." },
  { q: "What is evidence verification?", a: "After writing an answer, SmartRAG-HN checks each statement against the passages it found, and tells you which are supported." },
  { q: "Why might the assistant say it does not have enough evidence?", a: "When your documents don't clearly support an answer, it's safer to say so than to guess. Try rephrasing or adding the right document." },
  { q: "What does Compare do?", a: "It runs both approaches on the same question and shows their answers side by side, so you can see the differences yourself." },
];

function SettingsPage(): ReactNode {
  const { theme, toggleTheme, strategy, setStrategy } = useApp();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <PageHeader title="Settings & Help" subtitle="Your preferences, and simple answers to common questions." />
      <motion.section variants={stagger} initial="hidden" animate="show" className="divide-y divide-border rounded-3xl border border-border bg-card shadow-soft">
        <motion.div variants={rise} className="flex items-center justify-between gap-4 p-5">
          <div><p className="font-medium">Dark mode</p><p className="text-sm text-muted-foreground">Easier on the eyes in low light.</p></div>
          <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} aria-label="Dark mode" />
        </motion.div>
        <motion.div variants={rise} className="grid gap-3 p-5 sm:flex sm:items-center sm:justify-between">
          <div><p className="font-medium">Default answer strategy</p><p className="text-sm text-muted-foreground">Used for document questions.</p></div>
          <select value={strategy} onChange={(e) =>{  setStrategy(e.target.value === "rag" ? "rag" : "smartrag"); }} className="rounded-xl bg-muted px-3 py-2 text-sm">
            <option value="smartrag">SmartRAG-HN</option>
            <option value="rag">RAG</option>
          </select>
        </motion.div>
        <motion.div variants={rise} className="p-5">
          <p className="font-medium">Privacy</p>
          <p className="text-sm text-muted-foreground">Your documents are only used to answer your questions. Keys and credentials are never shown here.</p>
        </motion.div>
      </motion.section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Help</h2>
        {FAQ.map((f, i) => (
          <motion.div key={f.q} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...fastSpring, delay: 0.05 * i }} className="overflow-hidden rounded-2xl border border-border bg-card">
            <button type="button" aria-expanded={open === i} onClick={() =>{  setOpen(open === i ? null : i); }} className="flex w-full items-center justify-between gap-3 p-4 text-left font-medium">
              {f.q}
              <ChevronDown className={cn("size-4 shrink-0 transition-transform duration-200", open === i && "rotate-180")} />
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={fastSpring} className="px-4 text-sm text-muted-foreground">
                  <span className="block pb-4">{f.a}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
