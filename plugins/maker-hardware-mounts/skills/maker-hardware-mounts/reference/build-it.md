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
 "note": "Joystick (XA011). It comes assembled.\nThe metal stick points up, and its two sockets face the back.",
 "moves": [{"on": "tray"}, {"add": "joystick", "on": "tray", "from": "+z"}]},
{"title": "Screw the joystick down",
 "note": "2 × BT2x6 socket-head screw (AA093).\nThey cut their own thread. Stop when the head touches the board.",
 "moves": [{"add": "joy_screws", "on": "joystick", "from": "+z", "by": "screw", "with": "hex_key"}]}
```

## Names in the steps

Someone who reads a step has a handful of parts in front of them. So write what it looks like first, then the ID in brackets: "1 × 3x20 mm steel pin (DA020)", "2 × ball bearing, 3x6x2.5 mm (EA006)", "servo (PG001)". Do so in every step, also when the part was named before. `add` prints a name for each part.

Leave out pack sizes and totals ("one pack has 20", "13 in all"). Pack sizes do their work earlier: they decide how many screws the design gets (rule 3 of the skill). After that they belong in the shopping list of your reply: `packs AA093=13` works it out.

## Which way round

A board fits its posts in several ways, and only one is right. So every step that adds a board says two things:

- **Which side faces the person**, by something that they can see on it: "the core board faces you", "the metal stick points up", "the big white socket is underneath".
- **Where the USB socket of the core board points**: "with the USB socket on the left". It's only a landmark, the easiest one to see. For a board without one, name its plugs or sockets: "its two sockets point down the handle".

Left, right, up and down are those of the person at the table in that step, with the part lying as the step before left it.

```json
{"title": "Set the shield on its posts",
 "note": "Transmitter shield (XA005).\nThe two black strips for the core board face you. The big white socket is underneath, on the left.\nA printed block on the right stops it the other way round. If it doesn't sit flat on all four posts, turn it.",
 "moves": [{"on": "tray"}, {"add": "radio", "on": "tray", "from": "+z"}]},
{"title": "Press the core board on",
 "note": "Core board (XA003), with its USB socket on the left.\nThe core board may already be on the shield. If it isn't, find the symbols printed on both boards, line them up, and press it on.",
 "moves": [{"add": "core", "on": "radio", "from": "+z", "by": "press"}]}
```

## Lay every part down

People build on a table: the part lies on its back and things go in from above. The page doesn't know that by itself. It handles waiting parts like this:

- A part that nothing is added to lies down flat by itself.
- A part that something **is** added to waits the way it stands in the finished design, until a move turns it. In a design that stands or hangs, such as a wall clock, that leaves its cover, gears, levers, brackets and boards standing on edge.
- `up` turns only the part named in `on`, with what is already joined to it. Turning the case doesn't turn the cover.

So, for **every** part that gets something added, make a turn its first move, with `up` on the side that the first thing comes from:

```json
{"title": "Tap the lever pin into the bridge",
 "note": "1 × 3x20 mm steel pin (DA020).\nLay the bridge flat, long socket up. Tap the pin in until it stops.",
 "moves": [{"on": "bridge", "up": "-y"},
           {"add": "lever_pin", "on": "bridge", "from": "-y", "by": "press", "with": "hammer"}]}
```

- Then the part lies flat from the first moment, also while it waits.
- Directions are those of the finished design. A clock whose front faces -y is built with `"up": "-y"`.
- Something goes in from the other side later? Turn the part over first, `{"on": "gear", "up": "+y"}`, and say "Turn the gear over" in the note.
- Work that ends upright gets one last turn, `"up": "+z"`, in the step where the person stands it up.
- If the finished design already lies with its open side up, such as a tray, nothing has to be turned.

`node SKILL/scripts/get.mjs steps project` checks this, the names and pack sizes, and whether anything comes from elsewhere than the store or the printer. Run it before you finish.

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
 "note": "Core board (XA003).\nThe core board may already be on the shield. If it isn't, find the symbols printed on both boards, line them up, and press it on.\nCheck that every pin is in its hole before you press.",
 "moves": [{"add": "core", "on": "radio", "from": "+z", "by": "press"}]}
```

Its USB-C port stays out of the guide, unless the person has to load a program: then that is a step of its own before the case is closed. It can't charge the battery.

## LEDs with delicate wires

The four wires of the RGB LED KB003 break off easily where they are soldered to its small board. Every step that handles it warns the person first:

```json
{"title": "Slide the LED into its holder",
 "note": "1 × RGB LED (KB003).\nCareful: the thin wires break off easily. Hold the LED by the edges of its small board, never by the wires.\nWires first, until it clicks. Leave them loose behind the LED.",
 "moves": [{"add": "led", "on": "lamp", "from": "-y", "by": "press"}]}
```

- Plugging it into the hub XA006: "Hold the plug, not the wires." Plug in only once the LED sits in its holder.
- Put the LED in late, after screws and boards, so that nobody pulls on it while working.
- No step winds or folds its wires within 10 mm of the LED.

## Screws out of the box

The 9g servos PG001 and PG002 come with three small Phillips screws: two for the body, one short one for the horn or the printed arm on the shaft. Use them, or the design's own BT2x6 screws (AA093) for the body if the design has them anyway and a pack leaves two over. Those are easier to drive with a hex key. Never open a pack just for the servo. Say in the step where they come from: "2 × small Phillips screw, from the servo's box". `add PG001-SCREW` and `add PG001-HORN-SCREW` write their models, and print the hole that they need.

## Tools

A hex key or screwdriver, and glue where a magnet needs it. Tweezers, pliers, a knife or sandpaper are fine too. No saw, drill or vise: nothing gets cut from bought stock (rule 1 of the skill). No wire stripper, solder or multimeter: everything plugs in. A soldering iron only presses in heat inserts. To check a light, plug it in and see that it glows.

## The Power Distribution Board IA005

Its two sides are easy to mix up, so its steps name the side and the socket. After the board is screwed down, the jumpers get a step of their own. Without them nothing works:

```json
{"title": "Push in the jumpers",
 "note": "3 × jumper (IC006), the small plugs with a wire loop, from the box of the power board (IA005).\nThey go into the side with five small sockets: SW0, SW1 and SW2.\nHold the plug, not the wire. Leave SW3 and SW4 empty.",
 "moves": [{"add": "jumper_sw0", "on": "ia005", "from": "+y", "by": "press"},
           {"add": "jumper_sw1", "on": "ia005", "from": "+y", "by": "press"},
           {"add": "jumper_sw2", "on": "ia005", "from": "+y", "by": "press"}]}
```

- `from` is the side that the board's sockets face in your design.
- Steps for lights and motors say: "Into CH1, on the side with the two large sockets."
- Which sockets need a jumper, and which a switch: `wires.md`, "Jumpers: when and where".
- The jumpers don't go into `buy`: five are in the box.
- In the step that tests it: "The white light on the board shines. If it doesn't, check the jumper in SW0. If only one device stays off, check the jumper in the SW with its number."

## `buy`

Only what isn't modeled: filament for each color, cells, glue and tape. The store has tape too, so give its ID (`find tape`). Never stock to cut, and nothing from another shop. A cable from `cable` is a part with its ID in the title, so the page lists and counts it by itself. For one that comes in the box with a module, use `--in=XA011`: it is then named so and isn't counted.

Order counts come from the copies, not packs. So give the number of packs in the shopping list of your reply: `packs AA093=10` works it out. Not in the steps.
