import { jsx, jsxs } from "react/jsx-runtime";
import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, PageHeader } from "@/components/AppLayout";
import { Panel } from "@/components/stat-card";
import { SystemArchitecture } from "@/components/SystemArchitecture";
import { OpsFeed } from "@/components/OpsFeed";
const Route = createFileRoute("/architecture")({
  head: () => ({
    meta: [
      { title: "System Architecture \u2014 TaskFlow Engine" },
      {
        name: "description",
        content:
          "Interactive visualization of the TaskFlow request flow from React UI to PostgreSQL.",
      },
      { property: "og:title", content: "System Architecture \u2014 TaskFlow Engine" },
      {
        property: "og:description",
        content: "Watch a request travel through the UI, API, queue, worker and database.",
      },
    ],
  }),
  component: ArchitecturePage,
});
function ArchitecturePage() {
  return /* @__PURE__ */ jsxs(AppLayout, {
    children: [
      /* @__PURE__ */ jsx(PageHeader, {
        title: "System Architecture",
        subtitle: "How a job flows through every layer of the platform",
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "grid grid-cols-1 gap-4 lg:grid-cols-2",
        children: [
          /* @__PURE__ */ jsx(Panel, {
            title: "Interactive Request Flow",
            children: /* @__PURE__ */ jsx(SystemArchitecture, {}),
          }),
          /* @__PURE__ */ jsx(Panel, {
            title: "Live Operations Feed",
            children: /* @__PURE__ */ jsx(OpsFeed, {}),
          }),
        ],
      }),
    ],
  });
}
export { Route };
