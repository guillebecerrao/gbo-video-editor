/** EP-009: small texts of "Free up space" and "Archive project". */
export const FREED_LOCKED = "The file of this version was removed, so it is read only: comment on a newer version.";
export const NOT_RECORDED = "Frameback could not write this down in the project (is its disk full or read-only?). The files are safe in the Trash; it tries again each time the project is opened.";

export function formatDay(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
}
