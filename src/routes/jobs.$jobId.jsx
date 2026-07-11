import { jsx, jsxs } from "react/jsx-runtime";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowLeft, RotateCcw, TriangleAlert as AlertTriangle, Clock, Timer, Hash } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { Panel } from "@/components/stat-card";
import { LifecycleTimeline } from "@/components/LifecycleTimeline";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/badges";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { engine } from "@/lib/taskflow/engine";
import { fmtDuration, fmtTime, STATUS_STYLES } from "@/lib/taskflow/format";
import { cn } from "@/lib/utils";
const Route = createFileRoute("/jobs/$jobId")({
  head: () => ({
    meta: [
      { title: "Job Details \u2014 TaskFlow Engine" },
      { name: "description", content: "Lifecycle, retry history and metrics for a job." },
    ],
  }),
  component: JobDetails,
  notFoundComponent: () =>
    /* @__PURE__ */ jsx(AppLayout, {
      children: /* @__PURE__ */ jsx("div", {
        className: "py-20 text-center text-muted-foreground",
        children: "Job not found.",
      }),
    }),
});
function JobDetails() {
  const { jobId } = Route.useParams();
  const { jobs } = useEngineState();
  const navigate = useNavigate();
  const job = jobs.find((j) => j.id === jobId);
  if (!job) {
    return /* @__PURE__ */ jsx(AppLayout, {
      children: /* @__PURE__ */ jsxs("div", {
        className: "py-20 text-center text-muted-foreground",
        children: [
          "Job not found. ",
          /* @__PURE__ */ jsx(Link, {
            to: "/jobs",
            className: "text-primary hover:underline",
            children: "Back to jobs",
          }),
        ],
      }),
    });
  }
  return /* @__PURE__ */ jsxs(AppLayout, {
    children: [
      /* @__PURE__ */ jsxs(Link, {
        to: "/jobs",
        className:
          "mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground",
        children: [/* @__PURE__ */ jsx(ArrowLeft, { className: "h-4 w-4" }), " Back to Job List"],
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "mb-6 flex flex-wrap items-start justify-between gap-3",
        children: [
          /* @__PURE__ */ jsxs("div", {
            children: [
              /* @__PURE__ */ jsx("h1", {
                className: "font-display text-2xl font-bold text-foreground",
                children: job.name,
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "mt-2 flex flex-wrap items-center gap-2",
                children: [
                  /* @__PURE__ */ jsx(StatusBadge, { status: job.status }),
                  /* @__PURE__ */ jsx(PriorityBadge, { priority: job.priority }),
                  /* @__PURE__ */ jsx(TypeBadge, { type: job.type }),
                  /* @__PURE__ */ jsx("span", {
                    className: "font-mono text-xs text-muted-foreground",
                    children: job.id,
                  }),
                ],
              }),
            ],
          }),
          job.status === "FAILED" &&
            /* @__PURE__ */ jsxs("button", {
              onClick: () => {
                engine.retryJobManually(job.id);
                toast.success("Job re-queued for processing");
              },
              className:
                "inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:border-primary",
              children: [/* @__PURE__ */ jsx(RotateCcw, { className: "h-4 w-4" }), " Retry Job"],
            }),
        ],
      }),
      job.description &&
        /* @__PURE__ */ jsx("p", {
          className: "mb-6 max-w-2xl text-sm text-muted-foreground",
          children: job.description,
        }),
      /* @__PURE__ */ jsxs("div", {
        className: "grid grid-cols-2 gap-3 md:grid-cols-5",
        children: [
          /* @__PURE__ */ jsx(Metric, {
            icon: /* @__PURE__ */ jsx(Clock, { className: "h-4 w-4" }),
            label: "Created",
            value: fmtTime(job.createdAt),
          }),
          /* @__PURE__ */ jsx(Metric, {
            icon: /* @__PURE__ */ jsx(Clock, { className: "h-4 w-4" }),
            label: "Started",
            value: fmtTime(job.startedAt),
          }),
          /* @__PURE__ */ jsx(Metric, {
            icon: /* @__PURE__ */ jsx(Clock, { className: "h-4 w-4" }),
            label: "Completed",
            value: fmtTime(job.finishedAt),
          }),
          /* @__PURE__ */ jsx(Metric, {
            icon: /* @__PURE__ */ jsx(Timer, { className: "h-4 w-4" }),
            label: "Duration",
            value: fmtDuration(job.durationMs),
          }),
          /* @__PURE__ */ jsx(Metric, {
            icon: /* @__PURE__ */ jsx(Hash, { className: "h-4 w-4" }),
            label: "Retries",
            value: `${job.retryCount} / ${job.maxRetries}`,
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className: "mt-4",
        children: /* @__PURE__ */ jsx(Panel, {
          title: "Job Lifecycle",
          children: /* @__PURE__ */ jsx(LifecycleTimeline, { job }),
        }),
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2",
        children: [
          /* @__PURE__ */ jsx(Panel, {
            title: "Processing Timeline",
            children: /* @__PURE__ */ jsxs("ol", {
              className: "relative space-y-5 pl-6",
              children: [
                /* @__PURE__ */ jsx("span", {
                  className: "absolute left-[7px] top-1 bottom-1 w-px bg-border",
                }),
                job.statusHistory.map((e, i) =>
                  /* @__PURE__ */ jsxs(
                    "li",
                    {
                      className: "relative",
                      children: [
                        /* @__PURE__ */ jsx("span", {
                          className: cn(
                            "absolute -left-6 top-0.5 h-3.5 w-3.5 rounded-full border-2 border-card",
                            STATUS_STYLES[e.status].dot,
                          ),
                        }),
                        /* @__PURE__ */ jsxs("div", {
                          className: "flex flex-wrap items-center justify-between gap-2",
                          children: [
                            /* @__PURE__ */ jsx("span", {
                              className: "text-sm font-medium text-foreground",
                              children: STATUS_STYLES[e.status].label,
                            }),
                            /* @__PURE__ */ jsx("span", {
                              className: "font-mono text-xs text-muted-foreground",
                              children: fmtTime(e.at),
                            }),
                          ],
                        }),
                        e.note &&
                          /* @__PURE__ */ jsx("p", {
                            className: "text-xs text-muted-foreground",
                            children: e.note,
                          }),
                      ],
                    },
                    i,
                  ),
                ),
              ],
            }),
          }),
          /* @__PURE__ */ jsxs(Panel, {
            title: "Retry History",
            children: [
              job.retryHistory.length === 0
                ? /* @__PURE__ */ jsx("div", {
                    className: "py-10 text-center text-sm text-muted-foreground",
                    children: "No retries \u2014 job ran cleanly.",
                  })
                : /* @__PURE__ */ jsx("ul", {
                    className: "space-y-2",
                    children: job.retryHistory.map((r) =>
                      /* @__PURE__ */ jsxs(
                        "li",
                        {
                          className:
                            "flex items-center justify-between rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm",
                          children: [
                            /* @__PURE__ */ jsxs("span", {
                              className: "flex items-center gap-2 text-foreground",
                              children: [
                                /* @__PURE__ */ jsx(AlertTriangle, {
                                  className: "h-4 w-4 text-warning",
                                }),
                                "Attempt ",
                                r.attempt,
                              ],
                            }),
                            /* @__PURE__ */ jsx("span", {
                              className: "text-muted-foreground",
                              children: r.reason,
                            }),
                            /* @__PURE__ */ jsx("span", {
                              className: "font-mono text-xs text-muted-foreground",
                              children: fmtTime(r.at),
                            }),
                          ],
                        },
                        r.attempt,
                      ),
                    ),
                  }),
              job.status === "FAILED" &&
                job.failureReason &&
                /* @__PURE__ */ jsxs("div", {
                  className:
                    "mt-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive",
                  children: [
                    /* @__PURE__ */ jsx("span", {
                      className: "font-semibold",
                      children: "Final failure:",
                    }),
                    " ",
                    job.failureReason,
                  ],
                }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className: "mt-4",
        children: /* @__PURE__ */ jsx(Panel, {
          title: "Worker Processing Logs",
          children:
            job.logs.length === 0
              ? /* @__PURE__ */ jsx("div", {
                  className: "py-10 text-center text-sm text-muted-foreground",
                  children: "No logs yet.",
                })
              : /* @__PURE__ */ jsx("div", {
                  className:
                    "overflow-x-auto rounded-lg border border-border bg-secondary/30 p-3 font-mono text-xs leading-relaxed",
                  children: job.logs.map((entry, i) =>
                    /* @__PURE__ */ jsxs(
                      "div",
                      {
                        className: "flex gap-3 whitespace-nowrap",
                        children: [
                          /* @__PURE__ */ jsx("span", {
                            className: "text-muted-foreground",
                            children: fmtTime(entry.at),
                          }),
                          /* @__PURE__ */ jsxs("span", {
                            className: cn("font-semibold", LOG_LEVEL_COLOR[entry.level]),
                            children: ["[", entry.level, "]"],
                          }),
                          /* @__PURE__ */ jsx("span", {
                            className: "text-foreground",
                            children: entry.message,
                          }),
                        ],
                      },
                      i,
                    ),
                  ),
                }),
        }),
      }),
    ],
  });
}
const LOG_LEVEL_COLOR = {
  INFO: "text-info",
  WARN: "text-warning",
  ERROR: "text-destructive",
};
function Metric({ icon, label, value }) {
  return /* @__PURE__ */ jsxs("div", {
    className: "rounded-xl border border-border bg-card p-4",
    children: [
      /* @__PURE__ */ jsxs("div", {
        className:
          "flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground",
        children: [icon, " ", label],
      }),
      /* @__PURE__ */ jsx("div", {
        className: "mt-1.5 font-mono text-sm font-semibold text-foreground",
        children: value,
      }),
    ],
  });
}
export { Route };
