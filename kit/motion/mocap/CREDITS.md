# Motion capture credits

The clips here are trimmed, 30 fps, re-scaled joint positions (not raw BVH) made by `build.mjs` from the
**CMU Graphics Lab Motion Capture Database**: http://mocap.cs.cmu.edu/

> The data used in this project was obtained from mocap.cs.cmu.edu.
> The database was created with funding from NSF EIA-0196217.

Licence, as checked on 2026-12-01:
- Home page (http://mocap.cs.cmu.edu/): "This dataset of motions is free for all uses."
- FAQ (http://mocap.cs.cmu.edu/faqs.php): "This data is free for use in research projects. You may include this data in
  commercially-sold products, but you may not resell this data directly, even in converted form." Citation requested as above.
- BVH conversion by Bruce Hahne (cgspeed), mirrored at https://github.com/una-dinosauria/cmu-mocap; its READMEFIRST.txt
  quotes CMU: "This data is free for use in research and commercial projects worldwide."

So the motions may be used in films of any kind, but these files must not be sold on their own (even converted). That fits
this repository's noncommercial licence; do not package or sell the clips as a motion pack.

Bandai Namco Research Motiondataset was not used: its CC BY-NC-ND 4.0 licence forbids derivatives.

| Clip | CMU trial | Seconds used | Motion |
|---|---|---|---|
| idle | 137_28 | 0.6–4.6 | standing wait (breathing, weight shift) |
| walk | 02_01 | one cycle from 0.4–2.4 | walk (looped) |
| run | 35_17 | one cycle from 0.3–1.2 | run / jog (looped) |
| wave | 111_37 | 0.3–2.8 | wave, right hand |
| point | 13_27 | 2.9–7.2 | directing traffic, arm out and pointing |
| sit | 143_18 | 0.5–2.2 | sit down |
| stand | 143_18 | 2.2–3.6 | stand up |
| fall | 90_18 | 0.4–2.2 | fall backwards (rug pulled) |
| getup | 139_18 | 0.5–5.2 | get up from lying on the back |
| pickup | 137_27 | 5.0–7.5 | bend and pick up |
| jump | 16_01 | 0.4–2.4 | jump on the spot |

Rebuild: download the trials' `.bvh` from the mirror (`data/<subject>/<trial>.bvh`) into a folder, then
`node kit/motion/mocap/build.mjs <folder>`.
