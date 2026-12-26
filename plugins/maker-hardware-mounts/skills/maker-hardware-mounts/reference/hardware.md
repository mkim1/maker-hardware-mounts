# Working with hardware in a print

Short rules for designs that hold bought parts. The files of this skill already have the right room built in; use these rules for everything around them and for holes you draw yourself. Sizes in mm, for a 0.4 mm nozzle.

## Choose how a part is held

| Way | Good for | Watch |
|---|---|---|
| Self-tapping screw (BT) into plastic | boards, lids opened a few times | bite at least 2 x its diameter; 1.5 or more of plastic around the hole |
| Heat insert or nut with an M screw | lids opened often, high load | room for the iron, or a way to push the nut in |
| Crush ribs | bearings, dowel pins, anything round and hard | press in straight; made for once |
| Glue | magnets, light parts | room for the extra glue |
| Snap or lip | covers without load | a thin arm bends across layers only when it lies flat on the bed |

- **Crush ribs beat an exact hole.** Printers and filaments differ by 0.1 to 0.2. A hole 0.3 wider than the pin with three small ribs that reach 0.1 inside the pin's edge holds in all of them. `add DA016 project --fits=cut_ribs` has it for the D3 dowel pins; D2 and D5 have the same file. Start with a wide first millimeter, so that the pin finds its way.
- Load that tries to peel layers apart breaks prints first. Turn the part so that the load runs along the layers, or let a bolt go all the way through and press the layers together.
- Never hold a battery with a screw point, a sharp edge or a tight clamp.

## Magnets

**Which shape**
- Round: for almost everything, easy to press in.
- Bar: a strong hold along a long, narrow edge.
- Ring: a shaft or screw goes through the middle. Two that repel make a soft spring.
- Countersunk: held by a screw, so it stays without glue. The cone shows which side is out, so the poles are hard to mix up.

**What they can do**: hold a lid, stick to steel, snap to fixed positions, or push a part back when two repel.

**Poles.** Mixing them up is the most common mistake. Say in the build steps: stack the magnets, mark the same side of each, check against its partner before glue goes on.

**Socket you glue into**
- Hole 0.2 wider than the magnet. Depth: the magnet plus about 0.2, as a whole number of layers (0.24 with layers of 0.12), so the magnet ends just below the surface and the faces touch. A small chamfer at the edge helps.
- Slots in the wall of the hole, 0.4 to 0.8 wide and as deep as the hole, take the extra glue. The `_cut` files of this skill have them. Use thick superglue that suits metal and plastic.
- A socket that faces down when printed: one layer deeper, because its first layer sags.

**Hidden magnet, pushed in from the side**
- Pocket 0.4 wider and 0.2 higher than the magnet, with a tunnel to the nearest edge as wide as the magnet.
- Skin in front of it 0.4, or 0.6 for magnets of 15 and more. The thinner the skin, the stronger the hold.
- On an upright wall, open the tunnel up or down as printed.

**Hidden magnet, put in while printing**
- Pocket 0.3 wider and 0.4 deeper than the magnet, with a roof of 0.4 or more.
- The person sets a pause in the slicer before the first roof layer, glues the magnet, waits a minute, then goes on and watches the first two layers. Say so clearly in the steps. A steel nozzle can pull a loose magnet out.

## Flat roofs inside a part (bridges)

- Up to about 12 mm, most printers bridge well; up to 25 mm it usually works without support.
- Wider: make the gap smaller with a slope of 45 to 60° on both sides, 70° at most.
- No room for a slope: narrow supports that split the gap into short pieces, across the direction of the bridge.

## Holes with a step that print face down

A screw head pocket that faces the bed leaves the smaller hole hanging in the air. Three ways to print it:
- **Near an outer wall:** two thin steps. In the first layer above the pocket cut a groove as wide as the small hole that runs across the pocket; in the next layer a square around the small hole. Each layer then has short bridges only.
- **Room to spare:** a cone instead of the flat step, 45° or steeper. Best with flat head screws.
- **Large, or far from a wall:** support only inside the pocket.

Better still, turn the part so that the pocket faces up.

## Plastic near heat

PLA gets soft at about 55 °C. Near motors, LED strips over 5 W per meter, chargers and coils use PETG, ABS or ASA, and leave holes low and high so that air moves.

## Sources

In our own words, from guides by MakerWorld in the Bambu Lab forum: [magnet sockets](https://forum.bambulab.com/t/ways-to-optimise-a-magnet-socket/205493), [flush magnets](https://forum.bambulab.com/t/perfect-flush-magnet-fit/205491), [bridges](https://forum.bambulab.com/t/3-ways-to-improve-bridging-in-flat-roof-structures/192127), [holes without support](https://forum.bambulab.com/t/3-ways-to-fix-filament-sagging-in-supportless-holes/192129), [choosing magnets](https://forum.bambulab.com/t/using-magnets-in-3d-printing-1-applications-choosing-the-best-shape/163747), [practical tips](https://forum.bambulab.com/t/practical-tips-for-fdm-model-designing/163751). The person can look there for pictures.
