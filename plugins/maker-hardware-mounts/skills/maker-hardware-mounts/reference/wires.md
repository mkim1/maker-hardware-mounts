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
3. **Leave room at the plug.** Keep about 15 mm free in front of a socket for the plug and the bend in its wires. In a small case, go no lower than the table in "Room past the plug". A plug has to go in with the part in place, or the step that plugs it in has to come first.
4. **Give the wires a way.** A channel, a row of small hooks, or a clear strip along a wall. A channel is a little wider than all its wires side by side: a 3-pin SH1.0 cable has three 1 mm wires, so 4 mm wide and 3 mm deep. Round the edges that wires cross.
5. **Make openings for the plug, not the wire.** The plug has to fit through. A socket's own size in `info` is a safe guide. Add 1 mm on each side.
6. **Give the extra length a home.** Real length less the way it takes is what has to go somewhere, and it's often half of the cable. Work it out for each cable, and make the place part of the print:
   - **A winding post**: a plain round post in the floor. One turn around a 10 to 12 mm post takes up about 45 to 55 mm. Make it as high as the case allows, with a gap under the lid that is thinner than the wire, and keep 5 mm free all around it. Two cables can share a post, one above the other.
   - **A pocket** for thick or sheathed leads: fold them in loops of at least 30 mm. A 450 mm USB lead takes about 70 x 40 x 12 mm.
   - Keep it away from gears, joysticks, screws and the seam of a lid, and at least 10 mm from the coils of the wireless kit.
   - Never plan to cut a cable shorter or to squeeze the rest under a board.
7. **Hold the wire** near a plug that can be pulled: a hook, a post or a zip-tie slot 20 to 30 mm from the socket. Always do this for wires that leave the case.
8. **Moving parts** need a loop that never goes tight and never reaches the mechanism. For endless turning, use a slip ring (XA001 or XA002).

### Room past the plug

The wires leave a plug straight and then have to turn. Thin ones turn right behind it. The two thick wires of a battery or power cable are stiffer, and can push a lid open. So the least room depends on the plug:

| Plug | Used by | Stands out of its socket | Least room past the plug | From the mouth of the socket |
|---|---|---|---|---|
| SH1.0 | buttons, joysticks, small boards | 2.1 mm | 3 mm | 5 mm |
| PH2.0 | AA and AAA cases, 18650 packs, power cables | 2.2 mm | 5 mm | 7 mm |
| XH2.54 | CyberBrick battery PC003, battery case XA012, power switch XA007, power input of the shields | 2.3 mm | 8 mm | 10 mm |

- Measure from the back of the plug, over its whole width, to the nearest wall, board or battery, with the case closed. A corner that comes closer counts too.
- These are the least, for a case where every millimeter counts. Give more where there's room.
- With less than about 15 mm, a hand can't push the plug in once the board is screwed down. Make "plug in the cable" the step before the board goes in.
- Where the numbers come from: the thickness of the wires (1, 1.2 and 1.4 mm) and a photo of one build with SH1.0 and XH2.54 cables. No print has tested the limits yet, so say so when a design goes near them.
- Not enough room for an XH2.54? Turn the board so that its socket faces along the case, not at a side wall.

## Power

How to plan the power of a whole design, with one cord if possible, is in `power.md`. This part is about the board.

Without a CyberBrick board, power goes through the Power Distribution Board IA005. A USB cable, a cable to a second board and five jumpers are in its box.

**The board has two sides, and they are not alike.** On its posts, the switch side is on top and the device side underneath.

| Side | Sockets | Frames of the stand-in | What goes in |
|---|---|---|---|
| **Switch side**, five small sockets | SW0, the main switch | `socket_3` | a jumper IC006, a switch IA006 or a potentiometer IA007 |
| | SW1, SW2, SW3, SW4 | `socket_11`, `_10`, `_9`, `_8` | the same, each for the CH with its number |
| **Device side**, four small and two large sockets | CH1, CH2, CH3, CH4 | `socket_7`, `_4`, `_5`, `_6` | lights, motors, fans |
| | IN | `socket_2` | USB cable IC001 (in the box) or a battery case, up to 7.4 V |
| | OUT | `socket_1` | the next IA005, for more channels |

