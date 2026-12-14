import test from "node:test";
import assert from "node:assert/strict";
import { samples, matches, tomorrow } from "../app/study.ts";
test("pilot answer keys and sources", () => {
  assert.deepEqual(
    samples.map((l) => l.quiz.answers[l.quiz.correct]),
    ["4/8", "Beta(6, 5)"],
  );
  assert.deepEqual(matches(samples[0].pages, " NUMERATOR "), [1]);
  assert.deepEqual(matches(samples[1].pages, "posterior"), [1]);
  assert.deepEqual(matches(samples[0].pages, "brand"), []);
  assert.deepEqual(matches(samples[1].pages, " "), []);
});
test("next review uses the local calendar across years", () => {
  assert.equal(
    tomorrow(new Date(2026, 11, 31, 23, 40)),
    new Date(2027, 0, 1).getTime(),
  );
});
