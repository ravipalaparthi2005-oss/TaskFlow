import { createFileRoute } from "@tanstack/react-router";
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area, Legend,
} from "recharts";
import { Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { AppLayout, PageHeader } from "@/components/AppLayout";
import { Panel, StatCard } from "@/components/stat-card";
import { useEngineState, computeMetrics } from "@/lib/taskflow/useEngine";
import { engine } from "@/lib/taskflow/engine";
import { fmtDuration } from "@/lib/taskflow/format";
import { tooltipStyle } from "./index";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — TaskFlow Engine" },
      { name: "description", content: "Engineering analytics: throughput, success rate, and scheduled execution metrics." },
    ],
  }),
  component: Analytics,
});

function Analytics() {
  const { jobs, scheduled } = useEngineState();
  const m = computeMetrics(jobs, scheduled);

  const successData = [
    { name: "Completed", value: m.completed, fill: "var(--success)" },
    { name: "Failed", value: m.failed, fill: "var(--destructive)" },
  ].filter((d) => d.value > 0);

  // Throughput over last 8 hourly buckets.
  const now = Date.now();
  const buckets = Array.from({ length: 8 }).map((_, i) => {
    const end = now - (7 - i) * 60 * 60 * 1000;
    const start = end - 60 * 60 * 1000;
    const inBucket = jobs.filter((j) => (j.finishedAt ?? j.createdAt) >= start && (j.finishedAt ?? j.createdAt) < end);
    return {
      label: `${new Date(end).getHours()}:00`,
      completed: inBucket.filter((j) => j.status === "COMPLETED").length,
      failed: inBucket.filter((j) => j.status === "FAILED").length,
    };
  });

  const schedExec = scheduled.map((s) => ({ name: s.name.slice(0, 14), runs: s.runCount }));

  return (
    <AppLayout>
      <PageHeader
        title="Engineering Analytics"
        subtitle="Throughput, reliability and scheduling metrics"
        actions={
          <div className="flex gap-2">
            <button onClick={() => { engine.reseed(); toast.success("Demo data reset"); }} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground hover:border-primary">
              <RefreshCw className="h-4 w-4" /> Reset Demo
            </button>
            <button onClick={() => { engine.clearAll(); toast.success("All jobs cleared"); }} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm text-muted-foreground hover:border-destructive hover:text-destructive">
              <Trash2 className="h-4 w-4" /> Clear All
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Total Jobs" value={m.total} accent="primary" />
        <StatCard label="Success Rate" value={`${m.successRate.toFixed(1)}%`} accent="success" />
        <StatCard label="Avg Processing" value={fmtDuration(m.avgDurationMs)} accent="info" />
        <StatCard label="Active Schedules" value={m.scheduled} accent="primary" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel title="Processing Trends (8h)" className="lg:col-span-2">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={buckets}>
                <defs>
                  <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--success)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--success)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--destructive)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--destructive)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="completed" stroke="var(--success)" fill="url(#gc)" strokeWidth={2} />
                <Area type="monotone" dataKey="failed" stroke="var(--destructive)" fill="url(#gf)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Success vs Failure">
          <div className="h-72">
            {successData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No completed jobs yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={successData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={88} paddingAngle={3}>
                    {successData.map((d) => <Cell key={d.name} fill={d.fill} stroke="var(--card)" strokeWidth={2} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>
      </div>

      <div className="mt-4">
        <Panel title="Scheduled Execution Analytics">
          <div className="h-64">
            {schedExec.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No scheduled jobs</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={schedExec} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} width={110} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--secondary)" }} />
                  <Bar dataKey="runs" fill="var(--primary)" radius={[0, 6, 6, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>
      </div>
    </AppLayout>
  );
}