- **Never mix the sides up.** A light in an SW socket, or a switch or jumper in a CH socket, can cause a short circuit. The small sockets all look the same and take the same plug, so say in the step which side it is and which name is printed beside the socket.
- **IN and the CH sockets are underneath.** If a hand can't get there once the board is screwed down, plug those cables in first.

### Jumpers: when and where

An empty SW socket means "off". So **SW0 and the SW of every CH in use need something in them**: a switch where the person wants one, a jumper everywhere else. A jumper IC006 is one small plug with a loop of wire, and it means "always on".

| What the person wants | SW0 | SW of each CH in use |
|---|---|---|
| On as soon as it is plugged in, or a battery case or cable with its own switch | jumper | jumper |
| One switch for everything | switch IA006 | jumper |
| A switch for each device | jumper | switch IA006 |
| A dimmer or speed knob for one device | jumper or switch | potentiometer IA007 there, a jumper or switch at the others |

- Leave the SW of an unused CH empty. Two lights in CH1 and CH2 that are always on take three jumpers: SW0, SW1, SW2.
- `add IA005 project` also writes the jumper, `ic006.part`, and prints how it joins the board. Show one for each socket that needs it, and give the jumpers a step of their own (`build-it.md`).
- A jumper goes nowhere else. On a magnetic connector, a splitter or a CH socket it is a short circuit.
- Switches and potentiometers connect with the wire pair IC004 from their box.
- **Potentiometer IA007:** at most 0.4 A and 6 V. In SW0 that is the sum of all channels. It gets warm: leave air around it, and keep plastic from touching its parts.

### How much it can carry

- **Protection is built in.** Above 1 A in total, or with a short circuit on a channel, the board switches off and its white light goes out. So no part behind it, such as a 1 A connector or splitter, needs a fuse. Say in the guide how to get going again: take away the cause, then turn SW0 off and on, or pull the USB plug if SW0 has a jumper.
- **Stay below 1 A.** `power IC001 IA005 LA008 KA009=2` adds up what everything draws. Leave some room, about 0.8 A for something that stays on. Four KA009 already draw 880 mA. If people can add modules, say how many fit.
- **Over the limit?** Shorter strips, fewer lights or a smaller motor first. Or a second board: its IN on the OUT of the first, with the PH2.0 cable from the box. IN and OUT are joined straight through, so each board guards its own 1 A, and one USB cable still does for both. The port or charger must then give the sum, and the USB cable IC001 carries 2 A.
- Which source, which motor, which cable from what to what: `power.md`.

## Plugs

`cable` draws the plug that the cable has. As single part files, for another use, they are in `data/plugs.json`:

| File | Plug | Used by |
|---|---|---|
| `plug_sh2`, `plug_sh3` | SH1.0, white, 2 or 3 pins | buttons, joysticks, rocker switch, LED boards, fans, 030 motor |
| `plug_ph2` | PH2.0, white, 2 pins | AA and AAA battery cases, 18650 packs, power cables |
| `plug_xh2` | XH2.54, white, 2 pins | battery case XA012, 14500 battery, power switch, power input of the shields, coil of the wireless kit |
| `plug_servo` | servo plug, black, 3 pins | servos and push rods only |
| `plug_usb_a` | USB-A | TT motor, spotlights, power cables |

**Very delicate:** the four wires of the RGB LED KB003 break off easily where they are soldered on. Leave the first 10 mm behind the LED straight and loose, wind only the part near the plug, and warn the person in the step (`build-it.md`, "LEDs with delicate wires").

