import { jsx, jsxs } from "react/jsx-runtime";
import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radio } from "lucide-react";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { cn } from "@/lib/utils";
const LEVEL_COLOR = {
  INFO: "text-info",
  WARN: "text-warning",
  ERROR: "text-destructive",
};
const LEVEL_DOT = {
  INFO: "bg-info",
  WARN: "bg-warning",
  ERROR: "bg-destructive",
};
function clock(ts) {
  return new Date(ts).toLocaleTimeString(void 0, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}
function OpsFeed({ limit = 12 }) {
  const { jobs } = useEngineState();
  const events = useMemo(() => {
    const all = [];
    for (const j of jobs) {
      for (let i = 0; i < j.logs.length; i++) {
        const l = j.logs[i];
        all.push({
          id: `${j.id}-${i}-${l.at}`,
          jobName: j.name,
          at: l.at,
          level: l.level,
          message: l.message,
        });
      }
    }
    return all.sort((a, b) => b.at - a.at).slice(0, limit);
  }, [jobs, limit]);
  return /* @__PURE__ */ jsxs("div", {
    className: "rounded-lg border border-border bg-[#0b1020] p-3 font-mono text-xs",
    children: [
      /* @__PURE__ */ jsxs("div", {
        className:
          "mb-2 flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted-foreground",
        children: [
          /* @__PURE__ */ jsxs("span", {
            className: "relative flex h-2 w-2",
            children: [
              /* @__PURE__ */ jsx("span", {
                className:
                  "absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75",
              }),
              /* @__PURE__ */ jsx("span", {
                className: "relative inline-flex h-2 w-2 rounded-full bg-success",
              }),
            ],
          }),
          /* @__PURE__ */ jsx(Radio, { className: "h-3.5 w-3.5" }),
          " Live Operations Feed",
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className: "flex max-h-72 flex-col gap-1 overflow-hidden",
        children: /* @__PURE__ */ jsx(AnimatePresence, {
          initial: false,
          mode: "popLayout",
          children:
            events.length === 0
              ? /* @__PURE__ */ jsx("div", {
                  className: "py-8 text-center text-muted-foreground",
                  children: "Waiting for events\u2026",
                })
              : events.map((e) =>
                  /* @__PURE__ */ jsxs(
                    motion.div,
                    {
                      layout: true,
                      initial: { opacity: 0, x: -16, height: 0 },
                      animate: { opacity: 1, x: 0, height: "auto" },
                      exit: { opacity: 0 },
                      transition: { type: "spring", stiffness: 420, damping: 32 },
                      className: "flex items-center gap-2 whitespace-nowrap",
                      children: [
                        /* @__PURE__ */ jsx("span", {
                          className: "text-slate-500",
                          children: clock(e.at),
                        }),
                        /* @__PURE__ */ jsx("span", {
                          className: cn("h-1.5 w-1.5 shrink-0 rounded-full", LEVEL_DOT[e.level]),
                        }),
                        /* @__PURE__ */ jsxs("span", {
                          className: cn("font-semibold", LEVEL_COLOR[e.level]),
                          children: ["[", e.level, "]"],
                        }),
                        /* @__PURE__ */ jsxs("span", {
                          className: "truncate text-slate-300",
                          children: [
                            /* @__PURE__ */ jsx("span", {
                              className: "text-slate-400",
                              children: e.jobName,
                            }),
                            " \u2014 ",
                            e.message,
                          ],
                        }),
                      ],
                    },
                    e.id,
                  ),
                ),
        }),
      }),
    ],
  });
}
export { OpsFeed };
