# Wires: in the design and in Build it

`data/wires.json` lists every cable: the ones sold on their own, the leads fixed to parts, and what comes in the box. `how` says where a length comes from:

- **listed**: from the store page.
- **measured on the real part**: to the base of its plug.
- **from photo**: measured on a listing photo against a plug of known size. Four wires with a listed length came out within 3 %.
- **from the 3D model**: the length drawn in Bambu's model of the part.
- **rough, from photo**: the wire is coiled or bent there. Count on 15 % either way, and ask the person to measure theirs if the route is tight.
- **unknown**: ask for a measurement.

Colors are what the photos show. They don't prove polarity. Say so where power is connected.

## In the design

1. **List the connections** from the sockets: `wires CODE` gives each socket's place and the side it faces. Which socket goes to which is in Bambu's manual. If the person hasn't said and you can't look it up, keep every likely route possible.
2. **Check the reach.** Add up the way that the cable really takes: out of the socket, along the walls and around posts. Keep at least 10 mm more than that. If the 100 mm cable doesn't reach, move a part, or take the 200 or 300 mm one.
3. **Leave room at the plug.** Keep about 15 mm free in front of a socket for the plug and the bend in its wires. A plug has to go in with the part in place, or the step that plugs it in has to come first.
4. **Give the wires a way.** A channel, a row of small hooks, or a clear strip along a wall. A channel is a little wider than all its wires side by side: a 3-pin SH1.0 cable has three 1 mm wires, so 4 mm wide and 3 mm deep. Round the edges that wires cross.
5. **Make openings for the plug, not the wire.** The plug has to fit through. A socket's own size in `info` is a safe guide. Add 1 mm on each side.
6. **Give the extra length a home.** Real length less the way it takes is what has to go somewhere, and it's often half of the cable. Work it out for each cable, and make the place part of the print:
   - **A winding post**: a plain round post in the floor. One turn around a 10 to 12 mm post takes up about 45 to 55 mm. Make it as high as the case allows, with a gap under the lid that is thinner than the wire, and keep 5 mm free all around it. Two cables can share a post, one above the other.
   - **A pocket** for thick or sheathed leads: fold them in loops of at least 30 mm. A 450 mm USB lead takes about 70 x 40 x 12 mm.
   - Keep it away from gears, joysticks, screws and the seam of a lid, and at least 10 mm from the coils of the wireless kit.
   - Never plan to cut a cable shorter or to squeeze the rest under a board.
7. **Hold the wire** near a plug that can be pulled: a hook, a post or a zip-tie slot 20 to 30 mm from the socket. Always do this for wires that leave the case.
8. **Moving parts** need a loop that never goes tight and never reaches the mechanism. For endless turning, use a slip ring (XA001 or XA002).

## Plugs

Draw the plug that the cable has. These files are in `data/plugs.json`, and `cable` copies them:

| File | Plug | Used by |
|---|---|---|
| `plug_sh2`, `plug_sh3` | SH1.0, white, 2 or 3 pins | buttons, joysticks, rocker switch, LED boards, fans, 030 motor |
| `plug_ph2` | PH2.0, white, 2 pins | AA and AAA battery cases, 18650 packs, power cables |
| `plug_xh2` | XH2.54, white, 2 pins | battery case XA012, 14500 battery, power switch, power input of the shields, coil of the wireless kit |
| `plug_servo` | servo plug, black, 3 pins | servos and push rods only |
| `plug_usb_a` | USB-A | TT motor, spotlights, power cables |

A servo's cable is flat: orange, red and brown side by side. The push rods LA010, LA011 and PG003 start with a twisted pair, then have a small board in shrink tube, then a servo cable. That board needs room of its own (the size is in the note).

## In Build it

`cable XC006 project joystick.socket_1 radio.socket_2 --name=joy_a` copies the plugs and prints everything below, filled in. The plugs are bodies of the design, joined to the sockets:

