export const formatDate = (d: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

/** True when `updated` is more than 1 day after `date`. */
export const showUpdated = (date?: string, updated?: string) =>
  !!date && !!updated && Date.parse(updated) - Date.parse(date) > 86_400_000;
