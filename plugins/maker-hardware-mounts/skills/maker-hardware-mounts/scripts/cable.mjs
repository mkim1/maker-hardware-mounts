// Draws a cable or a fixed lead as one part: its plugs and every wire, lying where it ends up in the design.
// Used by get.mjs. Reads only files in the folder and the places file that it is given.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const add = (a, b, s = 1) => a.map((v, i) => v + s * b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(...a);
const unit = (a) => a.map((v) => v / (len(a) || 1));
const turn = (v, k, t) => add(add(v.map((c) => c * Math.cos(t)), cross(k, v), Math.sin(t)), k, dot(k, v) * (1 - Math.cos(t)));
const num = (s) => s.split(',').map((v) => Number(v.trim().replace(/\s*mm$/, '')));
const n3 = (v) => Number(v.toFixed(3)) + 0;

// --- where things are ------------------------------------------------------------------------------------------------
function readPlaces(file) {
  const out = {};
  const vec = '\\[([^\\]]+)\\]';
  const line = new RegExp(`^main\\.asm#(\\S+) .*: origin ${vec} mm, x ${vec}, y ${vec}, z ${vec}`);
  for (const l of readFileSync(file, 'utf8').split('\n')) {
    const m = l.match(line);
    if (m) out[m[1]] = { o: num(m[2]), x: num(m[3]), y: num(m[4]), z: num(m[5]) };
  }
  return out;
}
const outward = (f, p) => add(add(add(f.o, f.x, p[0]), f.y, p[1]), f.z, p[2]);
const along = (f, d) => add(add(f.x.map((c) => c * d[0]), f.y, d[1]), f.z, d[2]);
const inward = (f, p) => { const q = sub(p, f.o); return [dot(q, f.x), dot(q, f.y), dot(q, f.z)]; };

// The part file behind a name such as radio, joystick.board or screws[1].
function fileOf(dir, body, stop) {
  let asm = 'main.asm';
  const names = body.replace(/\[\d+\]/g, '').split('.');
  for (const [i, n] of names.entries()) {
    const path = join(dir, `${asm}.txt`);
    const m = existsSync(path) && readFileSync(path, 'utf8').match(new RegExp(`^\\s*use ${n} = (part|assembly)\\("([a-z0-9_]+\\.(?:part|asm))"`, 'mi'));
    if (!m) stop(`${asm}.txt has no "use ${n} = ...".`);
    if (m[1] === 'part') { if (i < names.length - 1) stop(`"${body}": ${n} is a part, not an assembly.`); return join(dir, `${m[2]}.txt`); }
    asm = m[2];
  }
  return stop(`"${body}" is an assembly. Name the part inside it, as in ${body}.board`);
}

const DIRS = { '+x': [1, 0, 0], '-x': [-1, 0, 0], '+y': [0, 1, 0], '-y': [0, -1, 0], '+z': [0, 0, 1], '-z': [0, 0, -1] };
// An end is BODY.FRAME, or BODY@x,y,z,+y: a point in the part's own axes and the side where the wire leaves.
function endOf(text, dir, places, stop) {
  const at = String(text).split('@');
  const frame = at.length === 1 ? text.slice(text.lastIndexOf('.') + 1) : null;
  if (at.length === 1 && (places[text] || places[`${text}.unit`] || !text.includes('.'))) stop(`"${text}" is a whole part. Name the socket, as in ${text}.socket_1. For a lead that is fixed to it, name the spot where the wires leave, in the part's own axes, and the side: ${text}@x,y,z,+y`);
  let body = at.length === 1 ? text.slice(0, text.lastIndexOf('.')) : at[0];
  if (!places[body] && places[`${body}.unit`]) body += '.unit';           // already in a sub-assembly with its lead
  const p = places[body];
  if (!p) stop(`The places file has no "${body}". It has: ${Object.keys(places).filter((k) => !/\[/.test(k)).join(', ')}`);
  let o; let z; let x;
  if (frame) {
    const file = fileOf(dir, body, stop);
    const m = readFileSync(file, 'utf8').match(new RegExp(`frame ${frame} = place\\(origin: \\[([^\\]]+)\\], z: \\[([^\\]]+)\\], x: \\[([^\\]]+)\\]\\)`));
    if (!m) stop(`${body} has no frame "${frame}" written in plain numbers. Give the point instead: ${body}@x,y,z,+y`);
    [o, z, x] = m.slice(1).map(num);
  } else {
    const q = at[1].split(',');
    o = num(q.slice(0, 3).join(',')); z = DIRS[q[3]?.trim()];
    if (!z || o.length !== 3 || o.some(Number.isNaN)) stop(`Write the point as ${body}@x,y,z,+y: a place in the part's own axes and the side where the wires leave.`);
    x = z[0] ? [0, 1, 0] : [1, 0, 0];
  }
  const Z = unit(along(p, z)); const X = unit(along(p, x));
  return { body, frame, name: text, part: p, o: outward(p, o), z: Z, x: X, y: cross(Z, X) };
}

