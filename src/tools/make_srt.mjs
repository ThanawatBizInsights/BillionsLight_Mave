// Writes subtitles_th.srt from the SUBS cues in story.js (the same text the film burns in).
// Usage: node src/tools/make_srt.mjs <out.srt> [from_s] [dur_s]   (from/dur cut a slice, e.g. the 10 s preview)
import fs from 'fs';
import { SUBS } from '../story.js';
const [out, from = 0, dur = 1e9] = [process.argv[2], +(process.argv[3] || 0), +(process.argv[4] || 1e9)];
const ts = s => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
const cues = SUBS.filter(s => s.t0 >= from - 0.05 && s.t0 < from + dur).map(s => [Math.max(0, s.t0 - from), Math.min(dur, s.t1 - from), s.text]);
fs.writeFileSync(out, cues.map(([a, b, x], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${x}\n`).join('\n'));
console.log(out, cues.length, 'cues');
