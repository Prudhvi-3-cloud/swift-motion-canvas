import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { BookOpen, CheckCircle2, FileSearch, ListOrdered, Scale } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeader, rise, stagger } from "@/components/app-shell";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/trace")({
  head: () => pageHead("Why this answer?", "See where an answer came from: the source, the passage and how it was checked."),
  component: TracePage,
});

const STEPS = [
  { icon: FileSearch, title: "Finding passages", body: "Which parts of your documents were looked at, and in what order." },
  { icon: ListOrdered, title: "Ranking", body: "How closely each passage matched your question." },
  { icon: Scale, title: "Checking evidence", body: "Whether the sources support, partly support or contradict the answer." },
  { icon: CheckCircle2, title: "Decision", body: "Why the assistant answered, or why it said there wasn't enough evidence." },
];

function TracePage(): ReactNode {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <PageHeader title="Why this answer?" subtitle="Ask a document question in chat, then open View Trace to see where the answer came from." />
      <motion.ol variants={stagger} initial="hidden" animate="show" className="relative space-y-4 border-l-2 border-border pl-6">
        {STEPS.map((s) => (
          <motion.li key={s.title} variants={rise} className="relative rounded-2xl border border-border bg-card p-4 shadow-soft">
            <span className="absolute -left-[39px] top-4 grid size-7 place-items-center rounded-full bg-brand-gradient text-primary-foreground"><s.icon className="size-3.5" /></span>
            <h2 className="font-semibold">{s.title}</h2>
            <p className="text-sm text-muted-foreground">{s.body}</p>
            <p className="mt-2 text-xs font-medium text-muted-foreground">No trace yet</p>
          </motion.li>
        ))}
      </motion.ol>
      <motion.details initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="rounded-2xl border border-border bg-card/70 p-4 text-sm">
        <summary className="flex cursor-pointer items-center gap-2 font-semibold"><BookOpen className="size-4 text-primary" /> Advanced details</summary>
        <p className="mt-2 text-muted-foreground">Scores, chunk ranks and stage timings appear here once a real trace is available.</p>
      </motion.details>
    </div>
  );
}