A servo's cable is flat: orange, red and brown side by side. The push rods LA010, LA011 and PG003 start with a twisted pair, then have a small board in shrink tube, then a servo cable. That board needs room of its own (the size is in the note).

## Draw the cable

A real cable is one thing: two plugs with wires between them. So it is one part in the design, lying where it ends up. The person sees it whole on the table in "Gather the other parts", and it goes in as a whole.

1. Place the boards and modules first. Save where they are with the 3D Builds command: `... project --places > places.txt`.
2. Draw each cable from socket to socket:

```
node SKILL/scripts/get.mjs cable XC006 project joystick.socket_1 radio.socket_2 --places=places.txt --name=joy_a --in=XA011 --via="20,-5,9 post:42,-12,8,5"
```

- In a sub-assembly, name the part inside it: `joystick.board.socket_1`.
- `--via` lists the places that the cable passes. They are in the axes of the assembly, or of the part named in `--axes=tray`: use that when the tray is moved or stands at a slant, because its posts do too. Without `--via`, the cable goes straight. Two to four points are enough. Keep them 8 mm or more from a plug and from each other, or the bends get sharp.
- `post:x,y,z,r` leads it around an upright round post of radius r from height z on, and winds up what is left of the length. A fifth value sets the turns yourself, as in `post:42,-12,8,5,1`; `cw` there winds the other way.
- `--in=XA011` is for a cable that comes in that part's box. Leave it out for one that has to be bought.
- A cable with three ends takes three places, and `--via2` for its second branch.

3. Read what it says. It names a cable that is too long, too short, too sharply bent or that runs into itself, and where. Change the points until it's content. **The drawn length should come to 85 to 100 % of the real one.** Much less means that the extra is missing from the design too.
4. Add the printed lines to the assembly and build. An overlap of the cable with a wall, a post or the lid is real: move a point.
5. When a part at one of its ends moves, save the places again and run the same line again. It stands at the top of the cable's file. This also holds for a slider that moves a socket: say in your reply that the cables show the default sizes.

**A lead that is fixed to a part**, such as the battery case's, starts at the spot where it leaves the part, in the part's own axes, with the side it leaves from. For the XA012 that is `battery_case@11.5,31.5,8,+y`:

```
node SKILL/scripts/get.mjs cable XA012 project battery_case@11.5,31.5,8,+y radio.socket_1 --places=places.txt --name=battery_lead --via="30,1,5 post:51,-12,5,4"
```

It also writes a small sub-assembly of the part with its lead, so that both lie on the table as one thing and go in together. On the next run the part is called `battery_case.unit`.

## In Build it

One step for each connection, with one move. The step names nothing but the cable, because the plugs are part of it:

```json
{"title": "Connect the joystick",
 "note": "1 × XC006 (100 mm, 3-pin SH1.0, black), in the box with XA011.\nPlug one end into the joystick and the other into the shield. The plugs go in only one way round. Don't force them.\nWind the spare length once around the round post.",
 "moves": [{"add": "joy_a", "on": "joystick", "from": "+z", "by": "press"}]}
```

- Name every cable, and every part with a lead, in `"flexible": ["joy_a", "battery_case"]` beside `steps`: they bend into place in real life, and the page would otherwise call their way blocked.
- Add a cable after the parts at **both** ends are in place, and don't move those parts afterward. The one exception is a socket that can't be reached then: add the cable first, and start the note of the step that adds the board with "Plug in the cable, then set the board down."
- **Don't draw a cable with the `wires` of a step.** Its plugs would lie on the table as bare plugs, and the page bends such wires while parts still move, so that they swing to a wrong place first and then jump. `wires` are right only for a part that comes with bare wire ends.
- A cable across a hinge or a slide is drawn for the position in which the thing is built. Say so, and leave it a loop.
- Name the cable (ID, length, plug, colors) in the note, and say where the extra goes: "Wind it once around the round post behind the joystick."
- If you don't know which socket is right, say so in the note and name the manual.
