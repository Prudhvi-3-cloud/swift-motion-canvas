import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { BarChart3, FileText, GitCompareArrows, Menu, MessageSquarePlus, Moon, Search, Settings, Sun, X } from "lucide-react";
import { useState } from 'react';
import type { ReactNode } from 'react';
import { useApp } from "@/lib/app-store";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/documents", label: "My Documents", icon: FileText },
  { to: "/compare", label: "Compare Studio", icon: GitCompareArrows },
  { to: "/trace", label: "Evidence & Trace", icon: Search },
  { to: "/evaluation", label: "Evaluation", icon: BarChart3 },
] as const;

export const fastSpring = { type: "spring", stiffness: 520, damping: 38, mass: 0.7 } as const;

export function Logo(): ReactNode {
  return (
    <div className="flex items-center gap-2.5">
      <motion.div
        className="grid size-9 place-items-center rounded-xl bg-brand-gradient text-primary-foreground shadow-soft"
        whileHover={{ rotate: -8, scale: 1.08 }}
        whileTap={{ scale: 0.9 }}
        transition={fastSpring}
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M5 12a7 7 0 0 1 12-5M19 12a7 7 0 0 1-12 5" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      </motion.div>
      <span className="text-[15px] font-bold tracking-tight">
        SmartRAG<span className="text-primary">-HN</span>
      </span>
    </div>
  );
}

function SidebarBody({ onNavigate }: { onNavigate: () => void }): ReactNode {
  const { conversations, activeId, setActiveId, theme, toggleTheme } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="flex h-full flex-col gap-5 p-4">
      <Logo />
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={fastSpring}
        onClick={() => {
          setActiveId(null);
          onNavigate();
          void navigate({ to: "/" });
        }}
        className="flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <MessageSquarePlus className="size-4" /> New Chat
      </motion.button>

      <nav aria-label="Workspaces" className="flex flex-col gap-0.5">
        {NAV.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring",
                active ? "text-sidebar-accent-foreground font-semibold" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && (
                <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-sidebar-accent" transition={fastSpring} />
              )}
              <item.icon className="relative size-4" />
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Today</p>
        {conversations.length === 0 ? (
          <p className="px-3 text-sm text-muted-foreground">Your conversations will appear here.</p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            <AnimatePresence initial={false}>
              {conversations.map((c) => (
                <motion.li
                  key={c.id}
                  layout
                  initial={{ opacity: 0, x: -16, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: "auto" }}
                  exit={{ opacity: 0, x: -16, height: 0 }}
                  transition={fastSpring}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(c.id);
                      onNavigate();
                      void navigate({ to: "/" });
                    }}
                    className={cn(
                      "w-full truncate rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 hover:bg-sidebar-accent",
                      c.id === activeId && location.pathname === "/" ? "bg-sidebar-accent font-medium" : "text-muted-foreground",
                    )}
                  >
                    {c.title}
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <div className="flex items-center gap-1 border-t border-sidebar-border pt-3">
        <Link
          to="/settings"
          onClick={onNavigate}
          className={cn(
            "flex flex-1 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150 hover:bg-sidebar-accent",
            location.pathname === "/settings" ? "bg-sidebar-accent font-semibold" : "text-muted-foreground",
          )}
        >
          <Settings className="size-4" /> Settings & Help
        </Link>
        <motion.button
          type="button"
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          title={theme === "light" ? "Dark mode" : "Light mode"}
          onClick={toggleTheme}
          whileTap={{ scale: 0.85, rotate: 90 }}
          transition={fastSpring}
          className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={theme}
              initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.15 }}
            >
              {theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }): ReactNode {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex h-dvh overflow-hidden bg-background text-foreground">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="animate-aurora absolute -top-40 right-[-10%] size-[520px] rounded-full bg-primary-glow/25 blur-3xl" />
          <div className="animate-aurora absolute bottom-[-20%] left-[20%] size-[420px] rounded-full bg-primary/15 blur-3xl [animation-delay:-7s]" />
        </div>

        <aside className="relative z-10 hidden w-72 shrink-0 border-r border-sidebar-border bg-sidebar/80 backdrop-blur-xl md:block">
          <SidebarBody onNavigate={() => {}} />
        </aside>

        <AnimatePresence>
          {open && (
            <>
              <motion.div
                className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm md:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                onClick={() =>{  setOpen(false); }}
              />
              <motion.aside
                className="fixed inset-y-0 left-0 z-50 w-72 bg-sidebar shadow-lift md:hidden"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={fastSpring}
              >
                <button type="button" aria-label="Close menu" onClick={() =>{  setOpen(false); }} className="absolute right-3 top-4 grid size-9 place-items-center rounded-lg hover:bg-sidebar-accent">
                  <X className="size-4" />
                </button>
                <SidebarBody onNavigate={() =>{  setOpen(false); }} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          <header className="flex items-center gap-3 border-b border-border px-4 py-3 md:hidden">
            <button type="button" aria-label="Open menu" onClick={() =>{  setOpen(true); }} className="grid size-9 place-items-center rounded-lg hover:bg-accent">
              <Menu className="size-5" />
            </button>
            <Logo />
          </header>
          <motion.main
              key={location.pathname}
              className="min-h-0 flex-1 overflow-y-auto"
              initial={{ opacity: 0, y: 24, scale: 0.985, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              transition={{ ...fastSpring, filter: { duration: 0.18 }, opacity: { duration: 0.16 } }}
            >
              {children}
            </motion.main>
        </div>
      </div>
    </MotionConfig>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }): ReactNode {
  return (
    <div className="grid grid-cols-1 gap-4 sm:flex sm:items-end sm:justify-between">
      <div className="min-w-0">
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={fastSpring} className="text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...fastSpring, delay: 0.04 }} className="mt-1.5 text-muted-foreground">
          {subtitle}
        </motion.p>
      </div>
      {action}
    </div>
  );
}

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045, delayChildren: 0.06 } },
};
export const rise = {
  hidden: { opacity: 0, y: 18, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: fastSpring },
};
