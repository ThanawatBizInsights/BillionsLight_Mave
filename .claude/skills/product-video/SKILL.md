---
name: product-video
description: Make or revise a BILLIONSLIGHT product video with the mascot ลุงช่าง BILLIONSLIGHT. Covers script, the approved mascot voice (ElevenLabs), 3D product shots, subtitles, preview and the final render. Use for any new BILLIONSLIGHT/CHANG product video or narration change.
---

# /product-video — BILLIONSLIGHT product video workflow

Talk to the client in Thai, and ask before spending credits or pushing.

## 0. Voice (fixed, never re-cast)
1. Read `brand/voice/voice-profile.md` first. The mascot voice is **MrChoke `CezSCDmxjuztI0fhYJbT`** with model **`eleven_v4`**, `generations_count: 1`, and the voice's default settings.
2. Do not search for, design, clone or substitute another voice. Do not "improve" the voice by choosing a younger or different one.
   - If the client asks for a new voice, that is a new casting round: auditions, then client approval, then update `voice-profile.md`.
   - If the voice is missing from the workspace, stop and ask the client.
3. Follow the profile's pronunciation notes: write ช้าง, แสงพันล้าน and numbers + แอมป์ in Thai; use only the `[warmly]`, `[excited]` and `[curious]` tags.

## 1. Script and storyboard
- Write one line per scene, in Thai, in the uncle's friendly register, following the claim rules in `CLAUDE.md`.
- Get the client's approval on the script and storyboard before generating audio.

## 2. Narration
1. Run `creative_generate_speech` with `estimate_only: true` for every line. Tell the client the total credit cost and get their approval.
2. Generate each scene line separately on one flow. Read the word timings from `creative_get_flow_run_status` → `media[].words`.
3. Save the mp3s to `src/voice/<generation id>.mp3`, and add `{id, prompt, duration_secs, words, voice_id, model_id}` entries to `src/voice/gens.json`.
4. Put the line ids and scene start times in `LINES` in `src/audio/build_vo.py`, then run:
   `python src/audio/build_vo.py <ffmpeg> "$(node -e "import('./src/story.js').then(m=>console.log(JSON.stringify(m.SUBS.map(s=>s.text))))")"`
   - This writes `out/thai_voiceover.wav` and `src/voice_timing.js`, which hold the subtitle cue times and the syllables that drive the mascot's mouth.
   - A line that is too long for its scene first has its pauses shortened, then is sped up by at most 1.12×.
   - If a line still does not fit, move the scene times in `src/story.js`. Do not cut words.
5. Mix: `python src/audio/score.py <lemo-opuscar> mix.wav 0 60 out/thai_voiceover.wav`. The music is ducked under the voice.
6. Subtitles: `node src/tools/make_srt.mjs out/subtitles_th.srt`.

## 3. Preview, then full render
1. Render a 10-second preview of the part with the most mascot dialogue (1080×1920). Mux it with `core/render/mux.sh` (LEMO_COLOR=bt709, fps 30, grain 0) and send it to the client.
2. Only after approval, render the full film in 10 s chunks at 2160×3840, concatenate them, and downscale to 1080×1920 with Lanczos. Mux both versions to −14 LUFS.
3. Check the result: ffprobe (resolution, 30 fps, duration), loudness, and sample frames with subtitles and lip sync. Then deliver `out/final_*.mp4` and `out/master_4k/`.

## Never
- Change the approved mascot design, the official logos or the product details.
- Put the CHANG logo on the uncle's uniform.
- Use a voice other than the one in `brand/voice/voice-profile.md`.
