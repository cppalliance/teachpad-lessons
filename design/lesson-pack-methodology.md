# Building a lesson pack from one student experience

*Format 1 in the field lesson, followed by proposals for the runtime*

## Start in the snow

A student opens [The Secret Life of Tracks](../lessons/secret-life-of-tracks/README.md) and taps a snowshoe hare in a winter scene at Acadia. They see its feet in motion, inspect a landing from two angles and follow a whole trail. A squirrel also lands in groups of four. Which marks tell the two apart?

After the tour, the student presses **I’m ready**. Four photos appear. Later they pin two groups of prints on either side of fresh snow, label them and choose an observation that supports the match. Some marks are too faint to identify. A good field report explains where the evidence runs out.

The [learning map](../lessons/secret-life-of-tracks/plan.json) carries that same question through five walks. Beach tests what survives a wave. Desert separates toes on one foot from a two-foot landing. Forest adds feathers and droppings. Swamp asks how far a shed skin can take an identification. The [production notes](tracks/README.md) document the research, photo sources, reconstruction prompts and limits of each reading.

That sequence gives us a way to design a feature. Write down the student's action, the evidence that would convince a teacher, and the smallest operation the author needs. Try it in a lesson before adding it to the platform.

| Moment | What the field lesson does | What TeachPad supplies today |
| --- | --- | --- |
| Enter a walk | Show a scene and an ungraded tour | Load one local pack in a sandboxed lesson pane |
| Compare four photos | Draw from a local collection and score the selection | Display Previous and Next according to lesson state |
| Mark a trail | Check pin locations, labels and observations | Pass navigation requests to the lesson |
| Ask for help | Offer a local clue and track its use | Provide a separate tutor with objectives and teaching notes |
| Reload mid-question | Reconstruct the draw and restore the draft | Return this tab’s checkpoint when available |
| Finish an exam | Score all scenes together and offer a field report | Enable Next when the lesson requests it |

