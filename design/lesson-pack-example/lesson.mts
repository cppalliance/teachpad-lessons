// The proposed TypeScript SDK supplies validated bank data and a replayable draw.
type Role = "primary" | "fresh" | "delayed"
type Draw = (exclusiveLimit: number) => number
type Labels = Readonly<Record<string, string>>
type Item = { id: string, role: Role, question: string } & (
  | { kind: "fixed", options: Labels, answer: string, errors: Labels }
  | {
      kind: "pool"
      correct: Labels
      incorrect: Readonly<Record<string, { text: string, error: string }>>
      draw: { correct: 1, incorrect: number }
    }
)
type Bank = { items: readonly Item[], errors: Labels, help: readonly string[] }
type Request = {
  bank: Bank
  role: Role
  seen: readonly string[]
  draw: Draw
}
type Option = { text: string, error: string | null }
type Exercise = {
  itemId: string
  view: { kind: "choice.single", question: string, options: string[] }
  grade: (index: number) => { correct: true } | { correct: false, error: string, feedback: string }
  help: (rung: number) => string
}

function take<T>(values: readonly T[], count: number, draw: Draw) {
  const remaining = [...values]
  const picked: T[] = []
  if (count > remaining.length) throw new Error("Too few candidates")
  while (picked.length < count) {
    const [next] = remaining.splice(draw(remaining.length), 1)
    if (next === undefined) throw new Error("Invalid draw")
    picked.push(next)
  }
  return picked
}

function choices(item: Item, draw: Draw): Option[] {
  if (item.kind === "fixed") {
    return Object.entries(item.options).map(([id, text]) => {
      if (id === item.answer) return { text, error: null }
      const error = item.errors[id]
      if (!error) throw new Error("Missing misconception")
      return { text, error }
    })
  }
  const right = take(Object.values(item.correct), item.draw.correct, draw)
  const wrong = take(Object.values(item.incorrect), item.draw.incorrect, draw)
  return [...right.map(text => ({ text, error: null })), ...wrong]
}

export function create({ bank, role, seen, draw }: Request): Exercise | null {
  const available = bank.items.filter(item => !seen.includes(item.id))
  let candidates = available.filter(item => item.role === role)
  if (role === "fresh" && candidates.length === 0) {
    candidates = available.filter(item => item.role === "primary")
  }
  if (candidates.length === 0) return null
  const [item] = take(candidates, 1, draw)
  if (!item) throw new Error("Invalid question")
  const options = choices(item, draw)
  const shuffled = take(options, options.length, draw)
  const answers = shuffled.filter(option => option.error === null)
  const answer = answers[0]
  const labels = shuffled.map(option => option.text)
  if (!answer || answers.length !== 1 || labels.length < 2 || new Set(labels).size !== labels.length) {
    throw new Error("Expected distinct choices and one answer")
  }

  // Only view crosses into the page. Both functions close over this exact draw.
  return {
    itemId: item.id,
    view: { kind: "choice.single", question: item.question, options: labels },
    grade(index) {
      const selected = shuffled[index]
      if (!Number.isInteger(index) || !selected) throw new Error("Invalid choice")
      if (selected.error === null) return { correct: true }
      const feedback = bank.errors[selected.error]
      if (!feedback) throw new Error("Missing feedback")
      return { correct: false, error: selected.error, feedback }
    },
    help(rung) {
      const hint = bank.help[rung - 1]
      if (!hint) throw new Error("Invalid help step")
      return hint.replace("{answer}", () => answer.text)
    }
  }
}

export function chooseLayout(context: {
  revisiting: boolean
  suggested: "full" | "full_with_example" | "problem_first" | "compact"
}): "full" | "full_with_example" | "problem_first" | "compact" {
  return context.revisiting ? "full_with_example" : context.suggested
}
