# BILLIONSLIGHT × CHANG RCBO — โฆษณา 60 วินาที (แนวตั้ง 1080×1920, 30 fps)

ภาพทั้งหมดสร้างด้วยโค้ด 3D (three.js) ในสไตล์ Tilt-Shift Miniature ของ Lemo-Opuscar ข้อความไทยเป็น HTML ซ้อนบนภาพ

**เสียงประจำลุงช่าง BILLIONSLIGHT:** MrChoke (`CezSCDmxjuztI0fhYJbT`, eleven_v4) อนุมัติ 12 ธ.ค. 2026 — รายละเอียดใน `brand/voice/voice-profile.md`, ไฟล์อ้างอิงใน `brand/voice/reference/`, ขั้นตอนทำวิดีโอใน `CLAUDE.md` และสกิล `/product-video` (`.claude/skills/product-video/`). ผลคัดเลือกเสียงทั้งหมดอยู่ใน `voice_casting/`

## ไฟล์ผลงาน (โฟลเดอร์ `out/`)
| ไฟล์ | คืออะไร |
|---|---|
| `final_billionslight_chang_rcbo_60s.mp4` | หนังเต็ม 60 วินาที (H.264 + AAC) — เวอร์ชันสินค้า 3D (ย่อจากมาสเตอร์ 4K) |
| `master_4k/` | มาสเตอร์ 2160×3840 ของหนังเต็มและเดโม |
| `preview_vector_3d_10s.mp4`, `product_*_preview.png` | เดโมสินค้า 3D 10 วินาที และภาพนิ่ง 4K (Phase 4b) |
| `preview_10s.mp4` | คลิปตัวอย่าง 10 วินาที (Phase 4, ยังไม่มีเสียงพากย์) |
| `storyboard.png`, `storyboard_frames/` | สตอรีบอร์ด 10 ภาพ (Phase 3) |
| `character_reference.png`, `character_poses.png` | แบบตัวละครลุงช่าง BILLIONSLIGHT |
| `thai_voiceover.wav` | เสียงพากย์ไทยล้วน (ElevenLabs) วางตามเวลาในหนัง |
| `subtitles_th.srt` | ซับไตเติลไทย ตรงกับเวลาเสียงพากย์ |

## โครงสร้างซอร์ส (`src/`)
| ไฟล์ | แก้อะไรได้ |
|---|---|
| `story.js` | **บทและฉากทั้ง 10**: ข้อความซับไตเติล (`SUBS`), ข้อความเตือน (`DISCLAIMER`), มุมกล้อง, ป้าย/การ์ดบนจอ, จังหวะเวลา |
| `film.js` | ระบบเรนเดอร์, สี/แสง, สไตล์ตัวอักษรของการ์ดและซับไตเติล (CSS) |
| `world.js` | บ้านจิ๋ว ห้องต่าง ๆ และเครื่องใช้ไฟฟ้า |
| `mascot.js` | ลุงช่าง BILLIONSLIGHT (สี ท่าทาง มือ) |
| `breaker3d.js` | **โมเดล 3D ของสินค้า** RCBO BRO-16/20/32 (`makeRCBO`) และ BCH-115 (`makeBCH`): ตัวเรือน ฉลากเวกเตอร์ โลโก้ คันโยก ปุ่ม TEST สกรู ขั้วต่อ แยกชิ้นทั้งหมด |
| `story_demo.js` | เดโม 10 วินาที (`?mode=demo`, ภาพนิ่ง `&still=front|tq|macro`) |
| `products.js` + `assets/products/` | รูปถ่ายสินค้าที่ปรับตรงแล้ว (ใช้เป็นแบบวัดขนาด; เวอร์ชันเก่าที่ใช้รูปเป็นหน้า) |
| `audio/score.py` | ดนตรีและเสียงประกอบ (สังเคราะห์ด้วยโค้ดทั้งหมด) |
| `audio/build_vo.py` | วางเสียงพากย์ลงเวลา → `out/thai_voiceover.wav` และ `src/voice_timing.js` (เวลาซับ + ขยับปาก) |
| `voice/` | ไฟล์เสียง ElevenLabs ต้นฉบับ (เสียงประจำลุงช่าง MrChoke, โมเดล eleven_v4 — ดู `brand/voice/voice-profile.md`; ไฟล์เสียงเก่า Mr.Phonradej ยังเก็บไว้แต่ไม่ได้ใช้) |
| `tools/make_srt.mjs` | สร้าง `subtitles_th.srt` จาก `story.js` |

## วิธีเรนเดอร์ใหม่ (ต้องมี Node 20+, Python 3.11+, FFmpeg 7+ และ Lemo-Opuscar)
ตั้งตัวแปร `LIB` เป็นโฟลเดอร์ที่ clone `lemomo-ai/lemo-opuscar` ไว้ (ติดตั้งด้วย `sh plugin/skills/lemo-opuscar/scripts/setup.sh deps music`)

1. ดูภาพนิ่ง ณ วินาทีที่ต้องการ (เร็ว ใช้ตรวจงาน):
   `node $LIB/core/render/still.mjs src 18 24 --size 1080x1920 --out check`
2. ถ้าเปลี่ยนเสียงพากย์: แก้ `LINES` ใน `src/audio/build_vo.py` แล้วรัน
   `python src/audio/build_vo.py <ffmpeg> "$(node -e "import('./src/story.js').then(m=>console.log(JSON.stringify(m.SUBS.map(s=>s.text))))")"`
3. สร้างเสียงรวม (ดนตรีลดเสียงลงใต้เสียงพากย์อัตโนมัติ):
   `python src/audio/score.py $LIB mix.wav 0 60 out/thai_voiceover.wav`
4. เรนเดอร์ภาพ มาสเตอร์ 4K (CPU ~3 ชั่วโมง; ทำทีละ 10 วินาทีด้วย `from`/`dur` แล้วต่อกัน) แล้วย่อเป็น 1080×1920:
   `node $LIB/core/render/video.mjs src --fps 30 --workers 3 --size 2160x3840 --q 'ssaa=1&from=0&dur=10' --out c0.mp4`
   ตรวจสินค้าเดี่ยว: `--q 'look=BCH&yaw=0.7'` (หรือ `look=BRO-32`)
5. รวมภาพ+เสียง (ปรับความดังเป็น −14 LUFS):
   `LEMO_COLOR=bt709 sh $LIB/core/render/mux.sh out/picture.mp4 mix.wav out/final_billionslight_chang_rcbo_60s.mp4 30 0`
6. ซับไตเติล: `node src/tools/make_srt.mjs out/subtitles_th.srt`

คลิปบางช่วง: เพิ่ม `--q 'from=14.6&dur=10&ssaa=2'` ในขั้นที่ 4

## ข้อกำหนดที่ต้องรักษาไว้เมื่อแก้ไข
- ห้ามแก้ไข/วาดใหม่โลโก้ CHANG และ BILLIONSLIGHT (ใช้ไฟล์ทางการใน `src/assets/logos/`)
- เสื้อลุงช่างมีเฉพาะโลโก้ BILLIONSLIGHT — ห้ามใส่โลโก้ CHANG
- ห้ามแสดงคนแตะเครื่องใช้ไฟฟ้าที่มีไฟรั่ว; ห้ามอ้างว่า RCBO กันไฟดูดได้ทุกกรณีหรือใช้แทนสายดินได้
- ข้อมูลสินค้าต้องมาจากรูปถ่ายสินค้าจริงเท่านั้น (ดู `CREDITS.md`)
