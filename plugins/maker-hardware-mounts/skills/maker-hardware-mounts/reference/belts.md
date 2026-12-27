# Moving parts: belts and gears

## Timing belts RD001 to RD015

All of them are closed loops with teeth on the inside and a smooth back. Lengths can't be changed, so the belt decides how far the axes stand apart.

| ID | Type | Teeth | Around, mm | Width, mm |
|---|---|---|---|---|
| RD001 | MXL | 53 | 107.7 | 3 |
| RD002 | MXL | 69 | 140.2 | 3 |
| RD003 | XL | 30 | 152.4 | 6.35 |
| RD004 | XL | 40 | 203.2 | 6.35 |
| RD005 | HTD 2M | 33 | 66.0 | 3 |
| RD006 | HTD 3M | 44 | 132.0 | 4 |
| RD007 | HTD 2M | 70 | 140.0 | 6 |
| RD008 | HTD 3M | 48 | 144.0 | 6 |
| RD009 | HTD 3M | 59 | 177.0 | 6 |
| RD010 | HTD 5M | 42 | 210.0 | 8 |
| RD011 | HTD 5M | 51 | 255.0 | 8 |
| RD012 | HTD 3M | 104 | 312.0 | 6 |
| RD013 | HTD 3M | 120 | 360.0 | 10 |
| RD014 | HTD 3M | 136 | 408.0 | 10 |
| RD015 | GT2 2M | 270 | 540.0 | 6 |

| Type | Tooth to tooth | Tooth height | Belt without teeth | Tooth width, root / middle / tip | Cord line above the rim | Least teeth on a pulley |
|---|---|---|---|---|---|---|
| MXL | 2.032 | 0.5 | 0.6 | 1.32 / 1.01 / 0.7 | 0.254 | 14 |
| XL | 5.08 | 1.22 | 1.05 | 3.22 / 2.31 / 1.42 | 0.254 | 10 |
| HTD 2M | 2 | 0.7 | 0.66 | 1.59 / 1.14 / 0.3 | 0.254 | 14 |
| HTD 3M | 3 | 1.12 | 1.23 | 2.19 / 1.74 / 0.45 | 0.381 | 12 |
| HTD 5M | 5 | 1.97 | 1.77 | 3.75 / 3.01 / 0.8 | 0.5715 | 14 |
| GT2 2M | 2 | 0.75 | 0.63 | 1.4 / 1.06 / 0.2 | 0.254 | 14 |

Sizes in mm, measured on Bambu's models. The cord line is the usual value for each type: it is where the belt neither stretches nor shrinks, so a toothed pulley is a little smaller than teeth x pitch / 3.1416.

```
node SKILL/scripts/get.mjs belt RD006 20 40
node SKILL/scripts/get.mjs pulley RD006 project --teeth=20 --bore=5
node SKILL/scripts/get.mjs pulley RD006 project --smooth=20
```

- `belt` gives the distance between the axes, the ratio, and how many teeth grip. For a smooth roller inside the loop write `d` and its diameter: `belt RD006 20 d30`.
- `pulley` writes the part: teeth cut to match, 0.1 mm of room on each side, rims that keep the belt on. `add RD006 project` copies a ready one.

**Teeth or smooth?**
- Teeth where the turn has to be passed on or stay in step: on the motor, on the driven shaft, on every axis that must not slip.
- Smooth where the belt only changes direction or gets its tension. On the back of the belt a roller is always smooth. Inside the loop a smooth roller works too, but it runs on the tips of the teeth and hums; make it 3 times the pitch or larger.
- To move a slide, clamp the belt between a flat plate and a plate with the same teeth. In a straight piece the grooves are one pitch apart, with the widths of the table plus 0.2 mm.

**Rules**
- 6 teeth or more should grip on the smallest pulley, and keep to the least number of teeth in the table.
- Make one axis adjustable by 1 to 2 mm, with a slot for its screw, or press a smooth roller on the back. Tight enough is when the long side gives 2 to 3 mm under a finger.
- Rims on one of the two pulleys are enough.
- Never glue a printed pulley to a smooth shaft: use a flat on the shaft, a set screw with a nut, or a pin.
- On belts with 2 mm from tooth to tooth the pulley's teeth are only about 0.5 mm wide. Print those with a 0.2 mm nozzle, or at least with Arachne walls.
- Print pulleys lying down with 4 walls. A bearing goes into the middle with `--bore=0` and the bearing's own `_cut` file.
- In the design, model the belt as one body, the stand-in or a loop of the right width, and turn the pulleys with a gear or belt relation so the Try it tab moves.

## Gear kits LA012 to LA023 for the 030 motor

- Six ratios, 1:21 to 1:105. Even numbers have one output shaft (`add LA012`), odd ones have a shaft on both sides (`add LA013`). The motor LA024 is bought separately.
- All twelve share the same distances: 11.15 mm between the two axes, gears of module 0.5, walls 16 mm apart. The mount is an open frame with a bed for the motor.
- For your own gears of module 0.5: teeth / 2 is the diameter where they meet, and two gears stand (teeth + teeth) / 4 mm apart. Teeth this small need a 0.2 mm nozzle. With a 0.4 mm nozzle use module 1 or more.
- The motor turns fast and the last shaft slowly: stop the design from forcing the last shaft by hand.

## Motors

Pages in the store sell several sizes under one name. All are here: N20 gear motors LA002 to LA004 (150, 400 and 1000 rpm, one body), N20 with an M3 threaded shaft LA005 to LA007 (three shaft lengths, one body), and the worm gear ones LA008 and LA009.

**Choose the motor together with the power** (`power.md`). A build with one cord is the goal.

| Motor | Turns per minute | Power | Take it for |
|---|---|---|---|
| N20 LA002, LA003, LA004 | 150, 400, 1000 | 5 V or 6 V from the Power Distribution Board IA005 | the first choice next to lights: same board, same cord |
| N20 worm gear LA008 | 25 | the same, only 0.05 to 0.1 A | slow turning, marble lifts, displays. It holds still when it is off |
| N20 threaded LA005 to LA007 | 400, 1000, 1000 | the same | moving something along a screw |
| N20 worm gear, two shafts LA009 | 130 | 2 to 4 V: one lithium cell, never USB | wheels on both sides, strong and slow |
| 030 motor LA024 | fast, for the gear kits | 1 to 8 V, 0.25 A | cars, with the receiver shield XA004 |
| TT motor LA001 | 59 | a USB plug of its own, soldered on | only when the motor is the one electric part in the design |

- Listed speeds are at 6 V. From USB (5 V) an N20 turns about a sixth slower. Work out pulleys and gears with that.
- A TT motor next to a light on the board IA005 means two cords. In its place: LA002 with a 2:1 belt or gears turns about 60 times a minute, close to the TT motor's 59, with twice the motor's pull. LA008 does slow turning by itself.
- A jammed motor draws the most. Leave play in the gears, so it never stalls.
