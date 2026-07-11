import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { CalendarClock, Plus, Power, Trash2, Repeat } from "lucide-react";
import { AppLayout, PageHeader } from "@/components/AppLayout";
import { Panel } from "@/components/stat-card";
import { PriorityBadge, TypeBadge } from "@/components/badges";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { engine } from "@/lib/taskflow/engine";
import { JOB_TYPE_LABELS, SCHEDULE_LABELS } from "@/lib/taskflow/types";
import { fmtRelative, fmtTime } from "@/lib/taskflow/format";
import { cn } from "@/lib/utils";
const Route = createFileRoute("/scheduled")({
  head: () => ({
    meta: [
      { title: "Scheduled Jobs \u2014 TaskFlow Engine" },
      {
        name: "description",
        content: "Create and manage recurring scheduled jobs (run once, daily, weekly).",
      },
    ],
  }),
  component: Scheduled,
});
function Scheduled() {
  const { scheduled } = useEngineState();
  const [name, setName] = useState("");
  const [type, setType] = useState("REPORT_GENERATION");
  const [scheduleType, setScheduleType] = useState("DAILY");
  const [priority, setPriority] = useState("MEDIUM");
  function create(e) {
    e.preventDefault();
    if (name.trim().length < 3) {
      toast.error("Name must be at least 3 characters");
      return;
    }
    engine.createScheduledJob({ name: name.trim(), type, description: "", priority, scheduleType });
    toast.success("Scheduled job created");
    setName("");
  }
  return /* @__PURE__ */ jsxs(AppLayout, {
    children: [
      /* @__PURE__ */ jsx(PageHeader, {
        title: "Scheduled Jobs",
        subtitle: "Recurring automated job execution",
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "grid grid-cols-1 gap-4 lg:grid-cols-3",
        children: [
          /* @__PURE__ */ jsx(Panel, {
            title: "New Schedule",
            children: /* @__PURE__ */ jsxs("form", {
              onSubmit: create,
              className: "space-y-3",
              children: [
                /* @__PURE__ */ jsx("input", {
                  value: name,
                  onChange: (e) => setName(e.target.value),
                  placeholder: "Schedule name",
                  className:
                    "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30",
                }),
                /* @__PURE__ */ jsx("select", {
                  value: type,
                  onChange: (e) => setType(e.target.value),
                  className:
                    "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm",
                  children: Object.keys(JOB_TYPE_LABELS).map((t) =>
                    /* @__PURE__ */ jsx("option", { value: t, children: JOB_TYPE_LABELS[t] }, t),
                  ),
                }),
                /* @__PURE__ */ jsx("div", {
                  className: "grid grid-cols-3 gap-2",
                  children: Object.keys(SCHEDULE_LABELS).map((s) =>
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => setScheduleType(s),
                        className: cn(
                          "rounded-lg border px-2 py-2 text-xs font-medium transition",
                          scheduleType === s
                            ? "border-primary bg-primary/10 text-foreground"
                            : "border-border text-muted-foreground hover:border-ring/50",
                        ),
                        children: SCHEDULE_LABELS[s],
                      },
                      s,
                    ),
                  ),
                }),
                /* @__PURE__ */ jsx("select", {
                  value: priority,
                  onChange: (e) => setPriority(e.target.value),
                  className:
                    "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm",
                  children: ["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((p) =>
                    /* @__PURE__ */ jsxs(
                      "option",
                      { value: p, children: [p.charAt(0) + p.slice(1).toLowerCase(), " priority"] },
                      p,
                    ),
                  ),
                }),
                /* @__PURE__ */ jsxs("button", {
                  type: "submit",
                  className:
                    "inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90",
                  children: [
                    /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }),
                    " Create Schedule",
                  ],
                }),
                /* @__PURE__ */ jsx("p", {
                  className: "text-xs text-muted-foreground",
                  children:
                    "Cadence is time-compressed in this demo so dispatches are visible quickly. The Spring Boot backend uses real cron expressions.",
                }),
              ],
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "space-y-3 lg:col-span-2",
            children:
              scheduled.length === 0
                ? /* @__PURE__ */ jsx(Panel, {
                    children: /* @__PURE__ */ jsx("div", {
                      className: "py-12 text-center text-sm text-muted-foreground",
                      children: "No scheduled jobs yet.",
                    }),
                  })
                : scheduled.map((s) =>
                    /* @__PURE__ */ jsxs(
                      "div",
                      {
                        className: "rounded-xl border border-border bg-card p-4 shadow-sm",
                        children: [
                          /* @__PURE__ */ jsxs("div", {
                            className: "flex flex-wrap items-start justify-between gap-3",
                            children: [
                              /* @__PURE__ */ jsxs("div", {
                                className: "flex items-start gap-3",
                                children: [
                                  /* @__PURE__ */ jsx("div", {
                                    className: cn(
                                      "flex h-10 w-10 items-center justify-center rounded-lg",
                                      s.enabled
                                        ? "bg-primary/12 text-primary"
                                        : "bg-muted text-muted-foreground",
                                    ),
                                    children: /* @__PURE__ */ jsx(CalendarClock, {
                                      className: "h-5 w-5",
                                    }),
                                  }),
                                  /* @__PURE__ */ jsxs("div", {
                                    children: [
                                      /* @__PURE__ */ jsxs("div", {
                                        className: "flex items-center gap-2",
                                        children: [
                                          /* @__PURE__ */ jsx("span", {
                                            className: "font-medium text-foreground",
                                            children: s.name,
                                          }),
                                          /* @__PURE__ */ jsxs("span", {
                                            className:
                                              "inline-flex items-center gap-1 rounded-md border border-border bg-secondary px-1.5 py-0.5 text-[11px] text-muted-foreground",
                                            children: [
                                              /* @__PURE__ */ jsx(Repeat, { className: "h-3 w-3" }),
                                              " ",
                                              SCHEDULE_LABELS[s.scheduleType],
                                            ],
                                          }),
                                        ],
                                      }),
                                      /* @__PURE__ */ jsxs("div", {
                                        className: "mt-1.5 flex flex-wrap items-center gap-2",
                                        children: [
                                          /* @__PURE__ */ jsx(TypeBadge, { type: s.type }),
                                          /* @__PURE__ */ jsx(PriorityBadge, {
                                            priority: s.priority,
                                          }),
                                        ],
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                              /* @__PURE__ */ jsxs("div", {
                                className: "flex items-center gap-2",
                                children: [
                                  /* @__PURE__ */ jsxs("button", {
                                    onClick: () => engine.toggleScheduled(s.id),
                                    className: cn(
                                      "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition",
                                      s.enabled
                                        ? "border-success/40 text-success"
                                        : "border-border text-muted-foreground",
                                    ),
                                    children: [
                                      /* @__PURE__ */ jsx(Power, { className: "h-3.5 w-3.5" }),
                                      " ",
                                      s.enabled ? "Enabled" : "Paused",
                                    ],
                                  }),
                                  /* @__PURE__ */ jsx("button", {
                                    onClick: () => {
                                      engine.deleteScheduled(s.id);
                                      toast.success("Schedule removed");
                                    },
                                    className:
                                      "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-destructive hover:text-destructive",
                                    children: /* @__PURE__ */ jsx(Trash2, {
                                      className: "h-3.5 w-3.5",
                                    }),
                                  }),
                                ],
                              }),
                            ],
                          }),
                          /* @__PURE__ */ jsxs("div", {
                            className:
                              "mt-4 grid grid-cols-3 gap-3 border-t border-border pt-3 text-sm",
                            children: [
                              /* @__PURE__ */ jsx(Meta, {
                                label: "Next Run",
                                value: s.enabled ? fmtRelative(s.nextRunAt) : "Paused",
                              }),
                              /* @__PURE__ */ jsx(Meta, {
                                label: "Last Run",
                                value: s.lastRunAt ? fmtTime(s.lastRunAt) : "\u2014",
                              }),
                              /* @__PURE__ */ jsx(Meta, {
                                label: "Executions",
                                value: String(s.runCount),
                              }),
                            ],
                          }),
                        ],
                      },
                      s.id,
                    ),
                  ),
          }),
        ],
      }),
    ],
  });
}
function Meta({ label, value }) {
  return /* @__PURE__ */ jsxs("div", {
    children: [
      /* @__PURE__ */ jsx("div", {
        className: "text-xs uppercase tracking-wide text-muted-foreground",
        children: label,
      }),
      /* @__PURE__ */ jsx("div", {
        className: "mt-0.5 font-mono text-xs font-medium text-foreground",
        children: value,
      }),
    ],
  });
}
export { Route };
