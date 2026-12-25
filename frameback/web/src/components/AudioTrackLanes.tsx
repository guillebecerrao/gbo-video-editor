/**
 * BL-174 — the audio tracks of a live version (voice, music...): one lane each on the desktop timeline, one row each under
 * the phone strip. A lane shows where its track has clips and its waveform inside them; a track its checkbox turns off
 * stays, dimmed. Waveforms are fetched near one bucket per pixel and drawn for the window on screen only.
 */
import { memo, useEffect, useRef } from "react";
import type { LiveTrackView, Waveform } from "@core/api";
import { api } from "../api/client";
import { clipsIn, trackWaveKey } from "../lib/audioTracks";
import { timeToX, xToTime } from "../lib/mobileTimeline";
import { waveBuckets } from "../lib/multicam";
import { drawWave, useWaves } from "./MulticamLanes";

const WAVE_COLOR = "#8ea6f0";

function useTrackWaves(rid: string, tracks: LiveTrackView[], buckets: number): Map<string, Waveform> {
  const wanted = tracks.filter((t) => t.waveform).map((t) => ({ id: t.id, key: trackWaveKey(rid, t) }));
  return useWaves(wanted, buckets, (id, n) => api.trackWaveform(rid, id, n));
}

// ------------------------------------------------------------------ desktop ----

const LANE_H = 40;

interface DesktopProps {
  rid: string; tracks: LiveTrackView[]; duration: number; pps: number; t0: number; t1: number;
  /** scroll position and width of the timeline viewport (px), and the label gutter */
  viewLeft: number; viewWidth: number; gutter: number;
  timeAt: (clientX: number) => number; onSeek: (t: number) => void;
}

export function DesktopAudioLanes(p: DesktopProps) {
  const waves = useTrackWaves(p.rid, p.tracks, waveBuckets(p.duration, p.pps));
  const visibleW = Math.max(0, Math.min(p.viewWidth - p.gutter, p.duration * p.pps - p.viewLeft));
  return <>{p.tracks.map((t) => <DesktopLane key={t.id} {...p} track={t} wave={waves.get(t.id) ?? null} visibleW={visibleW} />)}</>;
}

const DesktopLane = memo(function DesktopLane(p: DesktopProps & { track: LiveTrackView; wave: Waveform | null; visibleW: number }) {
  const { track } = p;
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!canvas.current || !p.wave || p.visibleW <= 0) return;
    drawWave(canvas.current, p.wave, p.visibleW, LANE_H, p.pps, (x) => (p.viewLeft + x) / p.pps, WAVE_COLOR);
  }, [p.wave, p.visibleW, p.pps, p.viewLeft]);
  return (
    <div className={`lane lane-audio${track.on ? "" : " off"}`} style={{ height: LANE_H }} data-audio-track={track.id}>
      <div className="lane-label" title={track.on ? track.label : `${track.label} (off)`}>
        <span className="lane-name">{track.label}</span>
        {!track.on && <span className="lane-count">off</span>}
      </div>
      <div className="lane-track at-clips mc-track" style={{ left: p.gutter }} onClick={(e) => p.onSeek(p.timeAt(e.clientX))}>
        {clipsIn(track.clips, p.t0, p.t1).map((c) => <i key={c.start} className="mc-cover" style={{ left: c.start * p.pps, width: Math.max(1, (c.end - c.start) * p.pps) }} />)}
        {p.wave && <canvas ref={canvas} style={{ left: p.viewLeft, width: p.visibleW, height: LANE_H }} aria-hidden />}
      </div>
    </div>
  );
});

// -------------------------------------------------------------------- phone ----

const ROW_H = 32;
const LS_ROW_H = 22;

export const phoneAudioHeight = (tracks: LiveTrackView[], landscape?: boolean): number => tracks.length * (landscape ? LS_ROW_H : ROW_H);

/** Rows inside the phone strip: same centered playhead and zoom; the strip's own gestures go on working over them. */
export function PhoneAudioRows(p: {
  rid: string; tracks: LiveTrackView[]; duration: number; now: number; pps: number; width: number; landscape?: boolean;
  /** where the first row starts inside the strip (px) */
  top: number;
}) {
  const waves = useTrackWaves(p.rid, p.tracks, waveBuckets(p.duration, p.pps, 16_384));
  const rowH = p.landscape ? LS_ROW_H : ROW_H;
  return <>{p.tracks.map((t, i) => <PhoneRow key={t.id} {...p} track={t} top={p.top + i * rowH} height={rowH} wave={waves.get(t.id) ?? null} />)}</>;
}

function PhoneRow(p: { track: LiveTrackView; wave: Waveform | null; now: number; pps: number; width: number; top: number; height: number }) {
  const { track, pps, width, height } = p;
  const canvas = useRef<HTMLCanvasElement>(null);
  const center = width / 2;
  useEffect(() => {
    if (!canvas.current || !p.wave) return;
    drawWave(canvas.current, p.wave, width, height, pps, (x) => xToTime(x, p.now, pps, center), WAVE_COLOR);
  }, [p.wave, width, height, pps, p.now, center]);
  const half = (center + 40) / pps;
  return (
    <div className={`at-row${track.on ? "" : " off"}`} style={{ top: p.top, height }} data-audio-track={track.id}>
      <div className="at-clips">
        {clipsIn(track.clips, p.now - half, p.now + half).map((c) => (
          <i key={c.start} className="mc-cover" style={{ left: timeToX(c.start, p.now, pps, center), width: Math.max(1, (c.end - c.start) * pps) }} />
        ))}
        {p.wave && <canvas ref={canvas} style={{ left: 0, width, height }} aria-hidden />}
      </div>
      <span className="at-label"><span className="at-name">{track.label}</span>{!track.on && <span className="lane-count">off</span>}</span>
    </div>
  );
}
