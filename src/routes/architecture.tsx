import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, PageHeader } from "@/components/AppLayout";
import { Panel } from "@/components/stat-card";
import { SystemArchitecture } from "@/components/SystemArchitecture";
import { OpsFeed } from "@/components/OpsFeed";

export const Route = createFileRoute("/architecture")({
  head: () => ({
    meta: [
      { title: "System Architecture — TaskFlow Engine" },
      { name: "description", content: "Interactive visualization of the TaskFlow request flow from React UI to PostgreSQL." },
      { property: "og:title", content: "System Architecture — TaskFlow Engine" },
      { property: "og:description", content: "Watch a request travel through the UI, API, queue, worker and database." },
    ],
  }),
  component: ArchitecturePage,
});

function ArchitecturePage() {
  return (
    <AppLayout>
      <PageHeader
        title="System Architecture"
        subtitle="How a job flows through every layer of the platform"
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Interactive Request Flow">
          <SystemArchitecture />
        </Panel>
        <Panel title="Live Operations Feed">
          <OpsFeed />
        </Panel>
      </div>
    </AppLayout>
  );
}
