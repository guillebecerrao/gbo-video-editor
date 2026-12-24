/**
 * BL-118 — multicam lanes: a filmstrip of the deliverable and one macro-lane per speaker (their video thumbnails at
 * deliverable time with the gaps where they were not recorded, and their own waveform). Desktop lanes live inside the
 * scrolling Timeline; the phone lanes slide under the centered playhead like the phone strip. Lanes fold (remembered).
 *
 * Performance: thumbnails are server-made strips (10 tiles per JPEG, cached), only the slots on screen are drawn and the
 * tile list is recomputed only when the slot range changes; waveforms are fetched at a power-of-two resolution close to
 * one bucket per pixel and drawn for the visible window only.
 */
import { memo, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { MulticamLaneView, MulticamView, Waveform } from "@core/api";
import { api } from "../api/client";
import { useTime, type VideoController } from "../hooks/useVideo";
import {
  coverage, deliverableSources, laneTiles, unplacedNotice, orderedLanes, pickStep, readCollapsed, saveCollapsed, waveBuckets, type LaneSource,
} from "../lib/multicam";
import { timeToX, xToTime } from "../lib/mobileTimeline";
import { speakerStyles, type SpeakerStyle } from "../lib/speakers";
import type { Timeline } from "@core/schema";
import { mutedOf } from "../lib/muted";
import { brandOfSpeaker, ROLE_LABEL } from "../lib/brands";
import type { ProjectBrands } from "@core/brands";

/** BL-165: the brand of the speaker, as a small chip after the lane's name. */
function BrandTag({ brands, speaker }: { brands?: ProjectBrands | null; speaker: string | null }) {
  const b = speaker ? brandOfSpeaker(brands, speaker) : null;
  return b ? <span className="mc-brand" title={`${b.id} · ${ROLE_LABEL[b.papel]}`} data-lane-brand={b.id}>{b.id}</span> : null;
}

/** BL-163: ask the agent not to mute `speaker` in `range`, or in the whole piece (range null). Owner only. */
export type OnUnmute = (speaker: string, label: string, range: { start: number; end: number } | null) => void;

/**
 * BL-163: the muted stretches of one speaker, drawn over the lane (`left` = 0 at deliverable time 0). A click opens
 * "Don't mute here / in the whole piece" for the owner; for anyone else it only says "Muted".
 */
function MutedMarks({ ranges, pps, label, speaker, onUnmute }: { ranges: { start: number; end: number }[]; pps: number; label: string; speaker: string; onUnmute?: OnUnmute }) {
  const [open, setOpen] = useState<{ start: number; end: number } | null>(null);
  if (!ranges.length) return null;
  return (
    <>
      {ranges.map((r) => (
        <button
          key={`${r.start}-${r.end}`} type="button" className="mc-muted" style={{ left: r.start * pps, width: Math.max(3, (r.end - r.start) * pps) }}
          title={`${label}: muted`} aria-label={`${label} muted from ${r.start.toFixed(1)} s to ${r.end.toFixed(1)} s`} data-muted={speaker}
          onClick={(e) => { if (!onUnmute) return; e.stopPropagation(); setOpen(open && open.start === r.start ? null : r); }}
        />
      ))}
      {open && onUnmute && (
        <span className="mc-muted-menu" role="menu" style={{ left: open.start * pps }} onClick={(e) => e.stopPropagation()}>
          <button type="button" className="btn small" role="menuitem" data-unmute-range onClick={() => { onUnmute(speaker, label, open); setOpen(null); }}>Don't mute here</button>
          <button type="button" className="btn small" role="menuitem" data-unmute-piece onClick={() => { onUnmute(speaker, label, null); setOpen(null); }}>Don't mute {label} in this piece</button>
          <button type="button" className="btn small" role="menuitem" onClick={() => setOpen(null)}>Cancel</button>
        </span>
      )}
    </>
  );
}

/** Label and colour of a lane: the same as the transcript's (lib/speakers.ts). */
const styleOf = (styles: Map<string, SpeakerStyle>, lane: MulticamLaneView): SpeakerStyle =>
  styles.get(lane.id) ?? { key: lane.id, label: lane.label, color: "#5cc8ff" };

const FILM_KEY = "__film";

/**
 * The resolved lanes of a review that declares `multicam` (null while loading or when there are none). `declared` is the
 * timeline's `multicam` block: a new block (BL-161, the sidecar's lanes changed) resolves them again.
 */
export function useMulticam(rid: string | undefined, declared: object | null | undefined): MulticamView | null {
  const [view, setView] = useState<MulticamView | null>(null);
  useEffect(() => {
    setView(null);
    if (!rid || !declared) return;
    let cancelled = false;
    void api.multicam(rid).then((v) => { if (!cancelled) setView(v); });
    return () => { cancelled = true; };
  }, [rid, declared]);
  return view;
}

/** Waveforms per speaker at `buckets`; the previous resolution stays on screen until the new one arrives. */
function useLaneWaves(rid: string, lanes: MulticamLaneView[], buckets: number, open: (id: string) => boolean): Map<string, Waveform> {
  const cache = useRef(new Map<string, Waveform | null>());
  const [shown, setShown] = useState(new Map<string, Waveform>());
  const wanted = lanes.filter((l) => l.waveform && open(l.id)).map((l) => l.id);
  const key = wanted.join(",");
  useEffect(() => {
    let cancelled = false;
    for (const id of wanted) {
      const k = `${id}@${buckets}`;
      const hit = cache.current.get(k);
      if (hit !== undefined) {
        if (hit) setShown((m) => (m.get(id) === hit ? m : new Map(m).set(id, hit)));
        continue;
      }
      void api.multicamWaveform(rid, id, buckets).then((w) => {
        cache.current.set(k, w);
        if (!cancelled && w) setShown((m) => new Map(m).set(id, w));
      });
    }
    return () => { cancelled = true; };
  }, [rid, key, buckets]); // eslint-disable-line react-hooks/exhaustive-deps
  return shown;
}

function useCollapsed(): [Set<string>, (id: string) => void] {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const toggle = (id: string) => setCollapsed((c) => {
    const next = new Set(c);
    if (next.has(id)) next.delete(id); else next.add(id);
    saveCollapsed(next);
    return next;
  });
  return [collapsed, toggle];
}

/** Draw the peaks of `wave` for `width` px where pixel x is deliverable time `tOf(x)`. */
function drawWave(canvas: HTMLCanvasElement, wave: Waveform, width: number, height: number, pps: number, tOf: (x: number) => number, color: string) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const pw = Math.max(1, Math.round(width * dpr)), ph = Math.max(1, Math.round(height * dpr));
  if (canvas.width !== pw) canvas.width = pw;
  if (canvas.height !== ph) canvas.height = ph;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = color;
  const bps = wave.buckets / Math.max(wave.duration, 1e-6);
  const perPx = bps / pps;
  for (let x = 0; x < width; x++) {
    const t = tOf(x);
    if (t < 0 || t > wave.duration) continue;
    const b0 = Math.floor(t * bps);
    const b1 = Math.max(b0 + 1, Math.ceil(b0 + perPx));
    let peak = 0;
    for (let b = b0; b < b1 && b < wave.peaks.length; b++) if (wave.peaks[b] > peak) peak = wave.peaks[b];
    if (peak <= 0) continue;
    const h = Math.max(1, peak * (height - 4));
    ctx.fillRect(x, (height - h) / 2, 1, h);
  }
}

