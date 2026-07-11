import { jsx, jsxs } from "react/jsx-runtime";
import { createFileRoute } from "@tanstack/react-router";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
  Legend,
} from "recharts";
import { Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { AppLayout, PageHeader } from "@/components/AppLayout";
import { Panel, StatCard } from "@/components/stat-card";
import { useEngineState, computeMetrics } from "@/lib/taskflow/useEngine";
import { engine } from "@/lib/taskflow/engine";
import { fmtDuration } from "@/lib/taskflow/format";
import { tooltipStyle } from "./index";
const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics \u2014 TaskFlow Engine" },
      {
        name: "description",
        content:
          "Engineering analytics: throughput, success rate, and scheduled execution metrics.",
      },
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
  const now = Date.now();
  const buckets = Array.from({ length: 8 }).map((_, i) => {
    const end = now - (7 - i) * 60 * 60 * 1e3;
    const start = end - 60 * 60 * 1e3;
    const inBucket = jobs.filter(
      (j) => (j.finishedAt ?? j.createdAt) >= start && (j.finishedAt ?? j.createdAt) < end,
    );
    return {
      label: `${new Date(end).getHours()}:00`,
      completed: inBucket.filter((j) => j.status === "COMPLETED").length,
      failed: inBucket.filter((j) => j.status === "FAILED").length,
    };
  });
  const schedExec = scheduled.map((s) => ({ name: s.name.slice(0, 14), runs: s.runCount }));
  return /* @__PURE__ */ jsxs(AppLayout, {
    children: [
      /* @__PURE__ */ jsx(PageHeader, {
        title: "Engineering Analytics",
        subtitle: "Throughput, reliability and scheduling metrics",
        actions: /* @__PURE__ */ jsxs("div", {
          className: "flex gap-2",
          children: [
            /* @__PURE__ */ jsxs("button", {
              onClick: () => {
                engine.reseed();
                toast.success("Demo data reset");
              },
              className:
                "inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground hover:border-primary",
              children: [/* @__PURE__ */ jsx(RefreshCw, { className: "h-4 w-4" }), " Reset Demo"],
            }),
            /* @__PURE__ */ jsxs("button", {
              onClick: () => {
                engine.clearAll();
                toast.success("All jobs cleared");
              },
              className:
                "inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm text-muted-foreground hover:border-destructive hover:text-destructive",
              children: [/* @__PURE__ */ jsx(Trash2, { className: "h-4 w-4" }), " Clear All"],
            }),
          ],
        }),
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "grid grid-cols-2 gap-3 md:grid-cols-4",
        children: [
          /* @__PURE__ */ jsx(StatCard, { label: "Total Jobs", value: m.total, accent: "primary" }),
          /* @__PURE__ */ jsx(StatCard, {
            label: "Success Rate",
            value: `${m.successRate.toFixed(1)}%`,
            accent: "success",
          }),
          /* @__PURE__ */ jsx(StatCard, {
            label: "Avg Processing",
            value: fmtDuration(m.avgDurationMs),
            accent: "info",
          }),
          /* @__PURE__ */ jsx(StatCard, {
            label: "Active Schedules",
            value: m.scheduled,
            accent: "primary",
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3",
        children: [
          /* @__PURE__ */ jsx(Panel, {
            title: "Processing Trends (8h)",
            className: "lg:col-span-2",
            children: /* @__PURE__ */ jsx("div", {
              className: "h-72",
              children: /* @__PURE__ */ jsx(ResponsiveContainer, {
                width: "100%",
                height: "100%",
                children: /* @__PURE__ */ jsxs(AreaChart, {
                  data: buckets,
                  children: [
                    /* @__PURE__ */ jsxs("defs", {
                      children: [
                        /* @__PURE__ */ jsxs("linearGradient", {
                          id: "gc",
                          x1: "0",
                          y1: "0",
                          x2: "0",
                          y2: "1",
                          children: [
                            /* @__PURE__ */ jsx("stop", {
                              offset: "0%",
                              stopColor: "var(--success)",
                              stopOpacity: 0.4,
                            }),
                            /* @__PURE__ */ jsx("stop", {
                              offset: "100%",
                              stopColor: "var(--success)",
                              stopOpacity: 0,
                            }),
                          ],
                        }),
                        /* @__PURE__ */ jsxs("linearGradient", {
                          id: "gf",
                          x1: "0",
                          y1: "0",
                          x2: "0",
                          y2: "1",
                          children: [
                            /* @__PURE__ */ jsx("stop", {
                              offset: "0%",
                              stopColor: "var(--destructive)",
                              stopOpacity: 0.4,
                            }),
                            /* @__PURE__ */ jsx("stop", {
                              offset: "100%",
                              stopColor: "var(--destructive)",
                              stopOpacity: 0,
                            }),
                          ],
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsx(CartesianGrid, {
                      strokeDasharray: "3 3",
                      stroke: "var(--border)",
                      vertical: false,
                    }),
                    /* @__PURE__ */ jsx(XAxis, {
                      dataKey: "label",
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
                    /* @__PURE__ */ jsx(Tooltip, { contentStyle: tooltipStyle }),
                    /* @__PURE__ */ jsx(Legend, { wrapperStyle: { fontSize: 12 } }),
                    /* @__PURE__ */ jsx(Area, {
                      type: "monotone",
                      dataKey: "completed",
                      stroke: "var(--success)",
                      fill: "url(#gc)",
                      strokeWidth: 2,
                    }),
                    /* @__PURE__ */ jsx(Area, {
                      type: "monotone",
                      dataKey: "failed",
                      stroke: "var(--destructive)",
                      fill: "url(#gf)",
                      strokeWidth: 2,
                    }),
                  ],
                }),
              }),
            }),
          }),
          /* @__PURE__ */ jsx(Panel, {
            title: "Success vs Failure",
            children: /* @__PURE__ */ jsx("div", {
              className: "h-72",
              children:
                successData.length === 0
                  ? /* @__PURE__ */ jsx("div", {
                      className:
                        "flex h-full items-center justify-center text-sm text-muted-foreground",
                      children: "No completed jobs yet",
                    })
                  : /* @__PURE__ */ jsx(ResponsiveContainer, {
                      width: "100%",
                      height: "100%",
                      children: /* @__PURE__ */ jsxs(PieChart, {
                        children: [
                          /* @__PURE__ */ jsx(Pie, {
                            data: successData,
                            dataKey: "value",
                            nameKey: "name",
                            innerRadius: 50,
                            outerRadius: 88,
                            paddingAngle: 3,
                            children: successData.map((d) =>
                              /* @__PURE__ */ jsx(
                                Cell,
                                { fill: d.fill, stroke: "var(--card)", strokeWidth: 2 },
                                d.name,
                              ),
                            ),
                          }),
                          /* @__PURE__ */ jsx(Tooltip, { contentStyle: tooltipStyle }),
                          /* @__PURE__ */ jsx(Legend, { wrapperStyle: { fontSize: 12 } }),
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
          title: "Scheduled Execution Analytics",
          children: /* @__PURE__ */ jsx("div", {
            className: "h-64",
            children:
              schedExec.length === 0
                ? /* @__PURE__ */ jsx("div", {
                    className:
                      "flex h-full items-center justify-center text-sm text-muted-foreground",
                    children: "No scheduled jobs",
                  })
                : /* @__PURE__ */ jsx(ResponsiveContainer, {
                    width: "100%",
                    height: "100%",
                    children: /* @__PURE__ */ jsxs(BarChart, {
                      data: schedExec,
                      layout: "vertical",
                      margin: { left: 20 },
                      children: [
                        /* @__PURE__ */ jsx(CartesianGrid, {
                          strokeDasharray: "3 3",
                          stroke: "var(--border)",
                          horizontal: false,
                        }),
                        /* @__PURE__ */ jsx(XAxis, {
                          type: "number",
                          tick: { fill: "var(--muted-foreground)", fontSize: 12 },
                          axisLine: false,
                          tickLine: false,
                          allowDecimals: false,
                        }),
                        /* @__PURE__ */ jsx(YAxis, {
                          type: "category",
                          dataKey: "name",
                          tick: { fill: "var(--muted-foreground)", fontSize: 12 },
                          axisLine: false,
                          tickLine: false,
                          width: 110,
                        }),
                        /* @__PURE__ */ jsx(Tooltip, {
                          contentStyle: tooltipStyle,
                          cursor: { fill: "var(--secondary)" },
                        }),
                        /* @__PURE__ */ jsx(Bar, {
                          dataKey: "runs",
                          fill: "var(--primary)",
                          radius: [0, 6, 6, 0],
                          maxBarSize: 28,
                        }),
                      ],
                    }),
                  }),
          }),
        }),
      }),
    ],
  });
}
export { Route };
