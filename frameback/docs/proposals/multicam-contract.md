# Proposal: multicam lanes in the timeline sidecar (for producers such as gbo-video)

Status: proposed by Frameback (BL-118). Normative text: [PROTOCOL §6.1](../PROTOCOL.md#61-multicam--one-lane-per-speaker-bl-118-optional-additive).

## Why

For a conversation recorded with one camera per person (several files per person after reconnects, plus a screen
share), Frameback today shows a single Audio lane with the mix of the deliverable. With a little more data in the
`.timeline.json` it shows one lane per speaker (their video thumbnails at deliverable time, the gaps where they were not
recorded, their own waveform) under a filmstrip of the deliverable.

## What you already write (unchanged)

- `cuts` with `source { name, start, end }` on the recording clock;
- `speaker-<person>` tracks, `layout`, `words` with `meta.speaker`.

## What to add: one top-level field

```jsonc
"multicam": {
  "clock": "session",                         // the source.name your cuts use (optional if there is only one)
  "speakers": [
    { "id": "host", "label": "Host", "color": "blue", "track": "speaker-host",
      "video": [ { "file": "raw/host_take-1.mp4", "at": 0 },
                 { "file": "raw/host_take-2.mp4", "at": 1838.2 } ],
      "audio": { "file": "edit/audio/host_master.wav", "at": 0 } },
    { "id": "guest", "label": "Guest", "color": "orange", "track": "speaker-guest",
      "video": [ { "file": "raw/guest_take-1.mp4", "at": -2.4 } ],
      "audio": { "file": "edit/audio/guest_master.wav", "at": 0 } },
    { "id": "screen", "label": "Screen", "kind": "screen",
      "video": [ { "file": "raw/screen-share.mp4", "at": 795.0 } ] }
  ]
}
```

- `at` = where the file's time 0 sits on the recording clock (the clock of your cuts' `source` times). You already know
  it: it is the offset you use to align each take to the session. Frameback maps it through the cuts, so reconnect
  gaps and cuts to the other person come out right with no extra work on your side.
- `file` is relative to the project folder (no absolute paths, no `..`).
- `audio`: the per-person master track you already render on the session clock. Instead of (or with) the file you can
  send `peaks: { rate: 20, data: [0..1, …] }` (peaks per second of file time) to skip decoding.
- When a file is not on the cuts' clock, use `segments: [{ outStart, outEnd, srcStart }]` (deliverable seconds → file
  seconds) instead of `at`.
- Optional per ref: `duration` (file seconds; saves a probe), `clock` (another clock for that ref).
- Colour keys: `blue`, `orange`, `green`, `purple`, `pink`, `teal`, `yellow`, `red`.

## Compatibility

Additive and optional: schema version stays 1. Without `multicam` the timeline looks as today; an invalid `multicam` is
dropped with a warning and the rest of the sidecar still loads. Older Frameback versions ignore the field.

## Open questions for the producer

1. Is one session clock per project the norm (every take and the screen share aligned to it)? If not, which media
   needs `segments`?
2. Do you prefer to send precomputed `peaks` (no ffmpeg on the reviewing machine) or let Frameback decode the masters?
3. Should the screen share be a lane of its own (`kind: "screen"`) or belong to the person who shared it?