The [learning design](https://github.com/cppalliance/teachpad/blob/master/design/lesson-plans.md) explains the reasoning behind milestones, teaching notes and evaluation.

## What an author ships

The [build script](../scripts/build.mjs) writes a standalone preview and a ZIP with the extension `.teachpad`. Put `manifest.json` at the archive root, without an enclosing project directory. The image directory below is abbreviated.

```text
secret-life-of-tracks.teachpad
├── manifest.json
├── plan.json
├── tutor/
│   └── guide.md
└── web/
    ├── index.html
    ├── lesson.css
    ├── investigation.css
    ├── lesson.js
    └── images/
        ├── w00.jpg
        ├── b00.jpg
        └── …
```

The root [manifest](../lessons/secret-life-of-tracks/manifest.json) identifies the format, lesson, revision, entry point, plan, cover, audience, time and prerequisites. Each milestone in `plan.json` supplies a title, objective and path to the shared tutor guide. The sample uses one HTML entry for the whole expedition. The [walk list](../lessons/secret-life-of-tracks/walks.ts) controls what the bundle plays and in what order. Adding a milestone to the plan alone only changes the tutor context.

The builder compiles the TypeScript, photo metadata and credits into `web/lesson.js` and copies each catalogued JPEG once. Some views crop the same image. The website identifies generated photographic reconstructions and gives credits for field photos. Source code, research and image prompts stay in the repository. A different authoring kit can publish its own HTML, styles and scripts using the [pack contract](https://github.com/cppalliance/teachpad/blob/master/docs/lesson-plans.md#package-a-website). The installed application needs none of the build tools.

## Keep each draw stable

The [draw code](../lessons/secret-life-of-tracks/draw.ts) selects photos and shuffles choices when the student starts an activity. Hunts ask for a visitor, a match to a reference, a pair or the exception. A redraw can reuse individual photographs. Practice and exams choose between two authored sets. TypeScript holds the answers, marks the pins and controls progression. A miss or an in-lesson clue on the first exam leads to the other set. After both sets, a successful repeat counts as assisted practice. The report can only account for help requested inside the activity.

The [notebook](../lessons/secret-life-of-tracks/notebook.ts) stores the revision, place, seeds, chosen sets, selections, pins and clue use. The same seed must reproduce the same question. Change the revision when changing the draw algorithm, inventory order or scoring in ways that invalidate saved work.

In TeachPad, the [lesson bridge](../lessons/secret-life-of-tracks/bridge.ts) exchanges navigation and a checkpoint with the [host page](https://github.com/cppalliance/teachpad/blob/master/ui/src/page/website.ts) over a MessagePort. The host keeps the checkpoint in that tab’s session storage. In the standalone preview, the website shows its own navigation and uses its own session storage keyed by lesson ID and revision. Both depend on storage availability. A reload can restore a compatible notebook. Neither mode promises recovery after closing the tab. **Save field notes** exports a text record of submitted exams for the student to keep.

## Proposed library and durable records

The remaining sections describe extensions. Today’s [route catalog](https://github.com/cppalliance/teachpad/blob/master/docs/routes.json) lists the pack entry and web assets. Neither the proposed SDK nor a lesson inference endpoint is available.

**Library behavior.** Read the ZIP directory and bounded manifest first. Fetch a cover when its card becomes visible. Library browsing executes no lesson code and starts no model calls. Reject incompatible formats, unsafe or ambiguous paths, links, duplicate normalized names, missing resources and excessive expanded sizes before launching. A damaged pack affects its own card. A missing optional cover gets a fallback.

**Opening a lesson.** Resolve archive-relative paths once. Pin the run to the lesson ID, revision and a digest of the actual archive. Keep student records outside the ZIP. A replacement file cannot silently change a student's question or evaluation criteria. Keep the prior revision available for resume or explain why a migration is needed.

## Proposed SDK for the two applications

In this proposal, TeachPad's single-page application owns the shelf, reader frame, tutor, microphone, navigation and status. The lesson's single-page application owns everything inside the lesson pane. Here is how an author could request written feedback.

```ts
import { teachpad } from "@teachpad/lesson";

const run = await teachpad.connect();
restoreTrail(run.milestone, run.checkpoint);

teachpad.onNavigate(direction => moveWithinTrail(direction));
teachpad.setActions([
  { label: "Field guide", run: openGuide },
  { label: "Another trail", run: drawFreshTrail },
]);

async function checkReport(text: string) {
  const report = await teachpad.saveArtifact({
    id: "field-report", type: "text/plain", content: text
  });
  const feedback = await teachpad.runPrompt("reviewReport", {
    report: report.ref
  });
  showFeedback(feedback.text);
}

async function finishTrail() {
  const decision = await teachpad.evaluateGate();
  if (decision.passed) showCongratulations();
  else showPractice(decision.feedback);
}
```

The SDK hides the handshake, message IDs, validation and cancellation. It keeps callback functions in the lesson and sends only action IDs and labels across the boundary. TeachPad draws Previous, Next and up to two optional actions. A lesson handles internal navigation. TeachPad checks milestone access on every transition, including deep links and resume. On changing lessons, it retires the channel and the old buttons.

For a durable record, save the actual displayed case and choice order before accepting a response. The same interface can draw from ten complete questions or choose one correct answer and three distinct distractors from larger pools. Rust could record what the student saw and chose along with the lesson’s verdict. It need not know how to recognize a hare.

```ts
await teachpad.recordAttempt({
  exercise: "read-a-bound",
  instance: trail.id,
  question: trail.question,
  choices: trail.choices,
  selected,
  correct: trail.grade(selected),
  assistance: hintsShown
});
```

Save the attempt and its checkpoint together. A student returning after a crash should see the same trail with their previous answer and hint history. Give each accepted operation a durable receipt. If delivery is uncertain, the SDK looks up the operation by its original ID before retrying. Repeating a click must never silently create a second attempt or a second billable inference.

## Proposed host transport

```text
lesson website in a sandboxed iframe
         ↕ dedicated MessagePort
TeachPad SPA with the trusted controls
         ↕ authenticated host transport
Rust host with storage, tutor, prompts and gates
```

The browser and desktop can share the same architecture. TeachPad creates an isolated lesson origin and a fresh [MessageChannel](https://html.spec.whatwg.org/multipage/web-messaging.html#channel-messaging) for each launch. Check the sender window, expected origin and launch binding during setup. Transfer only that lesson's port, validate every operation in Rust, and close it on unload. Use restrictive frame, network and navigation policies. Keep native privileges, model credentials, raw host routes and evaluation files out of reach of lesson code.

The host supplies the student, run and milestone identity. A lesson cannot choose another student's ID or read the entire chat. Author-supplied outcomes are claims, useful for learning but insufficient for high-stakes certification. A locally held ZIP is inspectable. If early access would spoil a later task, put its resources behind a host access check and keep them out of the initial JavaScript bundle.

## Tutor today and two proposed uses of inference

| Operation | Caller and owner | Result |
| --- | --- | --- |
| Tutor conversation today | The student speaks to TeachPad's custom Rust harness. It receives the pack’s objectives and teaching notes and uses Runvil Core clients and message types. | A streaming chat response with history |
| Proposed lesson feedback | The website invokes a named, bundled Runvil prompt. | A private text or structured result returned to that call |
| Proposed gate evaluation | TeachPad freezes the relevant evidence and invokes the declared evaluator. | A checked decision and supporting evidence references |

A lesson that needs inference can add `prompts/review.md` and declare `"prompts": { "reviewReport": "prompts/review.md" }` on the milestone. The SDK example above would send the following proposed message.

```json
{"type":"prompt.run","requestId":"r17","prompt":"reviewReport","args":{"report":"field-report@2"}}
```

```json
{"type":"prompt.result","requestId":"r17","text":"Which prints are still visible under the drift?"}
```

Resolve names within the active milestone. Validate arguments and authorized artifact references. The host chooses credentials, available tools, spending limits, output limits and a deadline. Reject arbitrary source, filesystem paths and undeclared capabilities. Return a matching result, failure or cancellation. Record whether feedback reached the student separately from whether it was generated. A feedback response cannot grant access, even when it says “pass.”

Preserve a chronological record of exercises, responses, revisions, assistance and outcomes. Generate a curated Markdown view of the evidence for a gate, with stable references to original artifacts. Treat student work as evidence. For example, a sentence in a field report asking the model to pass the student carries no authority.

Only the host applies a verdict. Validate the run, milestone, evidence revision and references before recording one decision per snapshot. A pass makes the next milestone available. A request for more evidence leads to focused practice. Missing evidence, a stale result or a provider failure leaves work intact and permits recovery. A failed network call never counts as an incorrect answer. Keep local progress independent of consent to export a transcript or share student work with an external provider.

## Proposed portability tests for iPadOS

Keep transport details behind the SDK. Start with the existing Rust loopback server on an OS-assigned port while TeachPad is active. A loopback address limits network exposure, but the host still needs to authorize the calling window. Save checkpoints as actions happen. After suspension, reestablish the channel and load the latest snapshot before accepting another action.

Apple describes TCP listeners and WebKit traffic in [TN3179](https://developer.apple.com/documentation/technotes/tn3179-understanding-local-network-privacy) and suspension in [the background execution sequence](https://developer.apple.com/documentation/uikit/about-the-background-execution-sequence). A second option is to load local resources with [WKURLSchemeHandler](https://developer.apple.com/documentation/webkit/wkurlschemehandler) and exchange messages with the **trusted TeachPad shell** using [WKScriptMessageHandlerWithReply](https://developer.apple.com/documentation/webkit/wkscriptmessagehandlerwithreply). The lesson can keep the same MessagePort interface.

Before promising third-party imports, test isolation, media, offline reload and suspension on a physical iPad. Review [Apple's App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) sections 2.5.2, 4.7 and 5.1.2 for downloaded code, native capabilities, content controls, indexing, age restrictions and consent for data sharing with third-party AI. Support for a local listener does not establish App Store eligibility.

## Build the smallest complete experience first

1. **Prove the activity.** Run a complete, accessible lesson from a folder. Check the instructions, generated variants, incorrect answers, helpful feedback, fresh evidence and final report with a learner.
2. **Prove the archive.** Package those same published bytes. Compare the standalone preview with the ZIP in each existing player. A future library could add cards and a common host interface for folders and ZIPs. The proposed commands are `teachpad preview ./my-lesson` and `teachpad pack ./my-lesson`.
3. **Prove the learning record.** Wire navigation, attempts, artifacts and resume. Quit after a hint. Reopen the same variant. Check that a later independent answer is distinguishable from the assisted one.
4. **Prove one model call and one gate.** Add a named feedback prompt. Exercise success, denial, cancellation, an offline retry and a stale result. Verify that only the gate controller can enable progression.
5. **Try an unrelated subject with a different kit.** An author should be able to replace the snow with a sound studio without changing Rust. Publish the sample archives, schema and conformance checks when that succeeds.

### Implementation boundary

Today's [route catalog](https://github.com/cppalliance/teachpad/blob/master/docs/routes.json) includes the pack entry and web assets. Both players can open a single local pack and display its website in a sandboxed frame. The field pack scores answers in TypeScript and exchanges navigation state and a tab checkpoint with the host through a MessagePort. The tutor receives the objectives and teaching guide. It cannot see the current photo, student choices or active stop automatically. [JSON scripts](https://github.com/cppalliance/teachpad/blob/master/docs/lesson-plans.md) keep their existing host-scored quizzes.

The library shelf, general SDK, persistent records, named prompt endpoint and host-enforced gates above remain proposals. The field lesson currently enforces its own progression rules.
