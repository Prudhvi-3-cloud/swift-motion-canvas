import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Copy, FileText, Route as RouteIcon } from "lucide-react";
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Composer } from "@/components/composer";
import { fastSpring } from "@/components/app-shell";
import { useApp } from '@/lib/app-store';
import type { ChatMessage } from '@/lib/app-store';

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Chat — SmartRAG-HN" },
      { name: "description", content: "Ask questions about your documents and get answers checked against the sources." },
      { property: "og:title", content: "Chat — SmartRAG-HN" },
      { property: "og:description", content: "Ask questions about your documents and get answers checked against the sources." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

function greeting(hour: number): string {
  if (hour < 12) {
    return "Good morning!";
  }
  if (hour < 18) {
    return "Good afternoon!";
  }
  return "Good evening!";
}

function Thinking(): ReactNode {
  return (
    <div className="flex gap-1.5 py-2" aria-label="Working">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-2 rounded-full bg-primary"
          animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.12 }}
        />
      ))}
    </div>
  );
}

function AssistantReply({ msg }: { msg: ChatMessage }): ReactNode {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() =>{  setReady(true); }, 450);
    return () =>{  window.clearTimeout(t); };
  }, []);
  const label = msg.compare ? "Compare" : msg.strategy === "rag" ? "RAG" : "SmartRAG-HN";
  return (
    <div className="max-w-[85%]">
      <AnimatePresence mode="wait" initial={false}>
        {ready ? (
          <motion.div key="r" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={fastSpring} className="space-y-3">
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ ...fastSpring, delay: 0.05 }}
              className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-2.5 py-1 text-xs font-semibold text-warning"
            >
              <AlertTriangle className="size-3.5" /> Generation unavailable
            </motion.span>
            <p className="leading-relaxed">
              This preview isn't connected to the SmartRAG-HN service yet, so no answer was produced. Once connected, the {label} result will appear here with its sources.
            </p>
            <div className="flex gap-1">
              <button type="button" disabled title="Nothing to copy yet" className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-muted-foreground opacity-60">
                <Copy className="size-3.5" /> Copy answer
              </button>
              <Link to="/trace" className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
                <RouteIcon className="size-3.5" /> View Trace
              </Link>
            </div>
          </motion.div>
        ) : (
          <motion.div key="t" exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.1 }}>
            <Thinking />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ChatPage(): ReactNode {
  const { conversations, activeId, documents } = useApp();
  const [hello, setHello] = useState("Hello!");
  const endRef = useRef<HTMLDivElement>(null);
  const conv = conversations.find((c) => c.id === activeId);
  const messages = conv?.messages ?? [];

  useEffect(() => {
    setHello(greeting(new Date().getHours()));
  }, []);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 pb-6">
      <div className="flex-1">
        <AnimatePresence mode="popLayout">
          {messages.length === 0 ? (
            <motion.div
              key="welcome"
              exit={{ opacity: 0, y: -30, scale: 0.95, filter: "blur(8px)" }}
              transition={{ duration: 0.2 }}
              className="flex min-h-[55dvh] flex-col items-center justify-end pb-10 text-center"
            >
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl" aria-label={hello}>
                {hello.split("").map((ch, i) => (
                  <motion.span
                    key={`${hello}-${i.toString()}`}
                    className="inline-block"
                    initial={{ opacity: 0, y: 24, rotateX: -80 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{ ...fastSpring, delay: i * 0.022 }}
                    aria-hidden="true"
                  >
                    {ch === " " ? "\u00A0" : ch}
                  </motion.span>
                ))}
              </h1>
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...fastSpring, delay: 0.25 }} className="mt-3 text-lg text-muted-foreground">
                What would you like to explore today?
              </motion.p>
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...fastSpring, delay: 0.35 }}>
                <Link to="/documents" className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3.5 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur transition-colors hover:text-foreground">
                  <FileText className="size-3.5 text-primary" />
                  {documents.length === 0 ? "No documents added" : `${documents.length.toString()} document${documents.length === 1 ? "" : "s"} added`}
                </Link>
              </motion.div>
            </motion.div>
          ) : (
            <motion.ul key={conv?.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-6 pt-8" aria-live="polite">
              {messages.map((m) => (
                <motion.li
                  key={m.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.96, x: m.role === "user" ? 20 : -20 }}
                  animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
                  transition={fastSpring}
                  className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
                >
                  {m.role === "user" ? (
                    <div className="max-w-[80%] rounded-3xl rounded-br-lg bg-brand-gradient px-4 py-2.5 text-primary-foreground shadow-soft">{m.text}</div>
                  ) : (
                    <AssistantReply msg={m} />
                  )}
                </motion.li>
              ))}
              <div ref={endRef} />
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
      <div className="sticky bottom-4 mt-6">
        <Composer />
      </div>
    </div>
  );
}
