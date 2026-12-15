# EP01 — รู้จักประเภทสายไฟในบ้าน

| ขั้นตอน | สถานะ |
|---|---|
| ค้นข้อมูล (`research.md`) | รอบแรกเสร็จ — มีข้อติดธง |
| สคริปต์ (`script-th.md`) | v1 อนุมัติแล้ว 2026-12-15 |
| สตอรีบอร์ด (`storyboard.md`) | v1 ใช้งาน (ทดสอบช็อต 1–2) |
| ทดสอบภาพ 480p 8 วิ (`preview/EP01_visual_test_480p.mp4`) | อนุมัติแล้ว |
| เสียงบรรยาย (`audio/`) | สร้างแล้ว MrChoke 6 ท่อน (289 เครดิต, flow `1JnXaL6XcpGOgVPx3asz`) · วางจังหวะใน `audio/timeline.json` |
| พรีวิวเต็มตอน 480p (`preview/EP01_preview_480p.mp4`) | อนุมัติแล้ว 2026-12-15 |
| ฉบับจริง 1080p (`final/EP01_final_1080p.mp4`) | 1080×1920 30fps −14 LUFS · เรนเดอร์ด้วย `--size 1080x1920 --q 'ssaa=1&final=1'` (ซ่อนป้าย PREVIEW) |

โฟลเดอร์: `assets/` ของเฉพาะตอน · `audio/` เสียงบรรยายและมิกซ์ · `source/` ซอร์สโปรเจกต์ที่ใช้เรนเดอร์ · `preview/` 480p · `final/` 1080p · `subtitles.srt` ซับไทย

เสียง: `python library/audio/voice_track.py audio/timeline.json audio/voice.wav source/narration.js` → `python library/audio/music_bed.py <lemo> audio/mix_raw.wav 44.9 audio/voice.wav audio/cues.json` → `sh <lemo>/core/render/mux.sh pic.mp4 audio/mix_raw.wav out.mp4 30 0`

ซอร์ส: `source/main.js` เรนเดอร์ด้วย Lemo-Opuscar จากรากโปรเจกต์ เช่น
`node <lemo>/core/render/video.mjs <repo> --fps 30 --workers 3 --size 480x854 --q 'ssaa=2&src=projects/wire-series/season-01/EP01/source/main.js' --out ...`