// --- the way it takes ------------------------------------------------------------------------------------------------
// "x,y,z" is a point. "post:x,y,z,r" goes around an upright round post: its middle, the height where the cable arrives, and the
// radius of the post. A fifth value sets the whole turns (negative for clockwise), or is cw. Without a number, `turns` is used.
function wayPoints(text, from, to, width, turns, loose, stop) {
  const items = String(text === true ? '' : text ?? '').split(/[\s;]+/).filter(Boolean).map((t) => {
    const post = t.startsWith('post:'); const w = (post ? t.slice(5) : t).split(','); const cw = post && w[4] === 'cw'; const v = w.slice(0, cw ? 4 : 5).map(Number);
    if (v.some(Number.isNaN) || v.length < 3 || (post ? v.length < 4 : v.length > 3)) stop(`"${t}" is not a point. Write --via="x,y,z x,y,z post:x,y,z,radius", in mm.`);
    return { post, v, cw, auto: post && v.length < 5 };
  });
  const out = []; const wound = [];
  items.forEach((it, i) => {
    if (!it.post) { out.push(it.v); return; }
    const [cx, cy, z, r0] = it.v; const t = it.auto ? (it.cw ? -1 : 1) * turns : it.v[4]; const s = it.cw || t < 0 ? -1 : 1; const r = r0 + width / 2 + 0.4 + (it.auto ? loose : 0);
    const before = out.at(-1) ?? from; const after = items[i + 1]?.v ?? to;
    const touch = (p, sign) => { const d = Math.hypot(p[0] - cx, p[1] - cy); return Math.atan2(p[1] - cy, p[0] - cx) + sign * (d > r ? Math.acos(r / d) : 0); };
    const a = touch(before, s); let sweep = s * (touch(after, -s) - a);
    sweep = ((sweep % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) + 2 * Math.PI * Math.floor(Math.abs(t));
    const n = Math.max(2, Math.ceil(sweep / 0.55)); const rise = (width + 0.9) * Math.sign((after[2] - z) || 1);
    for (let k = 0; k <= n; k++) { const q = a + (s * sweep * k) / n; out.push([cx + r * Math.cos(q), cy + r * Math.sin(q), z + (rise * sweep * k) / n / (2 * Math.PI)]); }
    wound.push({ r, turns: sweep / 2 / Math.PI, height: Math.abs((rise * sweep) / 2 / Math.PI) + width, auto: it.auto });
  });
  return { points: out, wound };
}

// A smooth curve through the points, in even steps, that leaves both ends straight.
function smooth(P, za, zb, step) {
  const pts = P.filter((p, i) => !i || len(sub(p, P[i - 1])) > 0.05); const e = pts.length - 1;
  const gap = pts.slice(1).map((p, i) => len(sub(p, pts[i])));
  const tan = pts.map((p, i) => {
    if (!i) return za; if (i === e) return zb.map((v) => -v);
    const [g, h] = [gap[i - 1], gap[i]]; const u = sub(p, pts[i - 1]).map((v) => v / g); const w = sub(pts[i + 1], p).map((v) => v / h);
    return unit(add(u.map((v) => v * h), w, g));                     // leans to the shorter side
  });
  let fine = [pts[0]];
  for (let i = 0; i < e; i++) {
    const turnBy = Math.acos(Math.min(1, Math.max(-1, dot(tan[i], tan[i + 1])))); const m = gap[i] * (1 + 0.25 * turnBy); const n = Math.max(4, Math.ceil(gap[i] / 0.25));
    for (let k = 1; k <= n; k++) {
      const t = k / n; const [a, b, c, d] = [2 * t ** 3 - 3 * t * t + 1, t ** 3 - 2 * t * t + t, 3 * t * t - 2 * t ** 3, t ** 3 - t * t];
      fine.push(pts[i].map((v, j) => a * v + b * m * tan[i][j] + c * pts[i + 1][j] + d * m * tan[i + 1][j]));
    }
  }
  for (let k = 0; k < 40; k++) fine = fine.map((p, i) => (i < 4 || i > fine.length - 5 ? p : p.map((v, j) => 0.5 * v + 0.25 * (fine[i - 1][j] + fine[i + 1][j]))));
  const at = [0]; for (let i = 1; i < fine.length; i++) at.push(at[i - 1] + len(sub(fine[i], fine[i - 1])));
  const total = at.at(-1); const n = Math.max(4, Math.round(total / step)); const out = []; let j = 0;
  for (let k = 0; k <= n; k++) {
    const s = (total * k) / n; while (j < at.length - 2 && at[j + 1] < s) j++;
    const f = (s - at[j]) / (at[j + 1] - at[j] || 1); out.push(add(fine[j], sub(fine[j + 1], fine[j]), f));
  }
  return { points: out, total };
}

// One curve for each wire, side by side along the way or twisted around each other.
function strands(C, total, A, B, n, d, pitch, twisted) {
  const T = C.map((_, i) => unit(sub(C[Math.min(i + 1, C.length - 1)], C[Math.max(i - 1, 0)])));
  T[0] = A.z; T[C.length - 1] = B.z.map((v) => -v);
  const X = [A.x];
  for (let i = 1; i < C.length; i++) {
    const k = cross(T[i - 1], T[i]); const s = len(k);
    let x = s > 1e-6 ? turn(X[i - 1], unit(k), Math.atan2(s, dot(T[i - 1], T[i]))) : X[i - 1];
    x = unit(sub(x, T[i].map((v) => v * dot(x, T[i])))); X.push(x);
  }
  const e = T.length - 1;
  let miss = Math.atan2(dot(cross(X[e], B.x), T[e]), dot(X[e], B.x));
  miss -= Math.PI * Math.round(miss / Math.PI);                       // a plug can sit either way round: take the shorter turn
  if (twisted) miss += Math.PI * 2 * Math.max(1, Math.round(total / Math.max(12, total / 14)));
  const tight = d * (n > 1 ? 1.12 : 0);
  return Array.from({ length: n }, (_, w) => C.map((c, i) => {
    const s = (total * i) / e; const f = i / e; const ends = Math.max(0, 1 - Math.min(s, total - s) / Math.min(7, total / 4));
    const p = tight + (Math.max(pitch, tight) - tight) * ends * ends * (3 - 2 * ends);
    const g = Math.min(1, Math.max(0, (s - 3) / Math.max(1, total - 6)));
    const x = turn(X[i], T[i], miss * (twisted ? g : f * f * (3 - 2 * f)));
    return add(c, x, (w - (n - 1) / 2) * p);
  }));
}

function sharpest(C) {
  let r = Infinity; let at = null; const k = 3;
  for (let i = k; i < C.length - k; i++) {
    const [a, b, c] = [C[i - k], C[i], C[i + k]]; const u = sub(b, a); const v = sub(c, b); const w = sub(c, a);
    const s = 2 * len(cross(u, v)); const q = s > 1e-9 ? (len(u) * len(v) * len(w)) / s : Infinity;
    if (q < r) [r, at] = [q, b];
  }
  return { r, at };
}
function meets(C, total, width) {
  const step = total / (C.length - 1); const skip = Math.ceil((3 * width + 4) / step); let best = Infinity; let at = null;
  for (let i = 0; i < C.length; i++) for (let j = i + skip; j < C.length; j++) { const d = len(sub(C[i], C[j])); if (d < best) [best, at] = [d, C[i]]; }
  return { best, at };
}

// --- the part file ---------------------------------------------------------------------------------------------------
export function drawCable({ l, W, dir, ends, name, flags, title, designation, stop }) {
  if (!flags.places) stop('Save the places of the parts first, with the command of 3D Builds: ... project --places > places.txt   Then add --places=places.txt');
  const file = String(flags.places);
  if (!existsSync(file)) stop(`There is no file ${file}.`);
  const places = readPlaces(file);
  if (!Object.keys(places).length) stop(`${file} holds no places. It has to be the output of the 3D Builds command with --places.`);
  if (flags.axes) {                                                    // work in the axes of one part, such as a tray that stands at a slant
    const a = places[flags.axes]; if (!a) stop(`The places file has no "${flags.axes}".`);
    for (const k of Object.keys(places)) { const q = places[k]; const d = (v) => [dot(v, a.x), dot(v, a.y), dot(v, a.z)]; places[k] = { o: d(sub(q.o, a.o)), x: d(q.x), y: d(q.y), z: d(q.z) }; }
  }
  const kinds = l.ends.flatMap((e) => (e.endsWith(' twice') ? [e.slice(0, -6), e.slice(0, -6)] : [e]));
  if (ends.length !== kinds.length) stop(`${l.id} has ${kinds.length} ends (${kinds.join(', ')}). Name one place in the design for each, in that order.`);
  const E = ends.map((t) => endOf(t, dir, places, stop));
  const lead = !W.plugs[kinds[0]] && !E[0].frame;                      // the first end is fixed to a part
  // The part's own axes: those of the socket at its first end, or of the part that the lead is fixed to.
  const home = lead ? E[0].part : { o: E[0].o, x: E[0].x, y: E[0].y, z: E[0].z };
  const colors = l.colors ?? [String(l.sheath ?? 'black').split(' ')[0]];
  const legs = kinds.length - 1; const single = Boolean(l.sheath);
  const all = single ? [colors[0] && l.sheath] : colors;
  const each = legs > 1 && all.length === 2 * legs ? Array.from({ length: legs }, (_, i) => all.slice(2 * i, 2 * i + 2)) : Array.from({ length: legs }, () => all);
  const d0 = l.wire_d ?? W.plugs[kinds.find((k) => W.plugs[k])]?.wire_d ?? 1.2;
  const d = single ? Math.max(d0, 2) : d0; const twisted = /twisted/i.test(l.note ?? '') && all.length === 2;
  const lines = []; const paint = []; const notes = []; let count = 0; const report = [];
  const mm = (v) => `${n3(v)} mm`; const pt = (p) => `[${p.map(mm).join(', ')}]`; const dirn = (v) => `[${v.map((c) => n3(c)).join(', ')}]`;
  const heads = E.map((e, i) => {
    const p = W.plugs[kinds[i]];
    if (!p) { if (kinds[i] !== 'on the part' && !(lead && i === 0)) notes.push(`End ${i + 1} is a ${kinds[i]}. Its shape is not known here, so the wires end bare: say so in the step's note.`); return { up: 0, pitch: d * 1.12 }; }
    p.boxes.forEach(([w, t, z0, z1, color, cut]) => {
      const k = ++count; const o = inward(home, add(e.o, e.z, cut ? z1 : z0)); const z = inward({ ...home, o: [0, 0, 0] }, e.z); const x = inward({ ...home, o: [0, 0, 0] }, e.x);
      lines.push(`frame at_${k} = place(origin: ${pt(o)}, z: ${dirn(z)}, x: ${dirn(x)})`, `sketch outline_${k} on at_${k} { shape = rect(${mm(w)}, ${mm(t)}) }`, cut ? `opening_${k} = cut(outline_${k}, depth: ${mm(z1 - z0 + 0.5)})` : `body_${k} = extrude(outline_${k}, ${mm(z1 - z0)})`);
      if (!cut) paint.push([`body_${k}`, color]);
    });
    return { up: p.wires_at[0][2], pitch: p.wires_at.length > 1 ? Math.abs(p.wires_at[1][0] - p.wires_at[0][0]) : 0 };
  });
  for (let g = 0; g < legs; g++) {
    const [a, b] = [0, g + 1]; const cs = each[g]; const width = cs.length > 1 ? (twisted ? 2.1 * d : cs.length * 1.12 * d) : d;
    const side = legs > 1 ? (g - (legs - 1) / 2) * width * 1.15 : 0;    // two branches leave one plug side by side
    const start = add(add(E[a].o, E[a].z, heads[a].up), E[a].x, side); const end = add(E[b].o, E[b].z, heads[b].up);
    const out = (e, p, k) => add(p, e.z, k); const reach = 1.5; const text_ = flags[g ? `via${g + 1}` : 'via'];
    const go = (turns, loose) => {
      const way = wayPoints(text_, out(E[a], start, 8), out(E[b], end, 8), width, turns, loose, stop);
      return { way, ...smooth([start, out(E[a], start, reach), ...way.points, out(E[b], end, reach), end], E[a].z, E[b].z, 0.5) };
    };
    let best = go(0, 0); let next = 0; const goal = 0.99 * (l.mm ?? 0);
    if (best.way.wound.some((w) => w.auto) && best.total < goal) {    // wind up what is left over: whole turns first, then a little looser
      let t = 0; while (t < 12) { const more = go(t + 1, 0); if (more.total > goal) { next = more.total; break; } best = more; t++; }
      for (let x = 0.25; x <= 2; x += 0.25) { const more = go(t, x); if (more.total > goal || more.total < best.total) break; best = more; }
    }
    const { points: C, total, way } = best;
    const S = strands(C, total, { z: E[a].z, x: E[a].x }, { z: E[b].z, x: E[b].x }, cs.length, d, legs > 1 ? 0 : Math.min(heads[a].pitch || 9, heads[b].pitch || 9), twisted);
    const every = Math.max(1, Math.round((C.length - 1) / Math.min(160, total / (twisted ? 1.6 : 3))));
    S.forEach((s, w) => {
      const keep = s.filter((_, i) => i % every === 0 && i < s.length - every / 2); keep.push(s.at(-1));
      const inside = (e, p) => (W.plugs[kinds[e]] ? add(p, E[e].z, -0.6) : p);
      keep[0] = inside(a, keep[0]); keep[keep.length - 1] = inside(b, keep.at(-1));
      const k = ++count; lines.push(`wire_${k} = tube(along: spline([${keep.map((p) => pt(inward(home, p))).join(', ')}]), d: ${mm(d)})`);
      paint.push([`wire_${k}`, HEX[cs[w]] ?? '#1d1e21']);
    });
    if (cs.length > 1 && !W.plugs[kinds[a]] && !W.plugs[kinds[b]]) {    // no plug holds the wires together: a hair-thin bar does, so it stays one piece
      const k = ++count; const [p, q] = [inward(home, add(S[0][0], E[a].z, d)), inward(home, add(S.at(-1)[0], E[a].z, d))];
      lines.push(`tie_${k} = tube(along: [${pt(p)}, ${pt(q)}], d: ${mm(0.4 * d)})`);
    }
    report.push({ total, bend: sharpest(C), near: meets(C, total, width), width, d, wound: way.wound, next, to: E[b].name });
  }
  const base = HEX[all[0]] ?? '#1d1e21';            // where only one color is shown, it is that of the wires
  const text = [`partdown 3`, `// Written by the script of the skill maker-hardware-mounts. If a part that it plugs into moves, run the script again:`,
    `// cable ${l.id} ${ends.join(' ')} ${Object.entries(flags).filter(([k]) => k !== 'places').map(([k, v]) => `--${k}=${/\s/.test(v) ? `"${v}"` : v}`).join(' ')}`.trimEnd(), `// The cable is drawn as it lies in the finished design, ${lead ? `in the axes of the part that it is fixed to` : `in the axes of its first socket`}.`,
    `part "${title}" {`, '  bought', `  designation "${designation}"`, '  material "Plastic" (density: 1200 kg/m3)', `  color "${base}"`,
    ...lines.map((x) => `  ${x}`), ...paint.filter(([, c]) => c !== base).map(([b, c]) => `  color ${b} "${c}"`), '  frame mate = place(origin: [0, 0, 0], z: [0, 0, 1], x: [1, 0, 0])', '}', ''].join('\n');
  writeFileSync(join(dir, `${name}.part.txt`), text);
  const back = E.slice(1).map((e) => ({ name: e.name, body: e.body }));
  // where the other plugs are, to check later that the cable still fits
  return { lead, home: E[0], back, notes, report, file: `${name}.part`, inAssembly: (p) => p.map(n3).join(', ') };
}
export const HEX = { black: '#1d1e21', red: '#c8252c', white: '#eeeeea', orange: '#e87722', brown: '#6b3f22', yellow: '#f0c419', green: '#2e8b47', blue: '#2b5fb8', grey: '#8d9095' };
