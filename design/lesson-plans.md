# TeachPad lesson plans

*Historical design proposal and worked example. For the current file format and release process see the [authoring guide](../README.md#add-a-lesson).*

A lesson plan is a website in a ZIP file. It comes with a map of what the student can learn, advice for the tutor and a way to judge when the student is ready to move on. TeachPad runs the site beside a conversation, keeps a record of the student's work and opens the next part of the lesson when the student passes a gate.

The author decides **what counts as good work**. TeachPad makes sure **the student has done that work before moving on**. The distinction matters most when a score alone would give the wrong impression.

## A student gets the question right

A calculus lesson opens with a curve and a tangent the student can drag. The student finds a point where the derivative is negative, passes a multiple-choice question, then writes this explanation.

> The derivative is negative because the point is below the horizontal axis.

The author anticipated this mistake. The student has confused the height of the curve with its slope. A quiz counter would miss it. The author has given the tutor and the gate different instructions for just this case.

The tutor lets the student experiment. When the student keeps choosing points below the axis, the tutor asks, “Can you find a stretch where the curve is above zero and falling?” The student marks one and rewrites the explanation.

At the gate, a separate evaluation reads both explanations, the marked graph, the quiz result and the help the student received. The author wants one explanation on a fresh graph without help. The evaluation asks for that evidence. TeachPad keeps the next milestone closed. The website supplies another graph, and the tutor gives the student room to try.

Once the student succeeds, TeachPad enables **Continue**. The student can finish exploring the graph before moving on. Later, the author can study how often students who received that hint succeeded on their own.

The calculus author supplied the graph, the misconception, the teaching advice and the standard for passing. Nothing about tangents had to be added to TeachPad.

## Three things we can build independently

| Product | What it owns | Who can change it |
| --- | --- | --- |
| TeachPad | The library, reader, tutor conversation, student record, gate enforcement, navigation and resume | The TeachPad team |
| A lesson plan | The website, exercises, subject knowledge, milestones, tutor guidance and criteria for passing | The lesson author |
| A lesson authoring kit | The tools, templates, libraries, prompts and checks used to make plans | Anyone, including domain experts |

**TeachPad is sealed.** The application exposes a small, versioned interface to the website. Installing a lesson cannot add a native extension, replace the conversation loop, install a model provider or grant a tool access to the machine. A lesson can invent a new kind of exercise without any of those powers.

TeachPad can publish a reference authoring kit and use it for its own lessons. A mathematics department can build a kit around plotting and typesetting. An engineering team can build one around simulators and lab exercises. They should be able to exchange lesson ZIPs without installing one another's tools.

## What the student installs

Put one ZIP per lesson in the library directory. Here is one possible layout for the calculus lesson. Names and fields below illustrate the contract we need to settle.

```text
calculus.zip
  manifest.json
  cover.webp
  plan.json
  shared/
    math.css
    plot.js
  slope/
    index.html
    graph.js
    questions.json
    feedback.md
    tutor.md
    gate.md
  rates/
    index.html
    lab.html
    tutor.md
    gate.md
```

Only the manifest needs a conventional location. It tells TeachPad how to display the lesson and where to find its map. The map names the entry pages, prompts and assets. The author chooses how to arrange the rest.

### Browse without running the website

TeachPad reads the ZIP directory and a small root manifest. It loads cover art as cards come into view. Browsing a shelf of a hundred lessons should run no lesson code and make no model calls.

```json
{
  "format": 1,
  "id": "example.calculus",
  "revision": 3,
  "title": "What does a derivative tell you?",
  "summary": "Read the slope of a curve and use it to explain a rate of change.",
  "author": "Example Mathematics Group",
  "level": "Beginner",
  "minutes": [20, 35],
  "prerequisites": ["Read a coordinate graph", "Find the slope of a line"],
  "cover": "cover.webp",
  "plan": "plan.json"
}
```

TeachPad draws a consistent card with the cover, title, summary, estimated time, level and prerequisites. It adds **Start** or **Resume** from the student's own record. A missing cover gets a fallback. A broken or incompatible lesson should explain its own problem and leave the rest of the shelf usable.

On selection, validate the archive, resolve local references and pin the run to the selected revision and exact file contents. Keep progress outside the ZIP. Replacing a file on disk must never silently change an exercise, an assessment prompt or the meaning of past work in an active run.

### A milestone can have many pages

A page is somewhere the student can go. A milestone describes something the student can do. A gate decides when the student has demonstrated it. The distinction lets a student move between a graph, an explanation and a notebook without passing three artificial gates.

An entry in `plan.json` might look like this.

```json
{
  "id": "slope",
  "title": "Height and slope",
  "objective": "Explain the sign of a derivative from a graph.",
  "prerequisites": [],
  "entry": "slope/index.html",
  "prompts": { "explain_slope": "slope/feedback.md" },
  "tutor": "slope/tutor.md",
  "gate": "slope/gate.md"
}
```

The map supplies stable milestone IDs, a suggested order, dependencies and the pages belonging to each milestone. A later milestone can depend on `slope`. A student can revisit an earlier one. A remedial visit has a return point. The map need not prescribe how a student explores a page or how many questions an activity asks.

TeachPad owns access to milestone entry points and their resources, including direct links and restored tabs. The author declares which files are shared across milestones. Keep later exercises out of shared bundles if early access would spoil them. A local ZIP can always be inspected by its owner. The gate governs the learning experience inside TeachPad.

## What the website can do

Authors can supply their own HTML, CSS, graphics, controls, animations and behavior. They can use several documents or a single interactive application. TeachPad provides the surrounding navigation and tutor pane. The website owns the lesson pane.

TypeScript is a good default for the reference kit. The published site contains browser-ready JavaScript. Authors can use another language, a static site generator, hand-written files or an AI-assisted workflow. TeachPad has no dependency on their build system.

### Two ways to make the same kind of quiz

1. The author writes ten questions, each with its own choices, key and feedback. At run time the lesson chooses one unused question.
2. The author writes one question with six correct responses and thirty distractors. The lesson draws one correct response and three distinct distractors, shuffles them and remembers the resulting key.

Both can use the same control. The second produces 24,360 sets of choices before shuffling. Whether two variants test the skill independently is a judgment for the author. A change in ordering alone gives the evaluator little new evidence.

The lesson's TypeScript generates and grades these questions. **Rust does not hold the answer key.** The lesson keeps the key for the exact instance shown. It reports the question, displayed options, student's choice, outcome and any useful diagnosis. Reopening the page must restore the same question and choice order. An essay can go straight into the student's work without any local score.

### The small interface between the website and TeachPad

The following operations describe the boundary. The exact names are provisional.

| Direction | Operation | Example |
| --- | --- | --- |
| Website to TeachPad | Record an observation | The student moved the tangent from A to B |
| Website to TeachPad | Present an exercise and report an attempt | Record the rendered variant, response and local verdict |
| Website to TeachPad | Submit a version of an artifact | Save an essay, graph selection, program or circuit |
| Website to TeachPad | Invoke a bundled Runvil prompt | Ask for feedback on the explanation beside the graph |
| Website to TeachPad | Request help or a gate evaluation | The student has submitted the final explanation |
| TeachPad to website | Return a prompt result or error | Match the reply to the request that started the run |
| TeachPad to website | Open or restore a milestone | Supply the entry point, saved activity state and current access |
| TeachPad to website | Deliver a permitted teaching action | Show a fresh graph using an action the site declared |
| TeachPad to website | Report the gate outcome | Keep working, or offer Continue |

A site can attach subject-specific data to an event. TeachPad needs a stable event type, the activity and instance it concerns, and an intelligible description for the tutor and record. It need not understand the circuit format or how the plotting library works. It assigns the student, run, milestone, event order and time. It distinguishes claims from the website, statements by the student, tutor actions and evaluation results.

A page may **request** evaluation. It cannot award itself a pass. A request from the tutor goes through the same path.

## One record, several views of the student's work

TeachPad keeps a time-ordered record of the whole interaction. From it the application can produce a transcript for analysis, a view for the tutor and a curated Markdown file for a particular gate. Each serves a different reader.

### The record

Keep what the student saw, what they did and what happened as a result. Include page visits, generated question instances, attempts, submitted work and revisions, requests for help, hints and solutions shown, messages in both directions, tool actions, gate evaluations, transitions, pauses and returns. Give each entry a stable ID. Link large artifacts by ID and keep the actual content with the run.

TeachPad can record its own actions directly. A custom canvas looks much the same to a browser whether the student has built a circuit or drawn a doodle. The author must report the meaningful actions and supply the state needed to reconstruct them. For the graph, record a completed drag, its coordinates and the curve being explored. The authoring kit should make that as easy as recording a button press.

Preserve enough information to show the original interaction without asking a model to regenerate a reply or a website to roll the dice again. Record the lesson revision, displayed variants, prompt versions, model selections, results and the inputs each decision used. Keep website checkpoints for resuming interactive state. A transcript alone cannot restore a half-built circuit.

### The progress file

When the student asks to advance, freeze a snapshot of the relevant record. Render it as Markdown. Include the objective, attempts, assistance and artifacts in a form a teacher could review. The author can describe which work matters for this judgment. TeachPad retains the underlying history and labels omissions, missing work and the source of each entry.

Here is the first gate evaluation in the calculus lesson.

```markdown
# Height and slope

Explain the sign of a derivative from a graph.

## Quiz

- Q12, first attempt, correct, no help.
  Selected a point where the curve was falling below the horizontal axis.

## Written work

- E13, first explanation, before help
  > The derivative is negative because the point is below the horizontal axis.

## Assistance

- H14, tutor hint
  > Can you find a stretch where the curve is above zero and falling?

## Revised work

- G15, marked graph, after H14. Attached as graph-15.png.
  The marked segment is above zero and slopes downward.
- E16, revised explanation, after H14
  > The height is positive, but y decreases as x increases.
  > That's why the derivative is negative.

## Independent work since the hint

No fresh graph attempted yet.
```

A short essay can appear in full. For a long program, a drawing or a sequence of revisions, include a description and a stable reference. An evaluation tool can fetch the original from that snapshot. If a required artifact cannot be read, report the gap. The evaluator should never have to guess what a missing attachment showed.

The Markdown is a view of the record. It can be regenerated for another purpose without losing the original work. Student-authored text stays clearly identified as evidence, even if an essay contains instructions addressed to a model.

## The tutor and the prompt service

TeachPad has two independent ways to work with a model. **The tutor chat always runs in TeachPad's custom Rust harness.** The Host also provides a Runvil prompt service. The lesson's TypeScript can call it directly, even if the student has never opened the chat. TeachPad itself uses the same service to evaluate gates.

```text
Tutor chat       ↔  TeachPad's Rust teaching harness  ↔  model client
Lesson website   ↔  Host prompt endpoint             ↔  Runvil run
Gate controller  ↔  Host prompt service              ↔  Runvil run
```

### Live tutoring with a TeachPad harness

TeachPad owns the interactive loop in Rust. It receives student actions, keeps the message history, decides when to invite a model response, streams replies, handles interruptions and offers tools. Moving a graph need not trigger an inference call. A student can keep experimenting while the tutor stays quiet.

At each milestone the harness reads `slope/tutor.md` as teaching notes and includes them in the model's context. It never executes those notes as a Runvil prompt. Here is what they might say.

> Let the student move the tangent and make a prediction before explaining it. Give them time to be wrong. If they keep choosing points below the axis, ask them to find a falling stretch above it. Let them describe what changed. Save the formal definition for when they can talk about slope. During the independent check, wait for their explanation before helping.

The model judges when an experiment has turned into a struggle and what clue might help. The harness records what help actually reached the student. If the student asks for help during an independent attempt, the tutor can help and the record will show that the attempt was assisted.

Reuse the parts of Runvil that serve this loop. The [Runvil Core client guide](https://github.com/cppalliance/runvil-core/blob/master/docs/inference.md) describes direct inference with `runvil-client` and `runvil-types`, including message history, streaming, tool offers and replies. TeachPad can own the message array and the turn loop without running the Runvil Engine or Harness for chat.

Use the existing Plugin interfaces where they fit TeachPad's own tools. Check which adapters depend on the Runvil Harness before choosing them. The set of available tools belongs to TeachPad. A lesson can request a supported capability or declare an action inside its own website. A ZIP cannot install a Plugin.

### A lesson calls a bundled Runvil prompt

Suppose the graph has a **Check my explanation** button. The author wants one sentence of feedback under the graph. The click handler can call `await teachpad.runPrompt("explain_slope", { explanation, graphId })` and display the returned text in the page. The author decides when to call the prompt, which arguments to supply and what to do with the result.

The proposed endpoint is a request and reply over the lesson WebSocket. Here is the request behind that TypeScript call.

```json
{
  "type": "prompt.run",
  "requestId": "r17",
  "prompt": "explain_slope",
  "args": { "explanation": "The curve is below zero.", "graphId": "G15" }
}
```

The Host resolves the name against the active lesson's declared prompts, checks the arguments and starts a bounded Runvil run of `slope/feedback.md`. Only the arguments and resources authorized for this run are available to it. The Host keeps the model credentials and controls the tools. The page cannot submit arbitrary prompt source or a path on the student's machine.

```json
{
  "type": "prompt.result",
  "requestId": "r17",
  "text": "As you move to the right, is the curve rising or falling?"
}
```

The SDK matches the reply to the pending call. A failed or cancelled run returns a corresponding error with the same request ID. TeachPad records the run and its result separately from the tutor conversation. The website reports whether it showed the feedback, so the gate can distinguish help generated from help received.

This endpoint is general. A lesson could use it to critique a draft, classify a mistake or generate a practice case. A call neither adds a chat turn nor changes milestone access. Even a prompt that returns the word “pass” has only returned text to its caller.

### Gate evaluation with a Runvil prompt

A gate is a good fit for a short, structured Runvil pipeline. The lesson author supplies a Markdown prompt. A reference kit can turn a plain rubric into a complete prompt, while a specialist kit can write the Runvil prompt directly. Both can use the same inputs and result format.

For example, the author's instructions in `slope/gate.md` might read as follows.

> Check whether the student distinguishes the height of the curve from its slope. Look for a correct explanation on a graph the student has not seen before, without a hint on that graph. A correct selection alone is insufficient. A corrected explanation after a hint shows progress. Ask for one new graph if independent evidence is still missing. Cite the work that supports your decision.

TeachPad starts a separate run through the Runvil Harness with the author's prompt, the progress file and access to the snapshot's artifacts. The prompt can read the evidence, call a model, compare criteria and return a verdict. For an objective exercise it can decide directly from the reported results. The author chooses the method. TeachPad need not embed a universal number of correct answers, a fixed help ladder or a rule for judging essays.

Runvil's [section-local tools](https://github.com/cppalliance/runvil-core/blob/master/docs/engine/tools.md) let the prompt define an ad hoc tool and require an accepted call to finish a model loop. A tool such as `submit_decision` could collect the verdict, evidence references and a short explanation. The prompt returns the result as JSON text. The tool has no power to unlock a page.

```json
{
  "decision": "more_evidence",
  "evidence": ["Q12", "E13", "H14", "G15", "E16"],
  "reason": "The student explained the slope correctly after a hint.",
  "next": "Ask for an unaided explanation on a new graph."
}
```

### What opens the gate

TeachPad checks that the result belongs to the current student, lesson revision, milestone and evidence snapshot. It validates the result shape and references, records the decision and applies it once.

| Result | What TeachPad does |
| --- | --- |
| `pass` | Open the gate and offer Continue. Record the student's transition separately. |
| `more_evidence` | Keep the milestone open for work. Give the tutor and student an actionable next step. |
| Evaluation unavailable, malformed or stale | Preserve the work and allow another evaluation. Record a technical problem separately from student performance. |

If the student submits a new explanation while the evaluator is reading the old one, the old decision belongs to the old snapshot. Evaluate the updated work before advancing. On resume, use the recorded decision for unchanged evidence. Repeated clicks should never give the student a succession of fresh guesses from a model.

For the calculus student, the next two entries are a new graph and an unaided explanation. The second evaluation can cite those entries and pass the student. A future lesson can check whether the skill lasted. Passing today's gate and retaining the skill a week later are separate observations.

## Learning from completed runs

Make it possible to export a transcript with its supporting artifacts and upload it for analysis. Keep that choice separate from taking the lesson. Let the student or organization review what will leave the device, remove identifying material and choose whether to include raw work. An essay or source file can identify someone even after their name has been removed.

An author studying the calculus lesson should be able to ask which distractors predicted the height misconception, which hints helped, how often the gate disagreed with expert review and whether students later explained a fresh graph unaided. Compare runs by lesson revision, exercise variant, assistance and evaluator version. A rise in pass rates could come from an easier question or a more permissive prompt.

The [adaptive learning research](https://github.com/cppalliance/teachpad/blob/master/design/adaptive-learning-research.md#appendix-b-what-to-log-in-the-run-record-from-the-first-session-and-what-to-measure-from-it) suggests useful measures for the first authoring kit. Its proposed check banks, delayed checks and rules for struggling students can ship as reusable policies. Other domains can experiment with their own. Evaluate model-based gates against examples marked by people, including borderline cases and students who reached the right answer for the wrong reason.

## What belongs in an authoring kit

An author could start with an empty directory, write a site and prompts, and create a ZIP. A kit should earn its place by making that work easier.

- **Presentation.** A family of lessons can share a skin, HTML templates, accessible controls and components for diagrams or exercises. An author can use Jinja to generate pages at build time.
- **Teaching.** Provide question banks, selection algorithms, examples of useful feedback, tutor notes, gate prompts and conventions for describing student work.
- **Production.** Use AI for interviews, research, writing, illustration, layout and code generation. Keep the source material, review workflow and build dependencies in the author's project. Publish the files the lesson needs.
- **Testing.** Preview the lesson, inspect the events a widget reports, save and restore a run, inspect the resulting progress file and test gates against representative student work. Validate the archive before publishing it.

Publish the interface, sample packs and compatibility tests alongside the reference kit. A third-party kit should be able to pass those tests without depending on the reference kit. The useful test of independence is whether someone can build a lesson with a new kind of activity and run it in an unchanged copy of TeachPad.

## Boundaries to settle before implementation

The [current app](https://github.com/cppalliance/teachpad/blob/master/ARCHITECTURE.md) uses a fixed set of page commands and holds quiz keys in Rust. The [vision](https://github.com/cppalliance/teachpad/blob/master/vision.md) describes one Runvil tutor prompt that controls progression. This proposal changes both arrangements. It keeps the student record, host controls and gate enforcement in TeachPad, moves subject-specific interactions and scoring into the lesson, and separates the live tutor from the evaluator. Adopting it would require updating those contracts and the repository's standing rules.

Three early design tests would tell us whether the proposed boundary works.

1. **Run a real website inside the reader.** Isolate its origin and storage from the app and other lessons. Expose only the lesson bridge. Check archive paths and resource limits, restrict external access, and test navigation around a closed gate. Apply explicit tool and resource limits to author-supplied Runvil prompts as well.
2. **Reconstruct one student's experience.** Close the app halfway through an exercise, resume the same variant and reproduce the progress file from the record. Have a second person inspect the transcript and explain why the gate opened.
3. **Try a second domain and an independent builder.** Use the same interface for a working circuit, a written explanation or a programming task. Find out which parts of the first kit accidentally became assumptions in the app.

The exact bridge messages, artifact formats, isolation mechanism and limits on model calls remain open. The examples above are a way to test those decisions before freezing a file format.
