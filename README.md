![Rover Replay shows a 61.19 metre route with two dwell markers](overview.svg)

# Rover Replay

[![Tests](https://github.com/prottete/rover-replay/actions/workflows/test.yml/badge.svg)](https://github.com/prottete/rover-replay/actions/workflows/test.yml)  ·  **JavaScript · Node.js 22**  ·  [Project collection](https://github.com/prottete)

An offline route inspector for small robots. Replay timestamped XY measurements, scrub to an exact moment and jump between stops. The view preserves the aspect ratio of the recorded path.

## Open the sample

Download or clone the repository and open **index.html** in a modern browser. All scripts and styles are local. No map service, account or build step is required.

| Try this | Expected result |
| --- | --- |
| Press Play at 4× | The pointer follows the 51-second recording at accelerated speed. |
| Jump to the first stop | At 12.25 s the rover stays still for three seconds. |
| Select the second stop | At 37 s the second three-second dwell begins. |
| Scrub to the end | Total distance reads 61.19 m. |

[View the sample CSV](route.csv) · [Read the interpolation code](track.js)

## Load your own robot data

Use **Open CSV** with 2–10,000 points, at most 1 MB. The header and column order must match exactly. Times are nonnegative seconds and must increase by at least a microsecond. Use decimal numbers, without quoting or exponential notation. The absolute bound for each field is 10,000,000.

```csv
time_s,x_m,y_m
0,0,0
1,0.5,0.25
4,0.5,0.25
5,1.0,0.3
```

Use a local Cartesian frame with positive y pointing up. Raw latitude and longitude need conversion to metres first. The page reads the selected file in browser memory. The bundled route is synthetic.

## Under the hood

The parser accumulates segment lengths once. A binary search locates the two fixes surrounding the playback time. Position and travelled distance are interpolated linearly. Speed is the segment length divided by its duration. The pointer uses the outgoing segment at a corner. During a stop, its orientation is a placeholder.

The default stop detector groups consecutive segments at or below 0.05 m/s and marks groups lasting at least two seconds. Sensor noise can split a stop, and long gaps between samples can hide movement. The viewer draws straight lines through gaps.

Run `node --test` in Node.js 22+ for irregular timestamps, distance, stops, boundary conditions and input validation. GitHub Actions also runs `browser-check.cjs` in Chrome at 390 px and 1280 px. The optional check needs Playwright 1.58.2 and Chrome. To change the built-in demo, keep the CSV in `demo.js` synchronized with `route.csv`.

## Design reference

[Foxglove Studio](https://github.com/foxglove/studio) inspired the synchronized playback and telemetry readouts. This viewer uses a single CSV and SVG scene.
