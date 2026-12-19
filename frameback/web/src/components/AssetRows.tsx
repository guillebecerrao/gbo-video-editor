/**
 * BL-136: the cover (or thumbnail) and the post text of a piece in the Review list. Each one shows its decision and, apart,
 * the work in progress; pressing it opens that element in Publish. Owner / local only, like the list. `AssetThumb` and `AssetState` are the pieces to place elsewhere.
 */
import { useState } from "react";
import type { AssetStatus } from "@core/api";
import { api } from "../api/client";
import { assetHref, assetLabel, canKeep, decisionText, isCover, thumbUrl, workChips } from "../lib/assetStatus";
import { navigate } from "../lib/routes";

export function AssetRows({ project, piece, assets, now, onChanged }: { project: string; piece: string; assets: AssetStatus[]; now: number; onChanged: () => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (!assets.length) return null;
  const several = assets.filter(isCover).length > 1;
  const run = async (a: AssetStatus, fn: () => Promise<void>) => {
    setBusy(a.artifact);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };
  const open = (a: AssetStatus) => run(a, async () => {
    const rid = a.open ? a.open.rid ?? (await api.openReview({ path: project, file: a.open.file })).rid : null;
    navigate(assetHref(project, piece, a, rid));
  });
  const keep = (a: AssetStatus) => run(a, async () => {
    await api.markProjectSeen({ path: project, keep: { piece, artifact: a.artifact, version: a.news!.version } });
    onChanged();
  });
  return (
    <>
      <ul className="asset-rows" aria-label={`Cover and text of ${piece}`}>
        {assets.map((a) => {
          return (
            <li key={a.artifact} className="asset-item" data-asset={a.artifact} data-decision={a.decision}>
              <button type="button" className={`asset-row${isCover(a) ? "" : " asset-row--text"}`} onClick={() => void open(a)} disabled={busy !== null} aria-busy={busy === a.artifact || undefined}>
                {isCover(a) && <AssetThumb key={a.thumb?.file} project={project} a={a} />}
                <AssetState a={a} now={now} several={several} />
              </button>
              {canKeep(a) && (
                <button type="button" className="btn small asset-keep" onClick={() => void keep(a)} disabled={busy !== null} title="Stop asking about the new round and keep what you had">
                  Keep {a.version !== null ? `v${String(a.version).padStart(2, "0")}` : "final"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {error && <p className="pp-error" role="alert">{error}</p>}
    </>
  );
}

/** The words of one cover or text: the decision, and the work in progress apart. No layout of its own, to place anywhere. */
export function AssetState({ a, now, several = false }: { a: AssetStatus; now: number; several?: boolean }) {
  const chips = workChips(a, now);
  const named = !several && (a.decision === "none" || a.decision === "options"); // "No cover" already says what it is
  return (
    <span className="asset-text">
      <span className="asset-head">
        {!named && <span className="asset-label">{assetLabel(a, several)}</span>}
        <span className={`asset-decision asset-decision--${a.decision}`}>{decisionText(a)}</span>
      </span>
      {chips.length > 0 && (
        <span className="asset-chips">
          {chips.map((c) => <span key={c.key} className={`review-chip review-chip--${c.tone}`} title={c.title ?? c.text}>{c.text}</span>)}
        </span>
      )}
    </span>
  );
}

/** The decided cover; else one option, marked as such; a dashed box when there is none or no picture can be made. */
export function AssetThumb({ project, a }: { project: string; a: AssetStatus }) {
  const [failed, setFailed] = useState(false);
  const t = a.thumb;
  const box = `asset-thumb asset-thumb--${a.artifact}`;
  if (!t || failed) return <span className={`${box} is-empty`} title={t ? "No preview" : undefined} aria-hidden>{t ? "?" : "—"}</span>;
  return (
    <span className={`${box}${t.option ? " is-option" : ""}`}>
      <img src={thumbUrl(project, t)} alt={t.option ? "One of the options, not chosen" : ""} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      {t.option && <span className="asset-thumb-tag" aria-hidden>option</span>}
    </span>
  );
}
