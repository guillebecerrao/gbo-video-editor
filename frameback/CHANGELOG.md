# Changelog

All notable changes are documented here. Format based on [Keep a Changelog](https://keepachangelog.com/),
versioning follows [SemVer](https://semver.org/).

## [Unreleased]

### Added

- Live versions (BL-174): `audio` can be a list of tracks (voice, music…) with their clips and volume curves, summed
  while composing, so changing the music needs no new mix. An option can turn a track off, the page gets each track and
  its waveform, and the full-quality render declares the tracks it applied (`audioTracks`, checked on delivery).
- Live versions (BL-176): the owner can set the volume of each audio track. It is heard at once, kept for the next
  versions, told to the producer (`volumes`) and checked on the full-quality render. On the page, a slider in whole dB
  on each track, added to the producer's own levels.
- Live versions with separate audio tracks (BL-174): the timeline shows one lane per track, with its waveform and the
  gaps where it has no sound, in place of the single Audio lane; on the phone, one row per track. A track turned off by
  its checkbox stays, dimmed.
- Timeline lanes fold from their name, one by one or by group (Review, Picture, Audio, Text), or all at once (BL-175).
  A folded lane is a thin strip and a folded group a single row, both still showing where there is something; it is
  remembered on the device. The Animations button now folds its lane instead of hiding it on the desktop.
- `frameback service install --live-trial`: the service composes live versions; `service status` says so.
- Live versions (BL-170): the producer can mark layers with a `group` and declare `options`; the page shows a checkbox
  for each and the picture changes at once, keeping the moment. The owner's choice is kept with that version and carried
  to the next one.
- Live versions (BL-169): the owner can approve one. It asks the agent for the full-quality render of the same edit
  (`review.final_requested`, then `frameback final deliver`); the render is checked (same montage, same length, larger)
  and opened with the comments, and becomes final only when the owner approves it. A newer live version can be announced
  on the page of the previous one.
- Live versions (BL-169): `frameback open <…_vNN.round>` opens one on the running server that covers it, and `watch`,
  `update` and the other commands take the folder. It never starts a server.

### Fixed

- On a narrow phone, the time no longer overlaps the playback speed button.
- Toggling a checkbox or changing a track's volume no longer warns that the agent has unread comments.
- Lane labels no longer paint over the timeline ruler when scrolling.
- In Chrome, a live version starts loading at the playhead, so the pause after a change is shorter.
- A carried comment no longer follows a reused animation or graphic id to another moment: it follows the one that is where
  the commented content is.
- A comment on a removed sentence lands on the join it left, not on a neighbouring cut tens of seconds away.
- A moment on screen twice (an excerpt at the start and its place in the conversation) is told apart by what surrounds it.
- Live versions (BL-178): the audio no longer overlaps by 20-50 ms where one stretch of composing meets the next, and a
  single mixed `audio` read from the middle of an m4a, mp3 or aac file no longer starts up to 21 ms off.
- Live versions: Safari did not show the last frame of every second, and Chrome showed the first second one frame late.
- Live versions: the segments for browsers without native HLS had no audio configuration and were refused. With libx264
  they also showed the picture two frames late; live versions are now composed without B-frames.
- Live versions: when composing a segment fails, the server logs one line with the reason.
- Live versions: a mono audio file plays on both channels at its own level; it sounded 3 dB lower.
- Live versions: a manifest with many problems of the harmless kind lists 50 warnings and how many more there are.
- Sharing: the timeline a reviewer receives no longer says which live version a render comes from, nor its options.
- Live versions: large PNG layers no longer make composing take gigabytes of memory (five 4K ones: 2.2 GB, now 0.35 GB),
  and seeking over them is faster.
- Live versions: reloading a page no longer takes a second of the two viewer places, and a closed tab gives its place up,
  so the next page does not stay black for half a minute.
- Approving a live version or a draft no longer reads as "Approve as final": the button and its confirmation say
  "Approve · request full quality", which is what it does.
- Carried comments (BL-171): a comment on a stretch with no recording (a title card) stays on the card, at its distance
  from the neighbouring cut, instead of being marked lost at the start of that cut.
- Live versions (BL-169): a jump on an iPhone or in Safari is about twice as fast. The player was asked to start a few
  seconds before the moment; the playlist now says each segment stands on its own.
- Live versions (BL-172): no line of video left outside a rounded camera. Odd positions, sizes and corner radii were
  moved by a pixel while composing; the mask and the video now land on the pixel asked for.
- A piece delivered faster or slower than its recording (BL-171): the source time of a comment, its carry-over to the next
  version and the speaker lanes (waveforms, thumbnails) now follow the speed of each cut; they assumed 1×. Comments
  already written are told with the right source time and are not rewritten.
- Live versions (BL-169): a live version is reviewed with what a video has: the timeline and script beside its folder (lanes,
  multicam, Script tab) and the comments of the previous version, also from `anteriores/`. It shows as one more
  version in the project page, the review list and the versions menu, and opens from there. It has no filmstrip
  row (there is no video file to take it from).
- Live versions (BL-169): "what changed" against a video compares the cuts of both timeline sidecars only; without a
  common source there is no band and no "Next change" (it marked the whole episode). A video that follows a live version
  takes the live version's comments. A live version is the owner's only and is not offered for approval.

- Live versions (BL-169): each frame shows the source frame on screen at that moment, not the next one (the preview ran one
  frame ahead of the final render). A box that leaves the canvas (a zoom) is drawn at its own scale and cut at the edge,
  no longer squeezed into the canvas. A layer shorter than one frame is named in a warning.
- Live versions (BL-169): a video and a live version with the same version number can no longer share a review, in either order
  (409). A live version with a second too dense to compose, or a picture scaled past 3840×2160, is refused when opened. A segment
  cut short by a killed ffmpeg is never served; an ffmpeg that cannot start no longer stops the server, and none is left
  running when it stops. Opacity curves that overshoot no longer wrap around. Time-outs answer 503 and the segment cache
  is kept under 4 GiB.

### Security

- Live versions (BL-169 review): opening a live version folder only takes folders named `<name>_vNN.round` and refuses (409) when a video
  already holds the same review folder, so a live version no longer replaces that video's frozen timeline. One ffmpeg run no longer
  splits a decoder across time: a layer with keys is one chain, an ffmpeg run weighs at most about 600 MB (it was 2-3 GB), and
  its window shrinks where animated inputs are many. A graphic that moves and fades at once no longer fails the run. A run stuck
  past 3 times its window is killed; `srcStart` is checked against the source's duration; MP4 remuxes count in the process cap.
- Publishing (BL-135), before its first release: the publication records of a project are signed with a secret of this computer. One that was
  forged, changed, copied or made on another computer is shown as "Not made by this Frameback" and does nothing; it only counts as a possible
  duplicate. Retry shows the text, options, connection and account before the button that sends them. The Zernio adapter cancels or repeats a post only when Zernio confirms it is
  the one Frameback made. Links are checked against their network also when read and shown. Keys: leftover temporary files are removed, open permissions are corrected with a
  warning, no child process inherits them, and a `FRAMEBACK_HOME` inside the projects is refused. A refresh asks about four publications at a time.
- `cross-spawn` (from the MCP SDK) 7.0.6 → 7.1.2: command injection on Windows (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f).

### Added

- Animated boxes drawn in live versions (BL-169): boxes move and fade with their easing curve; `fit` cover and contain
  (with `focus`) and round corners apply on video. Cuts of one source share a single decoder, and a viewer who seeks
  goes first.
- A live version from a `.round` folder (BL-169): with `--live-trial`, a `.round` folder opens in the normal review page; the
  owner plays it as HLS (natively in Safari, through Media Source Extensions in Chrome) with its cuts and graphics
  lanes. Reviewers get nothing of it.
- What changed since the previous version (BL-168): a Changes lane on the timeline marks the trimmed joins, new
  material and graphics that are new, moved or changed against the previous version, and "Next change" jumps to each
  one (desktop; on the phone, marks on the mini-map and the same button). Also for live versions of the trial.
  Owner and local only (PROTOCOL §9.14.1).
- Trial, off by default (BL-167): `frameback serve --live-trial` composes a live version on this computer from `<folder>/manifest.json`
  (camera boxes with crop, clips with alpha, PNGs, one mixed audio track, a global speed) and streams it as HLS to the owner's devices
  at `/live?dir=<folder>`. Composed on demand in 1 s segments, cached by live version fingerprint under the Frameback cache, never in the
  project; at most 2 viewers; an encoder stops when nobody watches. Paths stay inside the manifest's folder and nothing from the
  manifest enters the ffmpeg command as text. Reviewers get nothing. Measure with `scripts/browser-live.mjs`.
- Review a draft, approve in full quality (BL-164): a version whose timeline sidecar says `quality: "draft"` is approved without
  copying it; the agent renders the same montage in full quality and delivers it with `frameback final deliver` (MCP
  `frameback_deliver_final`). Frameback checks montage, duration and size and opens it as the next review; the owner approves it
  as final after watching it there (never by itself). A draft never
  reaches `final/` and a final made from one is not published; a version once a draft stays one. One request per piece:
  approving another version cancels it. The project's Review page shows each request; approving warns when a version is
  smaller than an earlier one. PROTOCOL §9.9.2.
- The brands of a project (BL-165): `proyecto.json` may carry `marcas: [{id, papel: principal|presenta|apoyo, persona?}]`. The project and the
  review show them with their role, and a brand with `persona` shows on that speaker's lane. Warnings, never refusals: not exactly one
  principal, an entry that does not parse, a persona that is no speaker of the video. PROTOCOL §9.1.
- Muted microphones (BL-163): the timeline sidecar may list `muted: [{speaker, start, end}]`, and each stretch shows hatched in that speaker's
  lane. From it the owner asks "Don't mute here" or "Don't mute in this piece", and the agent gets a comment with
  `request: {kind: "unmute", scope, speaker, start?, end?}` (CLI, MCP, export). PROTOCOL §6.2.
- "Archive project…" in Files (EP-009, BL-147): copy a project to another disk in the background, with a check of every file (SHA-256), a readable
  manifest, pause, resume and cancel; then, as a separate step, free its space on this Mac to the Trash, telling apart what has no other copy.
  Archived projects stay in the list with their finals, comments and history. Mac only, owner only, from the page. PROTOCOL §9.17.
  Before going back to an earlier version, open the projects with a cleanup or a release that did not finish: earlier versions do not understand its notes (§9.15).
- Dashboard (EP-010, BL-148): the videos of every project in one place, from its own entry in the navigation (desktop and phone; `g` `d`). What needs
  attention (failed, in doubt, or past its date and not confirmed), what is ready to schedule and what it lacks, what is scheduled and when, and what
  is published, with its links. Filters by project and network are kept in the address. Published on one network and failed on another: it is in both
  places. Only the owner sees it.
- What was scheduled and is past its date is confirmed by itself when the dashboard or the Review list is open: the server asks the provider in the background, only about
  that, 4 at a time and every 5 minutes at most for each. It says "Checking…", and "Needs attention" only if it is still not known after 15 minutes.
- The size of each video is kept between restarts, so the first Review list or dashboard after starting does not measure every video again.
- Tags (EP-010, BL-149): topic, format and editing style of each piece. The agent proposes them in `contexto/etiquetas/<piece>.json` (PROTOCOL §9.16); in the
  dashboard the owner confirms them with one tap or corrects them, and what the owner settles is never overwritten. Values in use are offered first, and
  one tag written with other capitals or accents counts as the same. The dashboard filters by them.
- History of results (EP-011, BL-152): `frameback serve` reads by itself how each published or linked post is doing 1, 3, 7 and 28 days after it went out on each network,
  and once a day at most in between. Each reading keeps its real date; a late one says so and a missed mark is shown as missed, unless the provider kept the numbers of that day
  ("recovered"). Next to the numbers of a piece: "History", and "Export history (CSV)" with everything. When publishing, what the video was like is noted too
  (tags, duration, cover, time zone…). Kept in `$FRAMEBACK_HOME/publish-history/`, never in the projects. A post unlinked and linked to another piece of the project takes its history along. A post that the provider refuses waits by itself and does not hold back the others; if it refuses them all, it is asked again within hours. Owner and local only. PROTOCOL §10.11.2. `scripts/browser-history.mjs` checks it in WebKit.
- Performance view of the dashboard (EP-010, BL-150): total views, and the median per video of each network compared by topic, format, style, project or
  network, with how many videos are behind each number and how long they have been out. Fewer than 3 videos are not compared, and a number that is not
  known is never a 0. Opening it asks in the background for the numbers that are missing or
  older than half an hour; posts made elsewhere and linked to a piece count too.
- How each published post is doing (BL-145): views, likes, comments, shares, saves and average watch time in the piece, per network and with their
  date; what a network does not give is left out, never shown as 0. The Review list shows the views of each piece. Asked at most every half hour,
  in one question per project, with a button to update; without a connection to the internet the last numbers stay. "Link a post made elsewhere" follows in a piece a
  post made straight at the provider, only to look at it, and warns before publishing that piece there again. Owner and local only. A provider may
  not offer it; with Zernio the key needs analytics. **Going back to an earlier version:** it cannot read the record of a publication that accepted a linked
  post (`lnk-…`) as a duplicate, so it publishes nothing more in that project until you return to this one. `scripts/browser-metrics.mjs` checks it in WebKit.
- "Free up space" in the package of a finished piece (EP-009, BL-146): shows which earlier versions of the video, covers and
  texts would go, how much that frees and what stays; one OK moves them to the Mac's Trash, all or none. Finals, the version each
  came from, comments, history, sidecars and publishing records always stay. Not offered while a round, a request, an agent, a
  reopened final or a publication is going on. The review of a removed version still opens and says why its file is not there.
  Owner only, from the page; no CLI nor MCP. New capability `space.manage`; PROTOCOL §9.15.
- "Publish to…" (EP-008, BL-134): publish a final to Instagram, TikTok and YouTube, now or on a date, from Publish on the
  desktop and on the phone. It opens with the accounts of last time, the piece's text and its approved cover; a summary checked by the server shows what
  goes out, where and when, and one OK sends it. Choices a network obliges you to make are asked, never filled in;
  publishing the same video again needs its own yes; a double tap or a lost answer never publishes twice, and a press that
  lands where the publish button has just appeared does nothing. If the final changes meanwhile it says so and asks to review again. The text can be
  adjusted there and also saved as a new version. Each network then shows its state, its link or its reason, with a retry
  for that network alone and "I checked, it was not posted" when it stayed in doubt. The piece and the Review list say
  which version is published and where, and reopening a final offers to cancel what is scheduled. Owner and local only, and
  nothing is shown without a connection. `scripts/browser-publish-to.mjs` checks it in WebKit with the fake provider.
  New in `GET /api/project/package`, finals only: `approved` (the version a final came from, and when) and `file.sha256`.
  If the answer to the OK is lost, or takes more than ten seconds, the dialog stays on that question until the server tells whether it arrived; new for it in
  `GET /api/project/publish`: `requestId` in each publication, and `preparing`.
- "Publish to…" can invite up to 3 collaborators and tag people on Instagram (BL-143), only where the provider declares it. Users are typed with or
  without @, or pasted as the link of the profile. The summary, the retry and the record show them, and the last ones used are suggested,
  never chosen. If Instagram leaves a collaborator out, the piece says who. New and optional in the publish contract: `collaborators`,
  `userTags` and `droppedCollaborators`; records from before stay valid.
- The Review list says what each piece has on social networks (BL-144): "Scheduled · today 9:00", "Publishing", "Published", "Failed" or
  "Not sure", with what needs you first and a "Scheduled" filter. "Failed" and
  "Not sure" count in "Needs you", with the network and the reason, until you retry, close or publish it again. A date that passed without an answer is said as such. It reads the
  records on disk and asks the provider nothing; without publications, or for a reviewer, the list does not change.
- An agent with nothing to change can give a sent review back: `frameback review <target> --state reviewing --note "…"`, or
  `frameback_set_review_state` with `note` (BL-141, PROTOCOL §7). The note is left as its message; a final stays final.
- A final approved again is shown at once in Publish and Files: its address now carries what identifies its content.
- Review list redesigned to go through many pieces with little scrolling (BL-139): one row per piece with its picture,
  its number and its name without the words every piece shares, and what its video, cover and text say. Grouped by whose
  turn it is (yours first, the longest wait on top) or by number, with filters that always show their count, a search, a
  mark for what the agent just delivered, and previous / next inside an open piece, in the order of the list. Coming
  back keeps the place, the filter, the order and the search. A slider makes the rows, and the pictures, taller; each
  device remembers it. The arrow of a row unfolds its earlier versions, "Keep" and the agent that attends it. Without a
  cover, the picture is a greyed frame of the video. `scripts/browser-review-list.mjs` checks it in WebKit.
- Choosing another cover after approving one as final is now said in the list and in Publish with the same words: the
  final that stands, and the one chosen after it, with a button to approve it (BL-139).
- Cover and post text in the Review list (BL-136): under each piece's video, the small picture of its cover (or
  thumbnail) and the state of its text. The decision (no cover, choose a cover, chosen, final) and the work in progress
  (requested and for how long, agent working, new options, declined with its reason) are shown apart, so a chosen cover
  with a change requested still reads as chosen. It also says when the chosen cover is not in the current video yet.
  After a new round the earlier choice stays until you choose again or press "Keep". Pressing a state opens that
  element in Publish. Filters with counts: needs you, with the agent, no cover, choose a cover, no text. A piece with a
  cover or a text but no video is listed too. New, owner and local only: `pieces[].assets`, `POST /api/project/seen`
  and `GET /media/project/thumb` (PROTOCOL §9.7).
- Edit the post text by hand (BL-137), from the text's review and from Publish, on the desktop and on the phone: one plain
  field per platform with its counter and limit. Save creates the next version and never changes an existing file; each
  version says whether the agent or you wrote it. "Save and approve as final" does both; with "Save" the final stays as it
  is and Publish says a newer version exists. If a version arrives while you edit, nothing is saved or lost: you choose.
  What you typed survives a reload on that device. Open comments stay, and say so when their text is gone. Owner and local
  only. Agents learn of it through the existing `review.state` and `review.opened` events with a new `edited` field, and must
  build on the newest version (PROTOCOL §10.12). Until now Frameback never wrote an asset; post text is the only exception.
  `scripts/browser-edit-post.mjs` checks it in WebKit.
- Zernio adapter (EP-008, BL-133): Instagram Reels, TikTok and YouTube Shorts, now or scheduled, with an image or frame cover.
  `frameback publish connect zernio --name <connection>` checks the key (read only) before saving it, lists the accounts and
  recommends a limited key. Built from the documentation of its API v2 and **not tried with a real account yet**. New
  neutral options: `stitch`, `madeForKids` and TikTok's two confirmations, which only the person can give. A published network
  without a link is asked about for a day, because TikTok gives it later.
- Base for publishing approved finals to social networks (EP-008, BL-132): a neutral provider interface, named connections
  (`frameback publish connect | list | disconnect`; the key is never an argument and never leaves the user's 0600 file), a
  record per publication in `.frameback/publications/` and the owner-only routes `/api/publish` and `/api/project/publish`
  (PROTOCOL §10.11). Only the approved file is sent, checked by its fingerprint; the intent is saved before sending and an
  answer that was lost is checked with the provider, never sent again blindly. Nothing changes without a connection. Publishing the same file again needs a separate confirmation, the
  owner can settle what stayed in doubt, and reopening a final says what it has scheduled (BL-138). Approving a final now writes its `sha256` in the manifest (additive).
- Audio options in a thread: audio files the agent attaches are played in place, one row per option with play/pause,
  waveform, duration and label, instead of a card that opened the picture viewer. Only one plays at a time (starting one
  pauses the review video, and the reverse), switching option continues from the same second to compare A and B, and
  "Choose" answers the agent about that file. Mixed sets are drawn by type: pictures and videos as thumbnails, audio as
  players, text and documents as rows. `GET /api/reviews/:rid/comments/:id/attachments/:message/:index/waveform` serves
  the peaks (additive, PROTOCOL §3.2); without ffmpeg the row shows a plain progress bar.
- Reels lane (BL-126): the timeline of a long video shows which stretches its reels already use, one labelled block per
  stretch, stacked when several reels use the same moment. Hover (or tap on the phone) says the reel, its version and
  its status (In review, Final ✓); opening it leads to that reel's review, with a link back to the same moment of the
  long video. It is computed from the cuts' source times, with nothing new from the producer, and follows each reel's
  current version. A video is "long" when clearly shorter pieces reuse its material, whatever its name; other timelines
  do not change. `GET /api/reviews/:rid/reel-usage` is owner and local only: a reviewer link gets 403 (PROTOCOL §9.14).
  `scripts/browser-reel-usage.mjs` checks it in WebKit.
- "Reopen for changes" on a video approved as final, on the desktop and on the phone (BL-127): you can comment and press
  Process review again, and the agent prepares the next version. The file in `final/` does not change and stays the valid
  final until you approve another version. "Keep as final" undoes it while there is no newer version; comments written
  meanwhile are kept. The Review list, Publish, the top bar and the home say "Reopened" and which final still stands.
  You can still comment on a final that is not reopened: a notice next to Process review says those comments are not sent
  and offers "Reopen for changes". Owner and local only. New events for agents: `review.final_reopened` and `review.final_kept` (PROTOCOL §9.9.1).
- Review list of a project, one block per piece: the version to act on is on top and the archived or delivered ones
  are folded under it. Each version says whether you opened it (versions you never opened stand out), how many comments
  it has, how many are resolved and how many need you (verify what was applied, answer a question, press Process
  review). Each piece shows which agent session attends it and flags a Process review no agent has taken, with its age
  (a warning after 10 minutes). A summary line on top counts what needs you, what you have not opened and how many
  pieces are final.
- `POST /api/reviews/:rid/seen` (owner and local only) records your first open of a review in `.owner.json` next to it;
  the project detail's review rows carry `seenAt`, `firstHumanAt`, the comment tallies and `agent` (presence and a
  Process review nobody took). All additive (PROTOCOL §9.7).
- "← Reviews" in the review's top bar, on the desktop and on the phone, back to the list the video was opened from.

### Changed

- Whether you have seen a finished request is kept by the server, the same on the computer and the phone, instead of in
  each browser (BL-136). What a browser had is handed over once.
- Asking for a cover or a text no longer counts as a comment to process on the video (BL-136).

### Fixed

- After a Frameback update the browser takes the new page without a manual reload (BL-161): `index.html` is revalidated every time and the
  hashed files are immutable. A page from the older build (a restored tab, the back cache, a tab left open) reloads by itself when it is
  shown again or out of sight with nothing being written, and otherwise offers "Reload"; it never reloads over a half-written comment.
- The lanes and the names and colours of the speakers show without "Load it" (BL-161), also in reviews frozen before they were kept: they move
  no comment. "Load it" is only for words, cuts or the script, and "Later" is remembered until the file is written again. PROTOCOL §8.10.
- The list of reviews no longer fails whole when one review cannot be read (BL-162, e.g. it lost its `review.json`): that one is left out, logged,
  and named in the `X-Frameback-Skipped` header; the others are listed.
- What is approved as final is what was on screen: if the file changes under the same name between looking at it and confirming, or another cover is chosen meanwhile,
  nothing is approved, and the dialog shows how it is now. The dialog shows the cover or the whole text everywhere. Videos over 32 MB are compared by size, date and file,
  not by their whole content. `POST /api/project/final` takes it as `seen` and `choice`, both optional. PROTOCOL §9.9.
  If the file of a version that already is the final changes, the dialog says that the final still is the earlier one, and approving makes the new one the final.
- What you write in a comment while the agent works is no longer lost when it sets that comment as applied: the status covers only what the agent had read, the rest stays as work for the agent
  (the same if you edit the comment), and `frameback update` (and MCP) answers with it. Optional `--seen-messages` / `seenMessages`. PROTOCOL §3.2.
- Messages that the agent opens by itself (BL-158) no longer count as open comments for ever: one that only informs is not pending anywhere, nor when you
  approve. One that asks is, until you answer or close it, and so is what you write in one until the agent sets it as applied or you close it: an "ok" does not settle it. Each has a *Close* button,
  also while the round is sent. Messages from before are right too, and no project file is rewritten. Agents see them named as messages. Closing one updates
  the piece bar and the navigation at once, and never raises "the agent hasn't read your comments". PROTOCOL §3.2.
- A cover that is chosen is no longer taken for an approved one (BL-156): Review, Publish and the dashboard say "chosen but not approved as final". In "Ready to
  schedule" the card approves the chosen cover and the text, showing them first, or takes you to choose a cover.
  "Approve as final" is available as soon as you choose a cover, without reloading the page.
- Linking a post made elsewhere (BL-157) warns when its file has the name and size of the approved video of another piece, and offers that piece first. You can still link it
  to the one you were on. When the provider does not tell both, nothing is claimed. PROTOCOL §10.11.
- A cover change that is already done no longer asks for anything (BL-141): no notice, and nothing left to process, when the video
  carries that cover or the agent applied it. What the agent applied in the same version can be verified there.
- "Agent on your change" is not said for a remark the agent only read and answered (BL-141).
- A final with a round in flight says both in one notice, instead of "Final", "It is processing" and "Agent hasn't read your submit"
  at once; "working" is only said once an agent took it, and an agent that moved the review has read it (BL-141).
- With a filter or a search on, the Review list says how many pieces it hides and shows them with one press; it also says when the piece
  you come back from left the filter. A piece without a number says so next to numbered ones, unless it has a `label` (BL-142).
- "Publish to…" no longer moves while the page loads, and a second tap after the OK presses nothing under the dialog (BL-140).

- A comment could vanish from the screen, with Process review disabled, although the server had it: an answer asked for
  before the comment landed after it and replaced the newer state (BL-127). Answers are now ordered by the event they
  belong to: the comment list and every change to a review send `X-Frameback-Seq` (additive; the bundle already had
  `lastSeq`, now read before its data), and a late one never replaces newer comments or review state.
  When a refresh fails, the page keeps asking while it is behind (every 30 s at most), and at once when you come back to
  the tab or the network returns.
- Phone: with the timeline open, the picture could shrink to nothing and the mini-map cover Play (a banner, the Reels
  lane, speaker lanes, a vertical reel). The picture now keeps a minimum height (21 % of the screen, 120 to 180 px; 100 px
  with the comments half open or the phone sideways) and the controls stay clear. When there is no room, the lanes scroll
  inside themselves under the mini-map, then the notices scroll and the half-open panel gets shorter (BL-126, BL-120).
- A version approved as final showed "In review" in the Review list (and "Reviewing" in its top bar). The list read the
  review state, which approving never changes; it now reads the final pointer and shows "Final ✓", also for a version
  approved without a review, and the piece reads as done.

- Media served with Range: a "416 range not satisfiable" reply is JSON, no longer labelled `video/mp4`.

- Script pane: a review whose timeline has no words no longer blanks the whole page (the pane read a row before the
  first one).

- "Ask the agent": the "Tell the agent" box could not be typed into (on the phone and on the desktop). Dialogs now move
  the focus in only when they open and give it back only when they close; before, a re-render of the page behind the
  dialog took the focus back from the text field in a loop.

### Added

- Multicam timeline (BL-118): when the timeline sidecar carries the optional `multicam` block (PROTOCOL §6.1), the
  timeline shows a filmstrip of the deliverable and one lane per speaker, each with that person's video thumbnails at
  deliverable time (reconnect gaps stay visible as gaps), their own waveform and a screen-share lane; lanes fold and stay
  folded. The phone shows the speaker lanes under its strip, following the playhead. Thumbnails are JPEG strips made
  with ffmpeg and cached on disk; waveforms come from precomputed peaks (never sent whole to the browser) or are decoded
  from each person's audio. New read-only routes, open to reviewers: `/api/reviews/:rid/multicam`,
  `…/multicam/:speaker/waveform`, `/media/:rid/multicam/:speaker/:source|audio` and `/media/:rid/thumbs/…`. Without
  `multicam` the timeline is unchanged. `scripts/browser-multicam.mjs` checks it in WebKit at 104-minute scale.
  Speaker names and colours are resolved once for the lanes and the transcript (top-level `speakers` map, which now also
  takes a `color` key, then `multicam`, then the id and a default palette; PROTOCOL §6 "Speakers").
  Every audio decode (these lanes and the deliverable's Audio lane) runs at most two at a time, is killed after a
  timeout scaled to the media's duration, and happens once per file: the 10 ms peaks are cached in memory (bounded) and
  on disk under `FRAMEBACK_HOME/cache/peaks`, and any waveform size is derived from them. The cuts are read from every
  item of the `cuts` track that carries `source` (`range` or `cut`); a take with no cut times on its clock is not
  guessed: its lane says "Can't place this take: the producer gave no cut times". Reviews frozen by 0.2.0, which
  dropped `multicam`, offer "Load it" for the same sidecar (`review.timeline.level`, PROTOCOL §8.10).
- "Ask the agent": when files to read first are picked, "Everything is in the attached context" saves the request
  without text (it gets a short default text pointing to those files). When "Save request" is disabled, the sheet says
  why.
- Script pane: a **Transcript** view next to Script. The whole conversation as one list of turns grouped by
  `meta.speaker`, each opening with "Name:" in a colour per speaker (names from an optional `speakers` map in the
  timeline sidecar). It works without `script.json`. Clicking a word or a name seeks there, the playing turn is
  highlighted, and selected words become ordinary transcript comments (PROTOCOL §8.3, §8.6). It is virtualized, so a
  100-minute, two-speaker conversation keeps about 150 words in the page on a phone.
- Late or changed sidecars (PROTOCOL §8.10): when the editing agent writes `<video>.timeline.json` or `.script.json`
  after the review was created, or rewrites them, the script pane offers "New transcript available: Load it" (owner and
  local only). Loading re-freezes them for that review. Comments on the script or transcript keep their place, or are
  marked detached when their words are gone. `frameback open` warns about them too. The review manifest records a hash
  of each frozen sidecar (`sourceHash`).
- When the timeline has no words, the script pane says so plainly ("No transcript").

## [0.2.0] - 2026-12-18

Frameback grows from reviewing one video into a home for whole video projects you can reach from your phone. `serve --root`
browses your projects (Review, Publish, Files and Requests per project), with resumable uploads from the phone, approved
finals and folder adoption. Reviews now cover covers, thumbnails and post text, and you can ask the agent for new assets and
follow each request until it is done. Your own devices pair once (`devices pair`), `service install` keeps the server
running from login, and general, script and question-aware comments make the agent loop richer. Every surface opened to
the network went through an end-to-end attack suite. The contract stays at schema version 1 and the changes are additive.

### Added

- A request's state shows where it was made (BL-114): Publish's "Ask the agent", the covers review's "Ask for variants"
  and the project's request sheet follow each request live — Sent → Received ("the Mac session took it and is working
  on it") → Done (the agent's note and a link to what was delivered) or Declined (the note). Sent says whether an agent
  session is listening now or the next session will take it (`AgentRequestsResponse.listening`, additive). The shared
  poll goes from 20 s to 5 s while a request shown there is open. Before sending, an open request of the same kind for
  the same piece (and asset) is shown with its state, with "See that request" (default) or "Send another anyway". The
  send button is disabled while sending, and a double tap is one request: an optional `idempotencyKey` on
  `POST /api/project/requests` answers a replay with the request already made (PROTOCOL §11.1).
- Agent requests are easy to find (BL-112): a **Requests** section in every project (rail, bottom bar, `g 4`) lists
  each request with its state (Pending / Taken / Done / Declined), the agent's note and a link to what was delivered
  (the newest video version of its pieces written between the request and its Done, or the asset it asked for). A strip on every
  section shows what is open and turns into a **Done** notice with the note when a request finishes; the Home card shows
  "Agent: done" or the open requests. "Seen" is a per-device marker in the browser's storage. Additive, read-only
  fields for the owner: `ProjectSummary.requests` and `AgentRequestView.stateChangedAt` (PROTOCOL §11.2).
- The accepted cover is the video's first frame (BL-105, Frameback side): choosing (★) or approving a cover / thumb records one general comment
  `request: {kind: "cover", basedOn}` on the piece's current video review ("no cover" too), which enables Process review (also on an
  approved final) and shows the invitation "New cover chosen: regenerate the video with it". Frameback never renders; gbo-video does. Publish and the
  review show the cover a version carries (`cover` / `coverFrames` in its timeline sidecar); the probe skips MP4 cover art (`attached_pic`);
  carrying comments accounts for a different number of cover frames. The cover follows the video's aspect ratio (9:16, 16:9, 4:5; other ratios: none suggested), and a change made while the review is sent or processing is queued and posted when the next review opens.
- Ordered asset folders (BL-104): covers, thumbs and post text live in `entregas/<piece>/publicacion/<artifact>/`, previous rounds in
  `entregas/<piece>/anteriores/publicacion/<artifact>/`, the ready package in `final/<piece>/` (written only by Frameback).
  Files, Publish, reviews, finals, the version chain and asset-request checks recognise it; projects with assets next to
  the video are still read. Names do not change; Frameback never moves files.
- `frameback service install|status|uninstall`: optional per-user service (launchd on macOS, `systemd --user` on Linux)
  that runs `frameback serve` from login and restarts it if it stops. No root, no owner link in its `0600` logs, and
  `--share tailscale` retries until Tailscale is up instead of exposing the local network. See "Run as a service".
- Publish: an always-available "Ask the agent" per piece and artifact (covers 9:16 / 4:5, thumb 16:9, post text) with
  three kinds of request (generate, 1-6 variants, redo from scratch or on top of a version), free text and the round's
  comments (BL-101). The request is always a file in `contexto/pedidos/` (stable `requestId`, base video frozen by the
  server); a listening agent also gets a request-comment as a live notice. Additive contract (PROTOCOL §10.9, §11.1).

### Security

- Publishing close-out (BL-063): an end-to-end attack suite over the EP-004 surface and what came after the navigation
  review (context notes, agent requests, folder/project creation): svg/html disguised as images, HTML-in-JPEG
  polyglots, huge declared dimensions, variant and choice parameter attacks, request validation, XSS in the post text
  and comments, zip names/symlinks/HEAD/Range/parallel downloads, reviewer scope on asset routes, link schemes in
  context notes, header spoofing in agent requests, creation races; and a publishing flow in `npm run smoke` (cover with
  variants → region comment → ask for variants → choose → approve final → download package). Fixes: reviewer text is
  printed by `watch --text`, `show`, `list` and `export` with control characters made visible (no terminal escape
  injection); agent request files frame the user's text between two lines with a random `textFence` listed in the
  header (and escape NEL/U+2028/U+2029 in header values); files served or read for a remote request are opened
  non-blocking and must be regular files, and a manifest that is not a regular file is invalid (a FIFO can no longer
  hang the server); context notes refuse control characters; folder names refuse C1 controls and U+2028/U+2029.

- Navigation close-out (BL-054): an end-to-end attack suite over every EP-006 route and principal (traversal with
  encoded, absolute, NUL and Unicode look-alike paths, symlinks out of the root, reviewer on project routes, owner and
  paired device on adopt apply/undo, upload parts over 8 MiB, svg/html never inline, foreign `Origin` on every write)
  and a navigation flow in `npm run smoke` (serve --root → Home → Files → upload to raw/ → approve final → old `/?r=`
  link → adopt dry-run). Comment bodies and thread replies sent over HTTP are limited to 20 000 characters (400 above).
  With a projects root, the version chain never looks for a manifest above the root. `--share` on the local network
  prints every address it listens on (VM and container bridges included) and recommends `--share tailscale`.
  SECURITY.md has the full route table, the paired-device column and the limits.

### Added

- Agent surface for cover and post-text reviews (BL-062): `frameback open` prints what it opened (image set, variants,
  choice, previous), `list`/`show`/`export` carry `request` (`request(variants x3 based on b)`) and the asset header,
  `review` prints `choice=`, MCP `frameback_open_asset` plus `asset`, `choice`, `request` in `frameback_get_review`,
  `frameback_list_reviews` and comments. INTEGRATION.md, the skill and its reference explain the variants and choice loop.

### Changed

- Every piece has its own folder (BL-090): `entregas/<piece>/` (current version + its covers, thumbs, post text,
  variants, sidecars and `review/<stem>/`), `entregas/<piece>/anteriores/` (previous versions) and `final/<piece>/`
  (approved copies), also with a single piece. `layout.previous` is now relative to the piece folder (`anteriores`; an
  old `"entregas/anteriores"` still parses). Classification, Review list (grouped by piece), Files (piece chips under
  Final / In review), the version chain, "Approve as final" and `adopt` follow it. The flat layout of already adopted
  projects is still read (`adopt` warns `flat_layout`); `adopt` derives the piece of legacy names (`reel_vN` → `reel`)
  and holds back what it cannot place (`no_piece`, `ambiguous_piece`); non-piece folders such as `entregas/muestras/`
  are never touched.

- The owner link is now THE link (BL-081): the reviewer has always been the owner himself (same Mac, another computer on
  the network, another computer far away over Tailscale). `open --share` prints **YOUR link** first (stderr, as before:
  the owner key never reaches stdout, `/api/share`, review files or logs), then the reviewer link labelled "Optional ...
  SOMEONE ELSE" (stdout). The `--share` notice follows what was printed.

### Added

- Publishing package per piece (BL-061, EP-004 P5): the Publish section lists every piece with a strip `Video ✓ final ·
  Subtitles ✓ · Thumb 16:9 — · Cover 9:16 ◐ ★ b · Cover 4:5 ◐ v01 · Text ◐ v02` (each chip opens its viewer), and a
  piece's package shows each element with Download, “Save to phone” (share sheet), Copy per platform block of the post
  text, “Approve as final” for a chosen variant or a lone current version (BL-051), and “Download package”: a store zip
  of the piece's `final/<piece>/` files, streamed (owner and local only; disabled with a reason while nothing is final).

- Context for the agent from the phone (BL-068, EP-005 R4; PROTOCOL §9.13): Files ▸ **Add context** (primary in the
  Context folder) writes notes and link lists to `contexto/<YYYY-MM-DD_HHMMSS>_nota.md` / `_link.md`
  (`POST /api/project/context`, capability `context.write`; ≤ 64 KB, never overwrites, links validated as http(s) and
  never fetched), records voice notes in the browser (MediaRecorder: `audio/mp4` on iPhone, `audio/webm` elsewhere;
  denied / no microphone / not https → clear message and "Upload an audio file") and uploads them, PDFs and other files
  to `contexto/` with the resumable protocol (`dest: "context"`, same allowlist and limits as `raw/`). The skill tells
  agents where to read it.
- Ask the agent from the phone (BL-069, EP-005 R5, option A): in a project's Files, **Ask the agent** saves a request
  file `contexto/pedidos/<YYYY-MM-DDTHHMMSS>_<kind>.md` (kind start | first-version | variants | other, pieces, files
  to read first, the text) and shows what to paste into the agent session you open yourself. Frameback never starts
  anything. The state (Pending / Taken / Done / Declined) comes from `<request>.status.json`, written by the agent.
  `POST|GET /api/project/requests`; PROTOCOL §11 "Agent requests".
- Publishing asset reviews are served (BL-058, EP-004 P2, PROTOCOL §10): `frameback open`, `POST /api/reviews` and
  open-review take a versioned cover/thumb image or post text and open (or create) ONE review per artifact + version
  (`review/<stem without variant>/`; variants detected by name, a fingerprint each; `previous` and carry-over by the
  artifact's own counter, also from `anteriores/`). `ReviewBundle.asset` carries the variants (URL, missing flag, size)
  and the choice, or the parsed post blocks. `GET /media/:rid/asset/:variant` serves only `jpg|jpeg|png|webp` checked
  by extension AND magic bytes (svg or disguised: 415; unknown variant: 404; > 40 MB: 413), confined to the project
  (no symlink escape); `GET /media/:rid/asset/post` the post text as `text/plain` (nosniff, sandbox CSP, ≤ 64 KB).
  `POST /api/reviews/:rid/choice` stores the chosen variant and emits `choice.set` (a reviewer action, allowlisted and
  scoped). Comments must fit the subject (`400 invalid_target`, `invalid_request`); `Comment.request` is stored, editable
  with PATCH and part of every comment event summary. The Review list shows one row per asset artifact + version; the
  review UI shows a placeholder for asset reviews until the covers/post viewers land (P3/P4). `watch --text` prints
  `choice.set` and `request(...)`.

- Publishing asset review contract (BL-057, EP-004 P1; PROTOCOL §10): covers / thumbnails (with variants a, b, c… to
  compare) and the post text are reviewed like the video. Additive, `schemaVersion` stays 1: optional `Review.subject`
  (`video` default — absent on every older review —, `image-set` {artifact, variants[{id, file, fingerprint}]},
  `post` {file, fingerprint}); one review per artifact + version in `<piece dir>/review/<stem without variant>/`;
  `Anchor.target` gains kinds `image` (artifact + `variant`; the only `region` allowed without `time`) and `copy`
  (post block + `quote`, optional `offsets`) — the same target type, no second anchor; optional `Comment.request`
  `{kind: "variants", count: 1..6, basedOn?}`; optional `Review.choice {variant, at}` and event `choice.set`. Pure
  helpers: `parsePost` (one block per `## <platform>`, plain text, ≤ 64 KB, platform character limits as warnings,
  `src/core/post.ts`) and `validateAssetAnchor` / `validateCommentRequest` / `validateChoice` / `assetReviewStem`
  (`src/core/assets.ts`); `AssetView` / `ChoiceRequest` and the P2 routes in `src/core/api.ts`; fixtures for P2–P7
  (a project with a v01→v02 cover chain, a missing variant, a post review and hostile inputs) in
  `src/core/__fixtures__/assets/`. Proposals stay script-only. Routes and UI land with P2–P6.
- App icon (BL-092): a neutral Frameback favicon (SVG + 32 px), `apple-touch-icon` (180 px), 192/512 px icons and
  `manifest.webmanifest` (`display: standalone`), so "Add to Home Screen" gets a real icon. An optional personal icon
  in `$FRAMEBACK_HOME/icon/` replaces them per file, for every principal; icon routes are public and confined to fixed
  file names (never anything else under `FRAMEBACK_HOME`, such as `devices.json`).
- Files in agent replies (BL-089): `frameback reply <dir> <comment> "text" --attach <path> [--label <text>] [--attach …]
  [--ask]` and MCP `frameback_reply` with `attachments: [{path, label?, kind?}]` deliver prototypes or variations in the
  thread. Paths live inside the project folder (or the video's folder for a loose video), are validated when written
  (exists, regular file, inside, not hidden, no symlink escape) and again when served by the new
  `GET /media/:rid/attachments/:comment/:message/:index` (Files content policy). The UI shows thumbnails (image, video
  poster, text/PDF card) and a compare grid, opens each one in the Files preview over the review (Download, Save to
  phone) and lets the reviewer answer "about this file" (`thread[].about`, sent to the agent in `thread.message`). A
  `--share` reviewer opens only the attachments of their review, without Files access. `frameback reply --general`
  (MCP `general: true`) opens a message of the agent's own when there is no comment to answer (`openedBy: "agent"`).
  Additive, optional fields; PROTOCOL §3.2.
- Paired devices (BL-065, EP-005 R1): `frameback devices pair` prints a one-time pairing link (stderr only, 10 min);
  opening it on your phone or other computer sets the `frameback_device` cookie (HttpOnly, SameSite=Strict, 7 days,
  `--days` / `FRAMEBACK_DEVICE_TTL_DAYS`). The device is the owner on every Frameback server of this Mac and after
  restarts, with no new link. `frameback devices list | revoke <id> | revoke --all` (applies on the next request); up to
  20 devices (409 beyond). Registry: `$FRAMEBACK_HOME/devices.json` (default `~/.frameback/`, 0600, SHA-256 only).
  `serve/open --share` say how many paired devices can enter.
- `open --share --no-reviewer-link`: print only YOUR link; the reviewer link is not printed anywhere.
- `frameback serve --share [tailscale] [--share-ttl <h>]`: reach the projects root from your other devices without opening
  a video first (BL-048/049 gap). Prints only YOUR link, on stderr. It does not open plain LAN access beyond what
  `--share` already does for `open`; same keys, expiry and allowlist.

### Security

- Reviewer links are scoped to the review they were issued for (BL-087, M1 of the 2026-11-22 batch review). One server
  holds many reviews (`serve --root`, several `open` attaching to one server), and a single reviewer key used to unlock
  all of them, including reviews of other clients' projects the owner opened later. Now the primary reviewer key
  belongs to the first review registered; every other review gets its own key the first time a link is issued for it
  (`open --share` attaching, `/api/share?rid=`; no `rid`, no link); other reviews answer 404 and `GET /api/reviews` is
  filtered. Following the agent's next version extends only the keys that reached it. Each key has its own cookie
  (`frameback_key_<id>` / `frameback_key_<id>.<grant>`), so one browser can hold several review links. The owner and
  the local client are unchanged.
- A reviewer's `/media/:rid/next` follows only the `nextVideo` the agent stored, never the next file by name, and writes
  nothing (L1). The bundle shows a reviewer no `previous` and no rids outside their scope.
- Hidden-file rules (`review/`, sidecars, `.part`, dot-files) ignore case and Unicode normalisation (L2): on APFS
  `REVIEW/…/review.json` or `x.SCRIPT.JSON` used to be served to the owner.
- No absolute paths in warnings (L3): an unreadable sidecar is reported by its error code; warnings to remote callers
  are also redacted.
- File previews re-check what was opened against the path (L4); the upload free-space check counts the other open
  uploads on the same disk (L5).

### Added

- `GET /api/me` (owner and local) and `GET /media/:rid/previous` for the owner (I1; both used to answer 403).

### Changed

- Agent presence (`GET /api/reviews/:rid/presence`) re-reads `events.ndjson` only when it changed (I2).

### Fixed

- `frameback --version`, `/api/health` and the MCP server report the package version (BL-115); they said 0.1.1.
- Uploads from a phone no longer stall for minutes after a connection hiccup (BL-111). A PUT whose connection went silent
  mid-chunk held the upload's lock until Node's 5-minute request timeout, every retry got 409 `upload_busy` with a
  backoff growing to 30 s, and the browser itself never gave up on the silent request. Now a new PUT (or DELETE)
  supersedes the one in flight, the server cuts a body silent for 15 s, the web client cuts a PUT with no progress for
  20 s (or no answer 30 s after its last byte) and resumes at once, and a failure after bytes moved restarts the
  backoff at 1 s. Measured on loopback with a link frozen mid-chunk: stuck for more than 6 minutes before, done in
  21-31 s after. Each finished upload of 1 MiB or more logs one line (size, time, rate, interrupted requests; no names)
  to tell network from server on the next slow upload.
- Two Frameback servers on the same host (e.g. `:4748` and `:4749` over Tailscale) no longer overwrite each other's
  access cookies (BL-084): opening the link of one used to make the other answer 401 ("This review is private"), clear
  the cookie and count a failed attempt. Cookie names now carry a random per-process id (`frameback_owner_<id>`,
  `frameback_key_<id>`); cookies of another server are ignored. Flags, expiry and rate limiting are unchanged.
- Version chain after `deliver.py` archives the previous version into `entregas/anteriores/` (BL-074, BL-075): a dead
  `nextVideo` and the script-versions chain are re-resolved by name (`parseAssetName`, adjacent version) across
  `entregas/`, `entregas/anteriores/` and the current folder, confined to the project root with `safeResolve`. The repaired
  `nextVideo` is persisted through the store (event `review.link_repaired`); two candidates answer 409 `ambiguous` with
  the list, never a guess. New `GET /media/:rid/previous` and `previous` in the review bundle.

### Added

- General comments about the whole video (BL-080, PROTOCOL §3.1): `anchor: { "scope": "video" }`, with no time, frame,
  region, entity, source, transcript or target (rule now `time || target || scope`). **+ General comment** in the
  comments panel (desktop) and in the Comments tab of the phone sheet; pinned at the top of the list with a "Whole
  video" tag and no timeline marker; counted by Process review. Agents see `scope: "video"` in event summaries
  (`scope: null` on every other comment), `list`/`show --json`, the Markdown export and MCP (`frameback_get_review`
  lists them first); `watch --text` and `list` print `whole-video`. Carried to the next version unchanged (`identity`/
  `exact`, never `lost`). Compatibility: frameback ≤ 0.1.2 readers do not crash: `watch` streams the event without a
  time, while `list`/MCP skip the comment as unreadable (as they already do for script-only comments); upgrade to see it.
- Agent presence in the review (BL-077): the UI shows whether an agent is listening and how far it has read
  ("Agent listening · read up to your last comment", "No agent listening"), and warns when the human's comments or
  submit stay unread ("Agent hasn't read your submit") or a submit reached a listener that stopped without acting. Desktop
  and phone top bars (sentence in the ⋯ menu on phones) and the Process review dialog, for the owner and the reviewer
  link. File protocol only: `frameback watch` now rewrites its `.cursors/<name>.json` as a heartbeat every ~5 s
  (`kind`, `heartbeatAt`, `ttlMs`, `startedAt`, `stoppedAt` on exit) and the MCP `frameback_wait_for_events` keeps
  `.cursors/mcp.json`; new read-only `GET /api/reviews/:rid/presence`. Old watchers (0.1.2, `{seq}` only) degrade to
  "can't tell if it's still running" and are treated as gone once they leave human events unread for a minute.
- Thread messages distinguish questions from informative replies (BL-073): agent messages carry `asks`
  (`frameback reply --ask`, MCP `frameback_reply` `asks: true`); `frameback reply` without `--ask` is informative.
- Resumable upload into a project's `raw/` (EP-006 N7, server side): `POST /api/project/uploads`, `PUT|GET|DELETE
  /api/uploads/:id` (chunks ≤ 8 MiB with `Upload-Offset`; 409 with the real offset on a mismatch). Bytes go to a hidden
  `.part` and are hard-linked to the final name only when complete, so a file in `raw/` is never partial and an
  existing name is never overwritten (`-2`, `-3`…). Sanitised names with an extension allowlist (415), `--max-upload-gb`
  (default 8, max 50; 413), 507 below 2 GiB free, 429 above 4 sessions per principal / 16 in total, sessions survive a
  restart and expire after 24 h idle. Owner and local only; a session belongs to the principal that created it.
- `frameback adopt <dir> [--json]` (EP-006 N10): prints the plan (dry-run, writes nothing) to move an in-progress project
  into the project template: moves only (never renames, deletes or overwrites), each version with its sidecars and
  `review/<stem>/`, `review.json` path rewrites, conflicts/untouched with reasons, and a `planHash`.
- `frameback adopt <dir> --apply <planHash>` / `--undo [log]` / `--resume [log]` / `--status` (EP-006 N11, BL-053):
  runs exactly the reviewed plan (`plan_stale` otherwise, exit 3) with an fsync'ed log in `.frameback/adopt/<id>.json`
  + `<id>.journal.ndjson` (every op, its inverse, source identities, folder mtimes). Refuses with conflicts unless
  `--only-clean`, while the project or a moved review is locked, an agent cursor has a live heartbeat, a moved review
  was written in the last 120 s (`--quiet-seconds`), or an earlier adopt is unfinished. Files move by link+unlink
  (never overwrite), review folders by rename under their own lock, nothing crosses volumes. A crash at any point is
  resumable or undoable (each op's state is read back from disk); undo stops at the first conflict and restores the
  tree byte-exact (paths, sizes, mtimes, contents). Final-looking names (`final_*`) are held back unless
  `--include-final-named`. HTTP `POST /api/project/adopt/plan` (owner, local), `…/apply` and `…/undo` (local only),
  and an "Adopt template…" dialog on legacy projects.
- Script view in the review UI: the script frozen for the version under review next to the video (split 40/60 by
  default, video-only and script-only modes, draggable divider; a tab of the bottom sheet on phones), with sections,
  purpose, guidelines, decisions, folded recording/editing directions, animations and the transcript of each section.
  Click a word, section or animation to seek; the current word and section follow playback (pauses on manual scroll,
  `F` toggles following). Auto-script from the timeline when there is no sidecar; `stale` banner when the script does
  not match the video.
- Comment on the script: on a section, a text or transcript selection, an animation, a guideline, a direction or a
  decision (`anchor.target`, PROTOCOL §8.6); script comments are badged and underlined in place.
- Script version selector: earlier versions of the script (v1…vN along the review chain) and the producer's original,
  read-only (`GET /api/reviews/:rid/script-versions[/:id]`).
- Script change proposals (PROTOCOL §8.7): the agent attaches a point change `{target, before, after}` to a comment (`frameback update --propose-target/--propose-before/--propose-after`, `--proposal-file`, `--clear-proposal`; MCP `frameback_update_comment.proposal`), validated against the frozen script (`before` must match it exactly). The UI shows it in place in the script and on the card; the reviewer accepts it (`POST …/comments/:id/accept-proposal`, `human.acceptedProposal`, event `comment.proposal_accepted`). The frozen script never changes.
- Carry-over by script target: comments anchored to a script object follow it to the next version (`remap.method: "target"`, time re-derived, `text` quotes re-located or `clamped`, deleted objects flagged `target.missing`). Comments without target carry as before.
- Script sidecar support: the server freezes the script into the review and exposes `script`/`scriptStatus` in the bundle (`open --script/--no-script`, `invalid_target` 400), plus the `frameback script` command (`--check` for sidecar files) and MCP tool `frameback_get_script`. `POST /api/reviews/:rid/comments` now returns 201 (was 200).
- Docker: `Dockerfile` (multi-stage, Node 22 + ffmpeg), `docker-compose.yml` and an entrypoint that registers the videos
  in `/videos` once the server answers `/api/health`. New `FRAMEBACK_BIND` variable (default `127.0.0.1`); a warning is
  printed on stderr whenever it is not loopback.
- Optional webhook push (`FRAMEBACK_WEBHOOK_URL`, `--webhook`, `FRAMEBACK_WEBHOOK_SECRET`, `FRAMEBACK_WEBHOOK_EVENTS`):
  human feedback events (`review.submitted`, `thread.message` by default) are POSTed, HMAC-signed, as soon as they are
  written. Off by default. `reviewDir` in the payload is relative (`review/<stem>`, or prefixed with the path under
  `FRAMEBACK_WEBHOOK_ROOT`), never absolute. Redirects are not followed. `--webhook` on an already running server prints a notice.

### Changed

- Only real agent questions (`asks: true`, or `agent.status = needs_info`) show as pending on the card, count under
  *Needs info* and trigger the "unanswered agent questions" warning of Process review / Submit round (BL-073). An
  informative agent reply ("done, I cut it") no longer does. Agent messages written before `asks` existed count only
  through `needs_info`, so reviews made with 0.1.2 keep working and their informative replies stop blocking.

### Fixed

- Script pane: the word under the playhead no longer depends on whether the playhead was last reported as the start or
  the center of the frame (a clicked word was sometimes not highlighted).

### Security

- Script view security review (BL-040): `PATCH …/comments/:id` now rejects a new or changed `anchor.target` that is not
  in the frozen script (`400 invalid_target`, as on create); before, a `--share` peer could anchor an edited comment to
  a non-existent object. Attack tests for sidecar limits and paths, targets, script versions, proposals and webhook
  truncation; the `--share` notice, SECURITY.md and PROTOCOL §8 now say what a link holder can do with the script.
- Webhook hardening: configuration errors no longer echo the URL (it may carry a token); delivery is not retried on 4xx
  except 408/429; a startup warning is printed for `http://` to a non-loopback host. README: Docker warning to publish
  the port on `127.0.0.1` only.
- `frameback open --share` refuses to start (exit code 1, explanation on stderr) when `FRAMEBACK_BIND` is not loopback
  (`127.0.0.1`, `::1`, `localhost`): the key-gated share listeners cannot coexist with an unauthenticated main listener
  reachable from other machines. Unset `FRAMEBACK_BIND`, or do not use `--share` inside the container.
- README: "Verifying the signature" for the webhook (`X-Webhook-Timestamp`, `X-Webhook-Signature-V2`, `X-Request-Id`),
  with a Node example: constant-time comparison, 5-minute timestamp window, dedupe by request id.
- SECURITY.md: with `--share` and a webhook, comments written by remote reviewers are sent to the configured webhook URL.

## [0.1.2] - 2026-11-12

### Changed
- The `frameback-review` skill now requires handling **each comment as it arrives** (Monitor on `watch --json`: classify, queue or delegate to subagents, set `agent_status`) while the reviewer keeps going; **Process review** only closes the round (integrate, render the next version). `--exit-on review.submitted` is documented as a degraded, non-real-time fallback (SKILL, reference, PROTOCOL, README).
- `frameback watch` on a terminal without `--json` prints a one-line stderr notice that it is a human view and agents must use `--json`. No change when stdout is piped.
- Links point to the renamed gbo-video-method repository.
- Validation error texts (API 400 `error`, CLI and MCP messages) use zod 4 wording, e.g. `body: Invalid input: expected string, received undefined` instead of `body: Required`. The `path: message` format and what is accepted or rejected are unchanged.

### Added
- `frameback open <video> --share [tailscale]`: review from another computer over Tailscale or a private wifi/LAN. Whoever has the printed link can **review** (watch, comment, edit/delete comments and threads, submit, reopen) and nothing else.
  - The link carries a random per-process key; the first visit stores it in an HttpOnly, SameSite=Lax cookie (`Max-Age` = remaining TTL) and redirects to the URL without it. It expires after 12 h (`--share-ttl <hours>`, max 24): then other computers get 401 and a notice is printed on stderr, while localhost keeps working. The cookie is `Lax` (not `Strict`) so the link also works when opened with one click from messaging apps or email (a cross-site navigation); state-changing requests stay protected by the Origin check.
  - `--share` prints ONE recommended link (the Tailscale IP, or the LAN IP without Tailscale; no DNS needed) and lists the other addresses (MagicDNS name, `.local`) as fallbacks. The local "this Mac only" link carries no key.
  - Other computers may only call an explicit allowlist of review routes; everything else (registering a video or any path, `video-info`, `/api/share`, `/api/health`…) is 403. They never see absolute paths (`reviewDir` is left out, error messages are redacted), and their responses are `Cache-Control: no-store`.
  - Only a direct localhost client (loopback socket, loopback `Host`, no `X-Forwarded-For`/`Forwarded`) skips the key, so a local reverse proxy such as `tailscale serve` cannot bypass it.
  - Listens on 127.0.0.1 plus this machine's private addresses (RFC 1918 and 100.64.0.0/10), never `0.0.0.0`; requests arriving on any other local address are refused. An address that disappears later does not stop the server.
  - `--share` prints the Tailscale links first (marked encrypted), then the local network ones (marked "trusted networks only"); `--share tailscale` shares only over Tailscale and fails clearly when Tailscale is not running.
  - 20 failed key attempts per minute from one address answer 429.
  - Without `--share` nothing changes. If a server is already running without `--share` (or with another network mode, or an expired link), `open --share` asks you to restart it; otherwise it prints that server's links.
- Video fingerprint (size, mtime, edge hash) saved when a review is opened. If the file is overwritten under the same name, the UI shows a persistent warning, `/api/reviews/:rid/video-status` reports it, and `frameback open` refuses with a `_v(N+1)` suggestion unless `--force` (recorded as `review.video_adopted`). Optional `video.fingerprint` in `review.json`; reviews without it adopt the current file silently.
- `frameback watch` resumes where it left off: it saves a per-review cursor (`.cursors/<name>.json`, written atomically) and replays only the events after it on restart; `--cursor <name>` keeps independent cursors.

### Security
- Upgrade zod to v4 (4.6.7) to fix GHSA-mrhx-c7xc-m3w5. The remaining advisories (vitest/vite/esbuild) are development-only and do not ship in the package.

## [0.1.1] - 2026-11-09

### Changed

- Docs: install from npm (`npm install -g frameback` / `npx frameback`), badges, and links to
  [gbo-video](https://github.com/guillebecerrao/gbo-video-method), the Claude Code editing skill that integrates Frameback.
- Discarding a typed comment with Esc no longer opens a native browser dialog: press Esc twice.
- The comment filters stay on one row (they scroll sideways on narrow panels).
- The top bar shows "Round N" only after a review was reopened, so a fresh version no longer reads "Round 1".

## [0.1.0] - 2026-11-09

First release.

### Added

- Local review UI: frame-accurate player, comments anchored to a point, a range, a region of the frame or a timeline
  entity (cut, transition, B-roll, caption, word), with a frame snapshot saved per comment.
- Timeline tracks from a `<video>.timeline.json` sidecar or from an `edl.json` plus word-level transcripts.
- File-based review protocol (`review/<stem>/`, schema version 1): one file per comment, append-only event log,
  human and agent fields, threads, soft delete, stale detection.
- Live two-way status: `acknowledged`, `in_progress`, `prepared`, `applied`, `needs_info`, `declined`.
- **Process review** flow and versioned deliverables: comments carry over to the next version for verification,
  remapped to the new cut through source time (exact, clamped or "this moment was cut").
- Resolved comments collapse into a group and are muted on the timeline.
- The reviewer can reopen the latest version if an agent closed or delivered it by mistake.
- CLI: `open`, `watch`, `list`, `show`, `update`, `reply`, `review`, `carry`, `export`, `timeline`, `mcp`,
  `skill install`.
- MCP stdio server with a long-poll `frameback_wait_for_events` tool.
- Claude Code skill `frameback-review`, integration guide, scripted example agent and an end-to-end smoke test.
