import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { FileText, FolderCog, Mail, Rocket } from "lucide-react";
import { AppLayout, PageHeader } from "@/components/AppLayout";
import { Panel } from "@/components/stat-card";
import { engine } from "@/lib/taskflow/engine";
import { JOB_TYPE_LABELS } from "@/lib/taskflow/types";
import { cn } from "@/lib/utils";
const Route = createFileRoute("/create")({
  head: () => ({
    meta: [
      { title: "Create Job \u2014 TaskFlow Engine" },
      {
        name: "description",
        content: "Submit a new background job to the TaskFlow processing queue.",
      },
    ],
  }),
  component: CreateJob,
});
const schema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(100),
  type: z.enum(["REPORT_GENERATION", "FILE_PROCESSING", "EMAIL_PROCESSING"]),
  description: z.string().trim().max(500).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
});
const TYPE_OPTIONS = [
  { value: "REPORT_GENERATION", icon: FileText },
  { value: "FILE_PROCESSING", icon: FolderCog },
  { value: "EMAIL_PROCESSING", icon: Mail },
];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
function CreateJob() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [type, setType] = useState("REPORT_GENERATION");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [error, setError] = useState(null);
  function submit(e) {
    e.preventDefault();
    const parsed = schema.safeParse({ name, type, description, priority });
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "Invalid input";
      setError(msg);
      toast.error(msg);
      return;
    }
    const job = engine.submitJob({
      name: parsed.data.name,
      type: parsed.data.type,
      description: parsed.data.description ?? "",
      priority: parsed.data.priority,
    });
    toast.success("Job enqueued", { description: `${job.name} is now PENDING in the queue.` });
    navigate({ to: "/jobs/$jobId", params: { jobId: job.id } });
  }
  return /* @__PURE__ */ jsxs(AppLayout, {
    children: [
      /* @__PURE__ */ jsx(PageHeader, {
        title: "Create Job",
        subtitle: "Submit a new job into the processing queue",
      }),
      /* @__PURE__ */ jsxs("form", {
        onSubmit: submit,
        className: "grid grid-cols-1 gap-4 lg:grid-cols-3",
        children: [
          /* @__PURE__ */ jsxs("div", {
            className: "space-y-4 lg:col-span-2",
            children: [
              /* @__PURE__ */ jsx(Panel, {
                title: "Job Details",
                children: /* @__PURE__ */ jsxs("div", {
                  className: "space-y-4",
                  children: [
                    /* @__PURE__ */ jsxs("div", {
                      children: [
                        /* @__PURE__ */ jsx("label", {
                          className: "mb-1.5 block text-sm font-medium text-foreground",
                          children: "Job Name",
                        }),
                        /* @__PURE__ */ jsx("input", {
                          value: name,
                          onChange: (e) => setName(e.target.value),
                          placeholder: "e.g. Q3 Revenue Report",
                          className:
                            "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30",
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsxs("div", {
                      children: [
                        /* @__PURE__ */ jsx("label", {
                          className: "mb-1.5 block text-sm font-medium text-foreground",
                          children: "Job Type",
                        }),
                        /* @__PURE__ */ jsx("div", {
                          className: "grid grid-cols-1 gap-2 sm:grid-cols-3",
                          children: TYPE_OPTIONS.map((opt) =>
                            /* @__PURE__ */ jsxs(
                              "button",
                              {
                                type: "button",
                                onClick: () => setType(opt.value),
                                className: cn(
                                  "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition",
                                  type === opt.value
                                    ? "border-primary bg-primary/10 text-foreground"
                                    : "border-border bg-background text-muted-foreground hover:border-ring/50",
                                ),
                                children: [
                                  /* @__PURE__ */ jsx(opt.icon, {
                                    className: "h-4 w-4 shrink-0 text-primary",
                                  }),
                                  JOB_TYPE_LABELS[opt.value],
                                ],
                              },
                              opt.value,
                            ),
                          ),
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsxs("div", {
                      children: [
                        /* @__PURE__ */ jsx("label", {
                          className: "mb-1.5 block text-sm font-medium text-foreground",
                          children: "Description",
                        }),
                        /* @__PURE__ */ jsx("textarea", {
                          value: description,
                          onChange: (e) => setDescription(e.target.value),
                          rows: 4,
                          placeholder: "Optional context for this job\u2026",
                          className:
                            "w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30",
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsxs("div", {
                      children: [
                        /* @__PURE__ */ jsx("label", {
                          className: "mb-1.5 block text-sm font-medium text-foreground",
                          children: "Priority Level",
                        }),
                        /* @__PURE__ */ jsx("div", {
                          className: "grid grid-cols-4 gap-2",
                          children: PRIORITIES.map((p) =>
                            /* @__PURE__ */ jsx(
                              "button",
                              {
                                type: "button",
                                onClick: () => setPriority(p),
                                className: cn(
                                  "rounded-lg border px-3 py-2 text-sm font-medium capitalize transition",
                                  priority === p
                                    ? "border-primary bg-primary/10 text-foreground"
                                    : "border-border bg-background text-muted-foreground hover:border-ring/50",
                                ),
                                children: p.toLowerCase(),
                              },
                              p,
                            ),
                          ),
                        }),
                      ],
                    }),
                    error &&
                      /* @__PURE__ */ jsx("p", {
                        className: "text-sm text-destructive",
                        children: error,
                      }),
                  ],
                }),
              }),
              /* @__PURE__ */ jsxs("button", {
                type: "submit",
                className:
                  "inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:w-auto",
                children: [
                  /* @__PURE__ */ jsx(Rocket, { className: "h-4 w-4" }),
                  " Submit to Queue",
                ],
              }),
            ],
          }),
          /* @__PURE__ */ jsx(Panel, {
            title: "How it works",
            children: /* @__PURE__ */ jsx("ol", {
              className: "space-y-3 text-sm text-muted-foreground",
              children: [
                "Your job is validated and enqueued with status PENDING.",
                "The worker picks jobs by priority, then FIFO order.",
                "While PROCESSING, start/end times and duration are tracked.",
                "Transient failures auto-retry up to 3 times before FAILED.",
              ].map((step, i) =>
                /* @__PURE__ */ jsxs(
                  "li",
                  {
                    className: "flex gap-3",
                    children: [
                      /* @__PURE__ */ jsx("span", {
                        className:
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/12 font-mono text-xs text-primary",
                        children: i + 1,
                      }),
                      /* @__PURE__ */ jsx("span", { children: step }),
                    ],
                  },
                  i,
                ),
              ),
            }),
          }),
        ],
      }),
    ],
  });
}
export { Route };
