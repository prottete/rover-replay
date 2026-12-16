const test = require("node:test");
const assert = require("node:assert/strict");
const { readTrack, position, stops } = require("./track");
const header = "time_s,x_m,y_m\n";
const points = readTrack(header + "5,0,0\n7,3,4\n10,3,4\n11,3,6");

test("irregular intervals preserve speed and length", () => {
  assert.equal(points[1].speed, 2.5);
  assert.equal(points[3].distance, 7);
});
test("interpolation and clamping", () => {
  assert.equal(position(points, 6).x, 1.5);
  assert.equal(position(points, -1).t, 5);
  assert.equal(position(points, 12).y, 6);
});
test("stops use seconds, including final dwell", () => {
  assert.deepEqual(stops(points), [{ start: 7, end: 10 }]);
  assert.deepEqual(stops(points.slice(0, 3)), stops(points));
  assert.deepEqual(stops(points, 0.05, 4), []);
});
test("bad columns and timestamps show errors", () => {
  for (const bad of ["0,,2","0,0,0","-1,0,0","1,Infinity,0","3,1,2,3"]) {
    assert.throws(() => readTrack(header + "0,0,0\n" + bad));
  }
});
test("an exact corner uses the outgoing direction", () => {
  assert.equal(position(points, 10).heading, Math.PI / 2);
});
test("the demo contains two pauses", () => {
  const demo = require("./demo");
  assert.equal(stops(readTrack(demo)).length, 2);
});
test("the built-in demo and downloadable CSV agree", () => {
  const csv = require("node:fs").readFileSync(__dirname + "/route.csv", "utf8");
  assert.equal(csv, require("./demo"));
});
