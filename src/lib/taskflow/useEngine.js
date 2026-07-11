import { useSyncExternalStore } from "react";
import { engine } from "./engine";
const emptyState = { jobs: [], scheduled: [] };
function useEngineState() {
  return useSyncExternalStore(engine.subscribe, engine.getSnapshot, () => emptyState);
}
function computeMetrics(jobs, scheduled) {
  const count = (s) => jobs.filter((j) => j.status === s).length;
  const completed = count("COMPLETED");
  const failed = count("FAILED");
  const finished = completed + failed;
  const durations = jobs.filter((j) => j.durationMs != null).map((j) => j.durationMs);
  const avg = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;
  return {
    total: jobs.length,
    pending: count("PENDING"),
    processing: count("PROCESSING"),
    completed,
    failed,
    scheduled: scheduled.filter((s) => s.enabled).length,
    successRate: finished ? (completed / finished) * 100 : 0,
    avgDurationMs: avg,
  };
}
export { computeMetrics, useEngineState };
