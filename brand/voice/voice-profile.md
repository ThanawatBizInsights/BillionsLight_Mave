# Official voice — ลุงช่าง BILLIONSLIGHT

**Status: APPROVED by the client on 2026-12-12.** This is the only voice for the mascot ลุงช่าง BILLIONSLIGHT.
Never replace it with another voice and never regenerate the mascot's voice identity (no Voice Design, no cloning) without new written approval from the client.
If this voice ever becomes unavailable, stop and ask the client. Do not substitute another voice yourself.

| Field | Value |
|---|---|
| Official voice name | MrChoke (ElevenLabs library voice; it appears in the workspace as "MrChoke - Chill") |
| ElevenLabs Voice ID | `CezSCDmxjuztI0fhYJbT` |
| Model ID | `eleven_v4` |
| Takes per line | 1 (`generations_count: 1`) |
| Stability / Similarity / Style | The voice's own defaults. The ElevenLabs MCP speech tool used here does not expose these settings, and none were changed. Keep the defaults so every line matches the approved reference. |
| Speaking speed | Native speed (1.0). Placement may speed a line up by at most 1.12× to fit a scene (`src/audio/build_vo.py`). The approved film used 1.00–1.10×. Long pauses inside a line may be shortened, never below 0.24 s. |
| Language / accent | Thai, natural Central Thai |
| Delivery direction | Inline audio tags at the start of a phrase: `[warmly]` for explanations, `[excited]` for hooks and the closing line, `[curious]` for questions. No other tags. |
| ElevenLabs workspace | Creator plan (paid), as of 2026-12-12 |
| Casting flow | ElevenLabs flow `jNdXMSP0Z3fJNCyDFDAM` ("ลุงช่าง BILLIONSLIGHT – Voice casting") |

## Character brief this voice serves
A friendly Thai electrician uncle, about 60, who enjoys explaining electrical products to neighbours and younger people. The character is elderly and bald, with white eyebrows, a white moustache and round glasses.
He sounds warm, knowledgeable, trustworthy and cheerful, never like a news announcer, an influencer or a comedy voice.

## Pronunciation notes
- Write the brand in Thai so it is read naturally: write **ช้าง** (not "CHANG") and **แสงพันล้าน** in spoken lines. On-screen text keeps the official "CHANG" spelling.
- Product codes are fine in Latin letters: **RCBO** is read as letters (อาร์-ซี-บี-โอ).
- Write numbers as digits followed by the unit in Thai: "16 แอมป์", "20 แอมป์", "32 แอมป์", "30 มิลลิแอมป์".
- End lines with ครับ / นะครับ in the uncle's polite and friendly register.
- Check every new technical term in the first take (for example เบรกเกอร์, ลัดวงจร, ไฟรั่ว, ไฟดูด). If one is misread, rewrite the Thai spelling and do not change the voice.

## Commercial use
- Library voices may be used commercially under a paid ElevenLabs plan, according to ElevenLabs' terms. The client's workspace is on the Creator plan.
- Library voices can be removed by their owners. Before each new campaign, confirm the voice is still in the workspace (`creative_list_voices`, search "MrChoke", language th).
- Before a large paid media buy, open the voice's page on elevenlabs.io and confirm it carries no extra restrictions.
- Keep the plan active while publishing content made with this voice.

## Approved audio references (`brand/voice/reference/`)
- `MrChoke_auditions_A-B-C-D.mp3`: the four casting scripts (introduction, explanation, warning, closing), back to back.
- `3_MrChoke_Audition_A.mp3` … `_D.mp3`: the same four scripts as separate files.
- `film_lines/01…10_<generation id>.mp3`: the ten approved narration lines of the CHANG RCBO 60 s film. The prompts are in `src/voice/gens.json`.
- Casting notes and the other candidates: `voice_casting/CASTING_NOTES.md`.

## How to generate new lines (every project)
1. Call `creative_generate_speech` with `voice_id: CezSCDmxjuztI0fhYJbT`, `model_id: eleven_v4`, `generations_count: 1`, one call per scene line, all on one flow.
2. Before generating, tell the client the credit estimate (`estimate_only: true`) and get their approval.
3. Read word timings from `creative_get_flow_run_status` → `media[].words`. Store them in `src/voice/gens.json` and place the lines with `src/audio/build_vo.py`. It produces subtitle cue times and the lip-sync syllables.
4. Compare the first take with the reference files. If the voice sounds different (younger, another accent), stop and tell the client.
