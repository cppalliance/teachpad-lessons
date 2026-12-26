# When the learner says “I’m ready”

[Field course](README.md) · [Practice and assessment](assessment.md)

The student reaches the end of the teaching pages. They see an invitation, with no preview of the next answers. They press **I’m ready**. The lesson draws four photographs from this walk's collection, chooses a target and arranges the photos. The command never waits for a model or downloads a picture. The student can enlarge a photo without selecting it. The **Check selection** button stays disabled until the requested number of photographs has been selected.

## Variety within each walk

- **Find one.** In the winter collection, show four photographs. Ask which one best matches a squirrel, hare or deer. Pick the target first, take a photograph of its sign, take a competing view from each other visitor and fill any remaining slots with distinct views. Deal the result into four positions.
- **Find a pair.** Ask which two photographs show sign consistent with one requested visitor. Make the student recognize a changed viewpoint. Do not include a third answer from that group.
- **Find the exception.** Deal three views of one visitor’s sign with one other. Ask which does not belong. Give the explanation after checking.
- **Pick up the trail.** Draw a reference and an answer from two different views of the same sign. Deal the answer into a grid with three views of other visitors. The student works from a photograph without being given the animal’s name.
- **Work directly on a photograph.** Draw one of two scene versions. Change the order of portrait choices and observations. Require a position, a visitor or group, and a reason for each anchor. A student can tap first, drag a portrait, or work through the keyboard regions. No letter choices or two-answer text quizzes.
- **Independent investigation.** Draw the first held-out form on demand and reserve the alternate. The exam uses fresh evidence rather than merely rearranging the choices. Help turns that reading into practice.

## What must stay fixed

A photo set has a reviewed relationship to the animal and the distinctive feature. Only admit an image to a single-answer bank if it is actually readable and does not also fit a competing target. Keep different crops of the same ambiguous sign out of competing labels. A missing tail mark, claw or fourth toe rarely establishes an absence. A good candidate for a pin exercise with an “unresolved” answer is often a bad candidate for a single-answer hunt.

The TypeScript draw saves a nonzero seed in the revisioned notebook at the first press. Zero is the untouched page. The draw algorithm, inventory order, filenames and scoring rules must stay fixed within a published revision. Change the revision when changing them. On Back, Next or reload, restore the exact assigned question and draft from the saved seed and choices. An active exam cannot be rerolled to escape a difficult case. When storage is unavailable, tell the student the draft lasts only in the open page.

A fresh practice draw after a miss tries to change both the target and at least one photograph. Photographs may recur across the series. A finite local bank cannot guarantee that every future combination is globally unique, especially across separate desktop sessions. Unseen exam work is tracked within the current notebook. Do not advertise a global no-repeat guarantee.

## Checks

Run `node --test lessons/secret-life-of-tracks/draw.test.mjs`. The fixture samples 1,000 seeds for each of four formats. It checks distinct views, correct answer counts, every valid answer placement, target diversity, consistent restoration and a changed retry. The separate course walkthrough checks the actual packaged views and plays through the full notebook. A randomizer cannot prove an image is accurate. Pair these tests with a blind review of the original pixels.
