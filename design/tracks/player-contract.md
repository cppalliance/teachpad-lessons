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
