import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@/lib/utils";
import { JOB_TYPE_LABELS, PRIORITY_LABELS } from "@/lib/taskflow/types";
import { STATUS_STYLES, PRIORITY_STYLES } from "@/lib/taskflow/format";
function StatusBadge({ status, className }) {
  const s = STATUS_STYLES[status];
  return /* @__PURE__ */ jsxs("span", {
    className: cn(
      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
      s.className,
      className,
    ),
    children: [
      /* @__PURE__ */ jsx("span", {
        className: cn(
          "h-1.5 w-1.5 rounded-full",
          s.dot,
          status === "PROCESSING" && "animate-pulse",
        ),
      }),
      s.label,
    ],
  });
}
function PriorityBadge({ priority }) {
  return /* @__PURE__ */ jsx("span", {
    className: cn(
      "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
      PRIORITY_STYLES[priority],
    ),
    children: PRIORITY_LABELS[priority],
  });
}
function TypeBadge({ type }) {
  return /* @__PURE__ */ jsx("span", {
    className:
      "inline-flex items-center rounded-md border border-border bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground",
    children: JOB_TYPE_LABELS[type],
  });
}
export { PriorityBadge, StatusBadge, TypeBadge };
