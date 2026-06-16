import { Link } from "@tanstack/react-router";
import { Job } from "@/lib/taskflow/types";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/badges";
import { fmtDuration, fmtRelative } from "@/lib/taskflow/format";
import { ChevronRight } from "lucide-react";

export function JobsTable({ jobs, emptyLabel = "No jobs yet." }: { jobs: Job[]; emptyLabel?: string }) {
  if (jobs.length === 0) {
    return <div className="py-12 text-center text-sm text-muted-foreground">{emptyLabel}</div>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-3 py-2 font-medium">Job</th>
            <th className="px-3 py-2 font-medium">Type</th>
            <th className="px-3 py-2 font-medium">Priority</th>
            <th className="px-3 py-2 font-medium">Status</th>
            <th className="px-3 py-2 font-medium">Retries</th>
            <th className="px-3 py-2 font-medium">Duration</th>
            <th className="px-3 py-2 font-medium">Created</th>
            <th className="px-3 py-2"></th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((j) => (
            <tr key={j.id} className="group border-b border-border/60 last:border-0 hover:bg-secondary/40">
              <td className="px-3 py-3">
                <Link to="/jobs/$jobId" params={{ jobId: j.id }} className="font-medium text-foreground hover:text-primary">
                  {j.name}
                </Link>
                <div className="font-mono text-[11px] text-muted-foreground">{j.id}</div>
              </td>
              <td className="px-3 py-3"><TypeBadge type={j.type} /></td>
              <td className="px-3 py-3"><PriorityBadge priority={j.priority} /></td>
              <td className="px-3 py-3"><StatusBadge status={j.status} /></td>
              <td className="px-3 py-3 font-mono text-xs text-muted-foreground">{j.retryCount}/{j.maxRetries}</td>
              <td className="px-3 py-3 font-mono text-xs text-muted-foreground">{fmtDuration(j.durationMs)}</td>
              <td className="px-3 py-3 text-xs text-muted-foreground">{fmtRelative(j.createdAt)}</td>
              <td className="px-3 py-3 text-right">
                <Link
                  to="/jobs/$jobId"
                  params={{ jobId: j.id }}
                  className="inline-flex text-muted-foreground opacity-0 transition group-hover:opacity-100"
                >
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
