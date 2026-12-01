import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type Strategy = "rag" | "smartrag";
export type Theme = "light" | "dark";

export interface LocalDocument {
  id: string;
  name: string;
  size: number;
  addedAt: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  compare: boolean;
  strategy: Strategy;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  messages: Array<ChatMessage>;
}

interface AppState {
  theme: Theme;
  toggleTheme: () => void;
  strategy: Strategy;
  setStrategy: (s: Strategy) => void;
  documents: Array<LocalDocument>;
  addDocuments: (files: Array<File>) => void;
  removeDocument: (id: string) => void;
  conversations: Array<Conversation>;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  sendMessage: (text: string, compare: boolean) => void;
}

const AppContext = createContext<AppState | null>(null);

let counter = 0;
function nextId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString()}`;
}

export function AppProvider({ children }: { children: ReactNode }): ReactNode {
  const [theme, setTheme] = useState<Theme>("light");
  const [strategy, setStrategy] = useState<Strategy>("smartrag");
  const [documents, setDocuments] = useState<Array<LocalDocument>>([]);
  const [conversations, setConversations] = useState<Array<Conversation>>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = useCallback((): void => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }, []);

  const addDocuments = useCallback((files: Array<File>): void => {
    const now = Date.now();
    setDocuments((d) => [
      ...files.map((f) => ({ id: nextId("doc"), name: f.name, size: f.size, addedAt: now })),
      ...d,
    ]);
  }, []);

  const removeDocument = useCallback((id: string): void => {
    setDocuments((d) => d.filter((x) => x.id !== id));
  }, []);

  const sendMessage = useCallback(
    (text: string, compare: boolean): void => {
      const user: ChatMessage = { id: nextId("m"), role: "user", text, compare, strategy };
      const reply: ChatMessage = { id: nextId("m"), role: "assistant", text: "", compare, strategy };
      const existing = activeId === null ? undefined : conversations.find((c) => c.id === activeId);
      if (existing === undefined) {
        const conv: Conversation = {
          id: nextId("c"),
          title: text.slice(0, 48),
          createdAt: Date.now(),
          messages: [user, reply],
        };
        setActiveId(conv.id);
        setConversations((cs) => [conv, ...cs]);
        return;
      }
      setConversations((cs) =>
        cs.map((c) => (c.id === existing.id ? { ...c, messages: [...c.messages, user, reply] } : c)),
      );
    },
    [activeId, conversations, strategy],
  );

  const value = useMemo<AppState>(
    () => ({
      theme,
      toggleTheme,
      strategy,
      setStrategy,
      documents,
      addDocuments,
      removeDocument,
      conversations,
      activeId,
      setActiveId,
      sendMessage,
    }),
    [theme, toggleTheme, strategy, documents, addDocuments, removeDocument, conversations, activeId, sendMessage],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (ctx === null) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}

export function formatBytes(n: number): string {
  if (n < 1024) {
    return `${n.toString()} B`;
  }
  if (n < 1024 * 1024) {
    return `${(n / 1024).toFixed(1)} KB`;
  }
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
