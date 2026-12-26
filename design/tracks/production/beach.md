# Beach production · What the wave left behind

[Course index](../README.md) · [June walk on Assateague](../02-beach.md) · [Proposed shots](../02-beach-photos.md) · [Implemented walk](../../../lessons/secret-life-of-tracks/beach.ts)

Start on the Maryland shore. Find a horse beside the dunes, a pale crab in the foreground and a small bird at the water’s edge. A hoof makes one broad curve. The trick is telling two lines of tiny holes from the toes of a single bird foot. The exam asks the learner to separate crossing routes, then look across a fresh band of wave wash for evidence of a third traveler.

**23 pages.** The [itinerary](../../../lessons/secret-life-of-tracks/notebook.ts) opens with a group view, three animal cards, nine studies and two comparisons. Three photo hunts alternate with three pin exercises. Both exam scenes share one page. A field report closes the walk.

## What became of the 27 shot requests

The beach chapter uses **14 JPEGs**. Five are field photographs and nine are photographic reconstructions. Each linked receipt names a master, dimensions, credit, encoding settings and source and output hashes. For the requests behind b00 and b10–b23 see the [exact prompts](beach-prompts.md). The other five have [photographer and license records](../../../lessons/secret-life-of-tracks/credits.json) and direct source links in the [beach list](../beach-sources.md) and [additional field observations](../field-sources.md).

| Planned role | Receipt and source | Use in the lesson |
| --- | --- | --- |
| B-OPEN | [b00](b00.json) · beach-overview | An imagined encounter. Opening controls sit at 26%, 19% for the horse, 44%, 66% for the crab and 79%, 44% for the plover. The crab and bird are close to the lens. Comparing body sizes across this scene would mislead. |
| B-H-P | [b01](b01.json) · B-H-P2, Jama Beasley/USFWS | A grazing mare and a brown-and-white foal, photographed at Chincoteague National Wildlife Refuge in Virginia. Keep this comparison distinct from the free-ranging Maryland herd. |
| B-C-P | [b02](b02.json) · B-C-P, Eileen Hornbaker/USFWS | A pale crab partly hidden by sand at Chincoteague. The eyes on stalks remain clear. |
| B-P-P | [b03](b03.json) · B-P-M, Gene Nieminen/USFWS | A side view with a dark neck band, orange legs and a short dark-tipped bill. The walking candidate serves as a piping plover portrait. |
| B-H-M/T/O/W | [b10](b10.json) · beach-horse | Horse stepping right, rounded hoof edge overhead, low view into a depression, wide trail along the surf. |
| B-C-M/T/O/W | [b11](b11.json) · beach-crab | Low view of the crab, two rows of small contacts from above, shallow oblique detail and a winding trail near a burrow. The hole is incidental. |
| B-P-M/T/O/W | [b12](b12.json) · beach-plover | Bird stepping right, two separated toe fans, low angle by a shell and a curving route beside the water. |
| B-DEMO | b11 and b12, frame 1 of each | Compare the sand between separate crab nicks with the shared center of a bird print on two different views. The source photographs below add a harder comparison. |
| Field comparisons | [b04](b04.json) · B-C-IN1, Ari Hippensteal/iNaturalist and [b05](b05.json) · B-H-IN1, orionid/iNaturalist | The South Carolina observation shows scattered shallow scratches and pits. The Worcester County, Maryland photo shows hoof rims in deep shade. The latter observation does not establish herd identity. |
| B-P1/R1, B-P2/R2 and B-P3/R3 | b10, b12 and [b13](b13.json) · beach-practice | Pin a single feature, skip one step and find its match, then distinguish two paths. Opposite ends of b13 provide two tasks on the same master. |
| B-P4/R4 and B-A/B | [b20](b20.json) · beach-crossing, [b21](b21.json) · beach-crossing-b, [b22](b22.json) · beach-drift, [b23](b23.json) · beach-drift-b | Two crossings and two washed-out trails form the two alternative exams. The drift filenames here refer to water cutting across sand. |

**Frame convention.** Each 1536 × 1024 study plate contributes four 768 × 512 views. Read from the upper left across each row. Frame 0 shows the animal, frame 1 the overhead sign, frame 2 another example at a low angle, frame 3 the wider trail. The [frame selector](../../../lessons/secret-life-of-tracks/fieldbook.ts) displays one at a time. No pair documents the same impression from two camera positions.

## The actual answers

The [draw](../../../lessons/secret-life-of-tracks/draw.ts) uses nine views, frames 1–3 of b10, b11 and b12. **Find the trail** asks for one matching image. **Pick up the trail** first shows a reference and asks for a different view of the same kind of sign among four choices. **Two views, one visitor** requires two matches. Individual cards can reuse a study view. Distinct frames can come from the same plate.

