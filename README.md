# Maker hardware mounts

Mounts, holes and look-alike models for the parts in Bambu Lab's Maker's Supply store, for people who design 3D prints with Claude. Ask for a remote control, a lamp or a small robot, and Claude uses real sizes instead of guessing: where the screws go, how wide a bearing pocket is, how long the cable is.

This is an unofficial project. It isn't made or supported by Bambu Lab. 

## What you get

- 379 entries: screws, nuts, heat inserts, magnets, bearings, springs, CyberBrick boards, motors, servos, gears, timing belts, fans, batteries, lamp kits, LEDs.
- Ready-made files for Claude's 3D Builds, plus plain numbers that Claude can use in other CAD programs.
- Models of the real parts in their real colors, so the assembly steps look like what is on your desk.
- Store IDs, pack sizes and wire lengths.
- Preferred parts: common ones that many makers have at hand, such as the 608 bearing EA027 or the magnet CB004, come first when they suit the design. Every other part stays available.
- Short guides: magnets, crush ribs, bridges, lamps, belts and pulleys, and power: one cord for the whole design where possible.
- An honest mark on each fit: tried with real hardware, expected to fit because the same design was tried in another size, or not tried yet. So far 165 of 379 entries have a fit that was tried and works. See [the tested list](TESTED.md).

## Try it

After you install the plugin, ask Claude things like:

- "Design a desk remote with the CyberBrick joystick and a button, and show me how to build it."
- "Make a holder for the 030 motor that I can screw to a wall."
- "Make a bedside lamp with the LED Lamp Kit, with a shade I can lift off."
- "Drive a turntable with a timing belt at a ratio of 1 to 3."
- "Which Maker's Supply magnet fits a 12 mm thick lid, and how do I press it in without glue?"

## Install

In Claude on the web or in the desktop app:

1. Open [claude.ai/customize/plugins](https://claude.ai/customize/plugins).
2. Choose **Add**, then **Add marketplace**, and enter `mkim1/maker-hardware-mounts`.
3. Open **maker-hardware-mounts** in the list and choose **Add**.
4. Start a new chat.

In Claude Code:

```
claude plugin marketplace add mkim1/maker-hardware-mounts
claude plugin install maker-hardware-mounts@maker-hardware-mounts
```

## How it works

The plugin holds one skill: instructions, a list of parts, and text files with the shapes. It has one small script in two files, `get.mjs` and `cable.mjs` in `skills/maker-hardware-mounts/scripts/`, which finds parts, copies their files into your project folder, draws cables there and checks the build steps. It needs Node, reads only the plugin's own folder and your project, and doesn't use the network. The plugin collects nothing.

## Test pieces

`test-plates/` holds six Bambu Studio projects with small labeled pieces, so you can check the fits on your own printer: `fit-tests-6-plates` covers most of the library, `press-fit-tests` the bearings, `magnet-grip-test` compares magnet sockets without glue, and `retest-plate`, `retest-plate-2`, `retest-plate-3`, `bar-magnet-test` and `strap-test` hold pieces that were changed after a test. They are set up for an H2C with a 0.4 mm nozzle and PLA.

## Good to know

- Most fits are not tested yet. Print a small test piece before a big part.
- Sizes come from Bambu's models and store listings. Where neither has a size, the entry says so. Some wire lengths were measured from photos and are marked.
- Fits were set for PLA with a 0.4 mm nozzle.

## Help

Found a wrong size, or tried a fit with real parts? [Open an issue](https://github.com/mkim1/maker-hardware-mounts/issues) with the part's code, your printer and filament, and how it fit.

License: MIT.
