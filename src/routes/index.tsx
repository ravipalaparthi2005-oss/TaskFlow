import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, CheckCircle2, Clock, ListChecks, Loader2, XCircle, CalendarClock, Gauge, PlusCircle } from "lucide-react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { AppLayout, PageHeader } from "@/components/AppLayout";
import { StatCard, Panel } from "@/components/stat-card";
import { JobsTable } from "@/components/JobsTable";
import { JobPipeline } from "@/components/JobPipeline";
import { OpsFeed } from "@/components/OpsFeed";
import { PriorityQueue } from "@/components/PriorityQueue";
import { useEngineState, computeMetrics } from "@/lib/taskflow/useEngine";
import { fmtDuration } from "@/lib/taskflow/format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — TaskFlow Engine" },
      { name: "description", content: "Operations dashboard for the TaskFlow job processing engine." },
    ],
  }),
  component: Dashboard,
});

const STATUS_COLORS: Record<string, string> = {
  Completed: "var(--success)",
  Processing: "var(--info)",
  Pending: "var(--warning)",
  Failed: "var(--destructive)",
};

function Dashboard() {
  const { jobs, scheduled } = useEngineState();
  const m = computeMetrics(jobs, scheduled);

  const dist = [
    { name: "Completed", value: m.completed },
    { name: "Processing", value: m.processing },
    { name: "Pending", value: m.pending },
    { name: "Failed", value: m.failed },
  ].filter((d) => d.value > 0);

  const byType = ["REPORT_GENERATION", "FILE_PROCESSING", "EMAIL_PROCESSING"].map((t) => ({
    name: t === "REPORT_GENERATION" ? "Report" : t === "FILE_PROCESSING" ? "File" : "Email",
    jobs: jobs.filter((j) => j.type === t).length,
  }));

  const recent = jobs.slice(0, 6);

  return (
    <AppLayout>
      <PageHeader
        title="Operations Dashboard"
        subtitle="Real-time view of the job processing engine"
        actions={
          <Link to="/create" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90">
            <PlusCircle className="h-4 w-4" /> Create Job
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Total Jobs" value={m.total} icon={<ListChecks className="h-4 w-4" />} accent="primary" />
        <StatCard label="Pending" value={m.pending} icon={<Clock className="h-4 w-4" />} accent="warning" />
        <StatCard label="Processing" value={m.processing} icon={<Loader2 className="h-4 w-4" />} accent="info" />
        <StatCard label="Completed" value={m.completed} icon={<CheckCircle2 className="h-4 w-4" />} accent="success" />
        <StatCard label="Failed" value={m.failed} icon={<XCircle className="h-4 w-4" />} accent="destructive" />
        <StatCard label="Success Rate" value={`${m.successRate.toFixed(1)}%`} icon={<Gauge className="h-4 w-4" />} accent="success" />
        <StatCard label="Avg Duration" value={fmtDuration(m.avgDurationMs)} icon={<Activity className="h-4 w-4" />} accent="info" />
        <StatCard label="Scheduled" value={m.scheduled} icon={<CalendarClock className="h-4 w-4" />} accent="primary" />
      </div>

      <div className="mt-4">
        <Panel
          title="Live Job Processing Pipeline"
          actions={<span className="text-xs text-muted-foreground">Pending → Worker → Completed</span>}
        >
          <JobPipeline />
        </Panel>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel title="Priority Queue">
          <PriorityQueue />
        </Panel>
        <div className="lg:col-span-2">
          <Panel title="Real-Time Operations Feed">
            <OpsFeed />
          </Panel>
        </div>
      </div>





      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel title="Job Status Distribution">
          <div className="h-64">
            {dist.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No data</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={dist} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                    {dist.map((d) => (
                      <Cell key={d.name} fill={STATUS_COLORS[d.name]} stroke="var(--card)" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs">
            {dist.map((d) => (
              <span key={d.name} className="flex items-center gap-1.5 text-muted-foreground">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ background: STATUS_COLORS[d.name] }} />
                {d.name} ({d.value})
              </span>
            ))}
          </div>
        </Panel>

        <Panel title="Jobs by Type" className="lg:col-span-2">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byType}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--secondary)" }} />
                <Bar dataKey="jobs" fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={64} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="mt-4">
        <Panel
          title="Recent Jobs"
          actions={<Link to="/jobs" className="text-xs font-medium text-primary hover:underline">View all</Link>}
        >
          <JobsTable jobs={recent} />
        </Panel>
      </div>
    </AppLayout>
  );
}

export const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "0.5rem",
  color: "var(--popover-foreground)",
  fontSize: "12px",
};
