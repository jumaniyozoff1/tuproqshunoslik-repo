import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  validate,
  groups,
  create,
  empty,
  defaults,
  submit,
  score,
  pct,
} from "./src/core.js";
const data = validate(JSON.parse(fs.readFileSync("public/db.json")));
const map = new Map(data.map((q) => [q.id, q]));
for (const n of [37, 100, 150, 156, 170, 300])
  test("group " + n, () => {
    const a = groups(Array(n).fill(1));
    assert.equal(a.length, Math.ceil(n / 50));
    assert.equal(a.at(-1).length, n % 50 || 50);
  });
test("invalid", () => {
  for (const x of [
    [],
    [{}],
    [data[0], data[0]],
    [{ ...data[0], correctIndex: 4 }],
  ])
    assert.throws(() => validate(x));
});
test("all shuffled answers, duplicate submission, persistence", () => {
  let d = empty();
  d.sessions.a = create([...map.keys()], { ...defaults, random: true });
  for (let i = 0; i < data.length; i++) {
    const s = d.sessions.a,
      q = map.get(s.ids[i]);
    const v = s.orders[i].find((v) => v === q.correctIndex);
    d = submit(d, "a", i, v, map);
    assert.equal(submit(d, "a", i, v, map), d);
    d = JSON.parse(JSON.stringify(d));
  }
  assert.equal(d.best.a, 100);
  assert.equal(score(d.sessions.a, map), data.length);
  assert.equal(d.attempts, data.length);
});
test("retry", () => {
  let d = empty(),
    q = data[0];
  d.sessions.a = create([q.id], defaults);
  d = submit(d, "a", 0, (q.correctIndex + 1) % 4, map);
  d.sessions.b = create([q.id], defaults);
  d = submit(d, "b", 0, q.correctIndex, map);
  assert.equal(d.latest[q.id], q.correctIndex);
  assert.equal(d.best.a, 0);
  assert.equal(pct(43, 50), 86);
});
