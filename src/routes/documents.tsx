import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { FileText, Trash2, UploadCloud } from "lucide-react";
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { PageHeader, fastSpring } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatBytes, useApp } from '@/lib/app-store';
import type { LocalDocument } from '@/lib/app-store';
import { pageHead } from "@/lib/page-head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/documents")({
  head: () => pageHead("My Documents", "Upload and manage the documents you want to ask questions about."),
  component: DocumentsPage,
});

const ALLOWED = [".pdf", ".docx", ".txt", ".md"];

function DocumentsPage(): ReactNode {
  const { documents, addDocuments, removeDocument } = useApp();
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<LocalDocument | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const accept = (list: FileList | null): void => {
    if (list === null) {
      return;
    }
    const files = Array.from(list);
    const ok = files.filter((f) => ALLOWED.some((ext) => f.name.toLowerCase().endsWith(ext)));
    const rejected = files.length - ok.length;
    setError(rejected > 0 ? `${rejected.toString()} file${rejected === 1 ? " isn't" : "s aren't"} supported. Use PDF, DOCX, TXT or Markdown.` : null);
    if (ok.length > 0) {
      addDocuments(ok);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <PageHeader
        title="My Documents"
        subtitle="Upload and manage the documents you want to ask questions about."
        action={
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            transition={fastSpring}
            onClick={() => fileRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft hover:shadow-lift"
          >
            <UploadCloud className="size-4" /> Upload Documents
          </motion.button>
        }
      />

      <motion.label
        htmlFor="doc-upload"
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() =>{  setDrag(false); }}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          accept(e.dataTransfer.files);
        }}
        animate={{ scale: drag ? 1.02 : 1 }}
        transition={fastSpring}
        className={cn(
          "flex cursor-pointer flex-col items-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition-colors duration-150",
          drag ? "border-primary bg-accent" : "border-border bg-card/60 hover:border-primary/50",
        )}
      >
        <motion.div animate={{ y: drag ? -8 : 0, rotate: drag ? -6 : 0 }} transition={fastSpring}>
          <UploadCloud className="size-9 text-primary" />
        </motion.div>
        <p className="mt-3 font-semibold">Drag and drop files here</p>
        <p className="text-sm text-muted-foreground">or <span className="font-semibold text-primary underline underline-offset-2">browse files</span> — PDF, DOCX, TXT, Markdown</p>
        <input id="doc-upload" ref={fileRef} type="file" multiple accept={ALLOWED.join(",")} className="sr-only" onChange={(e) => { accept(e.target.files); e.target.value = ""; }} />
      </motion.label>

      <AnimatePresence>
        {error !== null && (
          <motion.p role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {documents.length === 0 ? (
        <EmptyState icon={FileText} title="No documents yet" body="No documents yet. Upload your first document to start asking questions." />
      ) : (
        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {documents.map((d) => (
              <motion.li
                key={d.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 60, scale: 0.9 }}
                transition={fastSpring}
                whileHover={{ y: -2 }}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft"
              >
                <div className="grid size-10 place-items-center rounded-xl bg-accent text-primary"><FileText className="size-5" /></div>
                <div className="min-w-0">
                  <p className="truncate font-medium">{d.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatBytes(d.size)} · Added {new Date(d.addedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ·{" "}
                    <span className="font-semibold text-warning">Not indexed — service not connected</span>
                  </p>
                </div>
                <button type="button" aria-label={`Delete ${d.name}`} title="Delete" onClick={() =>{  setPending(d); }} className="grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive">
                  <Trash2 className="size-4" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <AlertDialog open={pending !== null} onOpenChange={(o) => { if (!o) { setPending(null); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete document?</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete {pending?.name}?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (pending !== null) {
                  removeDocument(pending.id);
                }
                setPending(null);
              }}
            >
              Delete Document
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
