/** EP-009: small texts of "Free up space" and "Archive project". */
export function formatDay(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
}