```
use joy_a_plug_1 = part("plug_sh3.part")
joint joy_a_plug_1_in = fixed(joystick.socket_1, joy_a_plug_1.mate, same_way: true)
use joy_a_plug_2 = part("plug_sh3.part")
joint joy_a_plug_2_in = fixed(radio.socket_2, joy_a_plug_2.mate, same_way: true)
```

In a sub-assembly, name the part inside it: `joystick.board.socket_1`.

**A cable is one piece, so show it as one piece: lay it out first, then plug it in.** Within a step, the page always plays the moves before the wires. A step with both puts a bare plug into the board, and its wires grow out of it afterward. Wires that are already there follow their plugs through every later step. So use two kinds of step:

1. **"Lay out the cables"**: a step with `wires` and no `moves`. The plugs lie loose on the table, and the page draws the wires between them. Put it before the first step that adds a plug, or a part with a lead fixed to it, such as a battery case. One such step can hold all the cables.
2. **"Connect ..."**: a step with only `moves`, which add the plugs. It has no `wires`.

```json
{"title": "Lay out the cables",
 "note": "Each cable is one piece with its plugs. Nothing is plugged in yet.\n1 × XC006 (100 mm, 3-pin SH1.0, black), in the box with XA011.",
 "wires": [{"color": ["black", "black", "black"], "d": "1 mm", "ends": ["attached", "attached"],
   "from": [["joy_a_plug_1", "-1 mm", "0 mm", "2.1 mm"], ["joy_a_plug_1", "0 mm", "0 mm", "2.1 mm"], ["joy_a_plug_1", "1 mm", "0 mm", "2.1 mm"]],
   "to": [["joy_a_plug_2", "-1 mm", "0 mm", "2.1 mm"], ["joy_a_plug_2", "0 mm", "0 mm", "2.1 mm"], ["joy_a_plug_2", "1 mm", "0 mm", "2.1 mm"]],
   "via": [["tray", "-48 mm", "26 mm", "4 mm"], ["tray", "-42 mm", "32 mm", "4.5 mm"], ["tray", "-36 mm", "26 mm", "5 mm"], ["tray", "-42 mm", "20 mm", "5.5 mm"], ["tray", "-48 mm", "26 mm", "6 mm"]]}]},
{"title": "Connect the joystick",
 "note": "The XC006 cable you laid out. The plugs go in only one way round. Don't force them.",
 "moves": [{"add": "joy_a_plug_1", "on": "joystick", "from": "+y", "by": "press"},
           {"add": "joy_a_plug_2", "on": "radio", "from": "-x", "by": "press"}]}
```

- Give the points, `via` included, where the cable lies in the finished design. The page bends the wires to reach plugs that are still loose.
- The two plugs of a cable can go in at different steps. Until then, the free one stays on the table with its wires.
- Draw each cable once. The command's "Some are joined while their parts lie apart" is expected here.

- `ends` are `attached`, because the plug is a body of its own. The page's own `plug` end draws a servo-like plug, which is wrong for all these cables. `solder` and `screw` are for bare wires.
- `color` has one color for each wire, in order. `d` is the thickness of one wire. Twisted pairs are drawn as two wires.
- `via` takes at most 12 points. For a winding post, put four or five around it, on a circle of the post's radius plus 1.5 to 2 mm, rising a little with each. Points for three wires side by side need more room: go one wire further out.
- The command prints the longest wire of each entry. **It should come to 85 to 100 % of the real length.** Much shorter means that the extra is missing from the picture and probably from the design. Longer means that the cable doesn't reach.
- The picture can't show a wire around a corner that is too tight. Look at the result from above.
- Plug a cable in while its socket is easy to reach, often before the board goes onto its posts. If the socket would then face a wall, the step order is wrong.
- Name the cable (ID, length, plug, colors) in the note where it's laid out, and its ID again where it's plugged in. Say where the extra goes in the step that puts it there: "Wind it once around the round post behind the joystick." List cables that come in the box as "in the box with XA011", and put only the others in `buy`.
- If you don't know which socket is right, say so in the note and name the manual.
