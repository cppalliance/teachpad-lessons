# Authoring a playable field case

[Production sequence](production.md) · [Scoring](assessment.md)

The lesson asks the student to find evidence, name a visitor at the level the marks permit, then say what they saw. An author supplies a photograph, observations with accepted regions and a shared set of candidate labels. Use this structure for the activity. All coordinates are percentages of the uncropped source frame. This example shows the data shape only. The example coordinates have no evidentiary value.

```ts
const item: Investigation = {
  title: "Beyond the crossing",
  task: "Find two separated bounds left by one visitor. Name the best match and its telltale feature.",
  clue: "Compare the smaller pair in both groups.",
  photo: { file: "001.jpg", alt: "A diagonal chain crosses a patch of shaded snow." },
  options: [
    {label: "Hare", portrait: hare},
    {label: "Squirrel", portrait: squirrel},
    {label: "Unresolved"}
  ],
  reasons: ["Small marks staggered", "Small marks side by side", "No repeatable group"],
  targets: [
    {
      label: "Hare",
      reason: "Small marks staggered",
      areas: [[20,35,9,14],[80,45,10,15]],
      explain: "The two front prints follow one another behind the broad pair."
    }
  ]
};
```

Each area is one required anchor, written as center x, center y, horizontal radius and vertical radius. The first label and reason are just examples. Each target may have several required anchors. Assignments can be made in any order. Two pins on one mark cannot stand in for separate anchors. A new assignment groups a visitor, the selected anchors and a reason. The target order, internal indexes and photo names stay out of student-facing labels. The same palette can contain several unused animals. Offer a neutral set of distractor areas as well as valid anchor areas to keyboard and tap users.

## Public operations

- The lesson asks for an interactive worksheet for one case. It provides the case, an optional saved draft and a callback for changes. The worksheet returns an element. The lesson owns navigation, hints, grading actions and progression.
- A draft is an array of pins. Each pin stores the area's neutral identity, its position, a visitor and an observation. Clear, moving a pin, changing a choice and Undo revise the draft. An assignment can be incomplete while the student investigates. An excess pin is removable. Checking requires all requested pins and observations.
- The lesson grades the draft against the same case and gets a list of supported observations and missed evidence. Correctness never depends on the order of the selected pins. A student can pick an area then choose a visitor, pick a visitor first or drag a portrait. No score is revealed in a mixed exam until all stations have been submitted together.
- The student's photo evidence, chosen label and explanation survive navigation. A labeled crop of the submitted evidence belongs in the report. A clue flags a practice attempt. Store small identifiers plus coordinates, never a photograph, in the host checkpoint.

The study reader owns each chapter's sequence, contextual help and color palette. The worksheet only needs the case, photo rendering, draft and change callback. A scientist can replace the identity key of a photograph by editing its one case and its matching production note. A change to pin selection affects all five chapters in the same way.

## Review and page context

An expert can open a walk’s report before touching the exam. Show the takeaway and identify it as a preview. Keep every stop and exam scene reachable, including alternate forms, and keep any trial answers in memory. Closing review discards them. Never create submitted work to get past a gate.

The host transfers a message port when it starts the lesson. Only accept the start message from the parent window. Read the two flags independently. Both default to false and require the literal boolean `true`.

```js
// Host to lesson, with the port transferred separately
{ type: "teachpad:start", checkpoint: "", review: true, pageContext: true }

// Lesson to host, on the transferred port
{
  previous: true, next: true, place: "Winter · Field exam", checkpoint: "",
  page: {
    id: "winter.exam.A.2", number: 22,
    title: "Winter · Field exam A · Scene 2 · A dusting in the gap",
    system: "Explain the controls only. Never choose a location or answer.",
    user: "Scene 2. Place three pins. Tap once in the group at upper left, once in the group at lower left, then once in the lone dent on the right."
  }
}
```

This example illustrates the message shape. See [bridge.ts](../../lessons/secret-life-of-tracks/bridge.ts) for the handshake and [context.ts](../../lessons/secret-life-of-tracks/context.ts) for the live fields.

- With `review`, ignore incoming student data and return an empty checkpoint. Allow Previous and Next up to the lesson boundaries. A normal student session still enforces all gates.
- With `pageContext`, include `page` on every update in either mode. Otherwise omit the property entirely. Older hosts expect exactly the original four fields.
- Use a stable `id` of 1–120 ASCII letters, digits, underscores, dots or hyphens. Distinguish alternate photographs, ordered photo sets, forms and individual exam scenes. Keep the same ID when the reader edits pins. A note on scene 2 should still identify it after a reload.
- Set `number` to the global one-based page number, up to 100000. Subviews of the same page share that number. Give each stop a descriptive `title` of up to 160 characters including the walk. Use the ID when attaching a note to a particular draw.
- Write `system` as teaching advice for this view, up to 2000 characters. Write `user` as the material to put before the reader’s question, up to 4000 characters. Reuse visible study copy, task text and shuffled choices. Supply the current photo references and how many pins still need answers. Keep grading regions, accepted answers, clues and prewritten feedback out of the message.

Test both kinds of session. Change the view, restore a half-finished exercise and compare the context against what’s visible. A host without the flag must still be able to play.
