import { useEffect, useState } from "react";
import type { ProjectsResponse } from "@core/api";
import { api } from "../api/client";

export type FrameProbe =
  | { status: "loading" }
  /** the bare review experience: a reviewer link (403), no projects root, or a server that cannot say */
  | { status: "plain" }
  | { status: "frame"; data: ProjectsResponse };

/**
 * Who is looking? The project frame is for the owner / the local client only. `GET /api/projects` answers 403 to a
 * reviewer, so anything but a configured root and a 200 leaves the review view exactly as it was before EP-006.
 */
export function useFrameProbe(): FrameProbe {
  const [state, setState] = useState<FrameProbe>({ status: "loading" });
  useEffect(() => {
    let cancelled = false;
    api.projects().then(
      (data) => { if (!cancelled) setState(data.root.configured && !data.root.error ? { status: "frame", data } : { status: "plain" }); },
      () => { if (!cancelled) setState({ status: "plain" }); },
    );
    return () => { cancelled = true; };
  }, []);
  return state;
}
