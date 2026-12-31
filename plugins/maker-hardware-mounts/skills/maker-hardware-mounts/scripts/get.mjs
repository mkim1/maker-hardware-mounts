#!/usr/bin/env node
// Finds parts in this skill and copies their files into a project folder.
// It reads this skill's own folder and, for cables and `steps`, the project folder and places file you name. It writes only .part.txt and .asm.txt files
// into the folder you name, and uses no network.
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawCable } from './cable.mjs';

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(HERE, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const [cmd, ...rest] = process.argv.slice(2);
const flags = Object.fromEntries(rest.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const args = rest.filter((a) => !a.startsWith('--'));
const index = json('data/index.json');
const store = json('data/store.json');
const stop = (m) => { console.error(m); process.exit(1); };

const HELP = `usage: node get.mjs COMMAND
  find WORDS                      search by code, store ID or name, for example: find joystick. "find preferred" lists the
                                  parts that makers often have at hand
  info CODE                       everything about one part: sizes, screws, fits, tested or not, sockets, wires
  add CODE FOLDER                 copy its part files into FOLDER (a 3D Builds "project" folder)
      --fits=cut_side,cut_thread  which hole files (default: the main one, or the tested one)
      --screw=AA128               which screw (default: the socket head)
      --replace                   overwrite files that differ
  steps FOLDER                    check the Build it tab in FOLDER: parts that stand on end, IDs without a name, pack
                                  sizes, and things that are neither from the store nor printed
  packs AA093=10 AA222=4 ...      packs to buy, what is left over, and hints
  wires CODE                      cables on the part, in its box, and sold on their own that fit its sockets; or one cable, by its ID
  cable ID FOLDER A B             draw a cable or a fixed lead as one part, plugs included, the way it lies in your design.
                                  A and B are its two ends in your assembly: a socket such as radio.socket_2. For a lead, A is
                                  the spot where it leaves its part, in that part's own axes, and the side: case@11.5,31.5,8,+y
      --places=places.txt         what the 3D Builds command printed with --places
      --via="x,y,z x,y,z"         points that the cable passes. post:x,y,z,5 goes around an upright post of 5 mm radius from
                                  height z on, and winds up the length that is left
      --axes=tray                 the part whose axes --via uses; without it, those of the assembly
      --name=joy_cable            what to call the cable
      --in=XA011                  the cable comes in the box of that part, so it isn't bought
  power IC001 IA005 LA002+IA007 KA009=2
                                  adds up a design: power cords, volts, amps, what is over a limit, how long a battery lasts.
                                  +IA007 after a part: it hangs on a potentiometer. With one ID: what that part needs or gives
  belt RD006 20 40                distance between two pulleys with 20 and 40 teeth on that belt, and how many teeth grip.
                                  A smooth roller inside the loop is d and its diameter, for example: belt RD006 20 d30
  pulley RD006 FOLDER             write a pulley for that belt into FOLDER
      --teeth=20                  how many teeth, or --smooth=30 for a roller of 30 mm without teeth
      --bore=3.4                  hole in the middle, mm; 0 for none, to cut your own
      --rims=2                    rims that keep the belt on: 0, 1 (below) or 2`;

function bundle(code) {
  const at = index.codes[code];
  const out = {};
  for (const s of read(at.file).split(/^=== (?=\S+ ===$)/m).slice(1)) { const n = s.indexOf(' ===\n'); out[s.slice(0, n)] = s.slice(n + 5); }
  return { facts: JSON.parse(out['facts.json']), parts: out };
}
// A kit such as K012 has one entry for each of its parts: K012-A, K012-B ...
const kitParts = (w) => Object.keys(index.codes).filter((c) => c.startsWith(`${w}-`) && /^[A-G]$/.test(c.slice(w.length + 1))).sort();
function codeOf(word) {
  const w = String(word ?? '').toUpperCase();
  const kit = kitParts(w);
  if (kit.length > 1) stop(`${w} is a kit with several parts. Use one of these:\n${kit.map((c) => `  ${c}  ${index.codes[c].name}`).join('\n')}`);
  const code = index.ids[w] ?? Object.keys(index.codes).find((c) => c.toUpperCase() === w);
  if (!code && index.extra[w]) stop(`${w} comes with ${index.extra[w]}. Its file alone: node get.mjs add ${w} FOLDER   About it: node get.mjs wires ${w}`);
  if (!code) stop(`No part "${word}". Try: node get.mjs find ${word}`);
  return code;
}
// What to call a part in the build steps: a name that a person understands, with the size where the store name has one.
function nice(id) {
  const s = store[id]?.[0].replace(/\s*-?\s*\(?\d+ ?pcs\)?\s*$/i, '') ?? '';
  const m = /^((?:BT|M)[\d.x]+)(?: ?mm)? (BHCS|SHCS|FHCS|SHSS)\b/.exec(s);
  if (m) return `${m[1]} ${{ BHCS: 'button-head screw', SHCS: 'socket-head screw', FHCS: 'flat-head screw', SHSS: 'shoulder screw' }[m[2]]}`;
  const p = /^([\d.]+x[\d.]+ mm) .*Dowel Pin|^(M[\d.]+x[\d.]+) .*Stud/.exec(s);
  if (p) return p[1] ? `${p[1]} steel pin` : `${p[2]} brass stud`;
  if (/-[A-G]$/.test(index.ids[id] ?? '')) return s;                                    // a kit goes by its own name, not by that of one of its parts
  const name = index.codes[index.ids[id]]?.name;
  if (name && /extension spring/.test(name)) return `${s} extension spring`;
  return name ?? s;
}
const tried = (e) => [e.tested.length ? `TESTED: ${e.tested.join(', ')}` : e.failed || e.expected ? '' : 'not tested yet', e.expected ? `EXPECTED TO FIT: ${e.expected.join(', ')}` : '', e.failed ? `FAILED: ${Object.entries(e.failed).map(([k, why]) => `${k} (${why})`).join(', ')}` : ''].filter(Boolean).join('  ');
const pack = (id) => { const s = store[id]; return s ? `${s[0]}, ${s[2] ? `sold in packs of ${s[2]}` : 'pack size not listed'}` : id; };

// Parts that makers often have at hand. A design takes them when they do the job as well.
const liked = (code) => Object.keys(index.preferred).filter((id) => index.ids[id] === code);
const like = (code) => { const l = liked(code); return l.length ? `  PREFERRED: ${l.map((id) => `${id === code && !/^(?:BT|M)\d/.test(nice(id)) ? id : `${id} (${nice(id)})`} for ${index.preferred[id]}`).join(', ')}` : ''; };

const ownCord = (code) => (Object.keys(index.ids).some((id) => index.ids[id] === code && POWER[id]?.cord && POWER[id].role === 'device') ? '  TAKES A POWER CORD OF ITS OWN' : '');

function find() {
  const words = args.map((a) => a.toLowerCase());
  if (!words.length) stop(HELP);
  const shop = {};      // the store's own names, such as 608ZZ, without the pack size
  for (const [id, c] of Object.entries(index.ids)) shop[c] = `${shop[c] ?? ''} ${(store[id]?.[0] ?? '').replace(/\(?\d+ ?pcs\)?/i, '')}`;
  const hit = Object.entries(index.codes).filter(([c, e]) => words.every((w) => `${c} ${e.name} ${e.category} ${e.words} ${shop[c] ?? ''}${liked(c).length ? ' preferred' : ''}`.toLowerCase().includes(w)))
    .sort(([a], [b]) => (liked(b).length > 0) - (liked(a).length > 0));
  for (const [c, e] of hit.slice(0, 40)) console.log(`${c}  ${e.name}  (${e.category})  ${tried(e)}${like(c)}${ownCord(c)}`);
  const other = Object.entries(index.ids).filter(([id, c]) => words.every((w) => id.toLowerCase().includes(w)) && !hit.some(([h]) => h === c));
  for (const [id, c] of other.slice(0, 15)) console.log(`${id}  ${store[id]?.[0] ?? ''}  uses the files of ${c}  ${index.codes[c].name}  ${tried(index.codes[c])}${like(c)}`);
  const kinds = new Set([...hit.map(([c]) => c), ...other.map(([, c]) => c)].map((c) => index.codes[c].category));
  const also = Object.keys(index.preferred).filter((id) => kinds.has(index.codes[index.ids[id]].category) && !hit.some(([c]) => c === index.ids[id]) && !other.some(([, c]) => c === index.ids[id]));
  if (also.length) console.log(`Preferred parts of the same kind, if one does the job as well: ${also.map((id) => `${id} (${nice(id)}) for ${index.preferred[id]}`).join(', ')}`);
  if (hit.some(([c]) => /BHCS/.test(c)) && !hit.some(([c]) => /SHCS/.test(c))) console.log('Socket-head screws (SHCS) are the usual choice. Take a button head where it suits the design better.');
  const more = Object.entries(store).filter(([id, s]) => !index.ids[id] && words.every((w) => `${id} ${s[0]}`.toLowerCase().includes(w)));
  for (const [id, s] of more.slice(0, 15)) console.log(`${id}  ${s[0]}  ${index.extra[id] ? `comes with ${index.extra[id]}, has a part file: add ${id} FOLDER` : '(store item without files here)'}`);
  const out = json('data/not_covered.json');
  const left = Object.entries(out.items).filter(([id, s]) => !store[id] && words.every((w) => `${id} ${s[0]}`.toLowerCase().includes(w)));
  for (const [id, s] of left.slice(0, 15)) console.log(`${id}  ${s[0]}  NOT IN THIS LIBRARY: ${out.why[s[1]]}`);
  if (!hit.length && !other.length && !more.length && !left.length) console.log(`Nothing found. Try one shorter word. The store was last compared on ${out.checked}: newer items are missing here.`);
}

const say = (l) => `${l.id}: ${l.what}, ${l.mm ? l.mm + ' mm' : 'length not known'} (${l.how}), ${l.ends.join(' to ')}, ${l.colors ? l.colors.join(' + ') : l.sheath + ' sheath'}${l.wire_d ? `, each wire ${l.wire_d} mm thick` : ''}${l.note ? '. ' + l.note : ''}`;

function cable(id) {
  const c = json('data/wires.json').cables.find((x) => x.id.toUpperCase() === id?.toUpperCase());
  if (c) console.log(`${say(c).replace(/\.$/, '')} ${c.pack ? `(pack of ${c.pack})` : ''}  ${store[c.id] ? `https://us.store.bambulab.com/products/${store[c.id][1]}` : ''}`.trimEnd());
  return Boolean(c);
}

function wires(code, facts) {
  const W = json('data/wires.json');
  const lead = W.leads_on_parts.filter((l) => [code, ...facts.buy.map((b) => b.id)].some((c) => l.id === c || l.id.startsWith(`${c} `)));
  const seen = new Set([code, ...facts.buy.map((b) => b.id)]);
  const box = [...seen].flatMap((id) => W.in_the_box[id] ?? []);
  const kinds = new Set([...(facts.connectors ?? []).map((c) => c.kind), ...lead.flatMap((l) => l.ends)]);
  if (facts.connectors) { console.log('Sockets on the part (x, y, z in the part\'s own axes, and the side they face):'); for (const c of facts.connectors) console.log(`  ${c.frame}${c.name ? ` (${c.name})` : ''}: ${c.kind} at [${c.at.join(', ')}] facing ${c.faces}`); }
  if (lead.length) { console.log('Fixed to the part:'); lead.forEach((l) => console.log('  ' + say(l))); }
  if (box.length) { console.log('In the box:'); for (const [id, n] of box) { const c = W.cables.find((x) => x.id === id); console.log(`  ${n} x ${c ? say(c) : id}`); } }
  const fit = W.cables.filter((c) => c.pack && (!c.only || c.only === code) && c.ends.some((e) => kinds.has(e.replace(' twice', ''))));
  if (fit.length) { console.log('Sold on their own, with a plug that fits:'); fit.forEach((l) => console.log(`  ${say(l).replace(/\.$/, '')} (pack of ${l.pack})`)); }
  if (!lead.length && !box.length && !fit.length && !facts.connectors) console.log('No wires are listed for this part.');
}

const POWER = json('data/power.json');
// What the part needs or gives. An entry can stand for several store items.
function powerLines(ids) {
  const out = new Map();
  for (const id of ids) if (POWER[id]) out.set(POWER[id].text, [...(out.get(POWER[id].text) ?? []), id]);
  return [...out].map(([t, l]) => (ids.length > 1 ? `${l.join(', ')}: ${t}` : t));
}

const idsOf = (code, facts, typed) => (POWER[typed] ? [typed] : [...new Set([...facts.buy.map((b) => b.id), ...Object.keys(index.ids).filter((id) => index.ids[id] === code)])]);
const amps = (a) => (a >= 1 ? `${round(a, 2)} A` : `${Math.round(a * 1000)} mA`);
// Cords that end in a wall charger or a USB port. The adapter of a strip and the strip are one cord.
const cordsOf = (rows) => rows.filter(([id]) => POWER[id]?.cord && !rows.some(([o]) => POWER[o]?.by === id)).map(([id, n]) => [id, n]);
function cordTalk(rows) {
  const cords = cordsOf(rows); const n = cords.reduce((s, [, k]) => s + k, 0);
  if (n < 2) return [];
  const swap = cords.filter(([id]) => POWER[id].instead).map(([id]) => `${(store[id]?.[0] ?? id).replace(/ ?\([^()]*\)[^()]*$/, '')} (${id}): use ${POWER[id].instead} instead`);
  return [`${n} power cords: ${cords.map(([id, k]) => `${k > 1 ? `${k} × ` : ''}${id}`).join(', ')}. Bring it down to one if you can. ${swap.length ? `${swap.join('. ')}. They run from the Power Distribution Board IA005, so one USB cable does for everything. ` : ''}If more than one has to stay, tell the person how many and why (reference/power.md).`];
}

function power() {
  const rows = args.map((a) => { const [l, n] = a.toUpperCase().split('='); const [id, ...on] = l.split('+'); return [id, n === undefined ? 1 : Number(n), on.includes('IA007')]; });
  if (!rows.length || rows.some(([, n]) => !(n > 0))) stop('usage: node get.mjs power IC001 IA005 LA002+IA007 KA009=2');
  for (const [id] of rows) console.log(`${id} ${nice(id)}: ${POWER[id]?.text ?? 'no power data here. Look on its store page if it is electric.'}`);
  if (rows.length < 2) return;
  const has = (id) => rows.some(([r]) => r === id); const kind = (r) => rows.filter(([id]) => POWER[id]?.role === r);
  const out = cordTalk(rows); const src = kind('source'); const board = has('IA005'); const shield = has('XA004');
  // What hangs on the source: not what has a cord or a cell of its own.
  const load = [...kind('device').filter(([id]) => !POWER[id].cord), ...rows.filter(([id]) => ['XA004', 'XA005'].includes(id))];
  const unknown = load.filter(([id]) => POWER[id].a === undefined).map(([id]) => id);
  let total = 0;
  for (const [id, n, knob] of load) {
    const p = POWER[id]; const each = (p.a ?? 0) * (knob ? POWER.IA007.factor : 1); total += each * n;
    if (knob && each > POWER.IA007.limit) out.push(`${id} on a potentiometer: count ${amps(each)}, and IA007 carries ${amps(POWER.IA007.limit)}. Take a smaller part, or a fixed speed or brightness without it.`);
    if (p.needs && !has(p.needs)) out.push(`${id} needs a program and the receiver shield ${p.needs}: the Power Distribution Board can't drive it.`);
  }
  if (has('IA007') && !rows.some(([, , k]) => k)) { const all = total * POWER.IA007.factor; out.push(`Which part is on the potentiometer IA007? Write it as LA008+IA007. If it sits in SW0, it carries everything: count ${amps(all)}${all > POWER.IA007.limit ? `, more than its ${amps(POWER.IA007.limit)}` : ''}.`); }
  if (load.length && !src.length) out.push('Nothing gives power yet. For a fixed place IC001 comes with the board IA005; for one to carry around, a battery case or a pack.');
  for (const [s] of src) {
    const S = POWER[s]; if (S.v > 8.4 || !load.length) continue;            // the 12 V and 24 V adapters have their own strip or kit
    const top = S.vfull ?? S.v;
    for (const [id] of load) {
      const [lo, hi] = POWER[id].v; const direct = !shield || /^XA00[45]$/.test(id);
      if (direct && (S.v < lo || S.v > hi)) out.push(`${id} needs ${lo === hi ? lo : `${lo} to ${hi}`} V, and ${s} gives ${S.v} V. Take another source, or a part for the same voltage.`);
      else if (direct && top > hi * 1.1) out.push(`${id} takes ${hi} V at most, and ${s} has ${top} V when full.`);
      if (direct && S.nimh && S.nimh < lo) out.push(`With NiMH cells ${s} gives only ${S.nimh} V, too little for ${id}. Say in the guide: alkaline or 1.5 V lithium cells.`);
    }
    if (board && top > 7.4) out.push(`${s} has ${top} V when full. The Power Distribution Board IA005 takes 7.4 V.`);
    if (S.limit && total > S.limit) out.push(`${amps(total)} in all is more than ${s} gives (${amps(S.limit)}).`);
    if (S.port && total > 0.5) out.push(`${amps(total)} in all is more than ${total > 0.9 ? 'a computer\'s USB port gives (0.5 or 0.9 A). Tell the person to use a charger' : 'a USB 2.0 port gives (0.5 A). Tell the person to use a USB 3 port or a charger'}.`);
    if (S.mah && total) out.push(`Runs about ${round(S.mah / (total * 1000), 1)} hours on a full ${s} with everything at full load.`);
  }
  if (kind('source').length > 1 && load.length) out.push('More than one source. Each part hangs on one of them, so add up each group by itself: run this once for each.');
  const boards = rows.filter(([id]) => id === 'IA005').reduce((s, [, k]) => s + k, 0); const most = boards * POWER.IA005.limit;
  if (board && total > most) out.push(`${amps(total)} in all is over the ${amps(most)} of ${boards > 1 ? `${boards} Power Distribution Boards` : 'the Power Distribution Board'} IA005: it switches off. Use shorter strips, fewer lights or a smaller motor, or one more board behind OUT (IA005=${boards + 1}), which keeps one cord.`);
  else if (board && total > 0.8 * most) out.push(`${amps(total)} in all is close to the ${amps(most)} that ${boards > 1 ? 'the boards IA005 carry' : 'the Power Distribution Board IA005 carries'}. Aim for ${amps(0.8 * most)}.`);
  if (boards > 1) out.push('Two boards: share the load, so that each stays below 1 A.');
  const n = load.filter(([id]) => POWER[id].role === 'device').reduce((s, [, k]) => s + k, 0);
  if (board && n > 4 * boards) out.push(`${n} devices and ${4 * boards} channels. The splitter XA016 puts two on one channel, 1 A at most.`);
  if (unknown.length) out.push(`Not in the sum, because the store lists no current: ${unknown.join(', ')}.`);
  const cords = cordsOf(rows).reduce((s, [, k]) => s + k, 0);
  console.log(`\nTogether: ${load.length ? `${amps(total)}, ` : ''}${cords} power cord${cords === 1 ? '' : 's'}.`);
  console.log(out.length ? out.map((l) => `- ${l}`).join('\n') : load.length ? 'Volts and amps fit.' : 'Nothing here shares a supply, so there is nothing to add up.');
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

function cablePart() {
  const [id, folder, ...ends] = args;
  const W = json('data/wires.json');
  const want = String(id ?? '').toUpperCase();
  const l = [...W.cables, ...W.leads_on_parts].find((x) => x.id.toUpperCase() === want);
  if (!l) stop(`No cable or lead "${id}". Cables: ${W.cables.map((c) => c.id).join(', ')}. Leads on parts: ${W.leads_on_parts.map((c) => c.id).join(', ')}`);
  if (index.extra[want]) stop(`${want} is no cable between two sockets: it is ${l.what}. Use: node get.mjs add ${want} FOLDER`);
  const dir = folder && resolve(folder);
  if (!dir || !existsSync(dir) || !statSync(dir).isDirectory()) stop('Name a folder that exists, for example: cable XC006 project joystick.socket_1 radio.socket_2 --places=places.txt');
  const fixed = W.leads_on_parts.includes(l);
  const name = slug(String(flags.name ?? `cable_${l.id}`));
  const box = flags.in && String(flags.in).toUpperCase();
  const title = `${fixed ? `Lead of ${l.id}` : `${l.id.replace(/ cable$/, '')} cable`}${l.mm ? `, ${l.mm} mm` : ''}, ${[...new Set(l.ends.filter((e) => W.plugs[e.replace(' twice', '')]))].join(' to ') || l.ends.at(-1)}${box ? `, in the box with ${box}` : ''}`;
  const c = drawCable({ l, W, dir, ends, name, flags, title, designation: fixed || box || !l.pack ? '' : `Bambu Lab ${title} (pack of ${l.pack})`, stop });
  console.log(`${say(l)}\nwrote ${name}.part.txt: the whole cable as one part, with its plugs\n`);
  let ok = true;
  c.report.forEach((r) => {
    const t = Math.round(r.total);
    console.log(`Drawn length to ${r.to}: ${t} mm${l.mm ? ` of ${l.mm} mm` : ''}.`);
    if (l.mm && t > l.mm) { ok = false; console.log(`  TOO LONG by ${t - l.mm} mm: the real cable doesn't reach. Take a shorter way, move a part, or use a longer cable.`); }
    else if (l.mm && t < 0.85 * l.mm) { ok = false; console.log(`  ${l.mm - t} mm are missing from the drawing. They have to lie somewhere: wind them on a post, or fold them in a pocket.${r.wound.some((w) => w.auto) ? ` One more turn would make it ${Math.round(r.next)} mm. Try the other way round (post:x,y,z,r,cw), a shorter way to the post, a thinner post or a second one.` : ' Add a round post to the design and name it: --via="... post:x,y,z,5 ..." winds the right number of turns by itself.'}`); }
    r.wound.forEach((w) => console.log(`  Around the post: ${w.turns.toFixed(1)} turns, ${(2 * w.r + r.width).toFixed(0)} mm across, ${w.height.toFixed(1)} mm high.`));
    if (r.bend.r < Math.max(1.5, 1.5 * r.d)) { ok = false; console.log(`  Bends too sharply (radius ${r.bend.r.toFixed(1)} mm) near [${r.bend.at.map((v) => v.toFixed(1)).join(', ')}]: move or leave out a point there.`); }
    if (r.near.best < r.width * 0.95) { ok = false; console.log(`  Runs into itself near [${r.near.at.map((v) => v.toFixed(1)).join(', ')}]: give the loops more height, or move a point.`); }
  });
  if (ok) console.log('Length, bends and loops are fine. Whether it runs into another part is for the 3D Builds command to say.');
  if (c.lead) {
    const [top, ...inner] = c.home.body.split('.');
    const file = join(dir, `${top}.asm.txt`); const there = existsSync(file) ? readFileSync(file, 'utf8') : '';
    const lines = `  use ${name} = part("${c.file}")\n  joint ${name}_on = fixed(${inner.join('.') || 'unit'}.surface, ${name}.mate, same_way: true)`;
    if (there.includes(`"${c.file}"`)) console.log(`\n${top}.asm.txt already holds it.`);
    else if (inner.length || there) console.log(`\nIn the sub-assembly that holds ${c.home.body}, once:\n${lines}`);
    else {
      const main = readFileSync(join(dir, 'main.asm.txt'), 'utf8'); const unit = main.match(new RegExp(`use ${top} = part\\("([a-z0-9_]+\\.part)"\\)`))?.[1] ?? (main.includes(`"${top}.asm"`) && existsSync(join(dir, `${slug(l.id)}.part.txt`)) ? `${slug(l.id)}.part` : stop(`Put ${top} and its lead into a sub-assembly of their own:\n${lines}`));
      writeFileSync(file, `partdown 3\n// The part and the lead that is fixed to it: one thing on the table, added in one step.\nassembly "${index.codes[l.id]?.name ?? l.what}" {\n  use unit = part("${unit}")\n${lines}\n}\n`);
      console.log(`wrote ${top}.asm.txt: the part with its lead, as one thing\n\nIn main.asm.txt, change the part to that sub-assembly, and "${top}." to "${top}.unit." in every joint and fit:\n  use ${top} = assembly("${top}.asm")`);
    }
    console.log(`\nIn Build it, the lead comes with its part, in the same move. So add ${c.back.map((b) => b.body).join(' and ')} first, and then ${top}: the plug goes in with it.\n  "flexible": ["${top}"]   beside "steps"`);
  } else {
    console.log(`\nIn main.asm.txt:\n  use ${name} = part("${c.file}")\n  joint ${name}_in = fixed(${ends[0]}, ${name}.mate, same_way: true)`);
    console.log(`\nIn Build it, one step after the parts at both ends are in place:\n  "moves": [{"add": "${name}", "on": "${c.home.body.split('.')[0]}", "from": "+z", "by": "press"}]\n  "flexible": ["${name}"]   beside "steps"`);
  }
  c.notes.forEach((n) => console.log(n));
  if (!l.mm) console.log('Its length is not known: ask the person to measure it.');
}

function info() {
  const code = codeOf(args[0]);
  const { facts, parts } = bundle(code);
  console.log(JSON.stringify(facts, null, 1));
  const p = Object.entries(parts).filter(([k]) => /_(mount|cut\w*|rail|strap|cap)\.part\.txt$/.test(k));
  for (const [k, t] of p) { const q = [...t.matchAll(/^ {2}param (.*)$/gm)].map((m) => m[1]); if (q.length) console.log(`${k.slice(0, -9)} can be changed: ${q.join(' | ')}`); }
  if (facts.power) for (const l of powerLines(idsOf(code, facts, args[0].toUpperCase()))) console.log(`Power: ${l}`);
  wires(code, facts);
}

// The jumper IC006: how it goes into the switch side of the board IA005.
function jumperUse(board, facts) {
  const sw = facts.connectors.filter((c) => /^SW\d/.test(c.name)).map((c) => [c.name.slice(0, 3), c.frame]).sort();
  return [`ic006: the jumper IC006, one plug with a wire loop. Five come with the board, so it is not on the shopping list. One in SW0 and one in the SW of each CH in use, unless a switch goes there:`,
    `  use jumper_sw0 = part("ic006.part")`, `  joint jumper_sw0_in = fixed(${board}.${sw[0][1]}, jumper_sw0.mate, same_way: true)`,
    `  The same for ${sw.slice(1).map(([n, f]) => `${n}: ${f}`).join(', ')}. Leave the SW of an unused CH empty.`,
    `  In Build it, a step of its own after the board is screwed down: {"add": "jumper_sw0", "on": "${board}", "by": "press"}, with "from" the side that the sockets face. Keep 12 mm free there.`];
}

function add() {
  const extra = index.extra[String(args[0] ?? '').toUpperCase()];
  const code = extra ?? codeOf(args[0]);
  const dir = args[1] && resolve(args[1]);
  if (!dir || !existsSync(dir) || !statSync(dir).isDirectory()) stop('Name a folder that exists, for example: add XA011 project');
  const { facts, parts } = bundle(code);
  if (extra) {
    const x = facts.extra.find((e) => e.id === args[0].toUpperCase());
    writeFileSync(join(dir, `${x.part}.part.txt`), parts[`${x.part}.part.txt`]);
    console.log([`wrote ${x.part}.part.txt`, ...(x.say ? [`${x.count} x ${x.name}:`, ...x.say] : jumperUse(code.toLowerCase(), facts))].join('\n'));
    return;
  }
  const F = facts.files;
  const holes = Object.keys(F).filter((k) => k.startsWith('cut') || k === 'rail');
  let want = flags.fits ? String(flags.fits).split(',') : F.mount ? holes.filter((k) => k === 'cut') : [F.cut?.tested || F.cut?.expected ? 'cut' : holes.find((k) => F[k].tested) ?? 'cut'];
  for (const k of want) if (!F[k]) stop(`${code} has no "${k}". It has: ${Object.keys(F).join(', ')}`);
  want = [...(F.mount ? ['mount'] : []), ...(F.strap ? ['strap'] : []), ...(F.cap ? ['cap'] : []), ...want];
  const id = args[0].toUpperCase();
  const buy = facts.buy.find((b) => b.id === id && b.part) ?? facts.buy.find((b) => b.preferred && b.part) ?? facts.buy.find((b) => b.part);
  const files = want.map((k) => F[k].part);
  if (buy) files.push(buy.part);
  let screw;
  if (facts.screws) {
    screw = String(flags.screw ?? facts.screws.ids.SHCS ?? Object.values(facts.screws.ids)[0]).toUpperCase();
    if (!Object.values(facts.screws.ids).includes(screw)) stop(`${code} takes ${facts.screws.size}: ${Object.entries(facts.screws.ids).map(([h, i]) => `${i} (${h})`).join(', ')}`);
  }
  const out = files.map((f) => [f, parts[`${f}.part.txt`]]);
  if (screw) { const b = bundle(codeOf(screw)); const s = b.facts.buy.find((x) => x.id === screw); out.push([s.part, b.parts[`${s.part}.part.txt`]]); }
  for (const x of facts.extra ?? []) if (!x.say) out.push([x.part, parts[`${x.part}.part.txt`]]);
  for (const [f, t] of out) {
    if (!/^[a-z0-9_]+$/.test(f)) stop(`Odd file name: ${f}`);
    const to = join(dir, `${f}.part.txt`);
    if (existsSync(to) && readFileSync(to, 'utf8') !== t && !flags.replace) stop(`${to} is there already and differs. Add --replace to overwrite it.`);
  }
  for (const [f, t] of out) { writeFileSync(join(dir, `${f}.part.txt`), t); console.log(`wrote ${f}.part.txt`); }
  const say = [];
  const tested = holes.filter((k) => F[k].tested);
  for (const k of want) {
    const u = F[k];
    say.push(k === 'strap' || k === 'cap' ? `${u.part}: ${u.use}. A separate print: put it in the assembly, joined at its frame "surface" like the stand-in.${k === 'cap' ? ' It grips the button, so write that too: fit cap_grip = pressed(CAP, BUTTON), with the names of the two in your assembly.' : ''}` : `${u.part}: ${u.use}. In your part: ${k === 'mount' || k === 'rail' ? 'import' : 'cut'}(${k === 'mount' || k === 'rail' ? '' : 'import: '}"${u.part}.part", origin: [-X, -Y, -Z])  // the spot is at X, Y on a surface at height Z`);
    say.push(`   ${u.tested ? 'Tested with real hardware.' : u.expected ? 'Not printed itself, but expected to fit: the same design as parts that were tested. No test print needed.' : u.changed ? 'An earlier version of this fit failed or was changed after its test. The new one is not printed yet: tell the person, and suggest a small test print.' : u.failed ? `FAILED in a test print: ${u.failed}. ${tested.length ? `Use ${tested.join(' or ')} instead (--fits=${tested[0]}).` : 'Tell the person, and suggest a small test print first.'}` : 'Not tested with real hardware yet: tell the person, and suggest a small test print.'}`);
  }
  if (buy) say.push(`${buy.part}: the bought part ${[buy.id, buy.name].filter(Boolean).join(' ')}. Its frame "surface" goes on that same spot.`);
  if (facts.know_first) say.push(`   Know first: ${facts.know_first}`);
  if (facts.power) for (const l of powerLines(idsOf(code, facts, id))) say.push(`   Power: ${l}`);
  if (facts.one_piece) say.push(`   ${facts.one_piece}`);
  if (screw) say.push(`${screw.toLowerCase()}: ${facts.screws.count} x ${pack(screw)}. ${facts.screws.set ? `One set: use s = part("${screw.toLowerCase()}.part", copies: ${facts.screws.count}), joint k = fixed(${buy.part}.screws, s.seat, same_way: true)` : `One by one, at the frames screw_1 to screw_${facts.screws.count} of ${F.strap ? 'the strap' : 'the part'}, each to the screw's "seat"`}. Then fit t = threaded(s, your_part).`);
  if (facts.extra?.some((x) => !x.say)) say.push(...jumperUse(buy.part, facts));
  if (buy?.id) say.push(`In the build steps, call ${screw ? 'them' : 'it'}: "${/-[A-G]$/.test(code) ? facts.name : nice(buy.id)} (${buy.id})"${screw ? `, "${facts.screws.count} × ${nice(screw)} (${screw})"` : ''}`);
  console.log(say.join('\n'));
  wires(code, facts);
}

function packs() {
  const rows = args.map((a) => { const [id, n] = a.toUpperCase().split('='); return [id, Number(n)]; });
  if (!rows.length || rows.some(([, n]) => !(n > 0))) stop('usage: node get.mjs packs AA093=10 AA222=4');
  for (const [id, n] of rows) {
    const s = store[id];
    if (!s) { console.log(`${id}: not in the store list`); continue; }
    if (!s[2]) { console.log(`${id} ${s[0]}: ${n} needed, pack size not listed`); continue; }
    const p = Math.ceil(n / s[2]); const over = n - (p - 1) * s[2];
    console.log(`${id} ${s[0]}: ${n} needed = ${p} pack${p > 1 ? 's' : ''} of ${s[2]}, ${p * s[2] - n} left over${p > 1 && over <= Math.max(1, s[2] * 0.2) ? `. HINT: ${over} fewer would save a whole pack` : ''}  https://us.store.bambulab.com/products/${s[1]}`);
  }
  // A button head where the same screw is sold with a socket head: a preference, not a mistake.
  for (const [id] of rows) {
    if (!/button-head/.test(nice(id))) continue;
    const same = Object.keys(store).find((i) => nice(i) === nice(id).replace('button-head', 'socket-head'));
    if (same) console.log(`HINT: ${same} (${nice(same)}) is the usual choice in place of ${id}. Keep the button head if the design needs it, for example for a flatter look or because the person has them.`);
  }
  const screws = rows.filter(([id]) => /^AA/.test(id));
  if (screws.length > 2) console.log(`HINT: ${screws.length} kinds of screws. See whether one of them can do the work of another without making a joint weaker.`);
}

// Things that are neither from the store nor printed: stock to cut, parts from another shop, workshop tools.
function outside(dir, tab, list, known) {
  const out = []; const fix = 'Use a store part or print it (reference/hardware.md, "Do it with store parts"), unless the person asked for this.';
  const id = (t) => [...String(t).matchAll(/\b([A-Z]{2}\d{3})\b/g)].some((m) => known(m[1]));
  const fine = /filament|\b(?:PLA|PETG|ABS|ASA|TPU|PA|PC)\b|glue|epoxy|adhesive|\btape\b|velcro|dual lock|\bcells?\b|batter(?:y|ies)|grease|lubricant|\boil\b|\bwax\b|sandpaper|paint|marker/i;
  const stock = /\b(?:alumini?um|steel|brass|copper|metal|wood(?:en)?|plywood|mdf|acrylic|plexiglas|perspex)\b|\b(?:flat bar|sheet stock|dowel rod)\b/i;
  for (const b of list(tab.buy)) {
    const text = `${b.name ?? ''} ${b.note ?? ''}`;
    if (id(text)) continue;
    if (b.pieces || b.kerf || b.size) out.push(`"buy", "${b.name}": this is stock to cut. ${fix}`);
    else if (stock.test(b.name ?? '') && !/filament/i.test(b.name) || !fine.test(b.name ?? '')) out.push(`"buy", "${b.name}": it has no store ID. ${fix}`);
  }
  for (const t of list(tab.tools)) { const name = typeof t === 'string' ? t : t?.name ?? ''; if (/\b(?:hack|jig|band|table|coping)?saws?\b|\bvi[sc]e\b|\bdrill\b|\blathe\b|\bmill(?:ing)?\b|\brouter\b|\btorch\b|\bwelder\b|laser cutter|tin snips/i.test(name)) out.push(`"tools", "${name}": a build here needs no workshop. Change the part that needs it.`); }
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.part.txt') && !n.startsWith('plug_'))) {
    const t = readFileSync(join(dir, f), 'utf8'); const title = /^\s*part "([^"]*)"/m.exec(t)?.[1] ?? f; const label = `${title} ${/^\s*designation "([^"]*)"/m.exec(t)?.[1] ?? ''}`; const how = /^\s*made by (\w+)/m.exec(t)?.[1];
    if (/^\s*bought\b/m.test(t)) { if (!id(label) && !/Bambu Lab|\bbox\b|comes with/i.test(label) && !fine.test(label) && !/Written by the script of the skill maker-hardware-mounts/.test(t)) out.push(`${f}, "${title}": a bought part without a store ID. ${fix}`); }
    else if (how && how !== 'print') out.push(`${f}, "${title}": made by ${how}, not printed. ${fix}`);
  }
  return out;
}

// The Build it tab: what a person following it would stumble over.
function steps() {
  const dir = args[0] && resolve(args[0]);
  const file = dir && join(dir, 'build_it.tab.txt');
  if (!file || !existsSync(file)) stop('Name the project folder that holds build_it.tab.txt, for example: steps project');
  let tab;
  try { tab = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { stop(`build_it.tab.txt can't be read: ${e.message}`); }
  const list = (x) => (x === undefined ? [] : Array.isArray(x) ? x : [x]);
  const files = {};                                                          // body -> part file, to know cables and jumpers
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.asm.txt'))) for (const m of readFileSync(join(dir, f), 'utf8').matchAll(/^\s*use (\w+) = part\("([\w.-]+)"/gm)) files[m[1]] = m[2];
  const small = (b) => { const f = files[b] ?? ''; const at = join(dir, `${f}.txt`); return /^ic006\./.test(f) || (existsSync(at) && /^\/\/ Written by the script of the skill maker-hardware-mounts/m.test(readFileSync(at, 'utf8'))); };
  const way = (d) => { if (typeof d === 'string') return d.length === 1 ? `+${d}` : d; if (!Array.isArray(d)) return '+z'; const v = d.map((x) => parseFloat(x) || 0); const i = v.map(Math.abs).indexOf(Math.max(...v.map(Math.abs))); return `${v[i] < 0 ? '-' : '+'}${'xyz'[i]}`; };
  const flip = (d) => (d[0] === '+' ? '-' : '+') + d[1];
  const joined = new Map(); const set = (b) => { if (!joined.has(b)) joined.set(b, { up: undefined, told: false }); return joined.get(b); };
  const out = []; const S = list(tab.steps);
  S.forEach((s, i) => {
    const where = `Step ${i + 1} of "steps", "${s.title}"`;
    for (const m of list(s.moves)) {
      if (!m?.on) continue;
      const g = set(m.on);
      if (m.up || m.wall) g.up = m.up ? way(m.up) : 'wall';
      const add = list(m.add);
      if (!add.length) continue;
      const from = way(m.from);
      if (!add.every(small) && g.up !== 'wall' && !g.told) {
        if (!g.up && from !== '+z') { out.push(`${where}: "${m.on}" stands on the table the way it stands in the finished design, and "${add[0]}" comes in from ${from}. Lay it down first: put {"on": "${m.on}", "up": "${from}"} before this move.`); g.told = true; }
        else if (from === flip(g.up ?? '+z')) { out.push(`${where}: "${add[0]}" comes in from below. Turn the work over first: {"on": "${m.on}", "up": "${from}"}, and say so in the note.`); g.told = true; }
      }
      for (const b of add) { const own = joined.get(b); joined.set(b, g); if (own) for (const [k, v] of joined) if (v === own) joined.set(k, g); }
    }
  });
  // The RGB LED KB003 has very delicate wires: the step that adds it, and one that plugs it in or moves it, has to say so.
  const care = /careful|gentl|delicate|fragile|break (?:off )?easily/i;
  S.forEach((s, i) => {
    const text = `${s.title ?? ''}\n${s.note ?? ''}`;
    const led = list(s.moves).some((m) => [...list(m?.add), ...list(m?.on)].some((b) => /^kb003\./.test(files[b] ?? ''))) || /\bKB003\b/.test(text);
    if (led && !care.test(text)) out.push(`Step ${i + 1} of "steps", "${s.title}": the wires of the RGB LED (KB003) are very delicate, and the step doesn't say so. Add: "Careful: the thin wires break off easily. Hold the LED by the edges of its small board, never by the wires."`);
  });
  const known = (id) => store[id] || index.ids[id];
  for (const [kind, L] of [['steps', S], ['before', list(tab.before)], ['making', list(tab.making).flatMap((x) => list(x.steps))]]) {
    L.forEach((s, i) => {
      const where = `Step ${i + 1} of "${kind}", "${s.title}"`; const text = `${s.title ?? ''}\n${s.note ?? ''}`;
      const pk = /[^.\n]*\b(?:(?:one|a|per|each|\d+) packs?\b|packs? (?:has|have|holds?|of)\b)[^.\n]*/i.exec(text);
      if (pk) out.push(`${where}: "${pk[0].trim()}" is about buying. Leave pack sizes out of the steps and give them in your reply.`);
      for (const m of text.matchAll(/\b([A-Z]{2}\d{3})\b(\s*\([^)]*\))?/g)) {
        if (!known(m[1])) continue;
        const before = text.slice(0, m.index).split(/[.;:\n]|, /).pop().split('×').pop();
        const word = /[A-Za-z]{3,}/;
        if (!word.test(before) && !word.test((m[2] ?? '').replace(/\b(?:BHCS|SHCS|FHCS|SHSS)\b/g, ''))) out.push(`${where}: ${m[1]} has no name that a person understands. Write "${nice(m[1])} (${m[1]})".`);
      }
    });
  }
  out.unshift(...outside(dir, tab, list, known));
  console.log(out.length ? `${out.length} to fix in Build it:\n${out.map((l) => `- ${l}`).join('\n')}` : 'Build it: everything comes from the store or the printer, no part stands on end, every ID has a name, and no step talks about packs.');
  // Power cords: not a fault by itself, so it comes after the list.
  const count = {};
  const used = {}; for (const f of Object.values(files)) used[f] = (used[f] ?? 0) + 1;
  for (const [f, n] of Object.entries(used)) {
    const at = join(dir, `${f}.txt`); const t = existsSync(at) ? readFileSync(at, 'utf8') : '';
    const label = `${/^\s*part "([^"]*)"/m.exec(t)?.[1] ?? ''} ${/^\s*designation "([^"]*)"/m.exec(t)?.[1] ?? ''}`;
    for (const id of new Set(label.match(/\b[A-Z]{2,3}\d{3}\b/g))) if (POWER[id]?.cord) count[id] = Math.max(count[id] ?? 0, n);   // a lamp and its lead are two files, but one cord
  }
  for (const b of list(tab.buy)) for (const m of `${b.name ?? ''}`.matchAll(/\b([A-Z]{2,3}\d{3})\b/g)) if (POWER[m[1]]?.cord) count[m[1]] ??= 1;
  for (const l of cordTalk(Object.entries(count))) console.log(l);
}

const round = (v, k = 3) => Number(v.toFixed(k));
function beltOf(word) {
  const B = json('data/belts.json');
  const id = String(word ?? '').toUpperCase();
  const b = B.belts[id];
  if (!b) stop(`No belt "${word}". Belts: ${Object.entries(B.belts).map(([k, v]) => `${k} (${v.type}, ${v.teeth} teeth, ${v.width_mm} mm wide)`).join(', ')}`);
  return { id, room: B.room_mm, ...b, ...B.types[b.type], teeth: b.teeth };
}
const rim = (b, n) => (n * b.pitch) / Math.PI - 2 * b.pld;
function count(v, b) {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 6 || n > 200) stop('A pulley needs a whole number of teeth from 6 to 200.');
  if (n < b.least) console.log(`HINT: ${n} teeth bend this belt sharply. ${b.least} or more last longer.`);
  return n;
}

// How far apart two pulleys stand, for an open loop.
function belt() {
  const b = beltOf(args[0]);
  const about = `${b.id} ${b.type}: ${b.teeth} teeth, ${b.length_mm} mm around, ${b.width_mm} mm wide, ${b.pitch} mm from tooth to tooth, ${round(b.back + b.tooth, 2)} mm thick (${b.back} mm without its teeth)`;
  if (args.length < 2) { console.log(about); return; }
  const two = [args[1], args[2] ?? args[1]].map((a) => {
    if (/^d/i.test(a)) { const d = Number(a.slice(1)); if (!(d >= 3)) stop('A smooth roller is d and its diameter in mm, for example d30'); return { what: `smooth roller ${d} mm`, line: d + 2 * (b.tooth + b.pld) }; }
    const n = count(a, b); return { what: `pulley with ${n} teeth, ${round(rim(b, n), 2)} mm across the teeth`, n, line: (n * b.pitch) / Math.PI };
  });
  const [r, R] = two.map((t) => t.line / 2).sort((x, y) => x - y);
  const around = (c) => { const a = Math.asin((R - r) / c); return 2 * c * Math.cos(a) + Math.PI * (R + r) + 2 * a * (R - r); };
  let lo = R - r + 1e-6; let hi = b.length_mm;
  if (around(lo) > b.length_mm) stop('The two are too large for this belt.');
  for (let i = 0; i < 80; i += 1) { const m = (lo + hi) / 2; if (around(m) > b.length_mm) hi = m; else lo = m; }
  if (lo < R + r + 2 * b.back) stop(`They would stand ${round(lo, 1)} mm apart and touch each other. Take smaller ones or a longer belt.`);
  console.log(about); two.forEach((t, i) => console.log(`${i + 1}: ${t.what}`));
  console.log(`Distance between the two axes: ${round(lo, 2)} mm. Make it adjustable by 1 to 2 mm, or press a smooth roller on the back of the belt.`);
  const a = Math.asin((R - r) / lo);
  for (const t of two) if (t.n) { const g = Math.floor((t.n * (Math.PI + (t.line / 2 === r && R > r ? -2 : R > r ? 2 : 0) * a)) / (2 * Math.PI)); console.log(`${g} teeth of the pulley with ${t.n} grip${g < 6 ? '. HINT: 6 or more hold better: move the pulleys apart, or take more teeth' : ''}`); }
  if (two[0].n && two[1].n && two[0].n !== two[1].n) console.log(`Ratio 1 : ${round(Math.max(two[0].n, two[1].n) / Math.min(two[0].n, two[1].n), 2)}`);
}

function pulley() {
  const b = beltOf(args[0]);
  const dir = args[1] && resolve(args[1]);
  if (!dir || !existsSync(dir) || !statSync(dir).isDirectory()) stop('Name a folder that exists, for example: pulley RD006 project --teeth=20');
  const smooth = flags.smooth === undefined ? 0 : Number(flags.smooth);
  if (flags.smooth !== undefined && !(smooth >= 3 && smooth <= 300)) stop('--smooth is the diameter of the roller in mm, for example --smooth=30');
  const n = smooth ? 0 : count(flags.teeth ?? 20, b);
  const bore = Number(flags.bore ?? 3.4); const rims = Number(flags.rims ?? 2);
  if (![0, 1, 2].includes(rims)) stop('--rims is 0, 1 or 2');
  const r = smooth ? smooth / 2 : rim(b, n) / 2; const deep = smooth ? 0 : b.tooth + b.room;
  if (!(bore >= 0) || bore / 2 > r - deep - 1.2) stop(`The hole leaves less than 1.2 mm of plastic. The largest one here is ${round(2 * (r - deep - 1.2), 1)} mm.`);
  const wide = b.width_mm + 0.6; const out = r + 1.5; const low = rims ? 1.2 : 0; const lean = round(out - r + deep + 0.1, 2); const top = low + wide + (rims === 2 ? lean + 0.8 : 0);
  const mm = (v) => (round(v) === 0 ? '0' : `${round(v)} mm`); const L = [];
  let shape = `circle(d: ${mm(2 * r)})`;
  if (!smooth) {
    const g = b.outline.map(([d, w]) => [w / 2 + b.room, d]); g[g.length - 1][1] = b.tooth + b.room;
    const P = [];
    for (let i = 0; i < n; i += 1) {
      const a = (2 * Math.PI * i) / n; const c = Math.cos(a); const s = Math.sin(a);
      const at = (x, q) => P.push(`[${mm(c * q - s * x)}, ${mm(s * q + c * x)}]`);
      const x0 = g[0][0]; const q0 = Math.sqrt(r * r - x0 * x0);
      at(-x0, q0); g.slice(1).forEach(([x, d]) => at(-x, r - d)); g.slice(1).reverse().forEach(([x, d]) => at(x, r - d)); at(x0, q0);
    }
    shape = `polygon([${P.join(', ')}])`;
  }
  const over = rims ? 0.01 : 0;
  if (rims) L.push(`sketch rim_low on xy { shape = circle(d: ${mm(2 * out)}) }`, 'rim_below = extrude(rim_low, 1.2 mm)');
  L.push(`sketch run on xy${low ? `(${mm(low - over)})` : ''} { shape = ${shape} }`, `wheel = extrude(run, ${mm(wide + over + (rims === 2 ? 0.01 : 0))})`);
  if (rims === 2) {
    const z = low + wide; const q = r - deep - 0.1;
    L.push(`sketch lean on xz { shape = polygon([[0, ${mm(z)}], [${mm(q)}, ${mm(z)}], [${mm(out)}, ${mm(z + lean)}], [0, ${mm(z + lean)}]]) }`, 'rim_lean = revolve(lean, axis: y)', `sketch rim_top on xy(${mm(z + lean - 0.01)}) { shape = circle(d: ${mm(2 * out)}) }`, 'rim_above = extrude(rim_top, 0.81 mm)');
  }
  if (bore) L.push(`sketch hole on xy(${mm(top + 1)}) { shape = circle(d: bore) }`, `through = cut(hole, depth: ${mm(top + 2)})`);
  const name = `${b.id.toLowerCase()}_${smooth ? `roller_${String(round(smooth, 2)).replace('.', '_')}` : `pulley_${n}t`}`;
  const kind = smooth ? `smooth roller ${round(smooth, 2)} mm` : `pulley, ${n} teeth`;
  const text = `partdown 3\n// ${kind} for the belt ${b.id} (${b.type}, ${b.width_mm} mm wide). Z = 0 is its underside. Print it lying down, as it is drawn.\npart "${kind} for ${b.id}" {\n  material "PLA"\n  made by print(walls: 4, infill: 40)\n${bore ? `  param bore = ${round(bore, 2)} mm in 1..${round(2 * (r - deep - 1.2), 1)} mm "Hole in the middle"\n` : ''}${L.map((l) => `  ${l}\n`).join('')}  frame surface = place(origin: [0, 0, 0], z: [0, 0, 1], x: [1, 0, 0])\n}\n`;
  const to = join(dir, `${name}.part.txt`);
  if (existsSync(to) && readFileSync(to, 'utf8') !== text && !flags.replace) stop(`${to} is there already and differs. Add --replace to overwrite it.`);
  writeFileSync(to, text);
  console.log(`wrote ${name}.part.txt: ${kind}, ${round(2 * r, 2)} mm across${smooth ? '' : ' its teeth'}, ${round(2 * (rims ? out : r), 2)} mm in all, ${round(top, 2)} mm high. The middle of the belt is ${round(low + wide / 2, 2)} mm above its underside.`);
  console.log(smooth ? 'It suits the back of the belt, or the toothed side where nothing has to be in step.' : 'The room around the teeth has not been tried with a real belt yet: tell the person, and suggest printing one pulley first.');
}

({ find, info, add, steps, packs, power, belt, pulley, cable: cablePart, wires: () => { if (cable(args[0])) return; const w = String(args[0] ?? '').toUpperCase(); const kit = kitParts(w);
  if (kit.length > 1) wires(w, { buy: [...kit, w].map((id) => ({ id })) }); else { const c = codeOf(args[0]); wires(c, bundle(c).facts); } } }[cmd] ?? (() => { console.log(HELP); process.exit(cmd ? 1 : 0); }))();
