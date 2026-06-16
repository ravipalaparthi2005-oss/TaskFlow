import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { AppLayout, PageHeader } from "@/components/AppLayout";
import { Panel } from "@/components/stat-card";
import { JobsTable } from "@/components/JobsTable";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { JobStatus, JobType, JOB_TYPE_LABELS } from "@/lib/taskflow/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/jobs/")({
  head: () => ({
    meta: [
      { title: "Job List — TaskFlow Engine" },
      { name: "description", content: "Browse, filter and inspect all jobs in the TaskFlow engine." },
    ],
  }),
  component: JobList,
});

const STATUSES: (JobStatus | "ALL")[] = ["ALL", "PENDING", "PROCESSING", "COMPLETED", "FAILED"];

function JobList() {
  const { jobs } = useEngineState();
  const [status, setStatus] = useState<JobStatus | "ALL">("ALL");
  const [type, setType] = useState<JobType | "ALL">("ALL");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    return jobs.filter((j) => {
      if (status !== "ALL" && j.status !== status) return false;
      if (type !== "ALL" && j.type !== type) return false;
      if (q && !j.name.toLowerCase().includes(q.toLowerCase()) && !j.id.includes(q)) return false;
      return true;
    });
  }, [jobs, status, type, q]);

  return (
    <AppLayout>
      <PageHeader title="Job List" subtitle={`${filtered.length} of ${jobs.length} jobs`} />

      <Panel>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name or ID…"
              className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-xs font-medium transition",
                  status === s ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground",
                )}
              >
                {s === "ALL" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as JobType | "ALL")}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
          >
            <option value="ALL">All Types</option>
            {(Object.keys(JOB_TYPE_LABELS) as JobType[]).map((t) => (
              <option key={t} value={t}>{JOB_TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>

        <JobsTable jobs={filtered} emptyLabel="No jobs match your filters." />
      </Panel>
    </AppLayout>
  );
}