const tileStyle = (left: number, w: number, h: number, url: string, tile: number, perSheet: number): CSSProperties => ({
  left, width: w, height: h,
  backgroundImage: `url("${url}")`,
  backgroundSize: `${w * perSheet}px ${h}px`,
  backgroundPosition: `${-tile * w}px 0`,
});

/** Tiles + coverage of one lane for a window; recomputed only when the slot range or the zoom changes. */
function useLaneTiles(rid: string, speaker: string | null, sources: LaneSource[], view: MulticamView, t0: number, t1: number, slotDur: number) {
  const step = pickStep(slotDur, view.thumbs.steps);
  const k0 = Math.floor(Math.max(0, t0) / slotDur);
  const k1 = Math.ceil(t1 / slotDur);
  return useMemo(() => ({
    tiles: view.thumbs.available ? laneTiles(rid, speaker, sources, k0 * slotDur, k1 * slotDur, slotDur, step, view.thumbs.perSheet, view.duration) : [],
    cover: coverage(sources, k0 * slotDur, k1 * slotDur),
  }), [rid, speaker, sources, view, k0, k1, slotDur, step]);
}

// ------------------------------------------------------------------ desktop ----

interface DesktopProps {
  rid: string;
  view: MulticamView;
  /** the frozen timeline (speaker names and colours, shared with the transcript) */
  timeline: Timeline | null;
  pps: number;
  t0: number;
  t1: number;
  /** scroll position and width of the timeline viewport (px), and the label gutter */
  viewLeft: number;
  viewWidth: number;
  gutter: number;
  timeAt: (clientX: number) => number;
  onSeek: (t: number) => void;
  /** BL-163: the owner may ask not to mute (absent = the muted stretches are only shown) */
  onUnmute?: OnUnmute;
  /** BL-165: the project's brands */
  brands?: ProjectBrands | null;
}

