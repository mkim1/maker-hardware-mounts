# Build it with bought parts

The person builds from this tab, and looks up each part in the store. So every bought part has to be there as a thing, with its ID and name.

## What makes a part show up

- A stand-in from this skill is a `bought` part. Its title and designation hold the ID and name, and the page counts the copies and lists them.
- Every body starts beside the work, on the table. A move with `"add"` brings it in. Add each body once, in the step that needs it. The first step names the base: `{"on": "tray"}`.
- One module is one body. The joystick is `xa011.part`, with its stick. Don't split it into a board and a stick, and don't give it a second step.
- If the Try it tab needs a control that moves, put that control in a second part file and both in one sub-assembly:
  1. Move the control's own sketches and extrudes, with their `color` lines, from the stand-in to the new file. Give it `bought` and `designation ""`.
  2. Give both files the same `frame pivot`, and join them there in `joystick_module.asm` with a `ball`, `revolute` or `prismatic` joint.
  3. Use the sub-assembly in the main file, and add it by its name in one move: `{"add": "joystick", "on": "tray"}`. The person must never see the control lying next to its board.
- Each group of screws is its own body with copies: `use joy_screws = part("aa128.part", copies: 2)`. Join it to the stand-in's frame `screws`: `joint joy_fixed = fixed(joystick.screws, joy_screws.seat, same_way: true)`. Then `fit joy_threads = threaded(joy_screws, tray)`.
- A stand-in with no frame `screws` has `screw_1`, `screw_2` and so on. Use one body per screw there.

## Example steps

```json
{"title": "Set the joystick on its posts",
 "note": "Joystick XA011. It comes assembled.\nIts sockets face the back.",
 "moves": [{"on": "tray"}, {"add": "joystick", "on": "tray", "from": "+z"}]},
{"title": "Screw the joystick down",
 "note": "2 × AA128 (BT2x6 BHCS).\nThey cut their own thread. Stop when the head touches the board.",
 "moves": [{"add": "joy_screws", "on": "joystick", "from": "+z", "by": "screw", "with": "hex_key"}]}
```

## Order of the steps

1. Boards and other parts that cables plug into, each with its screws in the next step.
2. Parts with a lead fixed to them, such as a battery case. The lead is drawn on the part and its plug goes in with it, so the board that it plugs into comes first. If the part has to go in earlier, because it sits below the board, put the board's step right after it and say in that step: "Plug in the lead of the battery case before you set the board down."
3. Cables, one step for each connection. A cable is one part and goes in with one move (`wires.md`). The note says where the extra length is stored. If a socket can't be reached once its board is in, such as one on the underside, put the cable before the step that adds the board.
4. A test before the case is closed.
5. Lid, then printed caps.

## The core board on a shield

The core board XA003 often comes already pressed onto its shield, the transmitter XA005 or the receiver XA004. In every guide with one of them, the step that adds the core board says so:

```json
{"title": "Press the core board on",
 "note": "Core board XA003.\nThe core board may already be on the shield. If it isn't, find the symbols printed on both boards, line them up, and press it on.\nCheck that every pin is in its hole before you press.",
 "moves": [{"add": "core", "on": "radio", "from": "+z", "by": "press"}]}
```

## Tools

A hex key or screwdriver, and glue where a magnet needs it. No soldering iron, wire stripper or multimeter: everything plugs in. To check a light, plug it in and see that it glows.

## `buy`

Only what isn't modeled: filament for each color and cells. A cable from `cable` is a part with its ID in the title, so the page lists and counts it by itself. For one that comes in the box with a module, use `--in=XA011`: it is then named so and isn't counted.

Order counts come from the copies, not packs. So give the pack count in the note of the step, or in your reply: `packs AA128=10` works it out.
