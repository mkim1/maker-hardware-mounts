# Power: one cord for the whole design

Read this before you choose a light, a motor or a battery. Based on Bambu's four articles "Power System Plan" (links at the end) and the store's own tables, in our words.

## Start with the cord, not with the parts

A design should have **one power cord, or none**. List everything electric first, then pick parts that can share one supply. `power` checks the list:

```
node SKILL/scripts/get.mjs power IC001 IA005 LA008+IA007 KA009
```

It counts the cords, compares the volts, adds up the amps, and names what is over a limit. `+IA007` marks a part that hangs on a potentiometer.

**The usual mistake:** lights on a Power Distribution Board IA005, and a TT motor LA001 for the movement. The motor's USB plug is soldered on, so the person needs two ports. An N20 motor on the same board does the job with one cable. `belts.md`, "Motors", says which one.

**A good example:** a marble run with a strip KA009, a worm gear motor LA008 and a potentiometer IA007, all on one board IA005 with the USB cable from its box. About 0.3 A, one cord.

## Five kinds of electric parts

Stay within one kind if you can. Mixing them is what adds cords.

| Kind | Parts | Goes together with |
|---|---|---|
| **Modules with small plugs** | N20 motors LA002 to LA008, motor LA024, fans JA001 and JB001, LED boards KB001 and KB002, COB strips KA007 to KA009 | each other, on one board IA005. The first choice as soon as a design does more than one thing |
| **CyberBrick** | servos, push rods, RGB LEDs KB003, motors, on the receiver shield XA004 | each other, on one battery pack |
| **A cell of its own** | puck KC007, tea lights KC008, waterproof lights KC020, clock MH011, thermometers XF001 and XF002 | anything: they add no cord |
| **A USB plug or adapter that can't come off** | TT motor LA001, light puck MH001, strip KA004, strip KA001 with its controller, 24 V strip KA003 | nothing else with a cord. Right for a simple design with just that one part |
| **Whole kits** | levitation ZC008, wireless lighting KC023, wireless charger K012, backlights KC009 and KC010, bubble machine ZC006, vacuum ZC011 | stay on their own supply. Add only parts with their own cells |

**When two seem needed,** in this order:
1. Swap the part: an N20 for the TT motor, KB001 or KA009 for the light puck, KA007 to KA009 for the USB strip.
2. Give the extra part a cell of its own: a puck KC007 next to a kit or a TT motor.
3. Keep both, let them leave the design at one spot, and tell the person: "It needs two USB ports", and why. The charger XB006 has two ports, so both cords end in one wall socket.

Two are right when the voltage differs (a 24 V strip next to 5 V parts), when a kit brings its own adapter, when 2 A is not enough, or when no N20 is strong enough. Never force one supply on parts that need different volts.

## Choose the source

| The design | Source | Notes |
|---|---|---|
| Stands in one place | USB cable IC001, in the box of IA005 | 5 V. The port sets the limit: USB 2.0 gives 0.5 A, USB 3.0 gives 0.9 A, a charger more. Above 0.5 A, say so in the guide |
| Stands in one place, cord should come off | USB-C socket XC009 | 5 V, usually 1.5 to 3 A. The person uses a USB-C cable of their own |
| Gets carried around, a few lights or a small motor | battery case IA003 (4 AA) or IA004 (4 AAA) | 6 V, with a switch. AA lasts much longer than AAA |
| Very little room | power set ZC003 | 3.7 V, 500 mAh, 0.5 A at most, with switch and USB-C charging. Lights are dimmer and motors slower than at 5 V |
| Runs long, or has the 3 V motor LA009 | cell PC001 with charger XB001 | 3.7 V, 2600 mAh, 3 A |
| Car or strong motors, CyberBrick | pack PC003 on XA004 with charger XB003 | 7.4 V, 800 mAh, 3 A. A switch XA007 between them |
| CyberBrick remote | battery case XA012 (3 AAA) on XA005 | 4.5 V |

- **PC002 has the plug that fits IA005, but not the voltage:** full, it has 8.4 V, and the board takes 7.4.
- **How long it runs:** capacity divided by what everything draws. 800 mAh at 400 mA is about 2 hours. `power` does it for packs.
- **Room:** the case or pack must come out, its switch and charging port stay reachable, and its cover screw too. Never screw or press against a lithium cell.

**Which cells to name in the guide**

| Cells | Good for |
|---|---|
| Alkaline, 1.5 V | the default. Take them out when empty or stored: they leak |
| Rechargeable lithium with 1.5 V | the best choice for things in daily use |
| Lithium iron, 1.5 V, not rechargeable | long life, no leaks, more expensive |
| NiMH, 1.2 V | lights dimmer, motors slower. Not for the CyberBrick remote: three give 3.6 V, it needs 4.5 |
| Carbon-zinc ("heavy duty") | nothing here. AAA gives about 15 mA, AA about 50 mA |

## Volts first, then amps

1. **Volts.** Every part on one supply must take its voltage. Too little: slow and dim. Too much: hot, then broken. The parts marked with a different range in the table need a supply of their own or a swap.
2. **Amps.** Add up what everything draws, and stay under each thing the current passes: source, board, switch, splitter, connector, slip ring. Aim for 80 % of the limit.