const FILM_H = 40;
const VIDEO_H = 36;
const WAVE_H = 28;
const FOLDED_H = 14;

export function DesktopMulticamLanes(p: DesktopProps) {
  const lanes = useMemo(() => orderedLanes(p.view), [p.view]);
  const styles = useMemo(() => speakerStyles(p.timeline), [p.timeline]);
  const [collapsed, toggle] = useCollapsed();
  const buckets = waveBuckets(p.view.duration, p.pps);
  const waves = useLaneWaves(p.rid, lanes, buckets, (id) => !collapsed.has(id));
  const film = useMemo(() => deliverableSources(p.view.duration), [p.view.duration]);
  const visibleW = Math.max(0, Math.min(p.viewWidth - p.gutter, p.view.duration * p.pps - p.viewLeft));
  const common = { ...p, visibleW };
  return (
    <div className="mc-desktop" data-multicam>
      <DesktopLane {...common} id={FILM_KEY} label="Filmstrip" color={null} speaker={null} sources={film} collapsed={collapsed.has(FILM_KEY)} onToggle={toggle} wave={null} hasWave={false} />
      {lanes.map((l) => (
        <DesktopLane
          key={l.id} {...common} id={l.id} label={styleOf(styles, l).label} color={styleOf(styles, l).color} speaker={l.id} sources={l.sources} kind={l.kind}
          collapsed={collapsed.has(l.id)} onToggle={toggle} wave={waves.get(l.id) ?? null} hasWave={l.waveform} notice={unplacedNotice(l)}
        />
      ))}
    </div>
  );
}

