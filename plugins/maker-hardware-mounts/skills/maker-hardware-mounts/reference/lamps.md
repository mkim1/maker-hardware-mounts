# Lamps and light strips

## LED Lamp Kit MH001: the light puck

The usual way to light a printed lamp. One box holds a round light puck, 59.6 x 8 mm, fixed to a white USB cable with a switch in it, a round tape of 40 mm, and two BT3x12 flat head screws. Warm white, 5 V: any USB charger runs it.

| File | For |
|---|---|
| `mh001_a_cut` | the puck set into a base, flush |
| `mh001_c_mount` and `mh001_c_cut` | the puck on a base, in a ring that also holds the shade |
| `mh001_b_mount` | a holder for the switch, if it should not hang free |

- **The cable can't be unplugged.** The plug never fits through a cable hole. Keep the slot open on one side all the way to the edge of the base, and lay the cable in. The slot of 2.7 mm grips the cable, so it takes the pull, not the solder.
- Cable: 705 mm from puck to switch, 45 mm switch, 740 mm to the end of the plug. Plan where it leaves the lamp, and show it at that length.
- **Let the heat out.** Keep the two openings under the puck free: feet of 3 mm or more, or a raised rim with gaps. Leave an opening at the top of the shade too, or slots near it.
- **Hold it** with the tape (2 mm of floor is enough) or with the two screws (12 mm of floor). For the screws the person takes the front off the puck; say so in the steps.
- **Shade:** the ring is 64 mm wide outside, so the shade's opening is 64.4 mm, with three or four small ribs inside that reach 0.1 mm past the ring. It then lifts off for cleaning.
- The light spreads best when the shade starts 10 mm or more above the puck and nothing stands in front of it.

## Lights that join together

- Modules that snap together: the magnetic power connector XE003 (`fits.md`), an adapter XA016 where the power splits, and a Power Distribution Board IA005 in the base (`wires.md`, "Power").
- All lights on one board share its 1 A. Say in the guide how many modules that allows.

## How to print a shade

- A wall of 0.8 mm in white or light PLA glows evenly and hides the LEDs. 1.2 mm is dimmer and stronger. Keep the thickness the same everywhere, or the light gets spots.
- Slopes steeper than 45° from the bed and no supports: their marks show when the lamp is on.
- One wall in vase mode prints fast and has no seam. Otherwise put the seam in a corner.
- Give it a wide, flat first layer, so it stands without a brim.

## Other lights

| Light | Entry | Size to plan with | Power |
|---|---|---|---|
| Puck with remote, 16 colors | KC007 | see `info KC007` | its own cells |
| Tea lights, three colors | KC008 | all three have the same size | their own cell |
| WS2812B strip, 5 m (also in ZH037) | KA001 | 10 wide, about 2.1 high, an LED every 16.7 | 5 V and a controller |
| White COB strip, 5 m (also in ZH059) | KA003 | 12 wide, about 2 high, a smooth line | 24 V, 16 W per meter |
| White strip with USB | KA004 | 8 wide, about 1.2 high | 5 V |
| 256 LEDs on one strip | KA010 | 10 wide, about 2 high, 815 long | 5 V |
| Thin COB filaments | KA007 to KA017 | grooves tested with real parts, see `fits.md` | see `info` |

Widths are from the store. Heights of the tapes are estimates: measure before a tight cover goes on top.

**Channels for strips**
- `add KA001 project` gives a channel of 50 mm. Stretch it along the strip, or draw your own: 0.4 mm wider than the strip, 2.5 mm deep.
- A strip bends up and down, never sideways. Turn a corner with a loop of 30 mm radius standing on edge, or cut it at a mark and join the pieces with a corner clip.
- Cut only at the marks: KA001 between any two LEDs, KA003 every 16.7 cm. There is a solder joint every 50 cm on KA001 and KA003, every 100 cm on KA004: keep it on a straight stretch.
- Single LEDs show as dots. A white cover of 0.8 mm needs 10 mm or more of distance to hide them. COB strips don't need that.
- KA003 gets warm. Use PETG, ABS or ASA, or lay it on an aluminum strip, and keep the channel open to the air.
- Leave a home for the controller and its remote's receiver, and a slot for the cable.
