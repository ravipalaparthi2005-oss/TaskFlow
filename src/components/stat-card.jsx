import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@/lib/utils";
function StatCard({ label, value, icon, hint, accent = "default" }) {
  const ring = {
    default: "text-muted-foreground",
    success: "text-success",
    warning: "text-warning",
    info: "text-info",
    destructive: "text-destructive",
    primary: "text-primary",
  };
  return /* @__PURE__ */ jsxs("div", {
    className: "rounded-xl border border-border bg-card p-4 shadow-sm",
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: "flex items-center justify-between",
        children: [
          /* @__PURE__ */ jsx("span", {
            className: "text-xs font-medium uppercase tracking-wide text-muted-foreground",
            children: label,
          }),
          icon &&
            /* @__PURE__ */ jsx("span", {
              className: cn("opacity-90", ring[accent]),
              children: icon,
            }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className: "mt-2 font-display text-2xl font-bold text-foreground",
        children: value,
      }),
      hint &&
        /* @__PURE__ */ jsx("div", {
          className: "mt-1 text-xs text-muted-foreground",
          children: hint,
        }),
    ],
  });
}
function Panel({ title, children, actions, className }) {
  return /* @__PURE__ */ jsxs("section", {
    className: cn("rounded-xl border border-border bg-card shadow-sm", className),
    children: [
      (title || actions) &&
        /* @__PURE__ */ jsxs("div", {
          className: "flex items-center justify-between border-b border-border px-4 py-3",
          children: [
            title &&
              /* @__PURE__ */ jsx("h2", {
                className: "font-display text-sm font-semibold text-foreground",
                children: title,
              }),
            actions,
          ],
        }),
      /* @__PURE__ */ jsx("div", { className: "p-4", children }),
    ],
  });
}
export { Panel, StatCard };