const DesktopLane = memo(function DesktopLane(p: DesktopProps & {
  visibleW: number; id: string; label: string; color: string | null; speaker: string | null; sources: LaneSource[];
  kind?: "person" | "screen"; collapsed: boolean; onToggle: (id: string) => void; wave: Waveform | null; hasWave: boolean;
  /** the lane cannot place some of its media (no cut times): said in the lane instead of drawing at a guessed time */
  notice?: string | null;
}) {
  const isFilm = p.speaker == null;
  const rowH = isFilm ? FILM_H : VIDEO_H;
  const tileW = Math.round(rowH * (p.view.thumbs.tileW / p.view.thumbs.tileH));
  const slotDur = tileW / p.pps;
  const { tiles, cover } = useLaneTiles(p.rid, p.speaker, p.sources, p.view, p.t0, p.t1, slotDur);
  const waveOn = !p.collapsed && p.hasWave;
  const height = p.collapsed ? FOLDED_H : rowH + (waveOn ? WAVE_H : 0);
  const color = p.color ?? undefined;
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!canvas.current || !p.wave || p.visibleW <= 0) return;
    drawWave(canvas.current, p.wave, p.visibleW, WAVE_H, p.pps, (x) => (p.viewLeft + x) / p.pps, color ?? "#5a78d6");
  }, [p.wave, p.visibleW, p.pps, p.viewLeft, color, waveOn]);
  return (
    <div className={`lane mc-lane${isFilm ? " mc-film" : ""}${p.collapsed ? " folded" : ""}${p.kind === "screen" ? " screen" : ""}`} style={{ height, ...(color ? { "--mc-color": color } : {}) } as CSSProperties} data-lane={p.id}>
      <div className="lane-label mc-label" title={p.label}>
        <button className="mc-fold" aria-expanded={!p.collapsed} aria-label={`${p.collapsed ? "Show" : "Fold"} ${p.label}`} onClick={() => p.onToggle(p.id)}>
          <span className="mc-chev" aria-hidden>{p.collapsed ? "▸" : "▾"}</span>
          {!isFilm && <i className="mc-dot" aria-hidden />}
          <span className="mc-name">{p.label}</span>
          <BrandTag brands={p.brands} speaker={p.speaker} />
        </button>
      </div>
      <div className="lane-track mc-track" style={{ left: p.gutter }} onClick={(e) => p.onSeek(p.timeAt(e.clientX))}>
        <div className="mc-video" style={{ height: p.collapsed ? FOLDED_H : rowH }}>
          <i className="mc-hatch" style={{ left: p.viewLeft, width: p.visibleW }} />
          {cover.map((c, i) => <i key={i} className="mc-cover" style={{ left: c.outStart * p.pps, width: Math.max(1, (c.outEnd - c.outStart) * p.pps) }} />)}
          {!p.collapsed && tiles.map((t) => <i key={t.k} className="mc-tile" style={tileStyle(t.start * p.pps, tileW, rowH, t.url, t.tile, p.view.thumbs.perSheet)} />)}
        </div>
        {waveOn && <canvas ref={canvas} className="mc-wave" style={{ top: rowH, left: p.viewLeft, width: p.visibleW, height: WAVE_H }} aria-hidden />}
        {p.notice && <span className="mc-notice" role="note" style={{ left: p.viewLeft + 8, maxWidth: Math.max(120, p.visibleW - 16) }}>{p.notice}</span>}
        {p.speaker && <MutedMarks ranges={mutedOf(p.timeline, p.speaker)} pps={p.pps} label={p.label} speaker={p.speaker} onUnmute={p.onUnmute} />}
      </div>
    </div>
  );
});

// -------------------------------------------------------------------- phone ----

interface PhoneProps {
  rid: string;
  view: MulticamView;
  timeline: Timeline | null;
  video: VideoController;
  pps: number;
  width: number;
  landscape?: boolean;
  onSeek: (t: number) => void;
  onUnmute?: OnUnmute;
  brands?: ProjectBrands | null;
}

/** Phone lanes under the strip: same centered playhead and zoom as the strip; tap seeks. */
export function PhoneMulticamLanes(p: PhoneProps) {
  const lanes = useMemo(() => orderedLanes(p.view), [p.view]);
  const styles = useMemo(() => speakerStyles(p.timeline), [p.timeline]);
  const [collapsed, toggle] = useCollapsed();
  const now = useTime(p.video.time);
  const buckets = waveBuckets(p.view.duration, p.pps, 16_384);
  const waves = useLaneWaves(p.rid, lanes, buckets, (id) => !collapsed.has(id));
  const center = p.width / 2;
  const half = center + 40;
  const t0 = now - half / p.pps, t1 = now + half / p.pps;
  const rowH = p.landscape ? 22 : 30;
  const waveH = p.landscape ? 16 : 22;
  return (
    <div className="mc-phone" data-multicam role="group" aria-label="Speakers">
      {lanes.map((l) => (
        <PhoneLane
          key={l.id} {...p} lane={l} style={styleOf(styles, l)} now={now} t0={t0} t1={t1} center={center} rowH={rowH} waveH={waveH}
          collapsed={collapsed.has(l.id)} onToggle={toggle} wave={waves.get(l.id) ?? null}
        />
      ))}
    </div>
  );
}

