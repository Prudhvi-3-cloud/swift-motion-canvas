import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, GitCompareArrows, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from 'react';
import type { ReactNode } from 'react';
import { PageHeader, fastSpring, rise, stagger } from "@/components/app-shell";
import { useApp } from "@/lib/app-store";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/compare")({
  head: () => pageHead("Compare Studio", "See how two approaches answer the same document question."),
  component: ComparePage,
});

function ComparePage(): ReactNode {
  const { documents } = useApp();
  const [q, setQ] = useState("");
  const [doc, setDoc] = useState("all");
  const [ran, setRan] = useState(0);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <PageHeader title="Compare RAG and SmartRAG-HN" subtitle="See how two approaches answer the same document question." />
      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...fastSpring, delay: 0.08 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim().length > 0) {
            setRan((r) => r + 1);
          }
        }}
        className="grid gap-3 rounded-3xl border border-border bg-card p-4 shadow-soft sm:grid-cols-[minmax(0,1fr)_200px_auto]"
      >
        <label className="sr-only" htmlFor="cq">Question</label>
        <input id="cq" value={q} onChange={(e) =>{  setQ(e.target.value); }} placeholder="Ask a question about your documents..." className="min-w-0 rounded-xl bg-muted px-4 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-ring" />
        <label className="sr-only" htmlFor="cd">Document</label>
        <select id="cd" value={doc} onChange={(e) =>{  setDoc(e.target.value); }} className="rounded-xl bg-muted px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-ring">
          <option value="all">All documents</option>
          {documents.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <motion.button type="submit" whileTap={{ scale: 0.94 }} transition={fastSpring} disabled={q.trim().length === 0} className="flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft disabled:opacity-50">
          <GitCompareArrows className="size-4" /> Compare
        </motion.button>
      </motion.form>

      <motion.div variants={stagger} initial="hidden" animate="show" key={ran} className="grid gap-4 md:grid-cols-2">
        {[
          { title: "Standard RAG", icon: Sparkles },
          { title: "SmartRAG-HN", icon: ShieldCheck },
        ].map((side) => (
          <motion.section key={side.title} variants={rise} whileHover={{ y: -4 }} className="rounded-3xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <side.icon className="size-5 text-primary" />
              <h2 className="font-semibold">{side.title}</h2>
            </div>
            <AnimatePresence mode="wait">
              {ran === 0 ? (
                <motion.p key="idle" exit={{ opacity: 0 }} className="mt-4 text-sm text-muted-foreground">The answer, its status, citations and response time will appear here.</motion.p>
              ) : (
                <motion.div key="res" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-2.5 py-1 text-xs font-semibold text-warning"><AlertTriangle className="size-3.5" /> Generation unavailable</span>
                  <p className="text-sm text-muted-foreground">The SmartRAG-HN service isn't connected in this preview, so no result was produced.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        ))}
      </motion.div>

      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...fastSpring, delay: 0.2 }} className="rounded-3xl border border-border bg-card/70 p-5">
        <h2 className="font-semibold">What's different?</h2>
        <p className="mt-1 text-sm text-muted-foreground">After a real comparison, you'll see what both answers agree on, what only one says, which claims were checked against your documents and whether anything conflicts. Neither approach is declared the winner.</p>
      </motion.section>
    </div>
  );
}
