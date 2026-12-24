import type { FinalRequestView } from "@core/api";
import { finalRequestText } from "../lib/finalRequests";

/** BL-164: per piece, the request for a draft's full-quality render and its state (requested, ready, delivered, cancelled). */
export function FinalRequests({ requests }: { requests: Record<string, FinalRequestView> | undefined }) {
  const rows = Object.entries(requests ?? {});
  if (!rows.length) return null;
  return (
    <div className="final-requests" data-final-requests>
      {rows.map(([piece, r]) => (
        <p key={piece} className={`final-request ${r.state}`} data-final-request={piece} data-state={r.state}>
          <strong>{piece}</strong> · {finalRequestText(r)}
        </p>
      ))}
    </div>
  );
}
