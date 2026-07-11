import { jsx, jsxs } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { AppLayout, PageHeader } from "@/components/AppLayout";
import { Panel } from "@/components/stat-card";
import { JobsTable } from "@/components/JobsTable";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { JOB_TYPE_LABELS } from "@/lib/taskflow/types";
import { cn } from "@/lib/utils";
const Route = createFileRoute("/jobs/")({
  head: () => ({
    meta: [
      { title: "Job List \u2014 TaskFlow Engine" },
      {
        name: "description",
        content: "Browse, filter and inspect all jobs in the TaskFlow engine.",
      },
    ],
  }),
  component: JobList,
});
const STATUSES = ["ALL", "PENDING", "PROCESSING", "COMPLETED", "FAILED"];
function JobList() {
  const { jobs } = useEngineState();
  const [status, setStatus] = useState("ALL");
  const [type, setType] = useState("ALL");
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    return jobs.filter((j) => {
      if (status !== "ALL" && j.status !== status) return false;
      if (type !== "ALL" && j.type !== type) return false;
      if (q && !j.name.toLowerCase().includes(q.toLowerCase()) && !j.id.includes(q)) return false;
      return true;
    });
  }, [jobs, status, type, q]);
  return /* @__PURE__ */ jsxs(AppLayout, {
    children: [
      /* @__PURE__ */ jsx(PageHeader, {
        title: "Job List",
        subtitle: `${filtered.length} of ${jobs.length} jobs`,
      }),
      /* @__PURE__ */ jsxs(Panel, {
        children: [
          /* @__PURE__ */ jsxs("div", {
            className: "mb-4 flex flex-wrap items-center gap-3",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "relative flex-1 min-w-[200px]",
                children: [
                  /* @__PURE__ */ jsx(Search, {
                    className:
                      "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground",
                  }),
                  /* @__PURE__ */ jsx("input", {
                    value: q,
                    onChange: (e) => setQ(e.target.value),
                    placeholder: "Search by name or ID\u2026",
                    className:
                      "w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30",
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className: "flex flex-wrap gap-1",
                children: STATUSES.map((s) =>
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      onClick: () => setStatus(s),
                      className: cn(
                        "rounded-md px-2.5 py-1.5 text-xs font-medium transition",
                        status === s
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground hover:text-foreground",
                      ),
                      children: s === "ALL" ? "All" : s.charAt(0) + s.slice(1).toLowerCase(),
                    },
                    s,
                  ),
                ),
              }),
              /* @__PURE__ */ jsxs("select", {
                value: type,
                onChange: (e) => setType(e.target.value),
                className:
                  "rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring",
                children: [
                  /* @__PURE__ */ jsx("option", { value: "ALL", children: "All Types" }),
                  Object.keys(JOB_TYPE_LABELS).map((t) =>
                    /* @__PURE__ */ jsx("option", { value: t, children: JOB_TYPE_LABELS[t] }, t),
                  ),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ jsx(JobsTable, {
            jobs: filtered,
            emptyLabel: "No jobs match your filters.",
          }),
        ],
      }),
    ],
  });
}
export { Route };
