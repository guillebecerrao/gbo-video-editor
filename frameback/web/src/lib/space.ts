/** EP-009: small texts of "Free up space" and "Archive project". */
export const FREED_LOCKED = "The file of this version was removed, so it is read only: comment on a newer version.";

export function formatDay(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
}
