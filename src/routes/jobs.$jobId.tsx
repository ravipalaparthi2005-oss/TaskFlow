import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowLeft, RotateCcw, AlertTriangle, Clock, Timer, Hash } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { Panel } from "@/components/stat-card";
import { LifecycleTimeline } from "@/components/LifecycleTimeline";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/badges";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { engine } from "@/lib/taskflow/engine";
import { fmtDuration, fmtTime, STATUS_STYLES } from "@/lib/taskflow/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/jobs/$jobId")({
  head: () => ({
    meta: [
      { title: "Job Details — TaskFlow Engine" },
      { name: "description", content: "Lifecycle, retry history and metrics for a job." },
    ],
  }),
  component: JobDetails,
  notFoundComponent: () => (
    <AppLayout>
      <div className="py-20 text-center text-muted-foreground">Job not found.</div>
    </AppLayout>
  ),
});

function JobDetails() {
  const { jobId } = Route.useParams();
  const { jobs } = useEngineState();
  const navigate = useNavigate();
  const job = jobs.find((j) => j.id === jobId);

  if (!job) {
    return (
      <AppLayout>
        <div className="py-20 text-center text-muted-foreground">
          Job not found. <Link to="/jobs" className="text-primary hover:underline">Back to jobs</Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Link to="/jobs" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to Job List
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">{job.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={job.status} />
            <PriorityBadge priority={job.priority} />
            <TypeBadge type={job.type} />
            <span className="font-mono text-xs text-muted-foreground">{job.id}</span>
          </div>
        </div>
        {job.status === "FAILED" && (
          <button
            onClick={() => {
              engine.retryJobManually(job.id);
              toast.success("Job re-queued for processing");
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:border-primary"
          >
            <RotateCcw className="h-4 w-4" /> Retry Job
          </button>
        )}
      </div>

      {job.description && <p className="mb-6 max-w-2xl text-sm text-muted-foreground">{job.description}</p>}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Metric icon={<Clock className="h-4 w-4" />} label="Created" value={fmtTime(job.createdAt)} />
        <Metric icon={<Clock className="h-4 w-4" />} label="Started" value={fmtTime(job.startedAt)} />
        <Metric icon={<Clock className="h-4 w-4" />} label="Completed" value={fmtTime(job.finishedAt)} />
        <Metric icon={<Timer className="h-4 w-4" />} label="Duration" value={fmtDuration(job.durationMs)} />
        <Metric icon={<Hash className="h-4 w-4" />} label="Retries" value={`${job.retryCount} / ${job.maxRetries}`} />
      </div>

      <div className="mt-4">
        <Panel title="Job Lifecycle">
          <LifecycleTimeline job={job} />
        </Panel>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">

        <Panel title="Processing Timeline">
          <ol className="relative space-y-5 pl-6">
            <span className="absolute left-[7px] top-1 bottom-1 w-px bg-border" />
            {job.statusHistory.map((e, i) => (
              <li key={i} className="relative">
                <span className={cn("absolute -left-6 top-0.5 h-3.5 w-3.5 rounded-full border-2 border-card", STATUS_STYLES[e.status].dot)} />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-foreground">{STATUS_STYLES[e.status].label}</span>
                  <span className="font-mono text-xs text-muted-foreground">{fmtTime(e.at)}</span>
                </div>
                {e.note && <p className="text-xs text-muted-foreground">{e.note}</p>}
              </li>
            ))}
          </ol>
        </Panel>

        <Panel title="Retry History">
          {job.retryHistory.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">No retries — job ran cleanly.</div>
          ) : (
            <ul className="space-y-2">
              {job.retryHistory.map((r) => (
                <li key={r.attempt} className="flex items-center justify-between rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm">
                  <span className="flex items-center gap-2 text-foreground">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    Attempt {r.attempt}
                  </span>
                  <span className="text-muted-foreground">{r.reason}</span>
                  <span className="font-mono text-xs text-muted-foreground">{fmtTime(r.at)}</span>
                </li>
              ))}
            </ul>
          )}
          {job.status === "FAILED" && job.failureReason && (
            <div className="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <span className="font-semibold">Final failure:</span> {job.failureReason}
            </div>
          )}
        </Panel>
      </div>

      <div className="mt-4">
        <Panel title="Worker Processing Logs">
          {job.logs.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">No logs yet.</div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border bg-secondary/30 p-3 font-mono text-xs leading-relaxed">
              {job.logs.map((entry, i) => (
                <div key={i} className="flex gap-3 whitespace-nowrap">
                  <span className="text-muted-foreground">{fmtTime(entry.at)}</span>
                  <span className={cn("font-semibold", LOG_LEVEL_COLOR[entry.level])}>
                    [{entry.level}]
                  </span>
                  <span className="text-foreground">{entry.message}</span>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </AppLayout>
  );
}

const LOG_LEVEL_COLOR: Record<string, string> = {
  INFO: "text-info",
  WARN: "text-warning",
  ERROR: "text-destructive",
};


function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
        {icon} {label}
      </div>
      <div className="mt-1.5 font-mono text-sm font-semibold text-foreground">{value}</div>
    </div>
  );
}
