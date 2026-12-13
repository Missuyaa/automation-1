# Lalisya Season 4 — Arahan Antigravity

Apply the five revised JSON files to the corresponding existing Remotion episodes by composition ID. Update the renderer and audio pipeline as described below. Keep the topics, Indonesian dialogue, character assets, and vertical format.

## Shared episode opening

Use the Season 2 story order for these and future Lalisya episodes:

1. Show the everyday event from frame zero.
2. Let the character react or ask a question about what just happened.
3. Play Lalisya's chibi segment exactly once: “Maksudnya gimana sih? Mari kita bahas!”
4. Answer the question visually and return to the activity from the opening.

In each supplied JSON, the first two scenes are the setup and the question. The third scene, with narrativeStage "investigation" and the catchphrase audio, is the insertion point for the shared intro. Reuse the appropriate gesture, facial expression, staging, and framing from S02ChibiInteractionPilot.tsx. Keep the original scene IDs where the renderer uses them. If a previous patch hardwired the intro at frame zero, remove that pre-roll and render Chibi inside the investigation scene. The Chibi performance, voice, and caption should start within that scene and stay in sync. Avoid an extra title bumper between the question and Lalisya’s reply.

Confirm that the existing S02 recording resolves at assets/audio/voiceover/s02e02/s02e02-catchphrase.wav. Use one copy of the recording for the season. Trigger the first explanation after “bahas!” finishes. Mix any transition sound below the spoken line.

## Scene and audio changes by episode

| Episode | Setup before Chibi | Visual and sound checks |
| --- | --- | --- |
| S04E01 | Bimo lifts the open bag. The notebook slips. Lalisya warns, “Bim, bukumu!” Bimo catches it and pulls the zipper. Lalisya asks why the teeth come together. | Re-record s04e01-s1.wav with Lalisya’s voice. Bimo is the one holding the bag and catching the book. Sync the notebook slide and zipper pull to actual movement. In the ending, Bimo lifts the closed bag and the notebook stays put. |
| S04E02 | Rara begins writing her name. After the first strokes are visible, Lalisya says, “Eh, tintanya keluar dari mana? Ujungnya kecil banget.” Rara lifts the pen, “Coba lihat ujungnya.” | Re-record s04e02-s1.wav with the revised line. Keep the same notebook, blue ink, and pen throughout. Use the dedicated writing shot below. |
| S04E03 | Show the receipt feed from the printer before Bimo reacts. Lalisya looks at the printed text and asks where it came from. | Time a short printer-feed sound to paper movement. In the demonstration, show this thermal printer forming a character on the moving paper. Finish on Bimo looking at the printed result. |
| S04E04 | Dito extends the tape to check the desk. Lalisya notices the strip extending without support along its middle. Dito angles it toward her before the intro. | Keep the crosswise curve readable at phone size. Time a light metallic slide to extension. Return to the desk for the measurement after the explanation. |
| S04E05 | Rara peels a sticker and sticks it on her notebook. Lalisya asks about the easy peel and the sticky result. | Show the peel and the press as separate actions. Time the peel sound to separation and the soft tap to contact. End on the marked notebook so Rara’s line has a visible payoff. |

## S04E02 — Rebuild the writing shot

- Start with a brief side view of Rara seated at the desk. Make the shoulder, relaxed elbow, and supported forearm readable. Cut over the writing-side shoulder to a tighter, oblique view of the notebook. The forearm enters through the frame edge from the same side established in the wider shot.
- Build a dedicated writing-hand pose in the existing Chibi style. Use a visible cuff and a natural wrist. The thumb and index finger hold the barrel and the middle finger supports it. Keep the tip clear of the fingers. Use subtle finger and wrist motion, with the pen moving with the grip.
- Draw “Ra” stroke by stroke. Drive the tip and ink from the same path while the tip touches the paper. Pause the line and the pen scratch as soon as the tip lifts. Keep previous strokes visible as Rara repositions or raises the pen.
- On “Coba lihat ujungnya”, follow the pen Rara is already holding. Keep the grip and pen orientation continuous into the inspection shot. In the enlarged explanation, show the tiny ball seated in the tip; it rolls against the paper and carries ink to the writing point.
- Return to the same close-up with “Ra” already on the notebook. Rara adds “ra”, lifts the pen, and says, “Nah, sekarang baru lengkap.” Hold long enough for “Rara” to be read.

## Voiceover, captions, and review

E01's first line changes speaker, and E02's first line has new wording. Their first-scene caption times are provisional and the speech envelopes for those two scenes are empty. Replace those two recordings with the final takes and regenerate the corresponding cue timing and envelopes. Subsequent scene captions have been rebased to the revised timeline. Check them against actual playback and retime any cut if audio duration changes.

Reuse verified sound assets under public/assets/audio/sfx. Add the suggested synchronized sounds through the project's existing SFX mechanism after confirming the available keys. Keep voiceover clear.

Preview all five episodes from the first frame through the explanation. Confirm that the viewer sees the event, hears the question, and then hears the complete catchphrase exactly once. For E02, scrub the first pen contact, each lift, the tip inspection, and the finished name at phone size. Verify the forearm and wrist remain connected, the grip stays on the pen, and each new stroke appears at the point of contact.
