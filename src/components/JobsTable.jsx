import { jsx, jsxs } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/badges";
import { fmtDuration, fmtRelative } from "@/lib/taskflow/format";
import { ChevronRight } from "lucide-react";
function JobsTable({ jobs, emptyLabel = "No jobs yet." }) {
  if (jobs.length === 0) {
    return /* @__PURE__ */ jsx("div", {
      className: "py-12 text-center text-sm text-muted-foreground",
      children: emptyLabel,
    });
  }
  return /* @__PURE__ */ jsx("div", {
    className: "overflow-x-auto",
    children: /* @__PURE__ */ jsxs("table", {
      className: "w-full text-sm",
      children: [
        /* @__PURE__ */ jsx("thead", {
          children: /* @__PURE__ */ jsxs("tr", {
            className:
              "border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground",
            children: [
              /* @__PURE__ */ jsx("th", { className: "px-3 py-2 font-medium", children: "Job" }),
              /* @__PURE__ */ jsx("th", { className: "px-3 py-2 font-medium", children: "Type" }),
              /* @__PURE__ */ jsx("th", {
                className: "px-3 py-2 font-medium",
                children: "Priority",
              }),
              /* @__PURE__ */ jsx("th", { className: "px-3 py-2 font-medium", children: "Status" }),
              /* @__PURE__ */ jsx("th", {
                className: "px-3 py-2 font-medium",
                children: "Retries",
              }),
              /* @__PURE__ */ jsx("th", {
                className: "px-3 py-2 font-medium",
                children: "Duration",
              }),
              /* @__PURE__ */ jsx("th", {
                className: "px-3 py-2 font-medium",
                children: "Created",
              }),
              /* @__PURE__ */ jsx("th", { className: "px-3 py-2" }),
            ],
          }),
        }),
        /* @__PURE__ */ jsx("tbody", {
          children: jobs.map((j) =>
            /* @__PURE__ */ jsxs(
              "tr",
              {
                className: "group border-b border-border/60 last:border-0 hover:bg-secondary/40",
                children: [
                  /* @__PURE__ */ jsxs("td", {
                    className: "px-3 py-3",
                    children: [
                      /* @__PURE__ */ jsx(Link, {
                        to: "/jobs/$jobId",
                        params: { jobId: j.id },
                        className: "font-medium text-foreground hover:text-primary",
                        children: j.name,
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className: "font-mono text-[11px] text-muted-foreground",
                        children: j.id,
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsx("td", {
                    className: "px-3 py-3",
                    children: /* @__PURE__ */ jsx(TypeBadge, { type: j.type }),
                  }),
                  /* @__PURE__ */ jsx("td", {
                    className: "px-3 py-3",
                    children: /* @__PURE__ */ jsx(PriorityBadge, { priority: j.priority }),
                  }),
                  /* @__PURE__ */ jsx("td", {
                    className: "px-3 py-3",
                    children: /* @__PURE__ */ jsx(StatusBadge, { status: j.status }),
                  }),
                  /* @__PURE__ */ jsxs("td", {
                    className: "px-3 py-3 font-mono text-xs text-muted-foreground",
                    children: [j.retryCount, "/", j.maxRetries],
                  }),
                  /* @__PURE__ */ jsx("td", {
                    className: "px-3 py-3 font-mono text-xs text-muted-foreground",
                    children: fmtDuration(j.durationMs),
                  }),
                  /* @__PURE__ */ jsx("td", {
                    className: "px-3 py-3 text-xs text-muted-foreground",
                    children: fmtRelative(j.createdAt),
                  }),
                  /* @__PURE__ */ jsx("td", {
                    className: "px-3 py-3 text-right",
                    children: /* @__PURE__ */ jsx(Link, {
                      to: "/jobs/$jobId",
                      params: { jobId: j.id },
                      className:
                        "inline-flex text-muted-foreground opacity-0 transition group-hover:opacity-100",
                      children: /* @__PURE__ */ jsx(ChevronRight, { className: "h-4 w-4" }),
                    }),
                  }),
                ],
              },
              j.id,
            ),
          ),
        }),
      ],
    }),
  });
}
export { JobsTable };
