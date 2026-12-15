# BILLIONSLIGHT (แสงพันล้าน) — Master Workflow

Product videos for BILLIONSLIGHT, a distributor of CHANG electrical products.

## Client and working rules
- The client is not a programmer. Always reply in Thai, explain plainly, and ask before:
  - spending ElevenLabs credits;
  - making system-level changes;
  - pushing to GitHub.
- The first project is the 60 s vertical CHANG RCBO ad (this folder). The step-by-step workflow is the `/product-video` skill (`.claude/skills/product-video/SKILL.md`).

## Mascot voice — ALWAYS reuse the approved profile
- The voice of ลุงช่าง BILLIONSLIGHT is fixed in **`brand/voice/voice-profile.md`**: MrChoke, Voice ID `CezSCDmxjuztI0fhYJbT`, model `eleven_v4`, approved 2026-12-12.
- Read that file before any narration work, and use exactly that voice and model.
- Never substitute another voice, never pick a younger voice, and never redesign, clone or regenerate the mascot's voice identity without the client's new written approval. If the voice is unavailable, stop and ask.
- Approved reference audio is in `brand/voice/reference/`. Compare new takes against it.

## Mascot design
- ลุงช่าง is an elderly bald Thai electrician with white eyebrows, a white moustache, round glasses and a blue work uniform. The 3D model is in `src/mascot.js`. Keep this approved design.
- Never put the CHANG logo on his uniform.

## Product and claim rules
- Use the official CHANG and BILLIONSLIGHT logos unmodified, and keep product details exactly as on the real product.
- Never invent specifications or certification claims.
- Never claim that an RCBO prevents every shock or replaces earthing, and never show anyone touching an energised appliance.
- Use only fonts, music and voices that are licensed for commercial use, and record them in `CREDITS.md`.

## Delivery spec
- 1080×1920, 30 fps, H.264, loudness −14 LUFS.
- Keep a 4K (2160×3840) master when possible.
- Render a 10-second preview for approval before rendering the full video.