| Passes through | At most |
|---|---|
| Power Distribution Board IA005 | 1 A for its four channels together. It switches off above that |
| Switch IA006 | 1 A |
| Potentiometer IA007 | 0.4 A, 6 V. **Count the part on it at 1.5 times its current:** KA009 becomes 0.33 A and fits. LA002 becomes up to 0.6 A and does not; LA004 and LA008 fit |
| Adapters XA013, XA014, splitter XA016 | 1 A |
| Magnetic connector XE003 | 5 V, 1 A |
| Slip rings XA001, XA002 | 2 A for each wire |
| Switch XA007, shield XA004 | 3 A |
| USB speed controller IA002 | 5 W, for a TT motor alone |

- A light and a motor each get a potentiometer of their own, in their own SW socket.
- Over 1 A: shorter strips, fewer lights, a smaller motor. Or a second board IA005 behind the OUT of the first: each has its own 1 A, and it stays one cord. The USB cable carries 2 A, and the person then needs a charger that gives that much. A second supply comes last.
- **On XA004,** motor sockets give the battery's voltage, but the servo and LED sockets give 5 V made from it. There, compare watts (volts times amps), not amps.

| Part | Volts | Amps to plan with | Cord |
|---|---|---|---|
| LA002 | 3 to 7 | 0.4 | none |
| LA003 | 3 to 7 | 0.31 | none |
| LA004, LA006, LA007 | 3 to 7 | 0.14 | none |
| LA005 | 3 to 7 | 0.31 | none |
| LA008 | 3 to 7 | 0.1 | none |
| LA009 | 2 to 4 | 0.8 | none |
| LA001 | 4 to 5 | not listed (0.055 without load) | its own |
| LA024 | 1 to 8 | 0.25 | none |
| LA010, LA011 | 5 | 0.25 | none |
| PG003 | 5 | 0.36 | none |
| PG001 | 4.8 to 6 | 0.7 | none |
| PG002 | 4.8 to 6 | 0.55 | none |
| JA001 | 5 | 0.3 | none |
| JB001 | 5 | 0.15 | none |
| KB001 | 3.7 to 6 | 0.06 | none |
| KB002 | 3.7 to 6 | 0.012 | none |
| KA007 | 3.7 to 6 | 0.07 | none |
| KA008 | 3.7 to 6 | 0.11 | none |
| KA009 | 3.7 to 6 | 0.22 | none |
| KB003 | 5 | 0.036 | none |
| KA010 | 3.7 to 4.2 | 2.5 | none |
| KA001 | 5 | not listed | its own |
| KA004 | 5 | not listed | its own |
| KA003 | 24 | not listed | its own |
| MH001 | 5 | 0.6 | its own |
| KC026 | 5 | 0.1 | its own |
| KC027 | 5 | 0.2 | its own |
| FAZ007 | 5 | 1 | its own |
| KC009, KC010 | 5 | 2 | its own |
| KC023 | 5 | 2 | its own |
| ZC008 | 12 | 2 | its own |
| K012 | 5 | not listed | its own |

"Not listed" means that the store gives no number. Don't invent one: leave plenty of room, and tell the person.

## Which cable from what to what

All of these plug in. Lengths and plugs: `wires CODE`.

**Without a program**

```
USB cable IC001, USB-C socket XC009, case IA003 or IA004, cell PC001
  -> IN of the board IA005
       SW sockets: jumper IC006, switch IA006, potentiometer IA007, button XA008 (on while held)
       CH sockets: N20 motor, LED board, COB strip     with the wire pair IC004 (100 mm), IC005 (50), IC007 (200), XC014 (300)
                   motor LA024, fans JA001 and JB001   with their own lead
```

**One small device, no board**

- Source with a PH2.0 plug, one device, one switch: the Y cable XC003. No switch: XC004.
- Power set ZC003: cable XC007 from its MOTO socket to an N20, an LED board or a strip. For LA024, the adapter XA013 goes between.

**CyberBrick**

```
pack PC003 -> cable XC005 -> switch XA007 -> shield XA004 with core XA003
       LED socket:     cable XC006 -> hub XA006 -> RGB LEDs KB003
       motor sockets:  LA024 with its own lead
       servo sockets:  servos PG001 and PG002, push rod PG003. Longer: XC011. Two on one socket: Y cable XC012
```

- **A wire that is too short:** XA013 joins two SH1.0 cables in a row.
- **Power into something that turns:** a slip ring XA001 or XA002, so no cable winds up.
- **Power between modules that people take apart:** the magnetic connector XE003 (`fits.md`).

## Say this in the guide

- How it is powered, how many cords, and which charger, port or cells. "One USB cable, any charger" is the best sentence it can have.
- Packs are charged only with their own charger from the store, by an adult, and not left alone. Use a plain 5 V USB port for them, not a fast charger.
- Button cells and loose magnets are dangerous when swallowed. Close them in with a screw, and keep them away from children.
- Unplug before changing any wiring.

## Sources

Bambu Lab forum, "Power System Plan: Models Come Alive!": [parts and systems](https://forum.bambulab.com/t/power-system-plan-models-come-alive-1/231513), [sources](https://forum.bambulab.com/t/power-system-plan-models-come-alive-2/232635), [volts, amps and power](https://forum.bambulab.com/t/power-system-plan-models-come-alive-3/233826), [examples](https://forum.bambulab.com/t/power-system-plan-models-come-alive-4/236819). Numbers for single parts are from the store pages. Where the two differ, this guide takes the lower one.
