import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { FileText, FolderCog, Mail, Rocket } from "lucide-react";
import { AppLayout, PageHeader } from "@/components/AppLayout";
import { Panel } from "@/components/stat-card";
import { engine } from "@/lib/taskflow/engine";
import { JobType, Priority, JOB_TYPE_LABELS } from "@/lib/taskflow/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/create")({
  head: () => ({
    meta: [
      { title: "Create Job — TaskFlow Engine" },
      { name: "description", content: "Submit a new background job to the TaskFlow processing queue." },
    ],
  }),
  component: CreateJob,
});

const schema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(100),
  type: z.enum(["REPORT_GENERATION", "FILE_PROCESSING", "EMAIL_PROCESSING"]),
  description: z.string().trim().max(500).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
});

const TYPE_OPTIONS: { value: JobType; icon: typeof FileText }[] = [
  { value: "REPORT_GENERATION", icon: FileText },
  { value: "FILE_PROCESSING", icon: FolderCog },
  { value: "EMAIL_PROCESSING", icon: Mail },
];

const PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

function CreateJob() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [type, setType] = useState<JobType>("REPORT_GENERATION");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse({ name, type, description, priority });
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "Invalid input";
      setError(msg);
      toast.error(msg);
      return;
    }
    const job = engine.submitJob({
      name: parsed.data.name,
      type: parsed.data.type,
      description: parsed.data.description ?? "",
      priority: parsed.data.priority,
    });
    toast.success("Job enqueued", { description: `${job.name} is now PENDING in the queue.` });
    navigate({ to: "/jobs/$jobId", params: { jobId: job.id } });
  }

  return (
    <AppLayout>
      <PageHeader title="Create Job" subtitle="Submit a new job into the processing queue" />

      <form onSubmit={submit} className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Panel title="Job Details">
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Job Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Q3 Revenue Report"
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Job Type</label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {TYPE_OPTIONS.map((opt) => (
                    <button
                      type="button"
                      key={opt.value}
                      onClick={() => setType(opt.value)}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition",
                        type === opt.value
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-background text-muted-foreground hover:border-ring/50",
                      )}
                    >
                      <opt.icon className="h-4 w-4 shrink-0 text-primary" />
                      {JOB_TYPE_LABELS[opt.value]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Optional context for this job…"
                  className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Priority Level</label>
                <div className="grid grid-cols-4 gap-2">
                  {PRIORITIES.map((p) => (
                    <button
                      type="button"
                      key={p}
                      onClick={() => setPriority(p)}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-sm font-medium capitalize transition",
                        priority === p
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-background text-muted-foreground hover:border-ring/50",
                      )}
                    >
                      {p.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
          </Panel>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:w-auto"
          >
            <Rocket className="h-4 w-4" /> Submit to Queue
          </button>
        </div>

        <Panel title="How it works">
          <ol className="space-y-3 text-sm text-muted-foreground">
            {[
              "Your job is validated and enqueued with status PENDING.",
              "The worker picks jobs by priority, then FIFO order.",
              "While PROCESSING, start/end times and duration are tracked.",
              "Transient failures auto-retry up to 3 times before FAILED.",
            ].map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/12 font-mono text-xs text-primary">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </Panel>
      </form>
    </AppLayout>
  );
}
