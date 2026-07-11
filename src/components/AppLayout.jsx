import { jsx, jsxs } from "react/jsx-runtime";
import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, CirclePlus as PlusCircle, ListChecks, CalendarClock, ChartBar as BarChart3, Network, Moon, Sun, Cpu, Github } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme";
import { useEngineState, computeMetrics } from "@/lib/taskflow/useEngine";
const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/create", label: "Create Job", icon: PlusCircle },
  { to: "/jobs", label: "Job List", icon: ListChecks },
  { to: "/scheduled", label: "Scheduled Jobs", icon: CalendarClock },
  { to: "/architecture", label: "Architecture", icon: Network },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];
function AppLayout({ children }) {
  const { theme, toggle } = useTheme();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { jobs, scheduled } = useEngineState();
  const m = computeMetrics(jobs, scheduled);
  return /* @__PURE__ */ jsxs("div", {
    className: "flex min-h-screen bg-background",
    children: [
      /* @__PURE__ */ jsxs("aside", {
        className:
          "hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex",
        children: [
          /* @__PURE__ */ jsxs("div", {
            className: "flex items-center gap-2.5 px-5 py-5",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground",
                children: /* @__PURE__ */ jsx(Cpu, { className: "h-5 w-5" }),
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "leading-tight",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className: "font-display text-base font-semibold text-sidebar-foreground",
                    children: "TaskFlow",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "text-[11px] uppercase tracking-wider text-muted-foreground",
                    children: "Engine",
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ jsx("nav", {
            className: "flex-1 space-y-1 px-3 py-2",
            children: NAV.map((item) => {
              const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
              return /* @__PURE__ */ jsxs(
                Link,
                {
                  to: item.to,
                  className: cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-sidebar-primary/12 text-sidebar-primary"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  ),
                  children: [/* @__PURE__ */ jsx(item.icon, { className: "h-4 w-4" }), item.label],
                },
                item.to,
              );
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "border-t border-sidebar-border p-3",
            children: /* @__PURE__ */ jsxs("div", {
              className: "rounded-lg bg-sidebar-accent/60 p-3 text-xs",
              children: [
                /* @__PURE__ */ jsxs("div", {
                  className: "mb-2 flex items-center justify-between text-muted-foreground",
                  children: [
                    /* @__PURE__ */ jsx("span", { children: "Worker status" }),
                    /* @__PURE__ */ jsxs("span", {
                      className: "flex items-center gap-1.5 text-success",
                      children: [
                        /* @__PURE__ */ jsx("span", {
                          className: "h-1.5 w-1.5 rounded-full bg-success animate-pulse",
                        }),
                        " Online",
                      ],
                    }),
                  ],
                }),
                /* @__PURE__ */ jsxs("div", {
                  className: "flex justify-between text-muted-foreground",
                  children: [
                    /* @__PURE__ */ jsx("span", { children: "Queue depth" }),
                    /* @__PURE__ */ jsx("span", {
                      className: "font-mono text-foreground",
                      children: m.pending + m.processing,
                    }),
                  ],
                }),
              ],
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "flex min-w-0 flex-1 flex-col",
        children: [
          /* @__PURE__ */ jsxs("header", {
            className:
              "sticky top-0 z-20 flex items-center justify-between border-b border-border bg-background/80 px-5 py-3 backdrop-blur",
            children: [
              /* @__PURE__ */ jsx("div", {
                className: "flex items-center gap-1 overflow-x-auto lg:hidden",
                children: NAV.map((item) => {
                  const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
                  return /* @__PURE__ */ jsx(
                    Link,
                    {
                      to: item.to,
                      className: cn(
                        "rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap",
                        active ? "bg-primary/12 text-primary" : "text-muted-foreground",
                      ),
                      children: item.label,
                    },
                    item.to,
                  );
                }),
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "hidden items-center gap-2 text-sm text-muted-foreground lg:flex",
                children: [
                  /* @__PURE__ */ jsx("span", { className: "font-mono", children: "v1.0" }),
                  /* @__PURE__ */ jsx("span", { className: "text-border", children: "/" }),
                  /* @__PURE__ */ jsx("span", { children: "Intelligent Job Processing Platform" }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "flex items-center gap-2",
                children: [
                  /* @__PURE__ */ jsx("a", {
                    href: "https://github.com",
                    target: "_blank",
                    rel: "noreferrer",
                    className:
                      "flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground",
                    "aria-label": "Repository",
                    children: /* @__PURE__ */ jsx(Github, { className: "h-4 w-4" }),
                  }),
                  /* @__PURE__ */ jsx("button", {
                    onClick: toggle,
                    "aria-label": "Toggle theme",
                    className:
                      "flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground",
                    children:
                      theme === "dark"
                        ? /* @__PURE__ */ jsx(Sun, { className: "h-4 w-4" })
                        : /* @__PURE__ */ jsx(Moon, { className: "h-4 w-4" }),
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ jsx("main", { className: "flex-1 px-5 py-6 lg:px-8", children }),
        ],
      }),
    ],
  });
}
function PageHeader({ title, subtitle, actions }) {
  return /* @__PURE__ */ jsxs("div", {
    className: "mb-6 flex flex-wrap items-end justify-between gap-3",
    children: [
      /* @__PURE__ */ jsxs("div", {
        children: [
          /* @__PURE__ */ jsx("h1", {
            className: "font-display text-2xl font-bold text-foreground",
            children: title,
          }),
          subtitle &&
            /* @__PURE__ */ jsx("p", {
              className: "mt-1 text-sm text-muted-foreground",
              children: subtitle,
            }),
        ],
      }),
      actions,
    ],
  });
}
export { AppLayout, PageHeader };
