import assert from "node:assert/strict"
import test from "node:test"
import letter from "./checks/letter.json" with { type: "json" }
import path from "./checks/path.json" with { type: "json" }
import { create, chooseLayout } from "./lesson.mts"

function exercise(bank, role, seen = [], draws = []) {
  let cursor = 0
  return create({ bank, role, seen, draw(limit) {
    const pick = draws[cursor++] ?? 0
    assert.ok(pick >= 0 && pick < limit)
    return pick
  } })
}

function verify(check) {
  const { view, grade, help } = check
  assert.deepEqual(Object.keys(view).sort(), ["kind", "options", "question"])
  const pattern = view.question.split("`")[1]
  const matches = name => name.length === pattern.length &&
    [...pattern].every((char, i) => char === "?" ? /[a-z]/.test(name[i]) : name[i] === char)
  assert.equal(new Set(view.options).size, 4)
  assert.equal(view.options.filter(matches).length, 1)
  for (const [index, text] of view.options.entries()) {
    const result = grade(index)
    assert.equal(result.correct, matches(text))
    if (result.correct) {
      assert.ok(help(4).includes(text))
      for (const step of [1, 2, 3]) assert.ok(!help(step).includes(text))
    } else {
      assert.ok(result.error && result.feedback)
    }
  }
}

test("ten whole questions, no repeats, one separate delayed check", () => {
  for (let i = 0; i < 10; ++i) {
    const check = exercise(letter, "primary", [], [i])
    assert.equal(check.itemId, `name-${i + 1}`)
    verify(check)
  }
  const seen = []
  for (let i = 0; i < 10; ++i) {
    const check = exercise(letter, i ? "fresh" : "primary", seen)
    assert.ok(!seen.includes(check.itemId))
    seen.push(check.itemId)
  }
  assert.equal(exercise(letter, "fresh", seen), null)
  verify(exercise(letter, "delayed", seen))
})

test("one key in all 24,360 unordered sets, checked against the pattern itself", () => {
  const sets = new Set()
  for (let right = 0; right < 6; ++right) {
    for (let a = 0; a < 28; ++a) {
      for (let b = a + 1; b < 29; ++b) {
        for (let c = b + 1; c < 30; ++c) {
          // Each prior pick removes a lower index from the remaining choices.
          const check = exercise(path, "primary", [], [0, right, a, b - 1, c - 2])
          verify(check)
          sets.add(check.view.options.toSorted().join("|"))
        }
      }
    }
  }
  assert.equal(sets.size, 24360)
})

test("all 24 orders grade by the displayed index and replay exactly", () => {
  const orders = new Set()
  for (let a = 0; a < 4; ++a) {
    for (let b = 0; b < 3; ++b) {
      for (let c = 0; c < 2; ++c) {
        const draws = [0, 2, 1, 3, 4, a, b, c]
        const check = exercise(path, "primary", [], draws)
        verify(check)
        assert.deepEqual(exercise(path, "primary", [], draws).view, check.view)
        orders.add(check.view.options.join("|"))
        assert.throws(() => check.grade(4))
        assert.throws(() => check.grade(-1))
      }
    }
  }
  assert.equal(orders.size, 24)
})

test("a fresh check changes the stem, and revisiting shows an example", () => {
  const seen = ["source"]
  for (let i = 0; i < 3; ++i) {
    const next = exercise(path, "fresh", seen)
    verify(next)
    seen.push(next.itemId)
  }
  assert.equal(exercise(path, "fresh", seen), null)
  verify(exercise(path, "delayed", seen))
  assert.equal(chooseLayout({ revisiting: true, suggested: "problem_first" }), "full_with_example")
})
