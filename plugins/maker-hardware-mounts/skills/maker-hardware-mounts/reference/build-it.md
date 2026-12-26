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

1. "Lay out the cables": every cable and fixed lead, plugs included, drawn in one step with `wires` and no `moves`, so each one is a single piece from the start (`wires.md`).
2. Things that sit at the bottom or that wires pass over: battery case, straps.
3. Boards, each with its screws in the next step.
4. Plugging in, in steps of its own: only `moves` that add the plugs, no `wires`. The note says where the extra length is stored. If a socket can't be reached once its board is in, such as one on the underside, put this before the step that adds the board.
5. A test before the case is closed.
6. Lid, then printed caps.

## `buy`

Only what isn't modeled: filament for each color, cells, cables. The plugs are bodies, but they count as nothing, so a cable that isn't in a box has to be listed here with its ID, length and plug. If one comes in the box with a module, say so and don't list it.

Order counts come from the copies, not packs. So give the pack count in the note of the step, or in your reply: `packs AA128=10` works it out.
