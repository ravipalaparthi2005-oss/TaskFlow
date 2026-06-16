import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { CalendarClock, Plus, Power, Trash2, Repeat } from "lucide-react";
import { AppLayout, PageHeader } from "@/components/AppLayout";
import { Panel } from "@/components/stat-card";
import { PriorityBadge, TypeBadge } from "@/components/badges";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { engine } from "@/lib/taskflow/engine";
import { JobType, Priority, ScheduleType, JOB_TYPE_LABELS, SCHEDULE_LABELS } from "@/lib/taskflow/types";
import { fmtRelative, fmtTime } from "@/lib/taskflow/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/scheduled")({
  head: () => ({
    meta: [
      { title: "Scheduled Jobs — TaskFlow Engine" },
      { name: "description", content: "Create and manage recurring scheduled jobs (run once, daily, weekly)." },
    ],
  }),
  component: Scheduled,
});

function Scheduled() {
  const { scheduled } = useEngineState();
  const [name, setName] = useState("");
  const [type, setType] = useState<JobType>("REPORT_GENERATION");
  const [scheduleType, setScheduleType] = useState<ScheduleType>("DAILY");
  const [priority, setPriority] = useState<Priority>("MEDIUM");

  function create(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 3) {
      toast.error("Name must be at least 3 characters");
      return;
    }
    engine.createScheduledJob({ name: name.trim(), type, description: "", priority, scheduleType });
    toast.success("Scheduled job created");
    setName("");
  }

  return (
    <AppLayout>
      <PageHeader title="Scheduled Jobs" subtitle="Recurring automated job execution" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel title="New Schedule">
          <form onSubmit={create} className="space-y-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Schedule name"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
            <select value={type} onChange={(e) => setType(e.target.value as JobType)} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
              {(Object.keys(JOB_TYPE_LABELS) as JobType[]).map((t) => (
                <option key={t} value={t}>{JOB_TYPE_LABELS[t]}</option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(SCHEDULE_LABELS) as ScheduleType[]).map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setScheduleType(s)}
                  className={cn(
                    "rounded-lg border px-2 py-2 text-xs font-medium transition",
                    scheduleType === s ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:border-ring/50",
                  )}
                >
                  {SCHEDULE_LABELS[s]}
                </button>
              ))}
            </div>
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
              {(["LOW", "MEDIUM", "HIGH", "CRITICAL"] as Priority[]).map((p) => (
                <option key={p} value={p}>{p.charAt(0) + p.slice(1).toLowerCase()} priority</option>
              ))}
            </select>
            <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
              <Plus className="h-4 w-4" /> Create Schedule
            </button>
            <p className="text-xs text-muted-foreground">
              Cadence is time-compressed in this demo so dispatches are visible quickly. The Spring Boot backend uses real cron expressions.
            </p>
          </form>
        </Panel>

        <div className="space-y-3 lg:col-span-2">
          {scheduled.length === 0 ? (
            <Panel><div className="py-12 text-center text-sm text-muted-foreground">No scheduled jobs yet.</div></Panel>
          ) : (
            scheduled.map((s) => (
              <div key={s.id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", s.enabled ? "bg-primary/12 text-primary" : "bg-muted text-muted-foreground")}>
                      <CalendarClock className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">{s.name}</span>
                        <span className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary px-1.5 py-0.5 text-[11px] text-muted-foreground">
                          <Repeat className="h-3 w-3" /> {SCHEDULE_LABELS[s.scheduleType]}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <TypeBadge type={s.type} />
                        <PriorityBadge priority={s.priority} />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => engine.toggleScheduled(s.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition",
                        s.enabled ? "border-success/40 text-success" : "border-border text-muted-foreground",
                      )}
                    >
                      <Power className="h-3.5 w-3.5" /> {s.enabled ? "Enabled" : "Paused"}
                    </button>
                    <button
                      onClick={() => { engine.deleteScheduled(s.id); toast.success("Schedule removed"); }}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-3 text-sm">
                  <Meta label="Next Run" value={s.enabled ? fmtRelative(s.nextRunAt) : "Paused"} />
                  <Meta label="Last Run" value={s.lastRunAt ? fmtTime(s.lastRunAt) : "—"} />
                  <Meta label="Executions" value={String(s.runCount)} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-mono text-xs font-medium text-foreground">{value}</div>
    </div>
  );
}
