# The Secret Life of Tracks

Start in the snow at Acadia. Tap one of the animals to meet it, or step through the cards with **Next**. Look at a foot in motion, change your angle on its print and follow the marks into the distance. Nothing is graded during the tour. Open **Field guide** to revisit a stop.

## Play in TeachPad

Download the `secret-life-of-tracks-….teachpad` archive from the [lesson catalog](https://github.com/cppalliance/teachpad-lessons/releases/tag/catalog). On Windows, drag it onto `teachpad.exe`. For a local preview, run these commands at the repository root with Node.js 24 or later.

```sh
npm ci
npm run build
```

For an offline preview, open `target/lessons/secret-life-of-tracks/web/index.html` in a browser. For the desktop app, run `teachpad.exe --lessons dist` from the repository root and select **The Secret Life of Tracks**. TeachPad supplies Previous and Next and an optional live tutor. The [manifest](manifest.json), [learning map](plan.json) and [tutor guide](tutor/guide.md) travel with the lesson. The bundled lesson code grades your work offline.

## Take a walk

| Walk | Field problem |
| --- | --- |
| [Winter](winter.ts) | Tell two bounding trails apart by the arrangement of the small prints. Find where one trail resumes beyond fresh snow. |
| [Beach](beach.ts) | Compare a hoof with two tiny trails. See what survived a wave. |
| [Desert](desert.ts) | Tell one foot from a pair of feet. Decide what would establish the direction of travel. |
| [Forest](forest.ts) | Look beyond leaf litter. Compare feather markings and the contents of droppings with documented examples. |
| [Swamp](swamp.ts) | Test a groove against the steps beside it. Inspect a shed skin and decide how much it reveals. |

- **I’m ready** draws a question on the spot. Find one visitor among four photos, match an unnamed reference, select a pair or pick the exception. Some hunts use views from the tour. A retry draws from the local collection. Individual photographs can recur.
- **Pin the evidence.** Tap once for each print or group the question asks you to mark. The counter above the photo shows how many pins you’ve placed and how many have answers. Select a numbered pin below the photo, choose a visitor or label, then choose evidence. **Finish pin 1** returns to a missing answer. If both spots share an explanation, **Use pin 2’s answers** copies it to the selected blank pin. You can change either answer afterward.
- **Correct a misplaced pin.** Tap its number, choose **Move** and tap the new spot. **Remove** deletes the selected pin. **Undo** reverses the last change. You can also drag a portrait onto a print or use **Choose from photo details** with the keyboard.
- **Field exam.** Each walk has two different exam sets. Complete every scene before submitting. A miss or in-lesson clue leads to the other set. After seeing both sets, you can finish with coached practice. Your report distinguishes this from solving unseen evidence without a clue. External help and tutor conversations are outside that measure.
- **Save field notes** downloads a text record of submitted exam readings. Reloading in the same tab restores your assigned draw, pins and place when session storage is available. Save the notes before closing the window. **Begin a new expedition** on the last report offers a fresh notebook with new draws. It asks before clearing progress. The photo collection is finite.

## Review the lesson

Open the lesson in TeachPad’s expert review mode. **Field guide** opens every stop in every walk immediately. **Next** skips unanswered exercises. Choose **Preview another set** on a photo hunt, or switch between **Form A** and **Form B** on practice and exam pages. Each exam scene opens independently. You can try the controls and inspect feedback after filling in the requested evidence.

Review uses temporary answers. It leaves the student’s notebook alone. Reports show the walk’s takeaway without awarding credit or offering a download. Reopen review to start fresh. When commenting on a photograph, keep that view open so the host can associate the note with the current page, form and scene.

## Check the build

Run these after building. The last command needs Chrome or a Chromium executable selected with `CHROME_PATH`.

```sh
npm test
npm run test:browser -- --screenshots
```

The tests play through the shipped JavaScript, exercise wrong answers and reloads, and check both exam sets. The browser check measures narrow and wide lesson panes, checks the center of each zoomed photo and writes its report under `target/tracks-qa/`.

## Follow a photograph back to its source

**Sources & photo notes** lists the field photographs and their credits. The lesson mixes these originals with explicitly labeled generated photographic reconstructions. The group scene brings together separate sightings. Treat generated trails as practice examples, especially where two species can leave similar signs.

The [production index](../../design/tracks/README.md) connects each walk to the research, prompt text, image receipts, decisions about scoring and limitations. After changing photographs, run `node design/tracks/credits.mjs` before rebuilding. Keep the receipt, catalog and credit entry together. Change the revision if inventory order, scoring or the meaning of a saved answer changes. See the [player contract](../../design/tracks/player-contract.md) for the host interface.
