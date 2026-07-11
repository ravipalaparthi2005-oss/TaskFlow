const JOB_TYPE_LABELS = {
  REPORT_GENERATION: "Report Generation",
  FILE_PROCESSING: "File Processing",
  EMAIL_PROCESSING: "Email Processing",
};
const PRIORITY_LABELS = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};
const PRIORITY_WEIGHT = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};
const SCHEDULE_LABELS = {
  RUN_ONCE: "Run Once",
  DAILY: "Daily",
  WEEKLY: "Weekly",
};
export { JOB_TYPE_LABELS, PRIORITY_LABELS, PRIORITY_WEIGHT, SCHEDULE_LABELS };