| Visitor | Observation | Visible check |
| --- | --- | --- |
| Horse | One broad, rounded rim | The outside curve remains continuous around the toe even where a raised spot interrupts the interior. |
| Crab | Rows of separate dents | Look for multiple contacts in two rows. Sand separates the little nicks. A hole alone is insufficient. |
| Shorebird | Three toes meet in a fan | Three grooves converge inside a single footprint. The piping plover portrait illustrates one candidate. |
| Unresolved | No diagnostic pattern remains | A detached hollow lacks a reliable rim, toe junction or pattern of repeated steps. |

**Mark locations.** Each tuple gives center x, center y, half-width and half-height in percentages of the displayed frame from the upper left. The [grader](../../../lessons/secret-life-of-tracks/investigation.ts) accepts one pin per region with the matching label and observation, in any order. Inclusive rectangles can cover surrounding sand. In an overlap the nearer center wins and an exact tie gets no credit.

| Practice scene | Where to look | Accepted regions |
| --- | --- | --- |
| b10 frame 1 | Top arch of the hoof | Horse `[50,14,21,14]` |
| b12 frame 1 | Toe junction of the lower print | Shorebird `[70,70,11,13]` |
| b10 frame 3 | First and third hooves from the bottom | Horse `[32,83,11,11]` and `[50,44,8,7]` |
| b12 frame 2 | First and third fans from the lower left | Shorebird `[20,81,13,14]` and `[66,36,11,11]` |
| b13 upper third | Paired rows below the hole, joined toes at right | Crab `[22,24,8,12]`, shorebird `[74,19,8,18]` |
| b13 lower third | Paired rows at left, fan at right | Crab `[29,83,8,17]`, shorebird `[77,78,9,17]` |

| Exam scene | Where to look | Accepted regions |
| --- | --- | --- |
| A · b20 | Rounded hooves from lower left to upper right. Small fans on the other diagonal. Leave out the crossing. | Horse `[20,73,20,26]` and `[79,21,20,21]`. Shorebird `[19,15,18,15]` and `[80,78,18,20]`. |
| A · b22 | Rows to the left above and below the foam. Blurred depression by the shell at upper right. | Crab `[20,21,8,21]` and `[18,80,8,20]`. Unresolved `[77,29,9,12]`. |
| B · b21 | Second and fourth broad impressions from the left. Curving trail above and below the larger marks. | Horse `[36,55,9,14]` and `[89,58,10,14]`. Crab `[65,20,16,20]` and `[45,81,12,19]`. |
| B · b23 | Three-toed fans above the darker wash and below it at right. Soft dent near seaweed at left. | Shorebird `[55,19,11,18]` and `[80,78,12,21]`. Unresolved `[14,58,9,9]`. |

## Review and recovery

- **What counts.** Mark four groups on the crossing, then two stretches of the interrupted route and one uncertain patch on a separate photograph. This preserves three route decisions while changing the original single-scene layouts. The proposed free choice of any valid repeat and extra-view request are absent. Only the listed regions score. Direction, chronology, exact species and continuity between the two scenes are outside the key.
- **Limits of the pictures.** All scored marks are reconstructed. In b21 the broad rims face a similar way across a horizontal row, making them unsuitable for teaching gait or heading. In b23 a thin line joins several fans. Treat it as a reconstruction artifact. Read the individual three-toed junctions. In b11 and b13 check the two rows independently of the burrow. The shallow scratches in b04 and dark impressions in b05 stay in ungraded study. The official portraits and sighting records show other localities and dates. No single field observation joins these animals on a Maryland beach.
- **Retry.** A miss or first coached attempt can lead to a different draw or another pin task. The exam waits for both scenes before revealing feedback. Taking a clue makes the first form practice. Use the alternate for an independent reading. After both have been seen a supported repeat can complete the walk with independence still pending. Restore a valid draft through the [checkpoint](../../../lessons/secret-life-of-tracks/bridge.ts). If storage fails, keep that page open. An unreadable notebook starts a new walk.
- **Checks performed.** Inspected all 14 JPEGs. Matched output hashes, byte lengths, dimensions and credits against receipts and the [catalog](../../../lessons/secret-life-of-tracks/catalog.json). Verified the five field master hashes and all nine prompt-to-master references. In memory, 1,000 draws per mode gave four distinct choices and the expected answer counts of one, one and two. Each matching reference was separate from the choices. All 24 centers passed in reverse order across ten pin tasks. An incorrect observation failed each task and duplicate pins failed multi-pin tasks.
- **Browser check.** The [standalone walkthrough](../browser-qa.mjs) passed 54 beach layout checks at each of 390 × 844 and 750 × 844 in headless Chrome 159, including a coached form followed by the fresh form. No horizontal page overflow appeared. These checks cover the desktop browser at two widths. Physical tablet use and independent field validation still need review.
- **Replacement.** If a scene rewards incidental objects or cannot support its key, remove it from affected draws and tasks. Preserve the prior receipt and log the revised request or field source. [Package the new master](../package-photo.ps1), inspect each frame and update its claims and regions together. Change the revision when a saved draw or answer would change. Repeat the [course walkthrough](../../../lessons/secret-life-of-tracks/test.mjs) and browser check.
