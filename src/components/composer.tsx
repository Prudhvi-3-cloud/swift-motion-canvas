import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, FolderOpen, GitCompareArrows, Plus, Upload } from "lucide-react";
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useApp } from '@/lib/app-store';
import type { Strategy } from '@/lib/app-store';
import { cn } from "@/lib/utils";
import { fastSpring } from "./app-shell";

const OPTIONS: Array<{ value: Strategy; label: string; hint: string }> = [
  { value: "rag", label: "RAG", hint: "Answers by finding the most relevant passages in your documents." },
  { value: "smartrag", label: "SmartRAG-HN", hint: "Also checks each answer against the sources, and says so when evidence is missing." },
];

export function Composer(): ReactNode {
  const { strategy, setStrategy, sendMessage, addDocuments } = useApp();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [menu, setMenu] = useState(false);
  const [compare, setCompare] = useState(false);
  const [hint, setHint] = useState<Strategy | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const canSend = text.trim().length > 0;

  useEffect(() => {
    const el = areaRef.current;
    if (el !== null) {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 200).toString()}px`;
    }
  }, [text]);

  const submit = (): void => {
    if (!canSend) {
      return;
    }
    sendMessage(text.trim(), compare);
    setText("");
  };

  return (
    <motion.form
      layout
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={fastSpring}
      className="group relative rounded-3xl border border-border bg-card p-3 shadow-soft transition-shadow duration-200 focus-within:shadow-lift focus-within:border-primary/40"
    >
      <label htmlFor="composer" className="sr-only">Message SmartRAG-HN</label>
      <textarea
        id="composer"
        ref={areaRef}
        rows={1}
        value={text}
        onChange={(e) =>{  setText(e.target.value); }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder="Message SmartRAG-HN..."
        className="block w-full resize-none bg-transparent px-2 py-2 text-[15px] placeholder:text-muted-foreground focus-visible:outline-hidden"
      />
      <div className="mt-2 flex items-center gap-1.5 sm:gap-2">
        <div className="relative">
          <motion.button
            type="button"
            aria-label="Add documents"
            title="Add documents"
            aria-expanded={menu}
            onClick={() =>{  setMenu((m) => !m); }}
            whileTap={{ scale: 0.85 }}
            animate={{ rotate: menu ? 45 : 0 }}
            transition={fastSpring}
            className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Plus className="size-4" />
          </motion.button>
          <AnimatePresence>
            {menu && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: 8, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.9 }}
                transition={fastSpring}
                style={{ originX: 0, originY: 1 }}
                className="absolute bottom-12 left-0 z-20 w-56 rounded-2xl border border-border bg-popover p-1.5 shadow-lift"
              >
                {[
                  { label: "Upload Documents", icon: Upload, run: () => fileRef.current?.click() },
                  { label: "Manage Documents", icon: FolderOpen, run: () => void navigate({ to: "/documents" }) },
                ].map((item, i) => (
                  <motion.button
                    key={item.label}
                    type="button"
                    role="menuitem"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ ...fastSpring, delay: i * 0.04 }}
                    onClick={() => {
                      setMenu(false);
                      item.run();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-accent"
                  >
                    <item.icon className="size-4 text-primary" /> {item.label}
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept=".pdf,.docx,.txt,.md"
            className="hidden"
            onChange={(e) => {
              const files = e.target.files;
              if (files !== null) {
                addDocuments(Array.from(files));
              }
              e.target.value = "";
            }}
          />
        </div>

        <div role="radiogroup" aria-label="Answer strategy" className="relative flex rounded-full bg-muted p-1">
          {OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={strategy === o.value}
              onClick={() =>{  setStrategy(o.value); }}
              onMouseEnter={() =>{  setHint(o.value); }}
              onMouseLeave={() =>{  setHint(null); }}
              onFocus={() =>{  setHint(o.value); }}
              onBlur={() =>{  setHint(null); }}
              className={cn(
                "relative rounded-full px-2.5 py-1 text-xs font-semibold transition-colors duration-150 sm:px-3.5 sm:text-[13px]",
                strategy === o.value ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {strategy === o.value && (
                <motion.span layoutId="strategy-pill" className="absolute inset-0 rounded-full bg-brand-gradient shadow-soft" transition={fastSpring} />
              )}
              <span className="relative">{o.label}</span>
            </button>
          ))}
          <AnimatePresence>
            {hint !== null && (
              <motion.div
                role="tooltip"
                initial={{ opacity: 0, y: 6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.95 }}
                transition={{ duration: 0.12 }}
                className="pointer-events-none absolute bottom-11 left-0 z-20 w-64 rounded-xl bg-foreground px-3 py-2 text-xs leading-relaxed text-background shadow-lift"
              >
                {OPTIONS.find((o) => o.value === hint)?.hint}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.button
          type="button"
          aria-pressed={compare}
          title="Run both approaches on the same question"
          onClick={() =>{  setCompare((c) => !c); }}
          whileTap={{ scale: 0.9 }}
          transition={fastSpring}
          className={cn(
            "flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 sm:px-3 sm:text-[13px]",
            compare ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:text-foreground",
          )}
        >
          <motion.span animate={{ rotate: compare ? 180 : 0 }} transition={fastSpring}>
            <GitCompareArrows className="size-3.5" />
          </motion.span>
          <span className="hidden sm:inline">Compare</span>
        </motion.button>

        <motion.button
          type="submit"
          aria-label="Send message"
          disabled={!canSend}
          whileHover={canSend ? { scale: 1.08 } : {}}
          whileTap={canSend ? { scale: 0.88 } : {}}
          animate={{ opacity: canSend ? 1 : 0.4, rotate: canSend ? 0 : -45 }}
          transition={fastSpring}
          className="ml-auto grid size-9 shrink-0 place-items-center rounded-full bg-brand-gradient text-primary-foreground shadow-soft disabled:cursor-not-allowed"
        >
          <ArrowUp className="size-4" />
        </motion.button>
      </div>
    </motion.form>
  );
}
