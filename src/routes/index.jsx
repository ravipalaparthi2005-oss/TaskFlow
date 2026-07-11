import { jsx, jsxs } from "react/jsx-runtime";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, CircleCheck as CheckCircle2, Clock, ListChecks, Loader as Loader2, Circle as XCircle, CalendarClock, Gauge, CirclePlus as PlusCircle } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { AppLayout, PageHeader } from "@/components/AppLayout";
import { StatCard, Panel } from "@/components/stat-card";
import { JobsTable } from "@/components/JobsTable";
import { JobPipeline } from "@/components/JobPipeline";
import { OpsFeed } from "@/components/OpsFeed";
import { PriorityQueue } from "@/components/PriorityQueue";
import { useEngineState, computeMetrics } from "@/lib/taskflow/useEngine";
import { fmtDuration } from "@/lib/taskflow/format";
const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard \u2014 TaskFlow Engine" },
      {
        name: "description",
        content: "Operations dashboard for the TaskFlow job processing engine.",
      },
    ],
  }),
  component: Dashboard,
});
const STATUS_COLORS = {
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
  return /* @__PURE__ */ jsxs(AppLayout, {
    children: [
      /* @__PURE__ */ jsx(PageHeader, {
        title: "Operations Dashboard",
        subtitle: "Real-time view of the job processing engine",
        actions: /* @__PURE__ */ jsxs(Link, {
          to: "/create",
          className:
            "inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90",
          children: [/* @__PURE__ */ jsx(PlusCircle, { className: "h-4 w-4" }), " Create Job"],
        }),
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "grid grid-cols-2 gap-3 md:grid-cols-4",
        children: [
          /* @__PURE__ */ jsx(StatCard, {
            label: "Total Jobs",
            value: m.total,
            icon: /* @__PURE__ */ jsx(ListChecks, { className: "h-4 w-4" }),
            accent: "primary",
          }),
          /* @__PURE__ */ jsx(StatCard, {
            label: "Pending",
            value: m.pending,
            icon: /* @__PURE__ */ jsx(Clock, { className: "h-4 w-4" }),
            accent: "warning",
          }),
          /* @__PURE__ */ jsx(StatCard, {
            label: "Processing",
            value: m.processing,
            icon: /* @__PURE__ */ jsx(Loader2, { className: "h-4 w-4" }),
            accent: "info",
          }),
          /* @__PURE__ */ jsx(StatCard, {
            label: "Completed",
            value: m.completed,
            icon: /* @__PURE__ */ jsx(CheckCircle2, { className: "h-4 w-4" }),
            accent: "success",
          }),
          /* @__PURE__ */ jsx(StatCard, {
            label: "Failed",
            value: m.failed,
            icon: /* @__PURE__ */ jsx(XCircle, { className: "h-4 w-4" }),
            accent: "destructive",
          }),
          /* @__PURE__ */ jsx(StatCard, {
            label: "Success Rate",
            value: `${m.successRate.toFixed(1)}%`,
            icon: /* @__PURE__ */ jsx(Gauge, { className: "h-4 w-4" }),
            accent: "success",
          }),
          /* @__PURE__ */ jsx(StatCard, {
            label: "Avg Duration",
            value: fmtDuration(m.avgDurationMs),
            icon: /* @__PURE__ */ jsx(Activity, { className: "h-4 w-4" }),
            accent: "info",
          }),
          /* @__PURE__ */ jsx(StatCard, {
            label: "Scheduled",
            value: m.scheduled,
            icon: /* @__PURE__ */ jsx(CalendarClock, { className: "h-4 w-4" }),
            accent: "primary",
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className: "mt-4",
        children: /* @__PURE__ */ jsx(Panel, {
          title: "Live Job Processing Pipeline",
          actions: /* @__PURE__ */ jsx("span", {
            className: "text-xs text-muted-foreground",
            children: "Pending \u2192 Worker \u2192 Completed",
          }),
          children: /* @__PURE__ */ jsx(JobPipeline, {}),
        }),
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3",
        children: [
          /* @__PURE__ */ jsx(Panel, {
            title: "Priority Queue",
            children: /* @__PURE__ */ jsx(PriorityQueue, {}),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "lg:col-span-2",
            children: /* @__PURE__ */ jsx(Panel, {
              title: "Real-Time Operations Feed",
              children: /* @__PURE__ */ jsx(OpsFeed, {}),
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3",
        children: [
          /* @__PURE__ */ jsxs(Panel, {
            title: "Job Status Distribution",
            children: [
              /* @__PURE__ */ jsx("div", {
                className: "h-64",
                children:
                  dist.length === 0
                    ? /* @__PURE__ */ jsx("div", {
                        className:
                          "flex h-full items-center justify-center text-sm text-muted-foreground",
                        children: "No data",
                      })
                    : /* @__PURE__ */ jsx(ResponsiveContainer, {
                        width: "100%",
                        height: "100%",
                        children: /* @__PURE__ */ jsxs(PieChart, {
                          children: [
                            /* @__PURE__ */ jsx(Pie, {
                              data: dist,
                              dataKey: "value",
                              nameKey: "name",
                              innerRadius: 55,
                              outerRadius: 90,
                              paddingAngle: 3,
                              children: dist.map((d) =>
                                /* @__PURE__ */ jsx(
                                  Cell,
                                  {
                                    fill: STATUS_COLORS[d.name],
                                    stroke: "var(--card)",
                                    strokeWidth: 2,
                                  },
                                  d.name,
                                ),
                              ),
                            }),
                            /* @__PURE__ */ jsx(Tooltip, { contentStyle: tooltipStyle }),
                          ],
                        }),
                      }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "flex flex-wrap justify-center gap-3 text-xs",
                children: dist.map((d) =>
                  /* @__PURE__ */ jsxs(
                    "span",
                    {
                      className: "flex items-center gap-1.5 text-muted-foreground",
                      children: [
                        /* @__PURE__ */ jsx("span", {
                          className: "h-2.5 w-2.5 rounded-sm",
                          style: { background: STATUS_COLORS[d.name] },
                        }),
                        d.name,
                        " (",
                        d.value,
                        ")",
                      ],
                    },
                    d.name,
                  ),
                ),
              }),
            ],
          }),
          /* @__PURE__ */ jsx(Panel, {
            title: "Jobs by Type",
            className: "lg:col-span-2",
            children: /* @__PURE__ */ jsx("div", {
              className: "h-64",
              children: /* @__PURE__ */ jsx(ResponsiveContainer, {
                width: "100%",
                height: "100%",
                children: /* @__PURE__ */ jsxs(BarChart, {
                  data: byType,
                  children: [
                    /* @__PURE__ */ jsx(CartesianGrid, {
                      strokeDasharray: "3 3",
                      stroke: "var(--border)",
                      vertical: false,
                    }),
                    /* @__PURE__ */ jsx(XAxis, {
                      dataKey: "name",
                      tick: { fill: "var(--muted-foreground)", fontSize: 12 },
                      axisLine: false,
                      tickLine: false,
                    }),
                    /* @__PURE__ */ jsx(YAxis, {
                      tick: { fill: "var(--muted-foreground)", fontSize: 12 },
                      axisLine: false,
                      tickLine: false,
                      allowDecimals: false,
                    }),
                    /* @__PURE__ */ jsx(Tooltip, {
                      contentStyle: tooltipStyle,
                      cursor: { fill: "var(--secondary)" },
                    }),
                    /* @__PURE__ */ jsx(Bar, {
                      dataKey: "jobs",
                      fill: "var(--primary)",
                      radius: [6, 6, 0, 0],
                      maxBarSize: 64,
                    }),
                  ],
                }),
              }),
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className: "mt-4",
        children: /* @__PURE__ */ jsx(Panel, {
          title: "Recent Jobs",
          actions: /* @__PURE__ */ jsx(Link, {
            to: "/jobs",
            className: "text-xs font-medium text-primary hover:underline",
            children: "View all",
          }),
          children: /* @__PURE__ */ jsx(JobsTable, { jobs: recent }),
        }),
      }),
    ],
  });
}
const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "0.5rem",
  color: "var(--popover-foreground)",
  fontSize: "12px",
};
export { Route, tooltipStyle };
