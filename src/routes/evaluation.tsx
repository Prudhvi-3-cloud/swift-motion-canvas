import { createFileRoute } from "@tanstack/react-router";
import { BarChart3 } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/evaluation")({
  head: () => pageHead("System Evaluation", "Review how the available pipelines performed on completed evaluations."),
  component: EvaluationPage,
});

function EvaluationPage(): ReactNode {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <PageHeader title="System Evaluation" subtitle="Review how the available pipelines performed on completed evaluations." />
      <EmptyState icon={BarChart3} title="Evaluation isn't available yet" body="No completed evaluations were found. Results — correct, partial, abstentions and response times — will appear here once the service reports them. Fewer than 30 questions will show a small-sample warning." />
    </div>
  );
}