function PhoneLane(p: PhoneProps & {
  lane: MulticamLaneView; style: SpeakerStyle; now: number; t0: number; t1: number; center: number; rowH: number; waveH: number;
  collapsed: boolean; onToggle: (id: string) => void; wave: Waveform | null;
}) {
  const { lane, pps } = p;
  const tileW = Math.round(p.rowH * (p.view.thumbs.tileW / p.view.thumbs.tileH));
  const slotDur = tileW / pps;
  const { tiles, cover } = useLaneTiles(p.rid, lane.id, lane.sources, p.view, p.t0, p.t1, slotDur);
  const color = p.style.color;
  const waveOn = !p.collapsed && lane.waveform;
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!canvas.current || !p.wave || !waveOn) return;
    drawWave(canvas.current, p.wave, p.width, p.waveH, pps, (x) => xToTime(x, p.now, pps, p.center), color);
  }, [p.wave, p.width, p.waveH, pps, p.now, p.center, color, waveOn]);
  const bodyH = p.collapsed ? 0 : p.rowH + (waveOn ? p.waveH : 0);
  const seekAt = (clientX: number, el: HTMLElement) => {
    const x = clientX - el.getBoundingClientRect().left;
    p.onSeek(Math.min(p.view.duration, Math.max(0, xToTime(x, p.video.time.get(), pps, p.center))));
  };
  return (
    <div className={`mc-plane${p.collapsed ? " folded" : ""}${lane.kind === "screen" ? " screen" : ""}`} style={{ "--mc-color": color } as CSSProperties} data-lane={lane.id}>
      <button className="mc-phead" aria-expanded={!p.collapsed} onClick={() => p.onToggle(lane.id)} title={p.style.label}>
        <span className="mc-chev" aria-hidden>{p.collapsed ? "▸" : "▾"}</span>
        <i className="mc-dot" aria-hidden />
        <span className="mc-name">{p.style.label}</span>
        <BrandTag brands={p.brands} speaker={lane.id} />
      </button>
      {!p.collapsed && (
        <div className="mc-pbody" style={{ height: bodyH }} onClick={(e) => seekAt(e.clientX, e.currentTarget)}>
          <div className="mc-pcontent" style={{ height: p.rowH, transform: `translate3d(${timeToX(0, p.now, pps, p.center)}px,0,0)` }}>
            {cover.map((c, i) => <i key={i} className="mc-cover" style={{ left: c.outStart * pps, width: Math.max(1, (c.outEnd - c.outStart) * pps) }} />)}
            {tiles.map((t) => <i key={t.k} className="mc-tile" style={tileStyle(t.start * pps, tileW, p.rowH, t.url, t.tile, p.view.thumbs.perSheet)} />)}
            <MutedMarks ranges={mutedOf(p.timeline, lane.id)} pps={pps} label={p.style.label} speaker={lane.id} onUnmute={p.onUnmute} />
          </div>
          {waveOn && <canvas ref={canvas} className="mc-wave" style={{ top: p.rowH, left: 0, width: p.width, height: p.waveH }} aria-hidden />}
          {unplacedNotice(lane) && <span className="mc-notice" role="note" style={{ left: 8, maxWidth: p.width - 16 }}>{unplacedNotice(lane)}</span>}
          <i className="mc-phead-line" aria-hidden />
        </div>
      )}
    </div>
  );
}
