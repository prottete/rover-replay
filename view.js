"use strict";
const get = id => document.getElementById(id);
const slider = get("time");
let data, points, project, previous, frame = null, version = 0;

function render(time) {
  const p = position(data, time);
  const tip = project(p);
  slider.value = p.t;
  get("clock").textContent = p.t.toFixed(2) + " s";
  get("distance").textContent = p.distance.toFixed(2) + " m";
  get("speed").textContent = p.speed.toFixed(2) + " m/s";
  get("position").textContent = p.x.toFixed(2) + ", " + p.y.toFixed(2);
  get("rover").setAttribute("transform", "translate(" + tip + ") rotate(" + (-p.heading * 180 / Math.PI) + ")");
  get("trail").setAttribute("points", points.slice(0, p.index + 1).concat([tip]).join(" "));
}

function pause() {
  cancelAnimationFrame(frame);
  frame = null;
  get("play").textContent = "Play";
}

function advance(now) {
  const dt = Math.min(0.25, (now - previous) / 1000);
  previous = now;
  const next = Number(slider.value) + dt * Number(get("rate").value);
  render(next);
  if (next >= data.at(-1).t) pause();
  else frame = requestAnimationFrame(advance);
}

function load(text, name) {
  const parsed = readTrack(text);
  pause();
  data = parsed;
  const xs = data.map(p => p.x), ys = data.map(p => p.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const scale = Math.min(710 / (Math.max(...xs) - Math.min(...xs) || 1),
    410 / (Math.max(...ys) - Math.min(...ys) || 1));
  project = p => [400 + scale * (p.x - cx), 250 - scale * (p.y - cy)];
  points = data.map(project);
  get("source").textContent = name + " · " + data.length + " FIXES";
  get("error").textContent = "";
  get("route").setAttribute("points", points.join(" "));
  get("markers").replaceChildren();
  get("stops").replaceChildren();
  const intervals = stops(data);
  if (!intervals.length) get("stops").textContent = "No stops";
  for (const { start, end } of intervals) {
    const button = document.createElement("button");
    button.textContent = start.toFixed(2) + " s · " + (end - start).toFixed(2) + " s dwell";
    button.onclick = () => { pause(); render(start); };
    get("stops").append(button);
    const [x, y] = project(position(data, start));
    const mark = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    for (const [key, value] of Object.entries({ cx: x, cy: y, r: 10, fill: "#ffc174" })) {
      mark.setAttribute(key, value);
    }
    get("markers").append(mark);
  }
  slider.min = data[0].t;
  slider.max = data.at(-1).t;
  render(data[0].t);
}

get("play").onclick = () => {
  if (frame !== null) return pause();
  if (+slider.value >= data.at(-1).t) render(data[0].t);
  previous = performance.now();
  get("play").textContent = "Pause";
  frame = requestAnimationFrame(advance);
};
slider.oninput = () => { pause(); render(+slider.value); };
get("file").onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  const current = ++version;
  event.target.value = "";
  try {
    if (file.size > 1000000) throw new Error("File exceeds 1 MB");
    const text = await file.text();
    if (version === current) load(text, "LOCAL TRACK");
  } catch (error) {
    if (version === current) get("error").textContent = error.message;
  }
};
get("reset").onclick = () => { version++; load(demoCSV, "SYNTHETIC ROUTE"); };
get("reset").onclick();
